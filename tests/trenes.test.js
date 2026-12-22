import {perfiles} from "./perfiles-trenes.mjs";
import {continuidad} from "../trenes/medicion.mjs";
import {comprobarMejillas} from "./mejillas.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {prepararBanco,banco,dt} from "../trenes/mecanica.js";
import {proyectar} from "../trenes/proyeccion.js";

const leer=r=>readFileSync(r,"utf8");
const datos=prepararBanco(JSON.parse(leer("trenes.html").split('id="modelo">')[1].split("</script>")[0]));

test("Mismos 21 dentados, centros, hélices y contactos que en ddd87b4",()=>{
  const original=leer("docs/trenes-perfiles.csv");
  assert.equal(original.trim().split("\n").length,22);
  assert.equal(perfiles(leer("trenes.html")),original);
});
test("El solar requiere continuidad de ambos contornos en los tres ejes",()=>{
  const {o,f,b,ejes}=datos;
  const geo={o,f,b,ejes:structuredClone(ejes)};
  const cuello=geo.ejes.partes.find(p=>p.id===371);
  for(const id of [367,381]){
    const {a,b,tipo,...medida}=datos.enlaces.find(e=>e.a===id&&e.b===371);
    assert.deepEqual(continuidad(geo,a,b),medida);
    for(const j of [0,1,2]){
      const previo=cuello.centro[j];
      cuello.centro[j]+=1;
      assert.throws(()=>continuidad(geo,a,b),/Partición discontinua/);
      cuello.centro[j]=previo;
    }
  }
  delete cuello.mallas.find(m=>m.cuerpo).cuerpo;
  assert.equal(continuidad(geo,367,371),null);
  assert.equal(continuidad(geo,381,371),null);
});
test("Los seis nervios de cada jaula se apoyan en ambas mejillas",()=>{
  for(const k of ["f","b"])comprobarMejillas(datos[k].partes[1],6);
});
test("Los ensayos distinguen holgura en reposo, cautividad y bloqueos internos de armado",()=>{
  for(const k of ["f","b"]){
    const {armado,pares}=datos[k];
    assert.equal(armado.pares.length,36);
    assert.ok(armado.pares.every(e=>e.reposo===0));
    assert.equal(armado.enlaces.length,6);
    // La prueba anterior construía un ciclo de material por las
    // penetraciones perno-jaula. Si hay holgura, la red queda abierta.
    // Comprobar la retención de cada perno en ambas direcciones.
    for(const {id,ciclo} of armado.enlaces){
      assert.equal(ciclo.length,0);
      const r=datos.rutas.filter(e=>e.tipo==="extracción con topes"&&e.a==="E"+id);
      assert.deepEqual(r.map(e=>Math.sign(e.d[0])),[-1,1]);
      assert.ok(r.every(e=>e.estado==="cruce"&&e.punto));
      assert.ok(datos.rutas.some(e=>e.a===id&&e.tipo==="radial con perno"&&e.punto));
    }
    assert.equal(pares.length,12);
    for(const e of pares){
      assert.equal(e.muestras.length,513);
      assert.ok(e.muestras.every(([a,b])=>a<b));
      assert.equal(e.caras.length,512);
    }
  }
  assert.equal(datos.rutas.length,256);
  assert.equal(datos.rutas.filter(r=>r.tipo==="radial"&&r.estado==="libre").length,72);
  assert.equal(datos.rutas.filter(r=>r.tipo==="perno en asiento"&&r.estado==="libre").length,12);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.punto).length,2);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.estado==="libre").length,54);
  assert.equal(datos.rutas.filter(r=>r.tipo==="extracción con topes"&&r.punto).length,24);
  assert.equal(datos.rutas.filter(r=>r.tipo==="radial con perno"&&r.punto).length,12);
  assert.equal(datos.rutas.filter(r=>r.tipo==="arandelas"&&r.punto).length,6);
});
test("Los dos portas se arman por etapas y después se unen los tres conjuntos",()=>{
  assert.equal(datos.etapas.length,73);
  assert.ok(datos.etapas.every((e,i)=>e.numero===i+1&&e.total>0&&!e.fallos.length));
  assert.equal(datos.etapas.reduce((s,e)=>s+e.total,0),1118);
  const csv=leer("docs/trenes-secuencia.csv").trim().split("\n").slice(1);
  assert.equal(csv.length,1118);
  assert.ok(csv.every(f=>f.split(",")[12]==="libre"));
  for(const k of ["f","b"])for(const {id} of datos[k].partes.slice(2,-1)){
    const etapas=datos.etapas.filter(e=>e.k===k&&e.moviles[0].toString().endsWith(String(id)));
    assert.deepEqual(etapas.map(e=>e.moviles[0]),[id,"A"+id,"A"+id,"V"+id,"T"+id]);
    assert.deepEqual(etapas[1].hasta,etapas[2].desde);
    assert.ok(etapas[3].fijas.includes("A"+id));
    assert.ok(!etapas[4].fijas.includes("V"+id));
  }
  const ultima=datos.etapas.at(-1);
  assert.deepEqual(new Set([...ultima.moviles,...ultima.fijas]),new Set(banco(datos).ids));
  assert.deepEqual(datos.etapas.find(e=>e.solidarias.length).solidarias,[382]);
});
test("El proyector suelta la primera cara si otra es más restrictiva",()=>{
  const filas=[{b:-2,n:[2],impulso:0},{b:-1.5,n:[1],impulso:0}];
  const {x,activas}=proyectar(filas,[0]);
  assert.equal(x[0],1.5);
  assert.deepEqual(activas,[filas[1]]);
  assert.equal(filas[0].impulso,0);
});
test("Sin par no aparece giro. Con la holgura inicial tampoco hay arrastre instantáneo",()=>{
  const s=banco(datos,{par:0}).avanzar(20);
  assert.ok(s.ids.every(i=>s.w[i]===0));
  assert.equal(s.contactos.length,0);
  const t=banco(datos).avanzar();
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
  const s=banco(datos);
  assert.equal(s.ids.length,31);
  assert.equal(s.dentados.length,30);
  assert.equal(s.estrias.length,7);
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
  assert.equal(estrias.size,7);
  assert.ok(s.w[228]>0&&s.energia>0&&s.trabajo>=s.energia);
  assert.ok(s.error<1e-8);
  assert.equal(s.grupo[367],s.grupo[371]);
  assert.equal(s.grupo[381],s.grupo[371]);
  assert.ok(datos.enlaces.every(e=>e.tipo==="flancos"||
    e.tipo==="sección"&&e.cuerpo==="7D063-doble"&&e.nodos===44&&e.error_mm<1e-5));
  for(const {a,b} of s.estrias)assert.notEqual(s.grupo[a],s.grupo[b]);
  const abierto=banco(datos,{ausentes:[268,269,270]}).avanzar(s.pasos);
  assert.ok(abierto.w[267]>0);
  assert.equal(abierto.w[266],0);
  assert.equal(abierto.w[228],0);
});
test("Medición independiente de triángulos en las poses de control",()=>{
  const filas=leer("docs/trenes-giro.csv").trim().split("\n").slice(1);
  assert.equal(filas.length,37*465+6*378+40*36);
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
