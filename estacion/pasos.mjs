// Sólo señal D 1010. Repite el montaje original de la etapa 2 sin la carga de carretera.
import {readFileSync} from "node:fs";
import {banco,prepararBanco,dt} from "../trenes/mecanica.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {inerciaRanger} from "../trenes/vehiculo.js";
import {motor,motorFord} from "../regimen/motor.js";
const n=Number(process.argv[2]), metodo=process.argv[3]??"original";
if(![1,2,4].includes(n)||!["original","secante"].includes(metodo))throw Error("Argumentos del barrido");
const d=prepararBanco(leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8")));
const m=motor(), h=dt/n;
const s=banco(d,{mando:{palanca:"D",bombaPsi:350,temperaturaC:90,solenoides:{SSA:1,SSB:0,SSC:1,SSD:0,EPC:.32,TCC:0}},holgura:1,inerciaCarga:inerciaRanger,inerciaTurbina:.1,par:0,metodo});
const trabajo={diente:0,'estría':0,'fricción':0},porPar={},prev=s.w.slice();
let discreta=0,total=0,extrema=0,primero=null,divisiones=0,pico=-Infinity,tiempo=0,maxPaso=0;
function paso(delta){
 prev.set(s.w);
 const v0=s.energia,W0=s.trabajo,c=m.predecir(s.w[s.entrada],delta);
 try{s.paso(c.turbina,delta);}catch(e){
   if(!e.message.startsWith("El contacto no convergió")||delta<=h/4096)throw e;
   divisiones++;paso(delta/2);paso(delta/2);return;
 }
 tiempo+=delta/h;m.aceptar(c);
 let neto=0,numerico=0,trabD=0;
 for(const r of s.rotores)numerico+=s.inercia[r]*(s.w[r]-prev[r])**2/2;
 discreta+=numerico;
 for(const f of s.contactos){
   let u=0;for(const [k,j] of f.J)u+=j*s.w[k];
   const w=u*f.impulso,k=f.a+'-'+f.z;
   neto+=w;trabajo[f.tipo]+=w;
   if(f.tipo==='diente'){porPar[k]=(porPar[k]||0)+w;trabD+=w;}
 }
 const error=s.energia-v0+numerico-(s.trabajo-W0)-neto;
 extrema=Math.max(extrema,Math.abs(error));total+=error;
 const Q=Object.values(s.periferia.elementos).reduce((a,e)=>a+e.calor,0);
 const extra=s.energia+Q-s.trabajo;
 pico=Math.max(pico,extra);maxPaso=Math.max(maxPaso,trabD);
 if(extra>1e-6)primero??=tiempo*h*1000;
 if(tiempo%(n*1000)===0||m.rpm>motorFord.nominalRPM||tiempo===28773*n){
   console.log(JSON.stringify({metodo,h_ms:h*1000,tiempo_ms:tiempo*h*1000,pasos:s.pasos,divisiones,rpm:m.rpm,W:s.trabajo,E:s.energia,Q,extra,primero,pico,maxPaso,trabajo,discreta,total,extrema,porPar}));
 }
}
for(let i=1;i<=120/h && m.rpm<=motorFord.nominalRPM;i++)paso(h);
