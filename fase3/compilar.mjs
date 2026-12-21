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
const css = await read("estilos.css");
const html = (await read("plantilla.html"))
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
const output = "../fase-3.html";
if (process.argv.includes("--check")) {
  if (html !== (await read(output))) throw Error("Regenera el archivo con node fase3/compilar.mjs");
} else await writeFile(new URL(output, root), html);
