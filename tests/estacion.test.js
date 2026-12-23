import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {observarRelacion,clasificar} from "../estacion/ventana.js";
import {medir,validar} from "../estacion/medir.js";
import {punto,dimensionar,levas} from "../estacion/demanda.js";
import {carretera,dinamometro} from "../estacion/carga.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {banco,prepararBanco,dt} from "../trenes/mecanica.js";
import {inerciaRanger} from "../trenes/vehiculo.js";
const cerca=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps, a+" vs "+b);
const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
const mando={palanca:"D",bombaPsi:350,temperaturaC:90,solenoides:{SSA:1,SSB:0,SSC:1,SSD:0,EPC:.32,TCC:0}};
test("Dos ejes acelerando dan una relación válida en exactamente 100 ms",()=>{
  for(const k of [1,2,4]){
    const v=observarRelacion(dt/k);
    for(let j=0;j<2000*k;j++)assert.equal(v(j,3*(j+1),j+1,false).primera,null);
    const fin=v(2000*k,3*(2000*k+1),2000*k+1,false);
    assert.deepEqual(fin.primera,{relacion:3,ms:100,variacion:0});
  }
});
test("Un patinamiento, una inversión o un cero exigen una ventana nueva",()=>{
  for(const fallo of [[2,1,true],[2,0,false],[2,-1,false],[0,1,false]]){
    const v=observarRelacion(dt);
    for(let j=0;j<=999;j++)v(j,2,1,false);
    assert.equal(v(1000,...fallo).primera,null);
    for(let j=1001;j<=3000;j++)assert.equal(v(j,2,1,false).primera,null);
    cerca(v(3001,2,1,false).primera.ms,150.05);
  }
});
test("Una ventana sin transmisión de par se excluye, un cero de par aislado se admite",()=>{
  const a=observarRelacion(dt),b=observarRelacion(dt);
  for(let i=0;i<2000;i++){a(i,2,1,false,false);b(i,2,1,false,i!==100);}
  assert.equal(a(2000,2,1,false,false).primera,null);
  assert.ok(b(2000,2,1,false,true).primera);
});
test("Un pico entre pasos y el umbral estricto invalidan los extremos iguales",()=>{
  const v=observarRelacion(dt);
  for(let j=0;j<2000;j++)v(j,1000,1,false);
  v(1999.5,1001,1,false);
  assert.equal(v(2000,1000,1,false).primera,null);
  assert.ok(v(4000,1000,1,false).primera);
});
test("Giro libre sin calor, retención, reposo y patinamiento disipativo se distinguen",()=>{
  const e={tipo:"rueda",sentido:1,caras:[{a:1,b:0,par:0}],deslizamiento:72};
  assert.deepEqual(clasificar(e,[0,72]),{estado:"libre",calorW:0});
  e.deslizamiento=0;assert.equal(clasificar(e,[0,0]).estado,"sinPar");
  e.caras[0].par=15;assert.deepEqual(clasificar(e,[0,0]),{estado:"sostiene",calorW:0});
  e.deslizamiento=-3;assert.deepEqual(clasificar(e,[0,-3]),{estado:"patina",calorW:45});
  e.caras[0].par=0;e.sentido=-1;assert.equal(clasificar(e,[0,-3]).estado,"libre");
});
test("El equilibrio del impulsor se obtiene por par y cada reacción se dimensiona por separado",()=>{
  const p=punto(0);cerca(p.Tp,p.parMotor);cerca(p.Tt,2.232*p.Tp);assert.equal(punto(.97),null);
  const q=dimensionar(d);
  cerca(q.directa.rueda385,q.directa.salida-1);
  cerca(q.sobremarcha.rueda385,q.directa.rueda385*72/96);
  assert.equal(q.intermedia.rueda385,0);
  assert.equal(q.sobremarcha.rueda273,0);
  const s=banco(d,{mando,par:0});
  for(const [id,g] of Object.entries(d.mandos.ruedas)){
    const c=s.periferia.elementos[id].pos;
    const f=levas(g,c,c,.1);cerca(f.linealMinima,50);
    assert.equal(f.n,id==="ofree"?24:26);
    assert.ok(f.capacidad<p.Tt);
  }
});
test("Carga de avance, pendiente y aire conservan unidades y sentido",()=>{
  const a=carretera(),b=carretera({pendiente:.1}),c=carretera({pendiente:-.1});
  cerca(a.inercia,inerciaRanger);cerca(a.rampa,0);cerca(b.rampa,-c.rampa);
  cerca(b.rampa/b.rodadura,.1/b.crr);assert.ok(a.aerodinamica>0);
  assert.throws(()=>carretera({crr:-1}));
  const s=banco(d,{mando,entorno:a,inerciaCarga:a.inercia,metodo:"secante",par:0});
  s.paso(0);assert.equal(s.w[s.salida],0);
});
test("Salida fija positiva y en reposo, con su trabajo contabilizado en el balance",()=>{
  for(const fija of [0,5]){
    const a=medir(d,mando,{entorno:dinamometro(fija),limite:.001});
    assert.equal(a.desenlace,"límite de tiempo");cerca(a.fin.ws,fija);
    assert.equal(a.resultado,null);
    cerca(Object.values(a.exterior).reduce((x,y)=>x+y),a.fin.trabajo);
    assert.ok(a.maxExceso<=1e-6);
    if(fija===0)assert.equal(a.fin.instantanea,null);else assert.ok(a.exterior.dinamometro>0);
  }
});
test("Aceleración con pendiente y trabajo de rodadura en un solo balance",()=>{
  const a=medir(d,mando,{entorno:carretera({pendiente:-.05}),limite:.002});
  assert.equal(a.desenlace,"límite de tiempo");assert.ok(a.fin.ws>0);
  assert.ok(a.exterior.pendiente>0&&a.exterior.rodadura<0&&a.exterior.aire<0);
  cerca(Object.values(a.exterior).reduce((x,y)=>x+y),a.fin.trabajo);
  assert.equal(a.resultado,null);
});
test("La secante se comprueba en las caras activas. Ningún impulso dental crea trabajo",()=>{
  const s=banco(d,{mando,metodo:"secante",par:0,inerciaTurbina:.1,inerciaCarga:inerciaRanger});
  let contactos=0;
  for(let i=0;i<500;i++){
    s.paso(100);
    for(const f of s.contactos)if(f.tipo==="diente"){
      const w=f.J.reduce((x,[k,j])=>x+s.w[k]*j,0)*f.impulso;
      assert.ok(w<=1e-8);cerca(w,-f.impulso*f.b,1e-8);contactos++;
    }
  }
  assert.ok(contactos>0);assert.ok(s.error<1e-7);
});
test("La entrada sólo admite las señales de la etapa, sin TCC ni marcha solicitada",()=>{
  validar(mando);
  assert.throws(()=>validar({...mando,marcha:1}));
  assert.throws(()=>validar({...mando,solenoides:{...mando.solenoides,SSA:0}}));
  assert.throws(()=>validar({...mando,solenoides:{...mando.solenoides,TCC:1}}));
  assert.throws(()=>validar({...mando,palanca:"R"}));
});
