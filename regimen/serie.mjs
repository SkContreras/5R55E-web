// Cada llamada crea un banco nuevo. Dos ejecuciones no comparten ángulos,
// cámaras ni memoria del motor. Sólo el postproceso consulta las referencias.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {spawn} from "node:child_process";
import {comparar,pruebas,juegos} from "./comparar.js";
const carpeta=resolve(process.argv[2]??"resultados-regimen");
const solo=process.argv.includes("--resumir");
mkdirSync(carpeta,{recursive:true});
const casos=fileURLToPath(new URL("./casos.mjs",import.meta.url));
const salida=[], resultados=[];
let detener=false;
for(const [p,b,nombre,ref] of pruebas){
  if(detener || (solo && !juegos.some(j=>existsSync(join(carpeta,p+b+"-"+j+".json"))))){
    for(const juego of juegos)salida.push([nombre,p,b,juego,ref,"sin ejecutar",...Array(15)].join(","));
    continue;
  }
  const grupo=await Promise.all(juegos.map(async j=>{
    if(!solo)await new Promise((resolve,reject)=>{
      const child=spawn(process.execPath,[casos,p,b,String(j),carpeta],{stdio:"inherit"});
      child.once("error",reject);
      child.once("exit",code=>code?reject(Error("Error del banco "+p+b)):resolve());
    });
    const r=JSON.parse(readFileSync(join(carpeta,p+b+"-"+j+".json"),"utf8"));
    const meta=comparar(r);
    if(r.holgura!==j||r.mando.palanca!==p||r.mando.solenoides.TCC!==0||
      [r.mando.solenoides.SSA,r.mando.solenoides.SSB,r.mando.solenoides.SSC,r.mando.solenoides.SSD].join("")!==b)
       throw Error("Muestra de otro ensayo");
    const {serie,...datos}=r;
    resultados.push({...datos,divisiones:r.divisiones??0,...meta});
    return {r,meta};
  }));
  for(const {r,meta} of grupo){
    const {ensayo,referencia,desv,disipacion,estable}=meta;
    const d=r.ventana;
    const patinan=disipacion.map(e=>e.id+" "+e.porcentaje.toFixed(3)+"% "+e.julios.toPrecision(5)+" J");
    console.log(p+b,r.holgura,r.evento,r.fin.ms,"ms",patinan);
    salida.push([ensayo,p,b,r.holgura,referencia,estable?"estable":"no converge",
      r.primeraSalidaMs,estable?r.estableMs:null,estable?r.relacion:null,desv,r.fin.ms,r.evento,r.fin.motorRPM,r.fin.entrada,r.fin.salida,
      r.minVar===null?null:r.minVar*100,d?.variacionSalida==null?null:d.variacionSalida*100,r.linea,
      r.divisiones??0,meta.excesoJ,patinan.join(" / ")].join(","));
  }
  // Una salida fuera del mapa, una falla de geometría y una inestabilidad
  // física son eventos diferentes. Interrumpir si falta diagnóstico.
  if(!solo && grupo.some(({r,meta})=>meta.excesoJ>0 || (!meta.estable &&
    (!r.ventana || !meta.disipacion.length || r.evento!=="Motor fuera de curva")))){
    detener=true;
    process.exitCode=2;
    console.error("Serie detenida. Revisar los registros de "+p+b+" antes de continuar.");
  }
}
const cabecera="ensayo,palanca,SSA_SSB_SSC_SSD,holgura,referencia_firmada,estado,estable_salida_ms,estable_ambos_ms,relacion,desviacion_pct,fin_ms,motivo,rpm_motor_fin,rad_s_turbina_fin,rad_s_salida_fin,min_variacion_salida_pct,ultima_variacion_salida_pct,linea_psi,subdivisiones,exceso_Ecin_mas_calor_menos_trabajo_J,deslizamiento_ultimos_100_ms";
writeFileSync(join(carpeta,"regimen.csv"),[cabecera,...salida,""].join("\n"));
writeFileSync(join(carpeta,"diagnostico.json"),JSON.stringify(resultados,null,2)+"\n");
