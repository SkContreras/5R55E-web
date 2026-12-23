import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {linea,acero,calcularRuedas,hertz,demanda} from "../hertz/contacto.js";
import {leva} from "../acuna/geometria.js";
import {montar,ordenes,ensayo,entrada} from "../hertz/banco.js";
import {limites,equilibrio} from "../hertz/mapa.js";
import {motor} from "../regimen/motor.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const cerca=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,a+" vs "+b);
test("Hertz lineal integra la presión elíptica y respeta la concavidad",()=>{
  const a=linea(4,32,1,10),b=linea(4,32,-1,10);
  cerca(a.radio,32/9);cerca(b.radio,32/7);
  cerca(a.N,a.p*Math.PI*a.semiancho*10/2);
  assert.throws(()=>linea(4,3,-1,5));
});
test("Gobierna el apoyo más débil y la capacidad escala con p² y L",()=>{
  const g=leva(d.mandos.ruedas.ofree),l=hertz(g);
  const cam={...acero,pAdmisible:acero.pAdmisible/2};
  cerca(hertz(g,{cam}).capacidad,l.capacidad/4);
  cerca(hertz({...g,L:g.L/2}).capacidad,l.capacidad/2);
  const ext=hertz(g,{exterior:cam});
  assert.equal(ext.limita,"exterior");cerca(demanda(ext,ext.capacidad).pe,cam.pAdmisible);
});
test("Se rechaza la igualdad en el cono y cada apoyo conserva el mismo brazo",()=>{
  for(const p of Object.values(d.mandos.ruedas)){
    const g=leva(p),alfa=5,mu=Math.tan(alfa*Math.PI/180);
    assert.equal(hertz(g,{alfa,mu}).capacidad,0);
    const a=hertz(g,{alfa,mu:.10}),b=hertz(g,{alfa,mu:.12});
    assert.ok(a.capacidad>0);assert.equal(a.capacidad,b.capacidad);
    cerca(a.brazo,a.re*Math.sin(a.alfaE*Math.PI/180));
    const f=demanda(a,a.capacidad);
    cerca(Math.max(f.pi,f.pe),acero.pAdmisible);
  }
});
test("El límite usado por la periférica es el de ambos cálculos de Hertz",()=>{
  const g=calcularRuedas(d),b=montar(d,"D1000",{modo:"hertz"});
  assert.deepEqual([g.ofree.i,g.bfree.i],[273,385]);
  for(const k of ["ofree","bfree"])cerca(b.s.periferia.elementos[k].limite,g[k].capacidad);
  const a=montar(d,"D1010",{modo:"hertz",alfa:8,mu:.12});
  assert.ok(a.roces.every(z=>!["ofree","bfree"].includes(z.id)));
});
test("La inversión se limita a los dos sentidos de la banda INT",()=>{
  const a=montar(d,"D1100",{modo:"hertz"}),b=montar(d,"D1100",{modo:"hertz",invertirINT:true});
  cerca(a.caps.int.neg,b.caps.int.pos);cerca(a.caps.int.pos,b.caps.int.neg);
  cerca(a.caps.int.F,b.caps.int.F);
  for(const k of Object.keys(a.caps))if(k!=="int")assert.deepEqual(a.caps[k],b.caps[k]);
});
test("La curva parcial actúa antes del convertidor",()=>{
  const a=motor().predecir(0,.00005),b=motor({cargaMotor:.25}).predecir(0,.00005);
  cerca(a.motor,4*b.motor);cerca(a.turbina,b.turbina);cerca(a.bomba,b.bomba);
  for(const q of [.25,.5,1])for(const s of [0,.6,.92])cerca(equilibrio(q,s).delta,0);
  assert.equal(equilibrio(1,.99),null);
});
test("El mapa de pares se obtiene de dientes y caras presurizadas",()=>{
  const casos=ordenes.map(o=>limites(d,montar(d,o,{modo:"hertz"}).caps));
  const k=(n,id)=>casos[n].filas.find(x=>x.id===id).factor;
  cerca(k(0,"bfree"),27/57*(1+57/27));cerca(k(1,"od"),-24/96);cerca(k(2,"int"),27/57);
  cerca(k(3,"direct")-k(3,"fwd"),1);cerca(k(4,"direct")-k(4,"fwd"),72/96);
  cerca(k(5,"low"),-(1+57/27));assert.equal(casos[5].primero.id,"low");
});
test("El detector considera la directa en reversa y no acepta una etiqueta de marcha",()=>{
  assert.throws(()=>entrada("D2"));assert.throws(()=>montar(d,"D1000",{}));
  const r=ensayo(d,"R1000",{modo:"hertz",duracion:.06});
  assert.ok(r.fin.alcanza&&r.fin.par.direct!==0&&!r.fin.par.fwd);
  assert.equal(r.primera,null);assert.ok(r.A.peorTotal<1e-6);
});
