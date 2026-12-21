import { trains, TAU } from "../src/datos.js";
import { toothProfile } from "../src/perfil.js";

const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i * 360) / n)).join("");
const disco = (r, color, borde = "#0a1421", ancho = 1) =>
  `<circle r="${r}" fill="${color}" stroke="${borde}" stroke-width="${ancho}"/>`;
const marca = (radio, color) => `<path d="M-4 ${-radio}h8l-4 7Z" fill="${color}"/>`;
const giratorio = (id, cuerpo) => `<g id="giro-${id}">${cuerpo}</g>`;
const metal = "url(#p5-acero)",
  azul = "url(#p5-azul)",
  oro = "url(#p5-oro)",
  negro = "#0b1928";
const paleta = {
  acero: ["#e0edf4", "#536a86", "#9bafc5"],
  azul: ["#a6f6fb", "#2c798d", "#68d6ea"],
  oro: ["#ffe7ad", "#b46229", "#ffbc65"],
  cubo: ["#253d53", "#0f1c29", "#425973"],
};
export const acabados = `<svg aria-hidden="true" style="width:0;height:0;position:absolute"><defs>
${Object.entries(paleta)
  .map(
    ([id, col]) => `<linearGradient id="p5-${id}" x2=".55" y2="1">
${col.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join("")}</linearGradient>`,
  )
  .join("")}
</defs></svg>`;
const centro = () =>
  disco(12, "url(#p5-cubo)", "#253b4a") +
  disco(8, negro, "#8fadc5") +
  repetir(12, (_, a) => `<path d="M0 -6v3" stroke="#7797af" stroke-width="1.6" transform="rotate(${a})"/>`);
function rueda(n, r, interior = false, desfase = 0) {
  const pts = toothProfile(n, r, interior, desfase);
  return "M" + pts.map((par) => par.map((x) => x.toFixed(2)).join(",")).join(" ") + "Z";
}
function planetario(k) {
  const { sun, ring, planet, count } = trains[k],
    r = 81,
    s = (r * sun) / ring,
    p = (r * planet) / ring,
    d = (r + s) / 2;
  const corona =
    `<path d="M0 -98A98 98 0 1 0 0 98A98 98 0 1 0 0 -98Z${rueda(ring, r, true)}" fill="${azul}" fill-rule="evenodd" transform="rotate(${180 / ring})" stroke="#071421" stroke-width=".65"/>` +
    disco(94, "none", "#1d536e", 1.7) +
    repetir(18, (_, a) => `<circle cy="-90" r="2.2" transform="rotate(${a})" fill="${negro}"/>`) +
    marca(97, "white");
  const solar =
    `<path d="${rueda(sun, s)}" fill="${oro}" stroke="#512e1b" stroke-width=".65"/>` +
    disco(s * 0.72, "url(#p5-cubo)", "#ffca76", 1.2) +
    centro() +
    marca(s - 2, "white");
  const sat = `<defs><g id="pin-${k}"><path d="${rueda(planet, p, false, k === "o" ? -0.5 : 0)}" fill="${metal}" stroke="#142034" stroke-width=".65"/>${disco(p * 0.62, "url(#p5-cubo)", "#2b435b")}${marca(p * 0.68, "#e4f0ff")}</g></defs>`;
  const porta =
    disco(d, "none", "#4fba99", 7) +
    repetir(count, (i, a) => {
      const fase = ((sun + planet) * a) / planet;
      return `<g transform="translate(${d * Math.cos((TAU * i) / count)} ${d * Math.sin((TAU * i) / count)})">
    <g transform="rotate(${fase})">${giratorio(k + "p" + i, `<use href="#pin-${k}"/>`)}</g>
    ${disco(7.2, "#285c58", "#68ebbc", 1.6)}${disco(3.5, i ? negro : "#d6fff1")}
   </g>`;
    });
  return (
    sat +
    disco(99, "#091824", "#416080") +
    giratorio(k + "r", corona) +
    giratorio(k + "c", porta) +
    giratorio(k + "s", solar)
  );
}
function convertidor() {
  const alabes = (n, d, color) =>
    repetir(
      n,
      (_, a) =>
        `<path d="${d}" transform="rotate(${a})" fill="${color}" stroke="#162b40" stroke-width=".8"/>`,
    );
  return (
    disco(99, negro, "#58768c") +
    giratorio(
      "engine",
      disco(95, "url(#p5-cubo)", "#ffa469", 2) +
        alabes(32, "M0 -93Q12 -85 17 -68L11 -67Q4 -84 -10 -92Z", oro) +
        marca(97, "white"),
    ) +
    giratorio(
      "in",
      disco(68, "#0d2c40", "#73dbe9", 1.7) +
        alabes(30, "M0 -65Q-13 -53 -12 -35L-7 -35Q-5 -48 9 -65Z", azul) +
        marca(67, "white"),
    ) +
    giratorio(
      "stator",
      disco(36, "url(#p5-cubo)", "#7597ad", 2) +
        alabes(14, "M-6 -33L2 -33Q9 -22 7 -15L3 -15Z", metal) +
        centro(),
    ) +
    `<circle id="anilloTcc" r="99" pathLength="1" fill="none" stroke="#85ffd4" stroke-width="5" stroke-dasharray="0 1" transform="rotate(-90)"/>`
  );
}

export const grupos = [
  [
    "Convertidor",
    [
      ["engine", "Impulsor"],
      ["in", "Turbina"],
      ["stator", "Estator"],
    ],
  ],
  ...Object.entries(trains).map(([k, d]) => [
    { o: "Sobremarcha", f: "Avance", b: "Baja / R" }[k],
    [
      [k + "s", "Solar"],
      [k + "r", "Corona"],
      [k + "c", "Porta"],
      [k + "p", "Satélite"],
    ],
    k,
    d,
  ]),
];
export function dibujarTrenes(destino) {
  destino.innerHTML =
    acabados +
    grupos
      .map(
        ([titulo, filas, k]) => `<article>
 <h3>${titulo}</h3>
 <div class="ruedas"><svg role="img" aria-label="${titulo}" viewBox="-106 -106 212 212">${k ? planetario(k) : convertidor()}</svg></div>
 <div class="valores">${filas.map(([id, nombre]) => `<div><span>${nombre}</span><output id="rpm-${id}"></output></div>`).join("")}${k ? "" : '<div><span>TCC</span><output id="fuerzaTcc"></output></div>'}</div></article>`,
      )
      .join("");
  const rotores = [...destino.querySelectorAll('[id^="giro-"]')].map((n) => {
    const id = n.id.slice(5);
    return [n, /^[ofb]p\d+$/.test(id) ? (a) => a[id.slice(0, 2)] - a[id[0] + "c"] : (a) => a[id]];
  });
  return (a) => {
    for (const [obj, g] of rotores)
      obj.setAttribute("transform", "rotate(" + (((g(a) * 360) / TAU) % 360).toFixed(3) + ")");
  };
}
