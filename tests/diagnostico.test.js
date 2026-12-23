import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {montar,ordenes} from "../hertz/banco.js";
import {empuje} from "../src/actuadores.js";
import {crearCircuito} from "../src/circuito.js";
import {referencia6} from "../evidencia/bandas.js";
import {variante,plena,anular,psiMPa} from "../diagnostico/servo.js";
import {maxMedia} from "../diagnostico/ventana.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" vs "+b);
function sim(a,b,adicional={}){
  const c=crearCircuito().componentes.low;
  const p={"CR/R/1":a,D_SERVO:b};
  const x=variante().adaptadores.low(c,p,{juego:1,referencia:1,anterior:0,...adicional});
  return empuje(x.pieza,p,x.g,x.fraccion);
}
test("Se distinguen el diámetro original del cuello y las superficies de aplicación y descarga",()=>{
  cerca(plena,Math.PI*77.8764**2/4);
  cerca(plena-anular,Math.PI*34.798**2/4);
  cerca(sim(123,0).fuerza,123*psiMPa*plena);
  cerca(sim(123,123).fuerza,123*psiMPa*(plena-anular));
  cerca(sim(23,12).fuerza,(23*plena-12*anular)*psiMPa);
});
test("Sin presión, con oposición suficiente o sin carrera para tomar el juego no hay empuje",()=>{
  for(const t of [sim(0,0),sim(5,90),sim(200,0,{tope:.5})])cerca(t.fuerza,0);
  assert.throws(()=>sim(undefined,10));assert.throws(()=>variante("8"));
});
test("Con la misma presión se separan el cambio de área y el retorno equivalente",()=>{
  const base=montar(d,"R1000",{modo:"hertz",...referencia6}).caps.low;
  const g=ver=>montar(d,"R1000",{modo:"hertz",...variante(ver)}).caps.low;
  const a=g("7a"),r=g("7r"),v=g("7");
  for(const c of [a,r,v])cerca(c.psi,base.psi);
  cerca(a.F/base.F,plena/d.mandos.bandas.low.area);
  cerca(v.F/r.F,a.F/base.F);cerca(v.neg/base.neg,v.F/base.F);
  cerca(r.F,d.mandos.bandas.low.area*base.psi*psiMPa);
  assert.ok(a.fisica.retornoExterior&&!v.fisica.retornoExterior);
});
test("Mando, red, pares restantes y capacidad de las dos ruedas se conservan",()=>{
  for(const o of ordenes){
    const a=montar(d,o,{modo:"hertz",...referencia6}),b=montar(d,o,{modo:"hertz",...variante()});
    assert.deepEqual(a.mando,b.mando);assert.deepEqual(a.s.periferia.presiones,b.s.periferia.presiones);
    assert.deepEqual(a.ruedas,b.ruedas);
    for(const k in a.caps)if(k!=="low")assert.deepEqual(a.caps[k],b.caps[k]);
    if(o.startsWith("D")){cerca(b.caps.low.F,0);assert.ok(b.caps.low.psi<0);}
  }
});
test("Sólo la 273 queda sin tope en el control mixto",()=>{
  const a=montar(d,"D1100",{modo:"hertz",...variante()}),b=montar(d,"D1100",{modo:"mixto",...variante()});
  for(const id in a.caps)if(id!=="ofree")assert.deepEqual(a.caps[id],b.caps[id]);
  assert.equal(b.caps.ofree.pos,null);assert.ok(b.caps.bfree.pos>0);
  assert.deepEqual(b.topes.filter(t=>t.tipo==="cuña").map(t=>t.id),["ofree"]);
});
test("La media respeta pasos irregulares y máximos alineados con cada extremo",()=>{
  cerca(maxMedia([{t:.02,M:0},{t:.05,M:10},{t:.15,M:5}]).media,6.5);
  cerca(maxMedia([{t:.1,M:5},{t:.13,M:10},{t:.15,M:0}]).media,6.5);
  cerca(maxMedia([{t:.06,M:3},{t:.1,M:7}]).media,4.6);
  assert.equal(maxMedia([{t:.09,M:9}]),null);
  assert.throws(()=>maxMedia([{t:.12,M:5},{t:.118,M:0}]));
});
