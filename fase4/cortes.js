// Cortes de estudio. Las holguras se amplían para observar el contacto.
const acero = "url(#metal)",
  oscuro = "url(#fondo)",
  bronce = "url(#bronce)";
const caja = (x, y, w, h, c = acero, r = 2, borde = "#091626") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${borde}"/>`;
const disco = (x, y, r, c, borde = "#0e1a26") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${borde}"/>`;
const linea = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const perno = (x, y, r = 7) =>
  disco(x, y, r, acero) + disco(x, y, r * 0.56, oscuro) + disco(x, y, r * 0.28, "#bacddb");
const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const etiqueta = (x, y, txt, d) =>
  `<text x="${x}" y="${y}" fill="#ccdeef">${txt}</text>${d ? linea(d, "#89a4bc", 1.1) : ""}`;
const aceite = (x, y, w, h, p, retorno = false) =>
  `<g opacity="${0.08 + 0.92 * Math.min(1, p / 80)}">${caja(x, y, w, h, retorno ? "url(#azul)" : "url(#rojo)", 1, "none")}</g>`;
function resorte(a, b, y, amp = 7) {
  let d = `M${a} ${y}h2`;
  for (let i = 0; i < 8; i++) d += `L${a + 2 + ((b - a - 4) * (i + 0.5)) / 8} ${y + (i % 2 ? amp : -amp)}`;
  d += `L${b - 2} ${y}h2`;
  return linea(d, "#0b1522", 3.2) + linea(d, "#ffcf75", 1.8);
}
export const acabados = `<svg width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0">
<defs>${Object.entries({
  metal: ["647d92", "d5e4f2", "92aabe", "a7bed1", "425b72"],
  fondo: ["263e57", "526b82", "283e55", "24384d", "162438"],
  bronce: ["a9592f", "ffcf83", "cc803c", "faa855", "7f431b"],
  rojo: ["712a2c", "fb6247", "ff9471", "f35a45", "71202b"],
  azul: ["184682", "2d90ec", "66bcff", "2876c4", "183b63"],
})
  .map(
    ([id, col]) =>
      `<linearGradient id="${id}" x2="0" y2="1">${col.map((c, i) => `<stop offset="${i / 4}" stop-color="#${c}"/>`).join("")}</linearGradient>`,
  )
  .join("")}
<radialGradient id="tambor"><stop stop-color="#0a192a"/><stop offset=".54" stop-color="#263c50"/><stop offset=".95" stop-color="#607b91"/><stop offset="1" stop-color="#27394b"/></radialGradient>
<pattern id="corte" width="7" height="7" patternUnits="userSpaceOnUse">
<rect width="7" height="7" fill="#34495d"/><path d="M-1 1 1 -1M0 7 7 0M6 8 8 6" stroke="#6a8296" stroke-width="1.5"/></pattern>
</defs></svg>`;

function cilindro(x, tope, extremo, y, p, q) {
  const alto = 94;
  return `<g transform="translate(0,${y})">
 ${caja(16, -56, tope - 2, 112, "url(#corte)", 7, "#8ca6bd")}
 ${caja(24, -47, tope - 24, alto, "#091320", 3)}
 ${aceite(24, -47, x - 24, alto, p)}
 ${aceite(x + 20, -47, tope - x - 20, alto, q, true)}
 ${caja(26, -74, 13, 27, oscuro, 0)}${aceite(28, -74, 9, 27, p)}
 ${caja(tope - 14, -74, 13, 27, oscuro, 0)}${aceite(tope - 12, -74, 9, 27, q, true)}
 ${caja(x + 16, -9, extremo - x - 16, 18)}
 ${caja(x, -47, 21, 94, acero, 3)}${caja(x + 5, -47, 5, 94, "#213143", 0)}
 ${caja(x + 17, -39, 7, 78, oscuro)}
 ${caja(extremo - 8, -15, 8, 30)}
 ${[-29, 29].map((h) => resorte(x + 24, tope, h, 9)).join("")}
 </g>`;
}

