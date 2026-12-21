import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { banco, dt, perfil } from "../od/contacto.js";
import { plan, postura, clave } from "../od/montaje.js";
import { ejeOD, extremoOD, vueloOD } from "../src/porta-od.js";
import { abrir, preparar } from "../od/superficies.js";

const html=readFileSync("od.html","utf8");
const datos=preparar(JSON.parse(html.match(/<script type="application\/json" id="modelo">(.*?)<\/script>/s)[1]));
const todos=[266,267,271,268,269,270];
const rpm=w=>w*30/Math.PI;

test("15 parejas asentadas y bloqueos en los intentos axiales con pernos instalados",()=>{
  const {pares,enlaces}=datos.armado;
  assert.equal(pares.length,15);
  assert.equal(pares.filter(p=>p.reposo).length,0);
  assert.deepEqual(enlaces.map(e=>e.id),[268,269,270]);
  for(const e of enlaces)for(const otro of [266,267,271]){
    const p=pares.find(p=>p.id===Math.min(otro,e.id)&&p.fija===Math.max(otro,e.id));
    assert.ok(p.intentos.every(Boolean));
  }
});

test("cada puente de fundición alcanza material de ambas mejillas",()=>{
  const fundicion=datos.partes.find(p=>p.id===267).mallas
    .filter(m=>m.material==="cast").map(m=>{
      const v=abrir(m.vertices,Float32Array), ix=abrir(m.indices,Uint16Array);
      const xs=v.filter((_,i)=>i%3===0);
      return {v,ix,min:Math.min(...xs),max:Math.max(...xs)};
    });
  const puentes=fundicion.filter(m=>m.min<0&&m.max>0);
  const placas=fundicion.filter(m=>!puentes.includes(m));
  assert.equal(puentes.length,3);
  assert.equal(placas.length,2);
  for(const p of puentes){
    const centro=d=>p.v.filter((_,i)=>i%3===d).reduce((a,b)=>a+b,0)/(p.v.length/3);
    const y=centro(1),z=centro(2);
    // Rayo por el centro del puente contra la cara interior real, incluidos
    // los huecos de la placa. La caja envolvente por sí sola no basta.
    for(const {v,ix,min,max} of placas){
      const cara=min>0?min:max;
      assert.ok(p.min<cara&&p.max>cara);
      const lado=(a,b)=>(v[b+1]-v[a+1])*(z-v[a+2])-(v[b+2]-v[a+2])*(y-v[a+1]);
      let material=false;
      for(let i=0;i<ix.length;i+=3){
        const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
        if(v[a]!==cara||v[b]!==cara||v[c]!==cara)continue;
        const signos=[lado(a,b),lado(b,c),lado(c,a)];
        if(signos.every(s=>s>0)||signos.every(s=>s<0)){material=true;break;}
      }
      assert.ok(material,"Puente sin apoyo en una mejilla");
    }
  }
});

test("inventario, continuidad del recorrido y estacado después del centrado",()=>{
  const {etapas,radio,limite,espera}=plan(datos);
  assert.ok(espera>2*radio&&espera+radio<limite);
  const piezas=new Set(datos.partes.flatMap(p=>p.mallas.map(m=>clave(p.id,m.od))));
  assert.equal(piezas.size,15);
  const anterior={};
  for(const [i,e] of etapas.entries()){
    const {poses,formado}=postura(etapas,i,0);
    for(const [k,v] of Object.entries(anterior))assert.deepEqual(poses[k],v);
    for(const k of e.grupo)if(!(k in anterior)){
      assert.ok(Math.abs(poses[k].delta[0])>2*radio);
    }
    if(e.tipo==="perno"){
      assert.equal(formado,0);
      for(const prefijo of ["","A","B"])assert.deepEqual(poses[prefijo+e.id].delta,[0,0,0]);
    }
    if(e.tipo==="helice"){
      assert.equal(formado,1);
      assert.equal(Math.sign(e.giro),e.id===266?1:-1);
    }
    Object.assign(anterior,postura(etapas,i,1).poses);
  }
  assert.deepEqual(new Set(Object.keys(anterior)),piezas);
  for(const p of Object.values(anterior)){
    assert.equal(Math.hypot(...p.delta),0);
    assert.equal(Math.abs(p.angulo),0);
  }
});

test("el extremo equivalente conserva volumen y queda retenido a ambos lados",()=>{
  for(let i=0;i<=100;i++){
    const {alto,radio}=extremoOD(i/100);
    assert.ok(Math.abs(alto*radio**2-vueloOD*ejeOD.radio**2)<1e-18);
  }
  assert.ok(extremoOD(0).radio<ejeOD.radio+ejeOD.margenTaladro);
  assert.ok(extremoOD(1).radio>ejeOD.radio+ejeOD.margenTaladro);
  const rows=readFileSync("docs/od-montaje.csv","utf8").trim().split("\n").slice(1).map(r=>r.split(","));
  for(const id of [268,269,270])for(const lado of ["mas","menos"]){
    const estado=(nombre,f)=>rows.find(r=>r[1]==="P"+id+"_"+f&&r[3]===nombre+"_"+lado)?.[4];
    assert.equal(estado("extraccion",1),"cruce");
    assert.equal(estado("libre",0),"separado_o_apoyo");
  }
  for(const [i] of plan(datos).etapas.entries()){
    const pares=rows.filter(r=>+r[0]===i+1&&r[3]==="recorrido");
    assert.ok(pares.length&&pares.every(r=>r[4]==="separado_o_apoyo"));
  }
});

