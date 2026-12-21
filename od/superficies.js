// La búsqueda sectorial es solo un índice espacial. La bisección final
// usa las coordenadas Float32 originales del diente físico de esta vuelta.
export function abrir(s, Tipo) {
  const bytes=atob(s), b=new Uint8Array(bytes.length);
  for (let i=0;i<b.length;i++) b[i]=bytes.charCodeAt(i);
  return new Tipo(b.buffer);
}

const tau = 2*Math.PI;
function dientes(parte, z, escala) {
  const m=parte.mallas[0], v=abrir(m.vertices,Float32Array), ix=abrir(m.indices,Uint16Array);
  const puntos=[], grilla=new Map(), copias=new Map();
  // Índice para identificar vértices homólogos. No redondea los puntos usados en el contacto.
  const celda = a => Math.round(a*1e4);
  const clave = (x,y,z) => x+","+y+","+z;
  for (let i=0;i<v.length;i+=3) {
    const p=[v[i]*escala,v[i+1]*escala,v[i+2]*escala];
    puntos.push(p);
    const k=clave(...p.map(celda));
    if(!grilla.has(k))grilla.set(k,[]);
    grilla.get(k).push(p);
  }
  function homologo(p,ang) {
    const [x,y,w]=p, c=Math.cos(ang),s=Math.sin(ang);
    const a=c*y-s*w,b=s*y+c*w;
    let dist=Infinity, punto;
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const vecinas=grilla.get(clave(celda(x),celda(a)+j,celda(b)+k));
      if(!vecinas)continue;
      for(const t of vecinas){
        const d=Math.hypot(x-t[0],a-t[1],b-t[2]);
        if(d<dist){punto=t;dist=d;}
      }
    }
    if(!punto||dist>1e-4)throw Error("No se reconoce un diente homólogo en la malla "+parte.id);
    return punto;
  }
  return (tri, giro) => {
    const k=((giro%z)+z)%z;
    const id=tri*z+k;
    if(!copias.has(id)){
      const ang=-tau*k/z;
      copias.set(id,[0,1,2].map(j=>homologo(puntos[ix[tri*3+j]],ang)));
    }
    return copias.get(id);
  };
}

function rotar(t,out,c,s,centro) {
  for(let i=0;i<3;i++){
    const a=t[i],b=out[i];
    b[0]=a[0]+centro[0]; b[1]=centro[1]+a[1]*c-a[2]*s; b[2]=centro[2]+a[1]*s+a[2]*c;
  }
}
// Intersección segmento–triángulo sin el margen de la inspección de armado.
function corta(p,q,t,hit) {
  const a=t[0],b=t[1],c=t[2];
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
  const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];
  const fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2];
  const hx=dy*fz-dz*fy,hy=dz*fx-dx*fz,hz=dx*fy-dy*fx;
  const det=ex*hx+ey*hy+ez*hz;
  if (Math.abs(det)<1e-14)return false;
  const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];
  const u=(x*hx+y*hy+z*hz)/det;
  if(u<0||u>1)return false;
  const rx=y*ez-z*ey,ry=z*ex-x*ez,rz=x*ey-y*ex;
  const v=(dx*rx+dy*ry+dz*rz)/det;
  if(v<0||v+u>1)return false;
  const d=(fx*rx+fy*ry+fz*rz)/det;
  if(d<0||d>1)return false;
  hit[0]=p[0]+d*dx; hit[1]=p[1]+d*dy; hit[2]=p[2]+d*dz;
  return true;
}
function cruza(a,b,h) {
  return corta(a[0],a[1],b,h)||corta(a[1],a[2],b,h)||corta(a[2],a[0],b,h);
}
const nueva=()=>[[0,0,0],[0,0,0],[0,0,0]];
export function preparar(datos, iteraciones=28){
  const geometrias=new Map(), partes=new Map(datos.partes.map(p=>[p.id,p]));
  for(const a of datos.pares){
    for(const [id,z] of [[a.central,a.z],[a.satelite,a.zp]])
      if(!geometrias.has(id))geometrias.set(id,dientes(partes.get(id),z,datos.mmPerUnit));
    const D=geometrias.get(a.central),P=geometrias.get(a.satelite);
    const cd=partes.get(a.central).centro,cp=partes.get(a.satelite).centro;
    const tmp=nueva(), cache=[];
    const sentido=Math.sign(a.muestras.at(-1)[0]-a.muestras[0][0]);
    a.limite=(u,i,ciclos,lado,aprox,radio)=>{
      const lista=a.caras[i][lado], n=lista.length/2;
      const c=Math.cos(u),s=Math.sin(u);
      for(let j=0;j<n;j++){
        const f=cache[j]??={g:nueva()};
        f.p=P(lista[2*j],sentido*ciclos);
        rotar(D(lista[2*j+1],ciclos),f.g,c,s,cd);
      }
      const hit=[0,0,0];
      let anterior=0;
      const choque=ang=>{
        const y=Math.cos(ang),z=Math.sin(ang);
        for(let k=0;k<n;k++){
          const j=(k+anterior)%n, f=cache[j];
          rotar(f.p,tmp,y,z,cp);
          if(cruza(tmp,f.g,hit)||cruza(f.g,tmp,hit)){anterior=j;return true;}
        }
        return false;
      };
      const incremento=lado?radio:-radio;
      let libre=aprox-incremento,tope=aprox+incremento;
      if(choque(libre)||!choque(tope))throw Error("No se pudo acotar el contacto "+a.satelite+" / "+a.central);
      for(let k=0;k<iteraciones;k++){
        const medio=(libre+tope)/2;
        if(medio===libre||medio===tope)break;
        if(choque(medio))tope=medio;else libre=medio;
      }
      return { angulo:libre,punto:hit };
    };
  }
  return datos;
}
