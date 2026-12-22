import {gzipSync} from "three/addons/libs/fflate.module.js";
import {build} from "esbuild";
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {conjuntos,medir} from "./geometria.mjs";
import {medirMontaje,completar} from "./datos.mjs";
import {prepararMandos} from "./inspeccion-friccion.mjs";
import {extraerMandos} from "./periferia.mjs";
import {inspector,csvMontaje} from "./medicion.mjs";
import {validar} from "./validacion.mjs";

const dir=mkdtempSync(join(tmpdir(),"trenes-"));
const leer=r=>readFileSync(r,"utf8");
const opcion=k=>process.argv.includes("--"+k);
try{
  const captura={},geo=await conjuntos(dir,captura);
  if(opcion("medir"))medir(dir,geo);
  const m=opcion("medir")||opcion("inspeccion")?medirMontaje(dir,geo):null;
  const d=completar(geo);
  if(csvMontaje(d.rutas)!==leer("docs/trenes-montaje.csv"))throw Error("Repetir inspección");
  const repetir=!!m||opcion("friccion");
  prepararMandos(d,extraerMandos(dir,captura.inv),dir,repetir);
  const js=await build({entryPoints:["trenes/visor.js"],bundle:true,write:false,format:"iife",
    target:"es2022",charset:"utf8",minify:true});
  const bloque=Buffer.from(gzipSync(Buffer.from(JSON.stringify(d)),{level:9,mtime:0})).toString("base64");
  const html=leer("trenes/visor.html")
    .replace("<!-- ESTILOS -->",()=>"<style>"+leer("trenes/estilos.css")+"</style>")
    .replace("<!-- VISOR -->",()=>'<script type="application/gzip" id="modelo">'+bloque+
      '</script><script>/* Three.js\n'+leer("node_modules/three/LICENSE")+"\nfflate\n"+leer("trenes/fflate-LICENSE.txt")+"*/\n"+js.outputFiles[0].text.replace(/[ \t]+$/gm,"")+"</script>");
  if(opcion("check")){
    if(html!==leer("trenes.html"))throw Error("Ejecutar npm run build:trenes");
    console.log("Banco de tres trenes al día");
  }else writeFileSync("trenes.html",html);
  if(repetir){
    await validar(d,inspector(dir,{o:d.o,f:d.f,b:d.b,ejes:d.ejes}));
  }
}finally{
  rmSync(dir,{recursive:true,force:true});
}
