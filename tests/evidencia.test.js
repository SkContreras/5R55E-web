import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {montar,ordenes} from "../hertz/banco.js";
import {calcularRuedas} from "../hertz/contacto.js";
import {montaje,limitesBanda,referencia6,geometriaBanda} from "../evidencia/bandas.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const cerca=(x,y)=>assert.ok(Math.abs(x-y)<1e-9, x+" vs "+y);
test("INT ante giro antihorario da reacción positiva fuerte desde el tornillo",()=>{
  const b=limitesBanda(montaje.int,1200,.07,.1,5.7);
  cerca(b.max,1200*.07*(Math.exp(.57)-1));
  cerca(b.min,-1200*.07*(1-Math.exp(-.57)));
  assert.ok(b.max>-b.min);
});
test("En baja se suma el par del fleje central y el de dos exteriores en paralelo",()=>{
  const t=820,R=.093,mu=.078,a=5.49;
  const b=limitesBanda(montaje.low,t,R,mu,a);
  cerca(b.theta,2*a);
  for(const s of [1,-1]){
    const puente=t*Math.exp(s*mu*a);
    const interior=(puente-t)*R;
    const exterior=(puente/2*Math.exp(s*mu*a)-puente/2)*R;
    cerca(interior+2*exterior,s>0?-b.min:-b.max);
  }
});
test("Sin presión ni fricción desaparece la capacidad, sin cambio en OD",()=>{
  for(const g of Object.values(montaje))for(const [t,mu] of [[0,.1],[2000,0]]){
    const {min,max}=limitesBanda(g,t,.08,mu,6);cerca(min,0);cerca(max,0);
  }
  assert.equal(geometriaBanda("od",30,.08,.1,5.9),null);
  assert.throws(()=>limitesBanda(montaje.int,10,.08,-1,6));
});
test("El cubo OD sustituye la malla sólo en el contacto interior de 273",()=>{
  const viejo=calcularRuedas(d),actual=calcularRuedas(d,referencia6);
  assert.deepEqual(viejo.bfree,actual.bfree);
  const g=actual.ofree;
  cerca(2*g.ri,54.8);cerca(g.altura,g.re-g.ri);
  for(const k of ["L","n","re","alfa","mu","radioI","radioE"])cerca(g[k],viejo.ofree[k]);
  assert.ok(g.capacidad<viejo.ofree.capacidad);
  assert.throws(()=>calcularRuedas(d,{diametroOD:120}));
});
test("Las seis entradas mantienen mando, pistones, presiones, discos y rueda de baja",()=>{
  for(const orden of ordenes){
    const a=montar(d,orden,{modo:"hertz"}),b=montar(d,orden,{modo:"hertz",...referencia6});
    assert.deepEqual(a.mando,b.mando);
    for(const id of Object.keys(a.caps)){
      const v=a.caps[id],w=b.caps[id];
      assert.equal(v.F,w.F);assert.equal(v.psi,w.psi);
      if(id==="int"){cerca(v.pos,w.neg);cerca(v.neg,w.pos);}
      else if(id==="low"&&v.F)assert.ok(w.neg>v.neg&&w.pos>v.pos);
      else if(id!=="ofree")assert.deepEqual(v,w);
    }
  }
});
test("El control recupera sólo la polaridad INT previa y la cuña ideal conserva su libertad",()=>{
  const m=extra=>montar(d,"D1100",{modo:"ideal",...extra});
  const a=m({}),b=m({...referencia6,invertirINT:true}),c=m(referencia6);
  assert.deepEqual(a.caps.int,b.caps.int);
  for(const k of ["ofree","bfree"])assert.equal(c.caps[k].pos,null);
  for(const k of Object.keys(c.caps))if(k!=="int")assert.deepEqual(c.caps[k],b.caps[k]);
});
