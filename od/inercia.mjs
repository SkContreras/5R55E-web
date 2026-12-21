// Integral de r² por tetraedros firmados. Las submallas pueden solaparse,
// por eso la masa y los momentos se comunican como estimaciones.
export function masaEInercia({partes,mmPerUnit}) {
  const salida = {};
  const metros = mmPerUnit / 1000;
  const leer = (s,Tipo) => new Tipo(Uint8Array.from(Buffer.from(s,"base64")).buffer);
  for (const {id,mallas,centro} of partes) {
    let masa=0, momento=0;
    for (const m of mallas) {
      const v=leer(m.vertices,Float32Array), ix=leer(m.indices,Uint16Array);
      let volumen=0, polar=0;
      for(let k=0;k<ix.length;k+=3) {
        const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;
        const det=v[a]*(v[b+1]*v[c+2]-v[b+2]*v[c+1])+
          v[a+1]*(v[b+2]*v[c]-v[b]*v[c+2])+v[a+2]*(v[b]*v[c+1]-v[b+1]*v[c]);
        volumen+=det/6;
        for(let d=1;d<=2;d++) {
          const x=v[a+d],y=v[b+d],z=v[c+d];
          polar+=det*(x*x+y*y+z*z+x*y+y*z+z*x)/60;
        }
      }
      const densidad=m.material==="brass"?8500:7850; // kg/m³, estimado
      masa+=Math.abs(volumen)*metros**3*densidad;
      momento+=Math.abs(polar)*metros**5*densidad;
    }
    salida[id]={masa,momento,orbital:masa*(Math.hypot(centro[1],centro[2])/1000)**2};
  }
  return salida;
}
