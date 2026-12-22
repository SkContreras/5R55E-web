// El integrador sólo recibe señales y las condiciones del ensayo.
// Usar la misma ventana para todas las marchas, incluso antes de transmitir par.
import {readFileSync,writeFileSync} from "node:fs";
import {Worker,parentPort,workerData} from "node:worker_threads";
import {leerBanco} from "./archivo.mjs";
import {banco,prepararBanco,dt} from "./mecanica.js";
import {ensayo} from "../src/ordenes.js";
import {inerciaRanger} from "./vehiculo.js";

const cabecera=["ensayo","inicio_ms","fin_ms","incremento_entrada_rad","incremento_salida_rad",
  "relacion","entrada_final_rad_s","salida_final_rad_s","OD_final_Nm","baja_final_Nm","residuo_max_Nm",
  "intermedia_final_Nm","OD_medio_Nm","baja_medio_Nm","intermedia_medio_Nm","inercia_externa_kg_m2",
  "trabajo_neto_J","energia_total_J","energia_externa_J","primer_par_OD_ms","primer_par_baja_ms",
  "primer_par_intermedia_ms","primer_par_salida_ms","par_salida_medio_Nm","calor_J","asiento_entrada_rad","reaccion_previa_Nm"];
function medir(d,id,inerciaCarga,precarga){
  const s=banco(d,{mando:ensayo(id),par:1,carga:.02,inerciaCarga,precarga});
  if(precarga&&!s.apoyoInicial)throw Error(id+" sin equilibrio antes de soltar el freno");
  const posicion=s.q[s.entrada];
  const filas=[],n=Math.round(.05/dt);
  const {ofree,bfree,int}=s.periferia.elementos;
  const elementos=[ofree,bfree,int],primero=[null,null,null,null];
  for(let k=0;k<14;k++){
    const a=s.q[s.entrada],b=s.q[s.salida],suma=[0,0,0];
    let impulso=0;
    for(let j=0;j<n;j++){
      s.avanzar();
      for(const [i,e] of elementos.entries()){
        suma[i]+=e.par;
        if(e.par!==0)primero[i]??=s.pasos*(dt*1000);
      }
      for(const f of s.contactos)if(f.a===s.salida||f.z===s.salida){
        primero[3]??=s.pasos*(dt*1000);
        impulso+=(f.a===s.salida?1:-1)*f.J[0][1]*f.impulso;
      }
    }
    const de=s.q[s.entrada]-a,ds=s.q[s.salida]-b;
    const calor=Object.values(s.periferia.elementos).reduce((sum,e)=>sum+e.calor,0);
    filas.push([id,k*50,(k+1)*50,de,ds,ds?de/ds:null,s.w[s.entrada],s.w[s.salida],
      ofree.par,bfree.par,s.error,int.par,...suma.map(t=>t/n),inerciaCarga,s.trabajo,s.energia,
      inerciaCarga*s.w[s.salida]**2/2,...primero,impulso/(n*dt),calor,posicion,s.apoyoInicial?.reaccion].join(","));
  }
  console.log(id,filas.at(-1));
  return filas;
}
if(parentPort){
  const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
  parentPort.postMessage(workerData.ids.map(id=>medir(d,id,workerData.inercia,workerData.precarga)));
}else{
  const ids=["D1","D2","D3","D4","D5","R"];
  const libre=process.argv.includes("--sin-vehiculo");
  const precarga=process.argv.includes("--freno");
  if(libre&&precarga)throw Error("Seleccionar un solo montaje");
  const grupos=await Promise.all([0,1,2].map(i=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:{ids:ids.slice(2*i,2*i+2),precarga,inercia:libre?0:inerciaRanger}});
    w.on("error",reject);w.on("message",resolve);
    w.on("exit",n=>{if(n)reject(Error("No terminó el ensayo "+i));});
  })));
  const ruta=precarga?"docs/trenes-arranque-freno.csv":libre?"docs/trenes-arranque.csv":"docs/trenes-arranque-ranger.csv";
  writeFileSync(ruta,[cabecera.join(","),...grupos.flat(2),""].join("\n"));
}
