// Comparación con la referencia archivada y controles de un único cambio.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {ordenes} from "../hertz/banco.js";
import {plena,psiMPa} from "./servo.js";
import {equilibrio} from "../hertz/mapa.js";
const raiz=process.argv[2]??"datos7";
function serie(dir,n){
 const p=raiz+"/"+dir,list=readdirSync(p).filter(f=>f.endsWith(".json")).sort();
 assert.equal(list.length,n);
 return new Map(list.map(f=>[f,JSON.parse(readFileSync(p+"/"+f,"utf8"))]));
}
const previo=serie("etapa6/lote",42),area=serie("7a/lote",6),retorno=serie("7r/lote",6),base=serie("lote",42);
const comparacion=[],servo=[],modelos=["D1","D2","D3","D4","D5","R"];
const iguales=(x,y,k)=>assert.deepEqual(x[k],y[k],k);
const par=(x,y)=>{for(const k of ["orden","h","modo","mando","alfa","mu","invertirINT","lineaPsi","cargaMotor","ruedas"])iguales(x,y,k);
  for(const id in x.caps)if(id!=="low")iguales(x.caps,y.caps,id);
  for(const b of [x,y])assert.ok(b.A.peorBalance<1e-6&&b.A.peorTotal<1e-6);
};
let identicas=0;
for(const [k,r] of base){
 const a=previo.get(k),b=area.get(k),c=retorno.get(k);
 assert.equal(a.etapa,6);assert.equal(r.version,"7");
 par(a,r);
 const nombre=modelos[ordenes.indexOf(r.orden)];
 if(r.orden!=="R1000"){
   assert.ok(!b&&!c);
   for(const campo of ["A","fin","primera","resumen","cien","maximo","motivo","impulsos"])iguales(a,r,campo);
   identicas++;
 }else{
   par(a,b);par(a,c);
   assert.equal(b.version,"7a");assert.equal(c.version,"7r");
   const {F}=r.caps.low;
   assert.ok(Math.abs(F-b.caps.low.F*c.caps.low.F/a.caps.low.F)<1e-9);
   for(const [q,s] of [[a,"6"],[b,"7a"],[c,"7r"],[r,"7"]]){
     const {low:l}=q.caps,f=l.fisica,p=f?.aplicaPsi??l.psi;
     const area=f?.areaMm2??c.caps.low.fisica.areaMm2;
     const k=l.neg/l.F;
     assert.ok(Math.abs(k-r.caps.low.neg/F)<1e-10);
     assert.equal(l.psi,a.caps.low.psi);
     const par=q.fin.Tt*(1+57/27);
     servo.push({modelo:q.origen,senal:q.orden,carga_pct:q.cargaMotor*100,version:s,
       referencia:(s==="7"||s==="7a")?"plano Sonnax y sellado estimado":"malla estimada",
       resorte_exterior_equivalente:s==="6"||s==="7a",linea_psi:q.lineaPsi,camara_aplicacion_psi:p,
       camara_liberacion_psi:f?.liberaPsi??0,area_mm2:area,area_liberacion_mm2:f?.anularMm2??.4*area,
       hidraulica_N:p*area*psiMPa,retorno_equivalente_N:p*area*psiMPa-l.F,
       empuje_calculado_N:l.F,limite_banda_Nm:l.neg,techo_estatico_turbina_Nm:l.neg/(1+57/27),
       M_turbina_fin_Nm:q.fin.Tt,demanda_estatica_fin_Nm:par,margen_estatico_fin_Nm:l.neg-par,
       M_banda_real_sim_fin_Nm:q.fin.par.low,ms_patina_LR:q.resumen.low.patina*1000,
       J_LR:q.resumen.low.Q,ms_patina_273:q.resumen.ofree.patina*1000,J_273:q.resumen.ofree.Q,
       ms_valida:q.primera?.ms,relacion:q.primera?.relacion,motivo:q.motivo,
       residuo_J:q.A.peorBalance,residuo_total_J:q.A.peorTotal});
   }
 }
 const z=r.caps.low.fisica;
 assert.ok(Math.abs(z.areaMm2-plena)<1e-9);
 const met=({primera:v,motivo:m,resumen:q,A},et)=>Object.fromEntries(Object.entries({
   estado:m,ms_valida:v?.ms,relacion:v?.relacion,ms_patina_273:q.ofree.patina*1000,J273:q.ofree.Q,
   ms_patina_INT:q.int.patina*1000,ms_patina_LR:q.low.patina*1000,JLR:q.low.Q,
   max_residuo_J:A.peorBalance,max_residuo_total_J:A.peorTotal}).map(([k,v])=>["e"+et+"_"+k,v]));
 comparacion.push({modelo:r.origen,senal:r.orden,ensayo:nombre,carga_pct:r.cargaMotor*100,
    INT:r.invertirINT?"control invertido":"montaje 6",...met(a,6),...met(r,7),archivo:k});
}
assert.equal(identicas,36);
assert.equal(servo.length,24);
const ruta=raiz+"/tablas";mkdirSync(ruta,{recursive:true});
function salida(t,z){
  const keys=Object.keys(z[0]);
  for(const a of z)assert.deepEqual(Object.keys(a),keys);
  writeFileSync(ruta+"/5R55E_"+t+"_etapa_7.csv",[keys,...z.map(a=>Object.values(a))].map(a=>a.join(",")).join("\n")+"\n");
}
salida("comparacion",comparacion);salida("servo",servo);
console.log("Sin diferencias de dinámica en avance y controles INT",identicas);
console.log("Reversa con ambas ruedas en cada modo y tres cargas, incluidos controles y referencia",servo.length);
console.log("Balance del convertidor con turbina detenida y motor al 100 %",equilibrio(1,0));
