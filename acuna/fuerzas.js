// Guarda sólo la factorización QR de los apoyos de un tramo. Cada paso
// vuelve a resolver los multiplicadores y a comprobar el cono completo.
import {proyectar} from "../trenes/proyeccion.js";
function dot(a,b){let r=0;for(let i=0;i<a.length;i++)r+=a[i]*b[i];return r;}
function sumar(a,b,t){for(let i=0;i<a.length;i++)a[i]+=t*b[i];}
function factorizar(filas){
  const libres=[],lados=[],U=[],L=[];
  for(const f of filas){
    if(f.impulso===(f.min??0)||f.impulso===f.max){lados.push([f,f.impulso]);continue;}
    const n=f.n.slice(),l=new Float64Array(U.length+1);
    for(let iter=0;iter<2;iter++)for(let j=0;j<U.length;j++){
      const u=U[j],idx=u.soporte;
      let w=0;
      for(let k=0;k<idx.length;k++)w+=n[idx[k]]*u[idx[k]];
      l[j]+=w;
      if(w)for(let k=0;k<idx.length;k++)n[idx[k]]-=w*u[idx[k]];
    }
    const d=l[U.length]=Math.sqrt(dot(n,n));
    if(d<=1e-12*Math.sqrt(dot(f.n,f.n)))return null;
    n.soporte=[];
    for(let j=0;j<n.length;j++){n[j]/=d;if(n[j]!==0)n.soporte.push(j);}
    libres.push(f);U.push(n);L.push(l);
  }
  const y=new Float64Array(U.length);
  return (fs,F,h)=>{
    if(fs.length!==filas.length||!fs.every((f,i)=>f===filas[i]))return;
    const x=F.slice();
    for(const [f,t] of lados){
      // Un cambio de presión puede desplazar el límite de la misma cara.
      if(t!==(f.min??0)&&t!==f.max)return;
      f.impulso=t;if(t)sumar(x,f.n,t);
    }
    for(let i=0;i<U.length;i++){
      const f=libres[i];
      y[i]=-(f.b+dot(x,f.n))/L[i][i];sumar(x,U[i],y[i]);
    }
    for(let i=U.length-1;i>=0;i--){
      const f=libres[i];let t=y[i];
      for(let j=i+1;j<U.length;j++)t-=L[j][i]*libres[j].impulso;
      t=f.impulso=t/L[i][i];
      if(!(t>=(f.min??0)&&t<=(f.max??Infinity)))return;
    }
    for(const f of fs){
      const u=h*(f.b+dot(x,f.n));
      if((u< -1e-10&&f.impulso!==(f.max??Infinity))||(u>1e-10&&f.impulso!==(f.min??0)))return;
    }
    return x;
  };
}
export function resolver(){
  let cache;
  return (fs,F,h)=>{
    const a=cache?.(fs,F,h);
    if(a)return a;
    // El algoritmo de conjunto activo original trabaja en unidades de
    // impulso. Convertir también las cotas para respetar sus tolerancias.
    const filas=fs.map(f=>({...f,b:f.b*h,min:(f.min??0)*h,max:(f.max??Infinity)*h,impulso:0}));
    const r=proyectar(filas,F.map(v=>v*h));
    for(const [i,f] of fs.entries()){
      const t=filas[i].impulso;
      f.impulso=t===filas[i].min?(f.min??0):t===filas[i].max?f.max:t/h;
    }
    cache=factorizar(fs);
    return r.x.map(v=>v/h);
  };
}
