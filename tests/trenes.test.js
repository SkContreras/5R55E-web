import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {prepararBanco,banco,dt} from "../trenes/mecanica.js";
import {proyectar} from "../trenes/proyeccion.js";

const leer=r=>readFileSync(r,"utf8");
const datos=prepararBanco(JSON.parse(leer("trenes.html").split('id="modelo">')[1].split("</script>")[0]));
const puentes=datos.enlaces.filter(e=>e.tipo==="sin bloqueo").map(e=>e.a+"-"+e.b);

test("Los ensayos distinguen holgura en reposo, cautividad y bloqueos internos de armado",()=>{
  for(const k of ["f","b"]){
    const {armado,pares}=datos[k];
    assert.equal(armado.pares.length,36);
    assert.ok(armado.pares.every(e=>e.reposo===0));
    assert.equal(armado.enlaces.length,6);
    assert.ok(armado.enlaces.every(e=>e.ciclo.length>0));
    assert.equal(pares.length,12);
    for(const e of pares){
      assert.equal(e.muestras.length,513);
      assert.ok(e.muestras.every(([a,b])=>a<b));
      assert.equal(e.caras.length,512);
    }
  }
  assert.equal(datos.rutas.length,232);
  assert.equal(datos.rutas.filter(r=>r.tipo==="radial"&&r.estado==="libre").length,72);
  assert.equal(datos.rutas.filter(r=>r.tipo==="perno en asiento"&&r.punto).length,12);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.punto).length,8);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.estado==="libre").length,48);
});
test("El proyector suelta la primera cara si otra es más restrictiva",()=>{
  const filas=[{b:-2,n:[2],impulso:0},{b:-1.5,n:[1],impulso:0}];
  const {x,activas}=proyectar(filas,[0]);
  assert.equal(x[0],1.5);
  assert.deepEqual(activas,[filas[1]]);
  assert.equal(filas[0].impulso,0);
});
test("Sin par no aparece giro. Con la holgura inicial tampoco hay arrastre instantáneo",()=>{
  const s=banco(datos,{puentes,par:0}).avanzar(20);
  assert.ok(s.ids.every(i=>s.w[i]===0));
  assert.equal(s.contactos.length,0);
  const t=banco(datos,{puentes}).avanzar();
  assert.ok(t.w[267]>0);
  assert.equal(t.w[266],0);
  assert.equal(t.w[228],0);
});
for(const modo of ["f","b"])test("Contacto en ambos sentidos y pérdida de transmisión al quitar los satélites · "+modo,()=>{
  const todos=datos[modo].partes.slice(2,-1).map(p=>p.id);
  const s=banco(datos,{modo}),recibidos=new Set();
  for(let i=0;i<240;i++){
    s.avanzar();
    for(const f of s.contactos){
      assert.ok(f.impulso>=0&&f.cerca&&f.punto);
      recibidos.add(f.a);
    }
  }
  assert.equal(recibidos.size,2);
  assert.ok(s.error<1e-8);
  assert.ok(s.energia>0&&s.trabajo>=s.energia);
  assert.ok(s.w[s.salida]*(modo==="f"?1:-1)>0);
  const otro=banco(datos,{modo,par:-1}).avanzar(240);
  assert.ok(s.w[s.salida]*otro.w[s.salida]<0);
  const menos=banco(datos,{modo,ausentes:todos.slice(0,1)}).avanzar(240);
  assert.equal(menos.dentados.length,10);
  assert.notEqual(menos.q[s.salida],s.q[s.salida]);
  const sin=banco(datos,{modo,ausentes:todos}).avanzar(240);
  assert.ok(sin.w[s.entrada]>0);
  assert.equal(sin.w[s.salida],0);
});
test("Un solo sistema de 31 piezas con juegos, apoyos y contactos de los tres trenes",()=>{
  const s=banco(datos,{puentes});
  assert.equal(s.ids.length,31);
  assert.equal(s.dentados.length,30);
  assert.equal(s.estrias.length,4);
  const apoyos=new Set(),estrias=new Set();
  for(let i=0;i<1200;i++){
    s.avanzar();
    for(const f of s.contactos){
      assert.ok(f.impulso>=0);
      if(f.c)apoyos.add(f.c);else estrias.add(f.a);
    }
    for(const {a,b,lo,hi} of s.estrias){
      const juego=s.q[a]-s.q[b];
      assert.ok(juego>=lo-1e-12&&juego<=hi+1e-12);
    }
  }
  assert.equal(apoyos.size,3);
  assert.equal(estrias.size,4);
  assert.ok(s.w[228]>0&&s.energia>0&&s.trabajo>=s.energia);
  assert.ok(s.error<1e-8);
  const abierto=banco(datos).avanzar(s.pasos);
  assert.ok(abierto.w[266]>0);
  assert.equal(abierto.w[274],0);
  assert.equal(abierto.w[228],0);
});
test("Medición independiente de triángulos en las poses de control",()=>{
  const filas=leer("docs/trenes-giro.csv").trim().split("\n").slice(1);
  assert.equal(filas.length,43*465+40*36);
  const tipos=new Set();
  for(const fila of filas){
    const [,n,ms,,,tipo,impulso,cruce,d]=fila.split(",");
    assert.ok(Math.abs(+ms-n*dt*1000)<1e-10);
    assert.equal(cruce,"0");
    if(+impulso>0){
      tipos.add(tipo);
      assert.ok(d!==""&&+d<=1e-4);
    }
  }
  assert.deepEqual(tipos,new Set(["diente","estría"]));
});
