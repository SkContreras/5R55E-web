import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {prepararBanco} from "../trenes/mecanica.js";
import {medir} from "./ensayo.js";
const [palanca,bits,escala,dir]=process.argv.slice(2);
if(!/^[01]{4}$/.test(bits)||!dir)throw Error("Indicar palanca, SSA…SSD, factor de juego y directorio");
const [SSA,SSB,SSC,SSD]=Array.from(bits,Number);
const mando={palanca,bombaPsi:350,temperaturaC:90,
  solenoides:{SSA,SSB,SSC,SSD,EPC:palanca==="R"?0.52:0.32,TCC:0}};
const d=prepararBanco(leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8")));
const serie=[];
mkdirSync(dir,{recursive:true});
const r=medir(d,mando,{holgura:Number(escala),registrar:p=>{
  serie.push(p);if(serie.length%25===0)console.log(p.ms,p.motorRPM,p.entrada,p.salida,p.variacion)
}});
writeFileSync(dir+"/"+palanca+bits+"-"+escala+".json",JSON.stringify({...r,serie}));
console.log(r.evento,r.pasos,r.relacion);