export function puntoBanda(holgura, i) {
  const cx = 319,
    cy = 104,
    radio = 67;
  const fin = -4.41 + 0.31 * holgura;

  const a = 1.22 + (fin - 1.22) * i;
  const r = radio + 6 + 4.4 * holgura * Math.min(1, i * 5);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function banda(id, s, p, q) {
  const trasero = id === "low",
    x = s.carrera;
  const oreja = trasero ? 203 + s.vastago : s.oreja.x;
  const cx = 319,
    cy = 104,
    radio = 67;
  const punto = (i) => puntoBanda(s.holgura, i);
  const arco = "M" + repetir(83, (i) => punto(i / 82).join(",") + " ");
  const [bx, by] = punto(1);
  const [ax, ay] = punto(0);
  let l = trasero
    ? cilindro(57 + 24 * x, 143, oreja, 190, p, q)
    : cilindro(43 + 42 * x, 128, s.entrada.x - 7, 132, p, q);
  if (!trasero) {
    const { pivote: a, entrada: b, salida: c } = s;
    const brazo = `M${a.x} ${a.y + 49}L${b.x} ${b.y + 49}`;
    const barra = `M${c.x} ${c.y + 49}L${oreja} 190`;
    l += linea(brazo, "#060f18", 23) + linea(brazo, acero, 20) + linea(brazo, "#3e5971", 8);
    l += linea(barra, "#08131d", 15) + linea(barra, "#d69147", 11);
    l += perno(b.x, b.y + 49, 9) + perno(a.x, a.y + 49, 13) + perno(c.x, c.y + 49, 9);
  }
  const borde = s.carga > 0 ? "#81ebde" : "#cc8d4e";
  return (
    l +
    disco(cx, cy, radio, "url(#tambor)", "#a2bbd0") +
    disco(cx, cy, radio - 6, "none", "#182835") +
    disco(cx, cy, radio - 9, "none", "#8198af") +
    repetir(10, (i) => {
      const a = (i * Math.PI) / 5;
      return disco(cx + 43 * Math.cos(a), cy + 43 * Math.sin(a), 7, "#0b1621", "#7491aa");
    }) +
    disco(cx, cy, 31, acero) +
    disco(cx, cy, 25, oscuro) +
    disco(cx, cy, 18, "#091523") +
    repetir(
      14,
      (i) =>
        `<g transform="rotate(${(i * 360) / 14} ${cx} ${cy})">${caja(cx - 1.7, cy + 15, 3.4, 7, "#5c758a", 0.4, "none")}</g>`,
    ) +
    linea(arco, borde, 12) +
    linea(arco, acero, 8) +
    linea(arco, "#657a8e", 3.2) +
    linea(`M${oreja} 190H${bx - 5}L${bx} ${by}`, acero, 15) +
    perno(oreja, 190, 8) +
    linea(`M${ax} ${ay}V190H391`, acero, 14) +
    caja(379, 166, 20, 48, "url(#corte)", 2, "#7e93aa") +
    caja(370, 182, 39, 16, oscuro) +
    repetir(7, (i) => linea(`M${372 + 5 * i} 183l-3 13`, "#90a8bf", 1.6)) +
    etiqueta(16, 25, "Pistón", `M45 32 V40 L${trasero ? 67 + 24 * x : 53 + 42 * x} ${trasero ? 141 : 83}`) +
    etiqueta(115, 25, "Resorte", `M144 32V43L${trasero ? 116 : 110} ${trasero ? 157 : 99}`) +
    etiqueta(199, 25, "Banda", "M224 32v13l30 14") +
    etiqueta(330, 257, "Anclaje", "M359 239v-12l26-16") +
    (trasero
      ? etiqueta(154, 257, "Varilla", "M175 241v-41")
      : etiqueta(24, 257, "Palanca", "M89 252h28l50-32") +
        etiqueta(210, 257, "Puntal", "M231 242v-16l-24-27"))
  );
}

function embrague(id, s, p, q) {
  const x = s.carrera,
    tcc = id === "tcc",
    n = s.placas.length;
  const recorrido = tcc ? 104 : 60,
    cara = (tcc ? 228 : 163) + recorrido * x;
  const ancho = tcc ? 20 : 132 / n;
  const piston = 50 + recorrido * x;
  const fin = tcc ? 352 : 355;
  const placa = (i) => {
    const pasta = tcc || i % 2;
    const a = (tcc ? 228 : 163) + i * ancho + s.placas[i] * recorrido;
    return (
      caja(a, pasta ? 67 : 54, ancho, pasta ? 61 : 64, pasta ? bronce : acero, 1) +
      (pasta
        ? caja(a + ancho * 0.32, 68, ancho * 0.36, 60, oscuro, 0.5, "none")
        : linea(`M${a + 2} 61v50`, "#c1d7e8", 1))
    );
  };
  const mitad =
    caja(26, 43, 371, 15, "url(#corte)", 3, "#8298ad") +
    caja(26, 48, 13, 94, "url(#corte)", 2, "#8298ad") +
    caja(39, 58, 147, 71, "#101923") +
    aceite(39, 58, piston - 39, 71, p) +
    aceite(piston + 28, 82, fin - piston - 28, 45, q, true) +
    caja(14, 78, 25, 15, oscuro, 0) +
    aceite(14, 80, 25, 11, p) +
    caja(piston, 58, 25, 71, acero, 3) +
    caja(piston + 6, 58, 5, 71, "#1a2b39", 0) +
    caja(piston + 18, 68, cara - piston - 18, 17, acero, 1) +
    caja(cara - 11, 64, 11, 37, acero, 1) +
    (tcc ? "" : resorte(piston + 25, 158, 109, 10) + caja(158, 91, 5, 40, oscuro)) +
    caja(163, 124, 235, 15, oscuro, 1) +
    repetir(25, (i) => caja(168 + i * 9, 124, 5, 5, acero, 0)) +
    repetir(n, placa) +
    caja(fin, 56, 17, 65, acero, 1, s.carga ? "#77f5de" : "#0b1523") +
    caja(fin + 17, 53, 7, 46, oscuro, 0);
  return (
    mitad +
    `<g transform="translate(0 279) scale(1 -1)">${mitad}</g>` +
    caja(12, 129, 397, 21, oscuro, 1) +
    linea("M6 139.5H416", "#8fa6ba", 0.8) +
    etiqueta(24, 24, "Pistón", `M51 30h${piston - 39}v33`) +
    etiqueta(199, 24, tcc ? "Forro" : "Discos", `M225 30h${(tcc ? cara + 10 : 278) - 225}v35`) +
    etiqueta(308, 24, tcc ? "Cubierta" : "Reacción", "M358 30v27") +
    (tcc
      ? etiqueta(28, 265, "Bloqueo por diferencial")
      : etiqueta(39, 265, "Resorte", `M103 260h${(piston + 183) / 2 - 103}v-80`)) +
    etiqueta(272, 265, tcc ? "Una cara" : n / 2 + " pares", "M299 250v-34")
  );
}
export function corte(id, estado, p, q) {
  return estado.placas ? embrague(id, estado, p, q) : banda(id, estado, p, q);
}
