import {test} from "node:test";
import assert from "node:assert/strict";
import {iniciar} from "../fisica/banco.js";
import {datos} from "../fisica/datos.mjs";
import {senal,detectar} from "../fisica/senales.js";
const modelo=datos();
const solicitud=k=>({...senal(k),epc:k==="R"?.52:.32,modo:"hertz",carga:.5});
function medir(f,k){
  const inicio=f.tiempo;
  while(!f.validada&&!f.fin&&f.tiempo-inicio<.7)f.avanzar();
  const m=f.muestra();
  assert.ok(m.validada,k+" sin cierre");
  assert.ok(m.t-inicio>=.1);
  assert.ok(m.error<1e-6);
  assert.deepEqual(m.patinan,[]);
  assert.equal(m.validada.nombre,k==="R"?k:"D"+k);
  assert.equal(detectar(m.w),m.validada.nombre);
  assert.equal(m.validada.relacion,m.w[267]/m.w[228]);
  return m;
}
// Regresión contra el primer cierre de las trazas de la etapa 8.
// Estos datos nunca entran en el banco ni en el paquete web.
for(const [k,t,wt_salida] of [
  ["1",.25095,5.5644405497032166],["2",.26865,4.742995066348325],
  ["3",.30155,4.530860053501692],["4",.3682,4.067594824470936],
  ["5",.23975,1.5637709922334917],["R",.2605,-5.114961631176717],
])test("Arranque independiente "+k,()=>{
  const f=iniciar(modelo,solicitud(k));
  assert.equal(f.muestra().w[228],0);
  const m=medir(f,k);
  assert.ok(Math.abs(m.t-t)<1e-12);
  assert.ok(Math.abs(m.w[228]-wt_salida)<1e-8);
});
test("Conmutaciones sucesivas sin reescribir la posición ni la velocidad",()=>{
  const f=iniciar(modelo,solicitud("1"));
  const relaciones=new Set();
  for(const k of "12345"){
    if(k!=="1"){
      const antes=f.muestra();
      f.cambiar(solicitud(k));
      const ahora=f.muestra();
      for(const eje of ["t","w","q","rpm","motorRad","Q"])assert.deepEqual(ahora[eje],antes[eje]);
      assert.equal(ahora.validada,null);
    }
    relaciones.add(medir(f,k).relacion);
  }
  assert.equal(relaciones.size,5);
});
test("P y N desde reposo sin tracción",()=>{
  for(const k of "PN"){
    const f=iniciar(modelo,solicitud(k));
    for(let i=0;i<2500;i++)f.avanzar();
    const m=f.muestra();
    assert.ok(m.rpm>0);
    assert.equal(m.w[228],0);
    assert.equal(m.validada,null);
    assert.ok(m.error<1e-6);
  }
});
test("La interfaz sólo comunica mandos eléctricos, palanca, modelo y carga",()=>{
  assert.throws(()=>iniciar(modelo,{...solicitud("1"),marcha:4}));
  assert.throws(()=>iniciar(modelo,{...solicitud("1"),rpm:1234}));
  const f=iniciar(modelo,solicitud("1"));
  for(const [k,selector,roles] of [
    ["1","M1",["coast","fwd","low"]],["3","M2",["coast","fwd","int"]],
    ["4","OFF",["coast","direct","fwd"]]
  ]){
    f.cambiar({...solicitud(k),...senal(k,selector)});
    const {elementos}=f.config();
    assert.deepEqual(Object.keys(elementos).filter(id=>elementos[id].F>0).sort(),roles);
  }
});
