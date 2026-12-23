// Verificación a partir de las salidas. No importa el integrador.
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import assert from "node:assert/strict";
const base=process.argv[2]??"datos";
const cerca=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,x+" vs "+y);
const nombres=new Set();
for(const bits of ["1000","1010","1100"]){
  for(const tipo of ["control","condicional"])for(const j of [.8,1,1.2])nombres.add("ensayos/"+bits+"-"+tipo+"-"+j);
  for(const tipo of ["ancho","acotada-1.2","acotada-1.8","acotada-3"])nombres.add("ensayos/"+bits+"-"+tipo+"-1");
}
for(const tipo of ["control","condicional"])for(const div of [1,2,4])nombres.add("energia/"+tipo+"-"+div);
let pasos=0,peor=0,peorTotal=0,comprobadas=0;
const energia={};
for(const dir of ["ensayos","energia"])for(const archivo of readdirSync(base+"/"+dir).filter(f=>f.endsWith(".json")).sort()){
  const raiz=dir+"/"+archivo.slice(0,-5),p=base+"/"+raiz;
  const r=JSON.parse(readFileSync(p+".json","utf8"));
  const {A,fin,h,mando,primera}=r;
  assert.ok(nombres.delete(raiz),raiz);
  assert.equal(mando.palanca,"D");assert.equal(mando.solenoides.TCC,0);
  assert.equal(["SSA","SSB","SSC","SSD"].map(k=>mando.solenoides[k]).join(""),r.bits);
  const nombre=dir==="ensayos"?[r.bits,r.modo,r.angulo,r.holgura].filter(x=>x!=null):[r.modo,.00005/h];
  assert.equal(dir+"/"+nombre.join("-"),raiz);
  assert.equal(r.estrias,40);assert.equal(r.flancos.length,30);
  assert.ok(A.peorBalance<1e-6&&A.peorTotal<1e-6&&A.minGap>=-1e-9&&A.saldo<=1e-6&&A.choques>=0);
  cerca(A.energia+A.calor-A.W+A.choques,0);cerca(Object.values(A.porTipo).reduce((s,e)=>s+e,0),A.choques);
  cerca(Object.values(r.resumen).reduce((s,e)=>s+e.calor,0),A.calor);
  peor=Math.max(peor,A.peorBalance);peorTotal=Math.max(peorTotal,A.peorTotal);
  for(const k of ["ofree","bfree"]){
    const a=r.resumen[k];
    cerca(a.libre+a.sostiene+a.patina+a.sinPar,A.t);
    assert.equal(a.libreJ,0);
    if(a.positivo!==null)assert.ok(a.pico<=a.positivo+1e-9);
    if(r.modo==="acotada")assert.ok(a.reparto.find(l=>l.grados===r.angulo).qMayor<=50+1e-9);
  }
  if(dir==="energia"){
    assert.equal(r.bits,"1010");cerca(A.t,1.4);(energia[r.modo]??=[]).push(A.choques);
  }else{
    assert.equal(Boolean(primera),r.motivo==="relación válida");
    if(primera){
      cerca(primera.ms,A.t*1000);cerca(primera.relacion,fin.wt/fin.ws,1e-12);
      assert.ok(primera.variacion<.001&&Object.values(r.cien).every(a=>a.patina===0));
    }else assert.ok(fin.rpm>=5250);
  }
  if(!existsSync(p+".csv.gz")){
    if(process.argv.includes("--completo"))throw Error("Falta "+p);
    continue;
  }
  // Reconstruir los extremos de la última ventana sin usar las colas del lector.
  const lineas=gunzipSync(readFileSync(p+".csv.gz")).toString().trimEnd().split("\n");
  let t=0,choques=0,min=Infinity,max=-Infinity,conPar=false,libreDesde=null;
  let cuenta=0;
  for(let i=1;i<lineas.length;i++){
    const z=lineas[i].split(","),finT=+z[0],dt=+z[1],wt=+z[4],ws=+z[5];
    assert.ok(finT>t&&dt>0&&dt<=h+1e-13);
    cerca(finT-t,dt,1e-13);
    const perdida=+z[24];
    assert.ok(perdida>=choques-1e-9);choques=perdida;
    cerca(+z[21]+(+z[22])-(+z[23])+perdida,0);
    cerca(+z[25],0);cerca(+z[26],0);
    for(const k of [10,14]){
      if(z[k+3]==="libre"){assert.equal(+z[k],0);assert.equal(+z[k+2],0);}
      if(z[k+3]==="patina")assert.ok(+z[k+2]>0);
    }
    if(z[17]!=="libre")libreDesde=null;else libreDesde??=t;
    if(primera&&dir==="ensayos"&&finT>A.t-.1+1e-13){
      assert.equal(z[8],"");conPar||=z[9]==="1";
      for(const q of [+z[2]/+z[3],wt/ws]){min=Math.min(q,min);max=Math.max(q,max);}
      cuenta+=dt;
    }
    t=finT;pasos++;
  }
  if(primera&&dir==="ensayos"){
    cerca(cuenta,.1,1e-10);assert.ok(conPar&&(max-min)/Math.min(Math.abs(min),Math.abs(max))<.001);
  }
  cerca(t,A.t);cerca(choques,A.choques);assert.equal(lineas.length-1,A.pasos);
  comprobadas++;
  console.log(raiz,A.pasos,"segmentos. Último giro libre continuo de 385 desde",libreDesde,"s");
}
assert.equal(nombres.size,0,[...nombres].join(" "));
for(const z of Object.values(energia))assert.ok(Math.abs(z[1]-z[2])<Math.abs(z[0]-z[1]));
console.log({corridas:36,trazas:comprobadas,pasos,peor,peorTotal});
