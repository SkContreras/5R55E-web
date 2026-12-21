import { resolverPotencia } from "../src/potencia.js";
import { muestrear } from "../src/actuadores.js";
import { integrateAngles } from "../src/cinematica.js";
import { dibujarTrenes, grupos } from "./trenes.js";
const $ = (id) => document.getElementById(id);
const escribir = (id, txt) => {
  const el = $(id);
  if (el.textContent !== String(txt)) el.textContent = txt;
};
const pct = (n) => Math.round(n * 100) + " %";
const f = (val, d) => val.toFixed(d).replace(".", ",");
const pasivos = { park: "Uña de P", ofree: "Rueda libre OD", bfree: "Rueda libre de baja" };
const velocidadVisual = 1 / 85;

export function tablero(duracion, opciones) {
  let mover,
    curva,
    actual,
    angulos = {},
    inicio = {},
    datos;
  const resolver = (m) => resolverPotencia(m.piezas, opciones());
  function preparar(plan) {
    mover ??= dibujarTrenes($("planetarios"));
    if (plan !== actual) inicio = { ...angulos };
    actual = plan;
    const muestras = Array.from({ length: 101 }, (_, j) => resolver(muestrear(plan, j / 100)));
    curva = [inicio];
    for (let j = 1; j <= 100; j++) {
      const a = { ...curva[j - 1] };
      for (const i of [j - 1, j]) integrateAngles(a, muestras[i].rpm, duracion / 200, velocidadVisual);
      curva.push(a);
    }
    const serie = muestras.flatMap((m) => [m.rpm.in, m.rpm.out]);
    const min = Math.floor(Math.min(0, ...serie) / 100) * 100,
      max = Math.ceil(Math.max(100, ...serie) / 100) * 100;
    const y = (x) => 96 - (92 * (x - min)) / (max - min);
    escribir("escalaAlta", max);
    escribir("escalaBaja", min);
    let lineas = `<path d="M0 ${y(0)}h1000" stroke="#5a748d" vector-effect="non-scaling-stroke"/>`;
    if (plan.intervalo) {
      const [a, b] = plan.intervalo;
      lineas += `<rect x="${a * 1000}" width="${(b - a) * 1000}" height="100" fill="#b99afa" opacity=".19"/>`;
    }
    for (const [k, color] of [
      ["in", "#ffbd72"],
      ["out", "#60e2e8"],
    ]) {
      const d = muestras.map((m, i) => (i ? "L" : "M") + 10 * i + " " + y(m.rpm[k])).join("");
      lineas += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke" ${k === "out" ? 'stroke-dasharray="8 5"' : ""}/>`;
    }
    $("curves").innerHTML = lineas;
    escribir(
      "explain",
      "Giro a escala 1/85 · Velocidades en rpm · El signo − indica giro inverso. La carga y el deslizamiento son estimaciones.",
    );
  }

  function mostrar(m) {
    datos = resolver(m);
    const { rpm, convertidor: c, estado, relacion, pasivos: reacciones, resbala } = datos;
    for (const [, filas] of grupos) for (const [key] of filas) escribir("rpm-" + key, Math.round(rpm[key]));
    escribir("fuerzaTcc", pct(c.bloqueo));
    $("anilloTcc").setAttribute("stroke-dasharray", c.bloqueo + " 1");
    escribir("rotEntrada", Math.round(c.turbina) + " rpm");
    escribir("rotSalida", Math.round(rpm.out) + " rpm");
    escribir("dif", pct(c.deslizamiento));
    escribir("reduccion", resbala && relacion ? "Variable" : relacion ? f(relacion, 3) + " ∶ 1" : "—");
    escribir("resultadoTren", estado);
    escribir("reacciones", reacciones.map((k) => pasivos[k]).join(" · ") || "Sin apoyo de ruedas libres");
    escribir("estadoTcc", c.estado);
    escribir("restaTcc", Math.round(c.diferencia) + " rpm");
    escribir("ganancia", c.multiplicacion === null ? "—" : f(c.multiplicacion, 2) + "×");
    escribir("actTcc", Number($("tcc").value) > 0 ? "Soltar TCC" : "Aplicar TCC");
    $("actTcc").setAttribute("aria-pressed", Number($("tcc").value) > 0);
    const j = Math.floor(m.t * 100);
    angulos = { ...curva[j] };
    if (j < 100) integrateAngles(angulos, rpm, (m.t - j / 100) * duracion, velocidadVisual);
    mover(angulos);
  }
  function continuar(dt) {
    if (!datos || !dt) return;
    integrateAngles(angulos, datos.rpm, dt, velocidadVisual);
    mover(angulos);
  }
  return { preparar, mostrar, continuar, resolver };
}
