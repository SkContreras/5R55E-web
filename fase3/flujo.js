import { resolverCircuito } from "../src/equilibrio.js";

export const familias = {
  linea: { nombre: "Línea", color: "#ff674f" },
  solenoide: { nombre: "Solenoide", color: "#ffc044" },
  convertidor: { nombre: "Convertidor", color: "#bc8aff" },
  lubricacion: { nombre: "Lubricación", color: "#38e0ba" },
  retorno: { nombre: "Retorno", color: "#4aabff" },
};
const piloto = new Set([
  "EPC",
  "REF",
  "EPCB",
  "SOL2",
  "SSA",
  "SSB",
  "SSC",
  "SSD",
  "SSA/2/1/R",
  "OSR_SEL",
  "SOL1",
  "P_TCC",
]);
const carga = new Set(["CC_PRE", "CC", "CC/BP", "CDC/MOD", "CC/ACC", "BYPASS", "COOLER", "FRIO"]);
export function tipo({ modo, hasta, via }) {
  if (modo === "retorno" || modo === "aspiracion") return "retorno";
  if (hasta === "LUBE" || hasta === "EXT" || via === "lubricacion") return "lubricacion";
  if (piloto.has(hasta)) return "solenoide";
  if (carga.has(hasta)) return "convertidor";
  return "linea";
}

export const DURACION = 1.85;
const eps = 1e-6;

// Caminar hacia atrás sólo por ramas que pueden alimentar el puerto. Dos
// pilotos que actúan sobre un mismo carrete no constituyen una unión de aceite.
function afluentes(candidatos, destinos) {
  const puertos = new Set(destinos),
    seleccion = new Set();
  for (const nodo of puertos) {
    for (const p of candidatos) {
      if (p.hasta !== nodo || p.modo === "retorno") continue;
      seleccion.add(p);
      puertos.add(p.desde);
    }
  }
  return seleccion;
}

export function calcular(red, entrada, anterior = null) {
  const r = resolverCircuito(red, entrada);
  const pres = r.presiones,
    previo = anterior?.presiones ?? {},
    marcha = pres.BOMBA > eps;
  const admision = new Set(),
    continuos = new Set(),
    descarga = new Set();
  const disponibles = new Set(r.abiertos);
  for (const p of r.abiertos) {
    const { desde, hasta, modo } = p;
    if (modo === "retorno") {
      if (desde === "ESC") continue;
      if (marcha && pres[desde] > eps) continuos.add(p);
      // El escape de una cámara ya vacía no representa un chorro permanente.
      else if (marcha && previo[desde] > eps) descarga.add(p);
    } else if (
      marcha &&
      (modo === "aspiracion" || modo === "bomba" || (pres[hasta] > eps && pres[desde] + eps >= pres[hasta]))
    ) {
      admision.add(p);
      if (modo === "circulacion") continuos.add(p);
    }
  }
  const drenaje = r.abiertos.find((p) => p.desde === "ESC" && p.hasta === "CARTER");
  if (drenaje) {
    if ([...continuos].some((p) => p.hasta === "ESC")) continuos.add(drenaje);
    else if (descarga.size) descarga.add(drenaje);
  }
  for (const p of afluentes(
    admision,
    [...continuos].map((p) => p.desde),
  ))
    continuos.add(p);
  const nuevos = Object.keys(pres).filter((k) => pres[k] > (previo[k] ?? 0) + eps);
  const llenado = afluentes(admision, nuevos);
  const tramos = red.pasos.map((paso, i) => {
    const alimentado = admision.has(paso);
    const estado = continuos.has(paso)
      ? "circulacion"
      : descarga.has(paso)
        ? "descarga"
        : llenado.has(paso)
          ? "llenado"
          : alimentado
            ? "presion"
            : disponibles.has(paso)
              ? "sin flujo"
              : "cerrado";
    return { i, paso, familia: tipo(paso), alimentado, estado };
  });
  return { ...r, tramos };
}

export function situacion(tramo, tiempo) {
  if (tiempo < DURACION) return tramo.estado;
  if (tramo.estado === "descarga") return "sin flujo";
  if (tramo.estado === "llenado") return "presion";
  return tramo.estado;
}

export function animado(estado) {
  return ["circulacion", "llenado", "descarga"].includes(estado);
}

// Reconstruir una ruta alimentada sin atravesar una contrapresión, ni usar el
// escape como atajo. La salida conserva el orden bomba → destino.
export function rutaA(resultado, puerto) {
  const padres = new Map(),
    cola = ["CARTER"];
  for (const nodo of cola) {
    if (nodo === puerto) break;
    for (const t of resultado.tramos) {
      const { desde, hasta } = t.paso;
      if (!t.alimentado || desde !== nodo || padres.has(hasta)) continue;
      padres.set(hasta, t);
      cola.push(hasta);
    }
  }
  const ruta = [];
  for (let k = puerto; padres.has(k); k = padres.get(k).paso.desde) ruta.unshift(padres.get(k));
  return ruta;
}
