import {readFileSync,writeFileSync} from "node:fs";
import {leerBanco} from "./archivo.mjs";
import {banco,prepararBanco} from "./mecanica.js";
import {ensayo} from "../src/ordenes.js";
import {equilibrio} from "./equilibrio.js";
import {ford} from "./referencia.js";

const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
const ids=["fwd","direct","coast","od","int","low","ofree","bfree"];
const filas=[["ensayo","par_Nm","carga_Nms_rad","entrada_rad_s","salida_rad_s","relacion","ford","desviacion_pct","residuo_Nm","error_potencia_W",...ids.map(k=>k+"_Nm"),"motivo"]];
for(const orden of ["D1","D2","D3","D4","D5","R","M1","M2","N","P"]){
  const par=1,carga=.02;
  const e=equilibrio(banco(d,{mando:ensayo(orden),par,carga}),par,carga);
  const ref=ford[orden];
  filas.push([orden,par,carga,e.entrada,e.salida,e.relacion,ref,ref&&e.relacion?(e.relacion/ref-1)*100:null,
    e.residuo,e.errorPotencia,...ids.map(k=>e.pares?.[k]??(e.pares?0:null)),e.motivo]);
}
const csv=filas.map(f=>f.join(",")).join("\n")+"\n";
const ruta="docs/trenes-equilibrio.csv";
if(process.argv.includes("--check")){
  if(csv!==readFileSync(ruta,"utf8"))throw Error("Actualizar el informe con node trenes/medir-equilibrio.mjs");
}else writeFileSync(ruta,csv);
