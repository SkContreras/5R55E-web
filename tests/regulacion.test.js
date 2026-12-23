import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {ensayo,montar,ordenes,entrada} from "../hertz/banco.js";
import {variante} from "../diagnostico/servo.js";
import {calcularRuedas,demanda} from "../hertz/contacto.js";
import {huella,proyeccion} from "../regulacion/contacto.js";
import {punto,calado,limite} from "../regulacion/convertidor.js";
import {motorFord,convertidor,aRPM} from "../regimen/motor.js";
import {crearCircuito} from "../src/circuito.js";
import {resolverCircuito} from "../src/equilibrio.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const g=calcularRuedas(d,variante()).ofree,config={modo:"hertz",...variante()};
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" frente a "+b);
test("La huella de Hertz integra la fuerza y separa leva de pista",()=>{
  for(const M of [0,1,100,g.capacidad,2*g.capacidad]){
    const {i,e}=proyeccion(g,M),{pi,pe}=demanda(g,M);
    cerca(i.p,pi);cerca(e.p,pe);
    for(const x of [i,e]){
      cerca(x.p*Math.PI*x.ancho*g.L/4,x.N);
      cerca(x.local,x.leva+x.pista);cerca(x.leva,x.pista);
      cerca(x.local,2000*x.N/(Math.PI*g.L*g.interna.E));
    }
  }
  const a=proyeccion(g,1),b=proyeccion(g,4);
  cerca(4*a.i.local,b.i.local);cerca(2*a.e.p,b.e.p);cerca(b.e.ancho,2*a.e.ancho);
  cerca(proyeccion(g,g.capacidad).i.p,g.interna.p);
  assert.throws(()=>huella(-1,g.L,g.interna));assert.throws(()=>proyeccion(g,NaN));
});
test("Punto de equilibrio del impulsor, potencia y cota al par máximo",()=>{
  for(const f of [.25,.5,1]){
    const a=calado(f);
    cerca(a.Tm,a.Tp);cerca(a.saldo,0);cerca(a.perdidaW,a.Tp*a.rpm/aRPM);
    assert.ok(a.rpm<=limite());assert.ok(punto(a.rpm-1,f).saldo>0&&punto(a.rpm+1,f).saldo<0);
  }
  cerca(punto(limite()).Tp,motorFord.parMax);
});
test("Se reproducen los diez nudos de la fuente genérica en unidades SI",()=>{
  const s=[0,.50,.60,.70,.80,.87,.92,.94,.96,.97];
  const K=[12.2938,12.8588,13.1452,13.6285,14.6163,16.2675,19.3503,22.1046,29.9986,50];
  const TR=[2.232,1.5462,1.4058,1.2746,1.1528,1.0732,1.0192,.9983,.9983,.9983];
  s.forEach((v,j)=>{
    const r=convertidor(100,100*v);
    cerca(100/Math.sqrt(r.bomba),K[j]);cerca(r.turbina/r.bomba,TR[j]);assert.ok(r.perdida>=0);
  });
});
test("El EPC alcanza los contactos sin tocar ni las ruedas ni el estado dinámico",()=>{
  for(const orden of ordenes){
    const a=montar(d,orden,config),u=entrada(orden),inicial=structuredClone(a.caps);
    a.segmento(.00005);
    const base=structuredClone({w:a.s.w,q:a.s.q,A:a.A});
    for(const p of [0,1,.32,.52,u.solenoides.EPC]){
      const m={...u,solenoides:{...u.solenoides,EPC:p}};
      a.aplicarEPC(p);
      assert.deepEqual(a.s.periferia.presiones,resolverCircuito(crearCircuito(),m).presiones);
      assert.deepEqual({w:a.s.w,q:a.s.q,A:a.A},base);
      for(const id of ["ofree","bfree"])assert.deepEqual(a.caps[id],inicial[id]);
      for(const [id,e] of Object.entries(a.s.periferia.elementos)){
        if(e.tipo==="rueda")continue;
        cerca(e.caras.reduce((z,c)=>z+c.max,0),a.caps[id].pos);
        cerca(e.caras.reduce((z,c)=>z-c.min,0),a.caps[id].neg);
      }
    }
    assert.deepEqual(a.caps,inicial);
    assert.equal(a.roces.filter(f=>f.tipo==="externa").length,1);
  }
});
test("El servo de baja y la banda intermedia responden con sus áreas y orientación",()=>{
  for(const [orden,id,k] of [["D1100","int","pos"],["R1000","low","neg"]]){
    const a=montar(d,orden,config);
    a.aplicarEPC(.32);const c=a.caps[id];a.aplicarEPC(.52);const b=a.caps[id];
    assert.ok(b.F>c.F&&b[k]>c[k]);cerca(b[k]/c[k],b.F/c.F);
    if(id==="low")cerca(b.F,b.fisica.aplicaN-b.fisica.oponeN);
  }
});
test("Una secuencia constante conserva hasta el último bit de la trayectoria",()=>{
  const cfg={...config,duracion:.004},muestras=[];
  const x=ensayo(d,"D1100",cfg,v=>muestras.push(structuredClone(v)));
  const programaEPC=[0,17,24].map(paso=>({paso,demanda:.32}));
  const {eventos,...y}=ensayo(d,"D1100",{...cfg,programaEPC},v=>assert.deepEqual(v,muestras.shift()));
  assert.equal(eventos.length,3);assert.equal(muestras.length,0);assert.deepEqual(x,y);
});
test("Se rechazan muestras corruptas, fuera de rango o fuera de orden",()=>{
  const a=montar(d,"R1000",config),inicial=structuredClone(a.caps);
  for(const v of [NaN,-.01,1.01,Infinity,null,"0.5"])assert.throws(()=>a.aplicarEPC(v));
  assert.deepEqual(a.caps,inicial);
  for(const v of [[2,1],[1,1],[-1],[.5],[1000]])assert.throws(()=>ensayo(d,"D1000",{...config,duracion:.005,
    programaEPC:v.map(paso=>({paso,demanda:.5}))}),/Programa EPC/);
});
