import {ensayo} from "./ensayo.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {createGzip} from "node:zlib";
import {createWriteStream} from "node:fs";
const [destino,bits,tipo,holgura,div,prueba]=process.argv.slice(2);
const datos=leerBanco(readFileSync("trenes.html","utf8"));
const [modo,ang]=tipo.split("-");
const opciones={modo,angulo:ang?Number(ang):null,holgura:Number(holgura),h:.00005/Number(div)};
if(prueba==="energia")Object.assign(opciones,{comparacion:modo==="control",continuar:true,duracion:1.4});
const zip=createGzip();
zip.pipe(createWriteStream(destino+".csv.gz"));
zip.write("t_s,h_s,wt0,ws0,wt,ws,rpm,Tt,patina,fwdCarga,M273,dw273,Q273,estado273,M385,dw385,Q385,estado385,Mint,Mod,Mfwd,E,Q,W,choques,error,total\n");
let parte="";
opciones.registrar=(v,A)=>{
  const o=v.ruedas.ofree,b=v.ruedas.bfree;
  parte+=[v.t,v.h,v.wt0,v.ws0,v.wt,v.ws,v.rpm,v.Tt,v.patinan.join("|"),+v.alcanza,o.M,o.dw,o.Q,o.estado,b.M,b.dw,b.Q,b.estado,v.par.int,v.par.od,v.par.fwd,A.energia,A.calor,A.W,A.choques,A.residuo,A.total].join(",")+"\n";
  if(parte.length>65536){zip.write(parte);parte="";}
};
const r=ensayo(datos,bits,opciones);
zip.end(parte);
writeFileSync(destino+".json",JSON.stringify(r,null,2)+"\n");
console.log(destino,r.motivo,r.fin.t,r.primera?.relacion,r.fin.patinan,r.A.saldo,r.A.residuo);
