import { build } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { extraer } from "./extraer.mjs";
import { localizar } from "./vecinas.mjs";
import { masaEInercia } from "./inercia.mjs";
import { guardar } from "./guardar.mjs";
import { verificar } from "./verificar.mjs";
import { inspeccionar } from "../tests/od-inspeccion.mjs";

const leer = nombre => readFileSync(nombre, "utf8");
const dir = mkdtempSync(join(tmpdir(),"banco-od-"));
const geo = await extraer(dir);
const compilar = (archivo,nombre) => execFileSync("g++",["-std=c++17","-O3",archivo,"-o",dir+"/"+nombre]);
if(process.argv.includes("--montaje") || process.argv.includes("--check")){
  compilar("od/recorrido.cpp","recorrido");
  const csv=verificar(dir,geo);
  if(process.argv.includes("--montaje"))writeFileSync("docs/od-montaje.csv",csv);
  else if(leer("docs/od-montaje.csv")!==csv)throw Error("Revisar la comprobación de montaje en "+dir);
  if(process.argv.includes("--montaje"))process.exit(0);
}
if(process.argv.includes("--medir")){
  for(const nombre of ["armado","flancos","vecinas"]){
    console.log("Midiendo",nombre);
    compilar("od/"+nombre+".cpp",nombre);
    if(nombre==="vecinas")continue;
    const datos=execFileSync(dir+"/"+nombre,[dir+"/od.bin",String(geo.mmPerUnit),...(nombre==="flancos"?["512"]:[])]);
    writeFileSync(dir+"/"+(nombre==="armado"?nombre:"tabla")+".json",datos);
  }
  const pares=JSON.parse(leer(dir+"/tabla.json"));
  localizar(dir,pares);
  guardar(dir,geo,masaEInercia(geo),pares);
}
const mapa=JSON.parse(leer("od/mapa.json"));
if(mapa.huella!==geo.huella||JSON.stringify(mapa.masas)!==JSON.stringify(masaEInercia(geo)))
  throw Error("Cambió la geometría o la estimación de inercia. Volver a medir sin alterar las cotas.");
if(process.argv.includes("--inspeccion")){
  compilar("tests/od-mallas.cpp","control");
  console.log("Resultados en",dir);
  inspeccionar(dir,geo);
} else {
  const bundle=await build({
    entryPoints:["od/visor.js"],bundle:true,write:false,format:"iife",
    target:"es2022",charset:"utf8",minify:true,
  });
  const html=leer("od/visor.html")
    .replace("<!-- ESTILOS -->",()=>"<style>"+leer("od/estilos.css")+"</style>")
    .replace("<!-- VISOR -->",()=>'<script type="application/json" id="modelo">'+
      JSON.stringify({...geo,...mapa})+'</script><script>/* Three.js\n'+leer("node_modules/three/LICENSE")+
      "*/\n"+bundle.outputFiles[0].text+"</script>");
  if(process.argv.includes("--check")){
    if(html!==leer("od.html"))throw Error("Regenerar od.html con npm run build:od");
    console.log("Banco y geometría OD al día",geo.huella);
  } else writeFileSync("od.html",html);
}
