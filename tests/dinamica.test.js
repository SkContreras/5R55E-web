import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {banco,prepararBanco,dt} from "../trenes/mecanica.js";
import {ranger,reflejar,inerciaRanger} from "../trenes/vehiculo.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {ensayo} from "../src/ordenes.js";

const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
const iniciar=(id,op={})=>banco(d,{mando:ensayo(id),inerciaCarga:inerciaRanger,precarga:true,...op});
const cerca=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,"Diferencia: "+a+" / "+b);
const leer=nombre=>{
  const [cabecera,...filas]=readFileSync("docs/trenes-arranque"+nombre+".csv","utf8")
    .trim().split("\n").map(f=>f.split(","));
  return filas.map(f=>Object.fromEntries(cabecera.map((k,i)=>[k,f[i]])));
};
test("La masa externa sólo cambia la inercia de 228 y conserva la energía de traslación",()=>{
  const a=iniciar("D1",{precarga:false}),b=iniciar("D1",{inerciaCarga:0,precarga:false});
  for(const i of a.rotores)cerca(a.inercia[i]-b.inercia[i],i===228?inerciaRanger:0);
  for(const w of [-5,0,3]){
    const v=w*(.225*.70+15*.0254/2)/3.55;
    cerca(inerciaRanger*w*w/2,(3750*.45359237)*v*v/2);
  }
  cerca(reflejar({...ranger,diferencial:2*ranger.diferencial}),inerciaRanger/4);
  for(const v of [NaN,Infinity,-1])assert.throws(()=>iniciar("D1",{inerciaCarga:v}));
  assert.throws(()=>reflejar({...ranger,diferencial:0}));
});
test("La precarga toma el juego por equilibrio de fuerzas y desaparece en el primer paso",()=>{
  for(const id of ["D1","D2","D3","D4","D5","R"]){
    const s=iniciar(id);
    assert.ok(s.apoyoInicial,id+" "+s.errorAsiento);
    assert.ok(s.apoyoInicial.residuo<1e-8);
    assert.equal(s.pasos,0);assert.equal(s.trabajo,0);assert.equal(s.energia,0);
    assert.ok(s.w.every(w=>w===0));assert.ok(s.q[s.entrada]>0);
    cerca(s.q[s.salida],0);
    for(const e of s.estrias){
      const x=s.q[e.a]-s.q[e.b];
      assert.ok(x>=e.lo-1e-10&&x<=e.hi+1e-10);
    }
    for(let i=0;i<10;i++){
      s.avanzar();
      assert.ok(!s.contactos.some(f=>f.tipo==="soporte"));
      assert.ok(s.trabajo>=s.energia-1e-12);
    }
    assert.ok(s.error<1e-8);
    assert.equal(Math.sign(s.w[s.salida]),id==="R"?-1:1);
  }
});
test("No se inventa reacción sin empuje, sin fricción, en neutral ni con la rueda trasera ausente",()=>{
  for(const [id,op] of [["D1",{par:0}],["N",{}],["P",{}],["D3",{mu:0}],["D2",{ausentes:[385]}]]){
    const s=iniciar(id,op);
    assert.equal(s.apoyoInicial,null);
    assert.ok(s.q.every(x=>x===0)&&s.w.every(x=>x===0));
  }
});
test("Con el mismo mando la aceleración responde al par y a la masa externa",()=>{
  const medir=op=>iniciar("D1",op).avanzar(10).w[228];
  const w=medir({});
  assert.ok(w>0);
  assert.ok(medir({par:10})>w);
  assert.ok(medir({inerciaCarga:2*inerciaRanger})<w);
  assert.equal(medir({par:0}),0);
});
test("Las 252 observaciones conservan giro, balance de energía e impulso de salida",()=>{
  const montajes=["","-ranger","-freno"];
  const i0=iniciar("D1",{precarga:false,inerciaCarga:0}).inercia[228];
  for(const nombre of montajes){
    const medidas=leer(nombre);
    assert.equal(medidas.length,84);
    for(const id of ["D1","D2","D3","D4","D5","R"]){
      const serie=medidas.filter(f=>f.ensayo===id);
      assert.equal(serie.length,14);
      let previa=0;
      for(const [j,f] of serie.entries()){
        const salida=+f.salida_final_rad_s,dq=+f.incremento_salida_rad,I=+f.inercia_externa_kg_m2;
        assert.equal(+f.inicio_ms,j*50);assert.equal(+f.fin_ms,(j+1)*50);
        cerca(I,nombre?inerciaRanger:0);
        if(dq)cerca(+f.relacion,+f.incremento_entrada_rad/dq);
        else assert.equal(f.relacion,"");
        cerca(+f.energia_externa_J,I*salida*salida/2);
        assert.ok(+f.energia_total_J>=+f.energia_externa_J);
        assert.ok(+f.trabajo_neto_J+1e-9>=+f.energia_total_J + +f.calor_J);
        assert.ok(+f.residuo_max_Nm<1e-8);
        cerca((i0+I)*(salida-previa)+.02*dq,.05*f.par_salida_medio_Nm,1e-8);
        previa=salida;
      }
      if(nombre==="-freno")assert.equal(+serie[0].primer_par_salida_ms,dt*1000);
      else assert.equal(serie[0].relacion,"");
    }
  }
});
test("La reacción necesaria aparece al cargar la flecha y el arranque reproduce las tres primeras series",()=>{
  const vehiculo=leer("-ranger"),libre=leer(""),freno=leer("-freno");
  for(const id of ["D1","D2","D3"]){
    const pieza=id==="D3"?"intermedia_medio_Nm":"baja_medio_Nm";
    const fin=f=>f.ensayo===id&&+f.fin_ms===700;
    assert.ok(Math.abs(+vehiculo.find(fin)[pieza])>Math.abs(+libre.find(fin)[pieza]));
    const s=iniciar(id),a=s.q[267],b=s.q[228];
    s.avanzar(Math.round(.05/dt));
    const f=freno.find(f=>f.ensayo===id);
    cerca(s.q[267]-a,+f.incremento_entrada_rad);
    cerca(s.q[228]-b,+f.incremento_salida_rad);
    cerca(s.apoyoInicial.reaccion,+f.reaccion_previa_Nm);
  }
});
