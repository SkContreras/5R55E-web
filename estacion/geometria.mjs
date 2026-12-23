// Comprobación geométrica de dos apoyos rígidos sin resorte ni deformación.
// Se inspecciona cada faceta de la malla. No se interpreta como límite de rotura.
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {abrir} from "../od/superficies.js";
const {mandos:g}=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
function extremos(m){
  const a=abrir(m.vertices,Float32Array), ix=abrir(m.indices,Uint16Array);
  const pt=k=>[a[3*k+1]*g.mmPerUnit,a[3*k+2]*g.mmPerUnit];
  let pi,pe,ri=Infinity,re=0;
  for(let i=0;i<ix.length;i++){
    const [x,y]=pt(ix[i]),[u,v]=pt(ix[i%3===2?i-2:i+1]);
    const r=Math.hypot(x,y);
    if(r>re){pe=[x,y];re=r;}
    const dx=u-x,dy=v-y,L=dx*dx+dy*dy;
    const z=L?Math.max(0,Math.min(1,-(dx*x+dy*y)/L)):0;
    const p=[x+z*dx,y+z*dy],q=Math.hypot(...p);
    if(q<ri){pi=p;ri=q;}
  }
  // El segmento entre apoyos define la resultante en el esquema de dos fuerzas.
  const fx=pe[0]-pi[0],fy=pe[1]-pi[1];
  const tangente=([x,y])=>Math.abs((x*fy-y*fx)/(x*fx+y*fy));
  return {ri,re,tanInt:tangente(pi),tanExt:tangente(pe)};
}
const informe={};
for(const g0 of Object.values(g.ruedas)){
  const m=g.partes.find(x=>x.id===g0.i).mallas.filter(x=>x.pista==="leva");
  if(m.length!==g0.n)throw Error("Recuento de levas incoherente");
  const lista=m.map(extremos);
  const limites=k=>[Math.min(...lista.map(x=>x[k])),Math.max(...lista.map(x=>x[k]))];
  informe[g0.i]={n:m.length,ri:limites("ri"),re:limites("re"),tanInt:limites("tanInt"),tanExt:limites("tanExt")};
}
console.log(JSON.stringify(informe,null,2));
