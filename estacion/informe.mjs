// Las etiquetas de ensayo no implican una marcha detectada. Sólo se compara una medición apta.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import {toleranciaEnergia} from "./ventana.js";
const dir=process.argv[2];
if(!dir)throw Error("Falta directorio");
const salida=[["senal","ensayo","juego","Ford","estado","valida_ms","relacion_valida","desvio_pct","fin_ms",
  "turbina_rad_s","salida_rad_s","cociente_transitorio_fin","energia_J","Tt_max_Nm","273_libre_pct","273_sostiene_pct","273_patina_pct","273_calor_libre_J","273_calor_patina_J","385_libre_pct","385_sostiene_pct","385_patina_pct","385_calor_libre_J","385_calor_patina_J"]];
for(const [bits,etiqueta,ford] of [["1000","D1",2.47],["1010","D2",1.86],["1100","D3",1.47]]){
  for(const j of [.8,1,1.2]){
    const ruta=join(dir,"D"+bits+"-"+j+".json");
    if(!existsSync(ruta)){salida.push([bits,etiqueta,j,ford,"pendiente",...Array(salida[0].length-5)]);continue;}
    const r=JSON.parse(readFileSync(ruta));
    const b=r.mando.solenoides;
    if([b.SSA,b.SSB,b.SSC,b.SSD].join("")!==bits||r.holgura!==j)throw Error("Incoherencia en "+ruta);
    const v=r.maxExceso<=toleranciaEnergia?r.resultado:null;
    const datos=[bits,etiqueta,j,ford,r.desenlace,v?.ms,v?.relacion,v?100*(v.relacion/ford-1):null,
      r.fin?.ms,r.fin?.wt,r.fin?.ws,v?null:r.fin?.instantanea,r.fin?.exceso,r.maxTt];
    for(const id of ["ofree","bfree"]){
      const e=r.ultimos100ms?.find(x=>x.id===id);
      datos.push(e?.librePct,e?.sostienePct,e?.patinaPct,e?.libreJ,e?.patinaJ);
    }
    salida.push(datos);
  }
}
const csv=v=>v==null?"":/[,"\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
writeFileSync(join(dir,"resultados.csv"),salida.map(f=>f.map(csv).join(",")).join("\n")+"\n");
