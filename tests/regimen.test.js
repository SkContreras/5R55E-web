import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {motor,parMotor,aRPM,convertidor,motorFord} from "../regimen/motor.js";
import {medir,vigilancia,muestras} from "../regimen/ensayo.js";
import {comparar} from "../regimen/comparar.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {banco,dt,prepararBanco} from "../trenes/mecanica.js";
const cerca=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t, a+" vs "+b);
const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
const mando={palanca:"D",bombaPsi:350,temperaturaC:90,solenoides:{SSA:1,SSB:0,SSC:0,SSD:0,EPC:.32,TCC:0}};
test("Ventana completa, también en reversa, sin falsos ceros ni picos ocultos",()=>{
  assert.equal(muestras*dt,.1);
  for(const signo of [-1,1]){
    const v=vigilancia();
    for(let i=0;i<muestras;i++)assert.equal(v(signo*10),null);
    assert.equal(v(signo*10),0);
    assert.ok(v(signo*10.03)>.001);
    for(let i=0;i<muestras;i++)assert.ok(v(signo*10)>.001);
    assert.equal(v(signo*10),0);
    assert.equal(v(-signo*10),null);
    assert.equal(v(0),null);
  }
  const v=vigilancia(2);
  v(1);v(1.025,.5);v(1,1);assert.ok(v(1,2)>.001);assert.equal(v(1,3),0);
});
test("Curva del motor y forma dimensional del mapa hidrodinámico",()=>{
  cerca(parMotor(3000),motorFord.parMax);
  cerca(parMotor(5250)*5250/aRPM,motorFord.potencia);
  assert.throws(()=>parMotor(5251));
  cerca(convertidor(100,0).turbina,2.232*(100/12.2938)**2);
  for(let n=0;n<=1000;n++){
    const a=convertidor(200,.2*n);
    assert.ok(a.perdida>=0);
    cerca(a.bomba+a.estator,a.turbina);
    cerca(convertidor(400,.4*n).bomba,4*a.bomba);
  }
  assert.equal(convertidor(100,100).turbina,0);
  assert.throws(()=>convertidor(100,101));
});
test("Balance del impulsor y reacción del tren alteran el deslizamiento",()=>{
  const a=motor(),b=motor();
  for(let j=0;j<20;j++){
    const u=a.predecir(0,dt),v=b.predecir(50,dt);
    a.aceptar(u);b.aceptar(v);
    cerca(.3*(a.rpm/aRPM-u.w),dt*(u.motor-u.bomba));
  }
  assert.notEqual(a.rpm,b.rpm);
});
test("El juego afecta las 40 uniones sin cambiar inercias, presiones ni perfiles",()=>{
  const a=banco(d,{mando});
  assert.equal(a.estrias.length,40);
  for(const holgura of [.8,1.2]){
    const b=banco(d,{mando,holgura});
    assert.deepEqual(a.inercia,b.inercia);
    assert.deepEqual(a.periferia.presiones,b.periferia.presiones);
    assert.equal(b.dentados[0].pareja,a.dentados[0].pareja);
    a.estrias.forEach(({lo,hi},j)=>{
      const e=b.estrias[j];cerca(e.hi-e.lo,(hi-lo)*holgura);cerca(e.hi+e.lo,hi+lo);
    });
  }
  assert.deepEqual(banco(d,{mando}).estrias,a.estrias);
});
test("Un paso de par externo replica el paso original y admite subpasos físicos",()=>{
  const a=banco(d,{mando,par:1}), b=banco(d,{mando,par:0});
  a.avanzar(50); for(let i=0;i<50;i++)b.paso(1);
  assert.deepEqual(b.q,a.q);assert.deepEqual(b.w,a.w);
  b.paso(2,dt/2);assert.ok(b.error<1e-8);
});
test("Sin régimen no hay cociente, comparación ni marcha inferida",()=>{
  const r=medir(d,mando,{limiteS:.01});
  assert.equal(r.primeraSalidaMs,null);assert.equal(r.relacion,null);
  assert.equal(comparar(r).desv,null);
  assert.ok(r.energia.maxErrorEnergia<1e-8);
  assert.ok(r.energia.residuoMomento<1e-8);
  assert.throws(()=>medir(d,{...mando,marcha:1}));
  assert.throws(()=>medir(d,{...mando,solenoides:{...mando.solenoides,TCC:1}}));
});
test("La comparación no acepta un exceso de energía aunque el giro se estabilice",()=>{
  const r={mando,evento:"Estable",relacion:2.5,energia:{entradaNetaJ:5,cineticaJ:4},detalle:[{calor:1}]};
  assert.ok(comparar(r).estable);
  r.detalle[0].calor=1.5;
  assert.equal(comparar(r).excesoJ,.5);
  assert.equal(comparar(r).desv,null);
  assert.equal(comparar(r).estable,false);
});
