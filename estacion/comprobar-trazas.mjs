// Recalcula el calor de las ruedas y comprueba el cociente de cada fila.
// No carga la geometría, el comparador de Ford ni el solucionador.
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {gunzipSync} from "node:zlib";
import assert from "node:assert/strict";
import {toleranciaEnergia,toleranciaVelocidad} from "./ventana.js";
const directorio=process.argv[2];
const archivos=readdirSync(directorio).filter(f=>/^D(1000|1010|1100)-[.\d]+\.json$/.test(f));
if(!archivos.length)throw Error("No hay ensayos");
const cerca=(x,y,t)=>assert.ok(Math.abs(x-y)<=t,x+" y "+y);
for(const archivo of archivos){
  const r=JSON.parse(readFileSync(join(directorio,archivo)));
  const csv=gunzipSync(readFileSync(join(directorio,archivo.replace(/\.json$/,".csv.gz")))).toString().trim().split("\n");
  const nombres=csv.shift().split(",");
  assert.equal(csv.length,r.pasos);
  let anterior=0,calor=[0,0],libre=[0,0],desliza=[0,0],limpio=0;
  for(const linea of csv){
    const v=linea.split(",");
    assert.equal(v.length,nombres.length);
    const paso=(+v[0]-anterior)/1000;
    assert.ok(paso>0&&paso<=r.h+1e-12);
    anterior=+v[0];
    if(Math.abs(+v[3])<=toleranciaVelocidad)assert.equal(v[4],"");
    else cerca(+v[4],+v[2]/+v[3],1e-10);
    if(r.entorno.fija!=null)cerca(+v[3],r.entorno.fija,toleranciaVelocidad);
    assert.ok(+v[16]<=toleranciaEnergia);
    if(v[15]||!v[4])limpio=0;else limpio+=paso;
    for(let k=0;k<2;k++){
      const j=7+4*k,tau=+v[j+1],w=+v[j+2],watts=+v[j+3];
      cerca(-tau*w,watts,1e-8);
      calor[k]+=watts*paso;
      if(v[j]==="libre"){
        assert.equal(tau,0);assert.ok(w>toleranciaVelocidad);
        libre[k]+=paso;
      }
      if(v[j]==="patina"){
        assert.ok(watts>0&&Math.abs(w)>toleranciaVelocidad);desliza[k]+=paso;
      }
    }
  }
  if(r.resultado){
    assert.ok(limpio>=.1-1e-12);
    const q=csv.filter(row=>+row.split(",")[0]>=r.fin.ms-100-1e-8).map(row=>+row.split(",")[4]);
    const min=Math.min(...q),max=Math.max(...q);
    assert.ok((max-min)/Math.min(Math.abs(min),Math.abs(max))<.001);
    cerca(q.at(-1),r.resultado.relacion,1e-10);
  }
  for(let k=0;k<2;k++){
    const a=r.datosCara.find(x=>x.id===["ofree","bfree"][k]);
    cerca(a.calor,calor[k],toleranciaEnergia);cerca(a.libreJ,0,toleranciaEnergia);
    cerca(a.libre*r.h,libre[k],1e-10);cerca(a.patina*r.h,desliza[k],1e-10);
  }
  cerca(Object.values(r.exterior).reduce((a,b)=>a+b,0),r.fin.trabajo,toleranciaEnergia);
  console.log(archivo,r.pasos,"pasos verificados",calor.map(x=>x.toFixed(6)).join(" / "),"J");
}
