import assert from "node:assert/strict";
import {abrir} from "../od/superficies.js";

export function comprobarMejillas(porta,cantidad){
  const fundicion=porta.mallas
    .filter(m=>m.material==="cast").map(m=>{
      const v=abrir(m.vertices,Float32Array), ix=abrir(m.indices,Uint16Array);
      const xs=v.filter((_,i)=>i%3===0);
      return {v,ix,min:Math.min(...xs),max:Math.max(...xs)};
    });
  const puentes=fundicion.filter(m=>m.min<0&&m.max>0);
  // La cara interior de cada mejilla es la primera desde el plano
  // del satélite. El porta 360 tiene además un collar exterior de fundición.
  const placas=[-1,1].map(lado=>fundicion.filter(m=>lado<0?m.max<0:m.min>0)
    .sort((a,b)=>lado<0?b.max-a.max:a.min-b.min)[0]);
  assert.equal(puentes.length,cantidad);
  assert.ok(placas.every(Boolean));
  for(const p of puentes){
    const centro=d=>p.v.filter((_,i)=>i%3===d).reduce((a,b)=>a+b,0)/(p.v.length/3);
    const y=centro(1),z=centro(2);
    // Rayo por el centro del puente contra la cara interior real, incluidos
    // los huecos de la placa. La caja envolvente por sí sola no basta.
    for(const {v,ix,min,max} of placas){
      const cara=min>0?min:max;
      assert.ok(p.min<cara&&p.max>cara);
      const lado=(a,b)=>(v[b+1]-v[a+1])*(z-v[a+2])-(v[b+2]-v[a+2])*(y-v[a+1]);
      let material=false;
      for(let i=0;i<ix.length;i+=3){
        const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
        if(v[a]!==cara||v[b]!==cara||v[c]!==cara)continue;
        const signos=[lado(a,b),lado(b,c),lado(c,a)];
        if(signos.every(s=>s>0)||signos.every(s=>s<0)){material=true;break;}
      }
      assert.ok(material,"Puente sin apoyo en una mejilla");
    }
  }
}
