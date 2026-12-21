import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { banco, dt, perfil } from "../od/contacto.js";
import { preparar } from "../od/superficies.js";

const html=readFileSync("od.html","utf8");
const datos=preparar(JSON.parse(html.match(/<script type="application\/json" id="modelo">(.*?)<\/script>/s)[1]));
const todos=[266,267,271,268,269,270];
const rpm=w=>w*30/Math.PI;

test("15 parejas asentadas y tres obstrucciones de montaje reproducibles",()=>{
  const {pares,enlaces}=datos.armado;
  assert.equal(pares.length,15);
  assert.equal(pares.filter(p=>p.reposo).length,0);
  for (const e of enlaces) {
    assert.deepEqual(e.ciclo[0],e.ciclo.at(-1));
    const [x,y,z]=e.centro;
    let intersecciones=0;
    for(let i=1;i<e.ciclo.length;i++){
      const [a,b,c]=e.ciclo[i-1], [d,f,g]=e.ciclo[i];
      if((a>x)===(d>x))continue;
      const t=(x-a)/(d-a);
      if(Math.hypot(b+t*(f-b)-y,c+t*(g-c)-z)<e.radio)intersecciones++;
    }
    assert.equal(intersecciones%2,1);
    for(const otro of [266,267,271]){
      const p=pares.find(p=>p.id===Math.min(otro,e.id)&&p.fija===Math.max(otro,e.id));
      assert.ok(p.intentos.every(Boolean));
    }
  }
  assert.equal(enlaces.length,3);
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
  console.log({ids,par,freno,fijo,paso:h,primero,corona,solar,t:fin.tiempo,porta:rpm(fin.w[267]),salida:rpm(fin.w[266]),solar:rpm(fin.w[271]),maxDefecto,trabajo,energia:fin.energia});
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
  assert.equal(libre.reaccion,0);
  const nominal=ejecutar(todos,1,.4,true,400);
  const sinFreno=ejecutar(todos,1,0,true,400);
  const mitad=ejecutar(todos,1,.4,true,800,dt/2);
  assert.ok(sinFreno.w[266]>nominal.w[266]);
  assert.ok(Math.abs(mitad.corona-nominal.corona)<=dt);
});
