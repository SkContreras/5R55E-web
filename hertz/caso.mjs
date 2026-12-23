import {ensayo} from "./banco.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {readFileSync,writeFileSync,createWriteStream} from "node:fs";
import {createGzip} from "node:zlib";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const [dir,orden,modo,porcentaje,inversion,alfa,mu,div="1",version="5"]=process.argv.slice(2);
if(modo==="mixto"&&version!=="7")throw Error("Control sólo disponible en etapa 7");
const opciones={modo,cargaMotor:Number(porcentaje)/100,invertirINT:inversion==="inv",
  alfa:Number(alfa),mu:Number(mu),h:.00005/Number(div)};
if(!["5","6","6b","7","7r","7a"].includes(version))throw Error("Etapa inválida");
if(version==="6b")opciones.geometriaBanda=(await import("../evidencia/bandas.js")).geometriaBanda;
if(version==="6")Object.assign(opciones,(await import("../evidencia/bandas.js")).referencia6);
if(version.startsWith("7"))Object.assign(opciones,(await import("../diagnostico/servo.js")).variante(version));
const nombre=[orden,modo,porcentaje,inversion,modo==="ideal"?"libre":alfa,modo==="ideal"?"NA":mu,div].join("_");
const destino=dir+"/"+nombre;
const zip=createGzip({level:2});
zip.pipe(createWriteStream(destino+".csv.gz"));
zip.write("modelo,orden,carga_pct,anclaje,alfa,mu,t_s,h_s,wt0,ws0,wt,ws,rpm,Tt,patina,transmite,M273,dw273,Q273,estado273,M385,dw385,Q385,estado385,Mint,dwINT,Qint,Mod,Mfwd,Mdirect,Mlow,E,Q,W,choques,error,total\n");
let datos="";
const r=ensayo(d,orden,opciones,(v,A,info)=>{
  const o=v.ruedas.ofree,b=v.ruedas.bfree;
  datos+=[info.origen,orden,porcentaje,inversion,info.alfa,info.mu,v.t,v.h,v.wt0,v.ws0,v.wt,v.ws,v.rpm,v.Tt,v.patinan.join("|"),+v.alcanza,
    o.M,o.dw,o.Q,o.estado,b.M,b.dw,b.Q,b.estado,v.par.int,v.velocidades.int,v.calor.int,v.par.od,v.par.fwd,v.par.direct,v.par.low,A.energia,A.calor,A.W,A.choques,A.residuo,A.total].join(",")+"\n";
  if(datos.length>65536){zip.write(datos);datos="";}
});
zip.end(datos);
if(version==="6b")r.etapa=6;
if(version==="6")Object.assign(r,{etapa:6,diametroOD:modo==="hertz"?opciones.diametroOD:null});
if(version.startsWith("7"))Object.assign(r,{etapa:7,version,diametroOD:modo==="ideal"?null:opciones.diametroOD});
writeFileSync(destino+".json",JSON.stringify(r,null,2)+"\n");
console.log(nombre,r.motivo,r.fin.t,r.fin.cociente,r.fin.patinan,r.A.peorBalance,r.A.peorTotal);
