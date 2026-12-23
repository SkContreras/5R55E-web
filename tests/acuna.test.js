import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {crear,cierre} from "../acuna/dinamica.js";
import {cuna,leva,limiteLineal,familia} from "../acuna/geometria.js";
import {ensayo,senal} from "../acuna/ensayo.js";
import {observarRelacion} from "../estacion/ventana.js";
import {resolver} from "../acuna/fuerzas.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const od=leva(d.mandos.ruedas.ofree),baja=leva(d.mandos.ruedas.bfree);
const cerca=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+" != "+b);
test("Las referencias de jaula, ancho de leva y diámetro de pista son independientes",()=>{
  assert.deepEqual([od.n,baja.n],[24,26]);
  cerca(od.L,11.684);cerca(baja.ri,34.29);
  assert.ok(baja.L<d.mandos.ruedas.bfree.anchoJaula);
});
test("Equilibrio de las dos pistas y carga normal en la cara más exigida",()=>{
  for(const g of [od,baja])for(const l of familia(g,.10).extremos){
    const c=limiteLineal(l,50),e=l.esfuerzos(c);
    cerca(g.n*g.ri*e.Fi,1000*c,1e-7);cerca(g.n*g.re*e.Fe,1000*c,1e-7);
    cerca(Math.max(e.Ni,e.Ne)/g.L,50);
    assert.ok(e.Fi<.1*e.Ni&&e.Fe<.1*e.Ne);
    assert.ok(c<.1*50*g.L*g.n*g.ri/1000);
    assert.equal(limiteLineal(l,0),0);
  }
});
test("La tangencia al cono no se certifica y una pendiente excesiva no acuña",()=>{
  const mu=Math.tan(3*Math.PI/180);
  assert.equal(cuna(od,3,mu).acuna,false);
  assert.equal(familia(baja,.03).estado,"indeterminado");
  assert.equal(familia(od,0).estado,"no acuña");
  for(const [g,t] of [[od,.27784427],[baja,.31558473]]){
    const l=cuna(g,Math.atan(t)*180/Math.PI,.1);
    assert.equal(l.acuna,false);assert.equal(limiteLineal(l,50),0);
  }
});
test("La cuña sólo transmite compresión, la instalación determina el sentido",()=>{
  const par=senal("1000");
  const buscar=o=>crear(d,par,{modo:"condicional",...o}).topes.find(x=>x.id==="ofree");
  const normal=buscar({}),inversa=buscar({invertidas:[273]});
  assert.equal(inversa.signo,-normal.signo);
  assert.equal(buscar({ausentes:[273]}),undefined);
  assert.equal(buscar({mu:0}),undefined);
  assert.throws(()=>buscar({mu:.03}),/no identificable/);
});
test("Cierre de hueco por velocidad, aceleración, alejamiento y posterior retorno",()=>{
  cerca(cierre(.6,-2,0),.3);cerca(cierre(.5,0,-1),1);
  cerca(cierre(0,2,-1),4);assert.equal(cierre(1,-1,1),Infinity);
  assert.equal(cierre(.5,0,1),Infinity);
});
test("La factorización no fija el par ni el sentido de movimiento",()=>{
  const resolverF=resolver(),f={n:Float64Array.of(1),indices:[0],min:0,max:20,b:0};
  for(const u of [-8,-4,1,-40,-9,2]){
    const a=resolverF([f],Float64Array.of(u),.00005);
    cerca(f.impulso,Math.min(20,Math.max(-u,0)));cerca(a[0],u+f.impulso);
  }
});
test("Sólo hay entradas eléctricas del ensayo y se conserva la geometría del OD",()=>{
  assert.throws(()=>senal("0000"));assert.throws(()=>senal("D1"));
  assert.throws(()=>crear(d,{...senal("1000"),marcha:1}));
  const a=crear(d,senal("1000"));
  assert.equal(a.flancos.length,30);assert.equal(a.s.estrias.length,40);
  for(const f of a.flancos){
    assert.ok(f.holgura>0&&f.recubrimiento>1);
    assert.equal(f.x,f.serie==="o"?-.5:0);
  }
  assert.ok(a.ruedas.ofree.capacidad<50&&a.ruedas.bfree.capacidad<94);
});
test("Un salto en el mismo instante invalida la ventana aunque los extremos coincidan",()=>{
  const leer=observarRelacion(.01);
  for(let j=0;j<=10;j++){
    const r=leer(j,2*(1+j),1+j,false,true);
    if(j===3)leer(j,9,4,false,true,true);
    assert.equal(r.primera,null);
  }
  assert.throws(()=>leer(10,22,11,false));
  for(let j=11;j<=14;j++)assert.equal(Boolean(leer(j,2*(1+j),1+j,false).primera),j===14);
});
test("Una señal real excita la hidráulica, cierra holguras y disipa sólo en eventos y roces",()=>{
  const a=ensayo(d,"1010",{modo:"condicional",duracion:.045});
  assert.ok(a.A.impactos>0&&a.A.choques>0&&a.A.calor>0);
  cerca(a.A.choques,Object.values(a.A.porTipo).reduce((v,z)=>v+z,0),1e-7);
  assert.ok(a.A.peorTotal<1e-6&&a.A.peorBalance<1e-6&&a.A.minGap>=-1e-9);
  assert.ok(a.lineaPsi>0&&a.resumen.od.fuerza>0&&a.resumen.int.fuerza===0);
  assert.equal(a.primera,null);
});
