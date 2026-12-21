import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {inspector,uniones,montaje,csvMontaje} from "./medicion.mjs";
import {claves} from "./geometria.mjs";

const leer=ruta=>JSON.parse(readFileSync(ruta));
const firma=datos=>Object.entries(datos).map(([k,d])=>[k,d.huella,d.x,d.partes.map(p=>p.helice)]);
export function medirMontaje(dir,datos){
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const m=inspector(dir,datos);
  const enlaces=uniones(m),rutas=montaje(m,datos);
  writeFileSync("trenes/inspeccion.json",JSON.stringify({firma:firma(datos),enlaces,rutas})+"\n");
  writeFileSync("docs/trenes-montaje.csv",csvMontaje(rutas));
  console.log("Maniobras",rutas.length,"· Interfaces",enlaces.length);
  return m;
}
export function completar(datos){
  const {firma:f,enlaces,rutas}=leer("trenes/inspeccion.json");
  if(JSON.stringify(f)!==JSON.stringify(firma(datos)))throw Error("Repetir la inspección de montaje");
  for(const k of claves){
    const mapa=leer(k==="o"?"od/mapa.json":"trenes/"+k+".json");
    if(mapa.huella!==datos[k].huella)throw Error("Volver a medir los flancos de "+k);
    Object.assign(datos[k],mapa);
  }
  return {...datos,enlaces,rutas};
}
