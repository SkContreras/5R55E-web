// Contraste independiente del equilibrio. Mantener todos los pasos de
// contacto desde el reposo sin inicializar con velocidades calculadas.
import {readFileSync,writeFileSync} from "node:fs";
import {Worker,parentPort,workerData} from "node:worker_threads";
import {leerBanco} from "./archivo.mjs";
import {banco,prepararBanco,dt} from "./mecanica.js";
import {ensayo} from "../src/ordenes.js";
function medir(d,id){
  const s=banco(d,{mando:ensayo(id),par:1,carga:.02});
  const filas=[],n=Math.round(.05/dt);
  for(let k=0;k<14;k++){
    const a=s.q[s.entrada],b=s.q[s.salida];
    s.avanzar(n);
    const de=s.q[s.entrada]-a,ds=s.q[s.salida]-b;
    filas.push([id,k*50,(k+1)*50,de,ds,ds?de/ds:null,s.w[s.entrada],s.w[s.salida],
      s.periferia.elementos.ofree.par,s.periferia.elementos.bfree.par,s.error].join(","));
  }
  console.log(id,filas.at(-1));
  return filas;
}
if(parentPort){
  const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
  parentPort.postMessage(workerData.map(id=>medir(d,id)));
}else{
  const ids=["D1","D2","D3","D4","D5","R"];
  const grupos=await Promise.all([0,1,2].map(i=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:ids.slice(2*i,2*i+2)});
    w.on("error",reject);w.on("message",resolve);
    w.on("exit",n=>{if(n)reject(Error("No terminó el ensayo "+i));});
  })));
  const cabecera="ensayo,inicio_ms,fin_ms,incremento_entrada_rad,incremento_salida_rad,relacion,entrada_final_rad_s,salida_final_rad_s,OD_final_Nm,baja_final_Nm,residuo_max_Nm";
  writeFileSync("docs/trenes-arranque.csv",[cabecera,...grupos.flat(2),""].join("\n"));
}
