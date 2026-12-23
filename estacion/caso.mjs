// Ejemplo: node estacion/caso.mjs 1010 1 salida --pendiente=0.04
import {readFileSync,writeFileSync,mkdirSync,openSync,writeSync,closeSync} from "node:fs";
import {join} from "node:path";
import {gzipSync} from "node:zlib";
import {leerBanco} from "../trenes/archivo.mjs";
import {prepararBanco} from "../trenes/mecanica.js";
import {medir,validar} from "./medir.js";
import {carretera,dinamometro} from "./carga.js";
const [bits,juego,dir,...opciones]=process.argv.slice(2);
if(!/^[01]{4}$/.test(bits)||!dir||![.8,1,1.2].includes(Number(juego)))throw Error("Indicar señales, holgura y directorio");
const [SSA,SSB,SSC,SSD]=Array.from(bits,Number);
const mando={palanca:"D",solenoides:{SSA,SSB,SSC,SSD,EPC:.32,TCC:0},bombaPsi:350,temperaturaC:90};
validar(mando);
const o={};
for(const arg of opciones){
  const [k,val,...mas]=arg.split("=");
  if(!["--fija","--pendiente","--limite","--paso-ms"].includes(k)||mas.length||!val||
    !Number.isFinite(Number(val))||Object.hasOwn(o,k))throw Error("Opción inválida");
  o[k]=Number(val);
}
if(o["--fija"]!=null&&o["--pendiente"]!=null)throw Error("Elegir carretera o dinamómetro");
const entorno=o["--fija"]==null?carretera({pendiente:o["--pendiente"]}):dinamometro(o["--fija"]);
const d=prepararBanco(leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8")));
mkdirSync(dir,{recursive:true});
const ruta=join(dir,"D"+bits+"-"+Number(juego));
const fd=openSync(ruta+".csv.gz","wx");
let buffer="ms,rpm_motor,wt_rad_s,ws_rad_s,cociente_instantaneo,variacion_limpia,Tt_Nm,273_estado,273_Nm,273_dw,273_W,385_estado,385_Nm,385_dw,385_W,patinan,saldo_J,par_banco_Nm\n";
function vaciar(){if(buffer)writeSync(fd,gzipSync(buffer));buffer="";}
function registrar(r){
  const a=r.estados.ofree,b=r.estados.bfree;
  buffer+=[r.ms,r.rpm,r.wt,r.ws,r.instantanea,r.variacion,r.Tt,a.estado,a.Nm,a.dw,a.W,
    b.estado,b.Nm,b.dw,b.W,r.patinan.join("|"),r.exceso,r.parBanco].join(",")+"\n";
  if(buffer.length>=512*1024)vaciar();
}
try{
  const res=medir(d,mando,{holgura:Number(juego),entorno,h:(o["--paso-ms"]??.05)/1000,
    limite:o["--limite"],registrar});
  writeFileSync(ruta+".json",JSON.stringify(res,null,2)+"\n",{flag:"wx"});
  console.log(ruta,res.desenlace,res.fin?.ms,res.resultado,res.fin?.exceso);
  if(!["fin de curva","límite de tiempo","relación válida"].includes(res.desenlace))process.exitCode=2;
}finally{vaciar();closeSync(fd);}
