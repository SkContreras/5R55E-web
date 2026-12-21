// Utilidad de inspección, sin dependencias de WebGL. Las órdenes se separan
// del cálculo: las marchas sólo identifican vectores de ensayo.
import { readFileSync } from "node:fs";
import { crearCircuito } from "../src/circuito.js";
import { resolverCircuito, recorrido } from "../src/equilibrio.js";

import { ordenes, ensayo } from "../src/ordenes.js";

const red = crearCircuito();
const [caso, puerto] = process.argv.slice(2);

function mostrar(bits) {
  const entrada = ensayo(caso, bits);
  const { palanca, solenoides: { EPC } } = entrada;
  const r = resolverCircuito(red, entrada);
  console.log(caso, "· palanca", palanca, "· SSA–SSD", bits, "· EPC", EPC, "· TCC 0");
  console.log("Aplicación completa:", r.aplicados.join(", ") || "ninguna");
  const destinos = puerto ? [puerto] : Object.keys(red.nodos).filter((k) => red.nodos[k].tipo === "camara");
  for (const k of destinos) {
    const ruta = recorrido(r, k);
    const texto = ruta.map((p) => p.via + " → " + p.hasta).join(" → ");
    console.log(k, r.presiones[k].toFixed(2), "psi", texto || "sin alimentación");
  }
}

if (caso === "--json") {
  const md = readFileSync(new URL("../docs/fase-1.md", import.meta.url), "utf8");
  const urls = new Map([...md.matchAll(/^\[ref-([\w]+)\]: (\S+)/gm)].map(([, k, url]) => [k, url]));
  const claves = new Set(Object.values(red.componentes).flatMap((c) => c.fuentes));
  const fuentes = Object.fromEntries([...claves].sort().map((k) => {
    if (!urls.has(k)) throw new Error("Falta la referencia " + k);
    return [k, urls.get(k)];
  }));
  console.log(JSON.stringify({ ...red, fuentes }, null, 2));
} else if (Object.hasOwn(ordenes, caso) && (!puerto || Object.hasOwn(red.nodos, puerto))) {
  console.log("Ensayo sin calibrar · bomba disponible 350 psi · 90 °C");
  if (caso.startsWith("C")) console.log("O/D OFF · recorrido inferido.");
  if (caso === "C3") {
    console.log("Duración de SSD desconocida. Se comparan los dos extremos de mando.");
    mostrar("1100");
  }
  mostrar(ordenes[caso]);
} else {
  console.error("Uso: node scripts/circuito.mjs --json | <estado> [puerto]");
  console.error("Estados:", Object.keys(ordenes).join(", "));
  process.exitCode = 1;
}
