// Empaqueta los módulos para abrir el visor por file://, incluso sin red.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
import { datos } from "../fisica/datos.mjs";
const worker = await build({
  absWorkingDir:fileURLToPath(root),entryPoints:["fisica/worker.js"],
  bundle:true, write:false,format:"iife",target:"es2022",minify:true,
  define:{__BANCO__:JSON.stringify(datos())}
});
const [template, css, license, bundle] = await Promise.all([
  read("src/visor.html"),
  read("src/estilos.css"),
  read("node_modules/three/LICENSE"),
  build({
    absWorkingDir: fileURLToPath(root),
    entryPoints: ["src/ui.js"],
    define: {__FISICA__:JSON.stringify(worker.outputFiles[0].text)},
    bundle: true,
    write: false,
    format: "iife",
    target: "es2022",
    charset: "utf8",
    minifyWhitespace: true,
    minifyIdentifiers: true,
    legalComments: "inline",
  }),
]);

const html = template
  .replace(
    "<!doctype html>",
    "<!doctype html>\n<!-- Generado con npm run build. Edita src/ y vuelve a compilar. -->",
  )
  .replace("<!-- ESTILOS -->", () => `<style>\n${css}</style>`)
  .replace(
    "<!-- VISOR -->",
    () => `<script>\n/* Three.js\n${license}*/\n${bundle.outputFiles[0].text}</script>`,
  );

if (process.argv.includes("--check")) {
  if (html !== (await read("index.html"))) {
    throw new Error("index.html no coincide con src/. Ejecuta npm run build.");
  }
  console.log("index.html corresponde a los módulos de src/.");
} else {
  await writeFile(new URL("index.html", root), html);
}
