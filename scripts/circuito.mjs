// Utilidad de inspección, sin dependencias de WebGL. Las órdenes se separan
// del cálculo: las marchas sólo identifican vectores de ensayo.
import { readFileSync } from "node:fs";
import { crearCircuito } from "../src/circuito.js";
import { resolverCircuito, recorrido } from "../src/equilibrio.js";

const red = crearCircuito();
const [caso, puerto] = process.argv.slice(2);
const ordenes = {
  P: "1000", R: "1000", N: "1000",
  D1: "1000", D2: "1010", D3: "1100", D4: "0000", D5: "0010",
  C1: "1000", C2: "1010", C3: "1101", C4: "0001", M2: "1101", M1: "1001",
};

function mostrar(bits) {
  const palanca = /^[CD]/.test(caso) ? "D" : caso;
  const [SSA, SSB, SSC, SSD] = Array.from(bits, Number);
  const EPC = palanca === "R" ? 0.52 : palanca === "N" ? 0.22 : 0.32;
  const solenoides = { SSA, SSB, SSC, SSD, EPC, TCC: 0 };
  const r = resolverCircuito(red, { palanca, bombaPsi: 350, solenoides });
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
