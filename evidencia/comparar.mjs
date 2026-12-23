// Sólo posproceso. Los diferentes modos se validan por separado.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {ordenes} from "../hertz/banco.js";
const raiz=process.argv[2]??"datos6";
function leer(nombre,cantidad){
  const path=raiz+"/"+nombre;
  const l=readdirSync(path).filter(x=>x.endsWith(".json")).sort();
  assert.equal(l.length,cantidad);
  return new Map(l.map(x=>[x,JSON.parse(readFileSync(path+"/"+x,"utf8"))]));
}
const prev=leer("etapa5/lote",42),b=leer("soloBandas/lote",18),c=leer("lote",42);
const nombres=["D1","D2","D3","D4","D5","R"];
const tabla=[];
for(const [key,r] of c){
  const a=prev.get(key),s=b.get(key);
  assert.equal(r.etapa,6);
  assert.equal(!!s,["D1100","R1000"].includes(r.orden));
  assert.equal(a.modo,r.modo);
  for(const k of ["orden","cargaMotor","invertirINT","mando","h","mu","alfa","lineaPsi"]){
    assert.deepEqual(r[k],a[k],k);
    if(s)assert.deepEqual(s[k],a[k],k);
  }
  for(const id of Object.keys(r.caps)){
    const x=a.caps[id],y=r.caps[id],z=s?.caps[id];
    assert.equal(x.F,y.F);assert.equal(x.psi,y.psi);
    if(id==="int"){assert.equal(y.pos,x.neg);assert.equal(y.neg,x.pos);}
    else if(id!=="low"&&id!=="ofree")assert.deepEqual(x,y);
    if(z)assert.deepEqual(id==="ofree"?x:y,z);
  }
  if(r.ruedas){
    assert.deepEqual(a.ruedas.bfree,r.ruedas.bfree);
    for(const k of ["L","alfa","mu","re","n","radioI","radioE"])assert.equal(r.ruedas.ofree[k],a.ruedas.ofree[k]);
    assert.equal(r.ruedas.ofree.ri,27.4);
    if(s)assert.deepEqual(s.ruedas,a.ruedas);
  }else{
    const previo=s??a;
    assert.deepEqual(r.fin,previo.fin);assert.deepEqual(r.A,previo.A);
  }
  if(s?.orden==="D1100"){
    const conPuntalOpuesto=prev.get(key.replace(r.invertirINT?"_inv_":"_base_",r.invertirINT?"_base_":"_inv_"));
    assert.deepEqual(s.fin,conPuntalOpuesto.fin);assert.deepEqual(s.A,conPuntalOpuesto.A);
  }
  const metrica=q=>[q?.primera?"válida":q?.motivo,q?.primera?.ms,q?.primera?.relacion,q?.resumen.ofree.Q,q?.A.peorBalance,q?.A.peorTotal];
  tabla.push([r.origen,r.orden,nombres[ordenes.indexOf(r.orden)],r.cargaMotor*100,r.invertirINT?"opuesto":"principal",
    ...metrica(a),...metrica(s),...metrica(r),s?.primera&&r.primera?r.primera.ms-s.primera.ms:null,
    a.primera&&r.primera?r.primera.ms-a.primera.ms:null,key]);
}
const campos=["etapa5","solo_bandas","etapa6"].flatMap(p=>["estado","ms","relacion","Q273_J","abs_residuo_caja_J","abs_residuo_total_J"].map(k=>p+"_"+k));
const dir=raiz+"/tablas";mkdirSync(dir,{recursive:true});
writeFileSync(dir+"/5R55E_comparacion_etapa_6.csv",[["modelo","senal","ensayo","carga_pct","orientacion_relativa_INT",...campos,
  "delta_ms_por_cubo","delta_ms_total","archivo"],...tabla].map(x=>x.join(",")).join("\n")+"\n");
console.log("Comparaciones",tabla.length,"controles de bandas",b.size);