test("flancos en ambos sentidos y paso deducido de las mallas",()=>{
  assert.equal(datos.pares.length,6);
  for(const p of datos.pares){
    assert.equal(p.z,p.central===266?72:24);
    assert.equal(p.zp,25);
    for(const u of [0,-.1,.1,2*Math.PI,-2*Math.PI]){
      const [a,b]=perfil(p,u);
      assert.ok(a.angulo<b.angulo);
      if(!u)assert.ok(a.angulo<0&&b.angulo>0);
      assert.ok(a.punto.every(Number.isFinite)&&b.punto.every(Number.isFinite));
    }
  }
});

function ejecutar(ids,par=1,freno=.4,fijo=true,N=1000,h=dt){
  const sim=banco(datos,ids,fijo);
  let primero,corona,solar,fin,impulso=0,maxDefecto=0,trabajo=0,previo=sim.medir();
  for(let i=0;i<N;i++){
    sim.paso(par,freno,h);
    const a=sim.medir();
    if(a.enlaces.some(f=>f.par))primero??=a.tiempo;
    if(a.enlaces.some(f=>f.g===266&&f.par))corona??=a.tiempo;
    if(a.enlaces.some(f=>f.g===271&&f.par))solar??=a.tiempo;
    if(!corona)assert.equal(a.w[266],0);
    impulso+=h*(par+a.carga+a.reaccion);
    trabajo+=par*(a.q[267]-previo.q[267])+a.carga*(a.q[266]-previo.q[266]);
    maxDefecto=Math.max(maxDefecto,a.defecto,...a.enlaces.map(f=>-f.juego));
    assert.ok(Math.abs(impulso-a.momento)<1e-9,"Balance de momento angular");
    assert.ok(a.carga*a.w[266]<=1e-8,"El freno aporta potencia");
    previo=fin=a;
  }
  console.log({ids,par,freno,fijo,paso:h,primero,corona,primerSolar:solar,t:fin.tiempo,porta:rpm(fin.w[267]),salida:rpm(fin.w[266]),solar:rpm(fin.w[271]),maxDefecto,trabajo,energia:fin.energia});
  assert.ok(fin.energia<=trabajo+1e-8);
  assert.ok(maxDefecto<1e-7,"Interpenetración angular");
  return {...fin,primero,corona,solar};
}
test("sin excitación no se inventa una rotación",()=>{
  const a=ejecutar(todos,0,.4,true,20);
  assert.equal(a.energia,0);
  assert.equal(a.primero,undefined);
});
test("el par toma primero el juego y luego alcanza la corona en ambos sentidos",()=>{
  for(const signo of [1,-1]){
    const a=ejecutar(todos,signo);
    // Calcular cuándo el movimiento libre del porta invadiría un flanco.
    // No se presupone orden entre los dos engranes.
    const I=datos.masas[267].momento+Object.values(datos.masas).reduce((s,p)=>s+p.orbital,0);
    const libre=k=>{
      const u=-signo*dt**2*k*(k+1)/(2*I);
      return datos.pares.every(p=>{
        const [lo,hi]=perfil(p,u);
        return u>lo.angulo&&u<hi.angulo;
      });
    };
    const primero=Math.round(a.primero/dt);
    assert.ok(primero>1 && libre(primero-1) && !libre(primero));
    assert.equal(a.primero,Math.min(a.corona,a.solar));
    assert.ok(a.enlaces.some(f=>f.g===266&&f.par));
    assert.ok(a.w[266]*signo>0);
    assert.equal(a.w[271],0);
    // Willis sólo como contraste una vez que se han tomado ambos juegos.
    const avance=a.q[266]-a.q[267], retroceso=a.q[271]-a.q[267];
    const residuo=Math.abs(72*avance+24*retroceso);
    const cota=datos.pares.slice(0,2).reduce((s,p)=>s+25*Math.max(...p.muestras.map(m=>m[1]-m[0])),0);
    assert.ok(residuo<cota);
  }
});
test("retirada de satélites y de una vía de engrane sin órdenes de marcha",()=>{
  const base=ejecutar(todos);
  const dos=ejecutar(todos.slice(0,-1));
  assert.equal(dos.enlaces.length,4);
  assert.ok(dos.w[266]>0&&Math.abs(dos.w[266]-base.w[266])>1e-3);
  const sin=ejecutar(todos.slice(0,3));
  assert.ok(sin.w[267]>0);
  assert.equal(sin.w[266],0);
  assert.equal(sin.enlaces.length,0);
  const sinContacto=banco({...datos,pares:datos.pares.filter(p=>p.central!==266)});
  for(let i=0;i<500;i++)sinContacto.paso(1,0);
  assert.equal(sinContacto.medir().w[266],0);
});
test("liberar el solar, cambiar la carga y reducir el paso afectan el ensayo",()=>{
  const libre=ejecutar(todos,1,.4,false,400);
  assert.notEqual(libre.w[271],0);
  const inverso=ejecutar(todos,-1,.4,false,400);
  assert.ok(inverso.w[271]*libre.w[271]<0);
  assert.equal(libre.reaccion,0);
  const nominal=ejecutar(todos,1,.4,true,400);
  const sinFreno=ejecutar(todos,1,0,true,400);
  const mitad=ejecutar(todos,1,.4,true,800,dt/2);
  assert.ok(sinFreno.w[266]>nominal.w[266]);
  assert.ok(Math.abs(mitad.corona-nominal.corona)<=dt);
});
