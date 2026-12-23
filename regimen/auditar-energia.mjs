import {readFileSync} from 'node:fs';
import {banco,prepararBanco,dt} from "../trenes/mecanica.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {inerciaRanger} from "../trenes/vehiculo.js";
import {motor,motorFord} from "./motor.js";
// Registro independiente del caso nominal D / 1010. Se corre desde la raíz.
// No modifica el banco ni consulta relaciones de referencia.
const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
const m=motor();
const s=banco(d,{mando:{palanca:"D",bombaPsi:350,temperaturaC:90,solenoides:{SSA:1,SSB:0,SSC:1,SSD:0,EPC:.32,TCC:0}},holgura:1,inerciaCarga:inerciaRanger,inerciaTurbina:.1,par:0});
const trabajo={diente:0,'estría':0,'fricción':0},porPar={},donde={},prev=s.w.slice();
let discreta=0, total=0, extrema=0,primero=false;
for(let i=1; i<=120/dt && m.rpm<=motorFord.nominalRPM; i++){
 prev.set(s.w);
 const v0=s.energia, W0=s.trabajo;
 const c=m.predecir(s.w[s.entrada],dt);
 s.paso(c.turbina);m.aceptar(c);
 let neto=0,numerico=0;
 for(const r of s.rotores)numerico+=s.inercia[r]*(s.w[r]-prev[r])**2/2;
 discreta+=numerico;
 for(const f of s.contactos){
   let u=0;for(const [k,j] of f.J)u+=j*s.w[k];
   const w=u*f.impulso,k=f.a+'-'+f.z;
   neto+=w;trabajo[f.tipo]+=w;
   if(f.tipo==='diente'){
    porPar[k]=(porPar[k]||0)+w;
    if(w>(donde[k]?.w??0))donde[k]={i,w};
   }
 }
 // ΔE + ½ Σ I Δω² = ΔW + Σ λ J ω_final, con impulsos λ en N·m·s.
 const error=s.energia-v0+numerico-(s.trabajo-W0)-neto;
 extrema=Math.max(extrema,Math.abs(error));
 total+=error;
 const Q=Object.values(s.periferia.elementos).reduce((a,e)=>a+e.calor,0);
 if((!primero&&s.energia+Q>s.trabajo)||i%2000===0||m.rpm>motorFord.nominalRPM) {
   if(s.energia+Q>s.trabajo)primero=true;
   console.log(JSON.stringify({i,W:s.trabajo,E:s.energia,Q,extra:s.energia+Q-s.trabajo,trabajo,discreta,total,extrema,porPar,donde}));
 }
}
