import {ensayo,entrada,ordenes} from "../hertz/banco.js";
import {variante} from "../diagnostico/servo.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {readFileSync,writeFileSync,createWriteStream,mkdirSync} from "node:fs";
import {createGzip} from "node:zlib";
import {pipeline} from "node:stream/promises";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const [dir,orden,modo]=process.argv.slice(2);
if(!dir||!ordenes.includes(orden)||!["ideal","hertz"].includes(modo))throw Error("Indicar directorio, señales y modo");
const a=entrada(orden).solenoides.EPC,b=entrada(orden[0]==="D"?"R1000":"D1000").solenoides.EPC;
const h=.00005;
const programaEPC=[a,b,a].map((demanda,i)=>({paso:Math.round(.1*i/h),demanda}));
mkdirSync(dir,{recursive:true});
const base=dir+"/"+orden+"_"+modo;
const zip=createGzip({level:2});
const cierre=pipeline(zip,createWriteStream(base+".csv.gz"));
zip.write("modelo,orden,carga_pct,anclaje,alfa,mu,t_s,h_s,wt0,ws0,wt,ws,rpm,Tt,patina,transmite,M273,dw273,Q273,estado273,M385,dw385,Q385,estado385,Mint,dwINT,Qint,Mod,Mfwd,Mdirect,Mlow,E,Q,W,choques,error,total,demanda,EPC_psi,linea_psi,Tm,Tp,s\n");
let datos="";
const r=ensayo(d,orden,{modo,...variante(),h,programaEPC},(v,A,info,evento)=>{
  const o=v.ruedas.ofree,f=v.ruedas.bfree;
  for(const [id,M] of Object.entries(v.par)){
    const c=evento.caps[id];
    if(c&&c.pos!=null&&(M>c.pos+1e-7||-M>c.neg+1e-7))throw Error("Par fuera de capacidad "+id);
  }
  datos+=[info.origen,orden,100,"base",info.alfa,info.mu,v.t,v.h,v.wt0,v.ws0,v.wt,v.ws,v.rpm,v.Tt,v.patinan.join("|"),+v.alcanza,
    o.M,o.dw,o.Q,o.estado,f.M,f.dw,f.Q,f.estado,v.par.int,v.velocidades.int,v.calor.int,v.par.od,v.par.fwd,v.par.direct,v.par.low,A.energia,A.calor,A.W,A.choques,A.residuo,A.total,
    evento.demanda,evento.presiones.EPC,evento.presiones.LINEA,v.Tm,v.Tp,v.s].join(",")+"\n";
  if(datos.length>65536){zip.write(datos);datos="";}
});
zip.end(datos);
await cierre;
if(r.eventos.length!==3||r.A.peorTotal>=1e-6||r.A.peorBalance>=1e-6)throw Error("Ensayo incompleto");
writeFileSync(base+".json",JSON.stringify({...r,etapa:8,version:"pulso"},null,2)+"\n");
console.log(orden,modo,r.fin.t,r.motivo,r.A.peorTotal,r.resumen.ofree.patina);
