import {build} from "esbuild";
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {conjuntos,medir} from "./geometria.mjs";
import {medirMontaje,completar} from "./datos.mjs";
import {csvMontaje} from "./medicion.mjs";
import {traza} from "../tests/trenes-traza.mjs";
import {validar} from "./validacion.mjs";

const dir=mkdtempSync(join(tmpdir(),"trenes-"));
const leer=r=>readFileSync(r,"utf8");
const opcion=k=>process.argv.includes("--"+k);
try{
  const geo=await conjuntos(dir);
  if(opcion("medir"))medir(dir,geo);
  const m=opcion("medir")||opcion("inspeccion")?medirMontaje(dir,geo):null;
  const d=completar(geo);
  if(csvMontaje(d.rutas)!==leer("docs/trenes-montaje.csv"))throw Error("Repetir inspección");
  if(m){
    validar(d,m);
    traza(d);
    traza(d,"reversa",["retencion","directa","baja"]);
    traza(d,"retencion",["retencion","avance","baja"]);
  }
  const js=await build({entryPoints:["trenes/visor.js"],bundle:true,write:false,format:"iife",
    target:"es2022",charset:"utf8",minify:true});
  const html=leer("trenes/visor.html")
    .replace("<!-- ESTILOS -->",()=>"<style>"+leer("trenes/estilos.css")+"</style>")
    .replace("<!-- VISOR -->",()=>'<script type="application/json" id="modelo">'+JSON.stringify(d)+
      '</script><script>/* Three.js\n'+leer("node_modules/three/LICENSE")+"*/\n"+js.outputFiles[0].text.replace(/[ \t]+$/gm,"")+"</script>");
  if(opcion("check")){
    if(html!==leer("trenes.html"))throw Error("Ejecutar npm run build:trenes");
    console.log("Banco de tres trenes al día");
  }else writeFileSync("trenes.html",html);
}finally{
  rmSync(dir,{recursive:true,force:true});
}
