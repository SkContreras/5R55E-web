import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = new URL("./", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
const bundle = await build({
  absWorkingDir: fileURLToPath(root),
  entryPoints: ["visor.js"],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  minify: true,
});
const license = await read("../node_modules/three/LICENSE");
const css =
  (await read("estilos.css")) +
  "\n" +
  (await read("../fase4/estilos.css")) +
  "\n" +
  (await read("../fase5/estilos.css"));
const html = (await read("plantilla.html"))
  .replace("<!-- ACTUADORES -->", await read("../fase4/panel.html"))
  .replace("<!-- TRENES -->", await read("../fase5/panel.html"))
  .replace("<!-- CSS -->", () => "<style>" + css + "</style>")
  .replace(
    "<!-- JS -->",
    () =>
      "<script>\n/* Three.js\n" +
      license +
      "*/\n" +
      bundle.outputFiles[0].text.replace(/[ \t]+$/gm, "") +
      "</script>",
  );
const banco = html
  .replace("<body>", '<body data-inicio="actuadores">')
  .replace("5R55E · Circuito hidráulico 3D", "5R55E · Actuadores y traslape");
const tren = html
  .replace("<body>", '<body data-inicio="tren">')
  .replace("5R55E · Circuito hidráulico 3D", "5R55E · Cinemática y convertidor");
for (const [output, contenido] of [
  ["../fase-3.html", html],
  ["../fase-4.html", banco],
  ["../fase-5.html", tren],
]) {
  if (process.argv.includes("--check")) {
    if (contenido !== (await read(output)))
      throw Error("Regenera " + output + " con node fase3/compilar.mjs");
  } else await writeFile(new URL(output, root), contenido);
}
