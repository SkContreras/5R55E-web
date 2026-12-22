import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {inspector,uniones,montaje,csvMontaje} from "./medicion.mjs";
import {secuencia,csvSecuencia} from "./secuencia.mjs";
import {claves} from "./geometria.mjs";

const leer=ruta=>JSON.parse(readFileSync(ruta));
const firma=datos=>Object.entries(datos).map(([k,d])=>[k,d.huella,d.x,d.partes.map(p=>[p.helice,p.mallas.map(m=>m.cuerpo??m.porta??null)])]);
export function medirMontaje(dir,datos){
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const m=inspector(dir,datos);
  const enlaces=uniones(m),rutas=montaje(m,datos);
  const plan=secuencia(m);
  writeFileSync("docs/trenes-secuencia.csv",csvSecuencia(plan));
  const etapas=plan.etapas;
  writeFileSync("trenes/inspeccion.json",JSON.stringify({firma:firma(datos),enlaces,rutas,etapas})+"\n");
  writeFileSync("docs/trenes-montaje.csv",csvMontaje(rutas));
  console.log("Maniobras",rutas.length,"· Interfaces",enlaces.length);
  console.log("Recorridos",plan.pruebas.length,"en",etapas.length,"etapas");
  if(etapas.some(e=>e.fallos.length))throw Error("Armado sin certificar. Consultar trenes-secuencia.csv");
  return m;
}
export function completar(datos){
  const {firma:f,enlaces,rutas,etapas}=leer("trenes/inspeccion.json");
  if(JSON.stringify(f)!==JSON.stringify(firma(datos)))throw Error("Repetir la inspección de montaje");
  for(const k of claves){
    const mapa=leer(k==="o"?"od/mapa.json":"trenes/"+k+".json");
    if(mapa.huella!==datos[k].huella)throw Error("Volver a medir los flancos de "+k);
    Object.assign(datos[k],mapa);
  }
  return {...datos,enlaces,rutas,etapas};
}
