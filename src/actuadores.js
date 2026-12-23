import { equilibrioPieza } from "./equilibrio.js";

// Carreras normalizadas y presiones equivalentes. El reloj describe un ensayo
// didáctico, sin mapas de tiempo ni cotas de fabricación de Ford.
export const traslapeInicial = 0.12;
const limitar = (x) => Math.min(1, Math.max(0, x));
const fricciones = { fwd: 6, direct: 5, coast: 2 };
const eps = 1e-8;

// La zapata del pistón alcanza cada placa al consumir su juego. La placa de
// reacción está en 1 y permanece fija. Las posiciones descuentan los espesores.
function paquete(id, x) {
  const n = id === "tcc" ? 1 : fricciones[id] * 2;
  const placas = Array.from({ length: n }, (_, i) => Math.max(x, i / n));
  const juegos = placas.map((p, i) => (placas[i + 1] ?? 1) - p);
  return { placas, juegos, holgura: 1 - x };
}

// Coordenadas en unidades del corte lateral. Pivote fijo y contacto deslizante
// en la cara del émbolo. El puntal es una biela rígida con salida guiada.
export function transmision(id, x) {
  if (id === "low") return { vastago: 24 * x, banda: x, holgura: 1 - x };
  const pivote = { x: 174, y: 199 },
    largo = 117,
    corto = 58,
    longitud = 63;
  const posicion = (f) => {
    const angulo = Math.asin((42 * f - 21) / largo);
    const extremo = (r) => ({ x: pivote.x + r * Math.sin(angulo), y: pivote.y - r * Math.cos(angulo) });
    const salida = extremo(corto);
    const oreja = { x: salida.x + Math.sqrt(longitud ** 2 - (salida.y - 141) ** 2), y: 141 };
    return { angulo, pivote, entrada: extremo(largo), salida, oreja };
  };
  const p = posicion(x),
    inicio = posicion(0).oreja.x;
  const banda = (p.oreja.x - inicio) / (posicion(1).oreja.x - inicio);
  return { ...p, banda, holgura: 1 - banda };
}

function valor(puntos, t) {
  if (t <= 0) return puntos[0][1];
  if (t >= 1) return puntos.at(-1)[1];
  const i = puntos.findIndex(([u]) => u >= t);
  const [u0, y0] = puntos[i - 1],
    [u1, y1] = puntos[i];
  const s = (t - u0) / (u1 - u0);
  return y0 + (y1 - y0) * s * s * (3 - 2 * s);
}

function perfil(a, b, resorte, inicio, fin) {
  const { precarga, rigidez } = resorte,
    contacto = precarga + rigidez;
  const puntos = [[0, 0]];
  const añadir = (t, f) => {
    if (f > 0 && f < 1) puntos.push([t, f]);
  };
  // Se interpola con un único coeficiente para las dos caras. Los hitos
  // fuera del intervalo desaparecen si se interrumpe la transición.
  const sube = b > a;
  if (sube) {
    añadir(inicio * 0.31, (precarga - a) / (b - a));
    // Reanudar justo en el contacto conserva el inicio del relevo.
    if (Math.abs(a - contacto) <= eps && b > contacto + eps) puntos.push([inicio, 0]);
    else añadir(inicio, (contacto - a) / (b - a));
    if (inicio < fin && a <= contacto && b > contacto)
      añadir(fin, (contacto + 0.85 * (b - contacto) - a) / (b - a));
  } else if (a > b) {
    if (inicio < fin && a > contacto && b <= contacto) añadir(inicio, (0.15 * (a - contacto)) / (a - b));
    if (Math.abs(b - contacto) <= eps && a > contacto + eps) puntos.push([fin, 1]);
    else añadir(fin, (contacto - a) / (b - a));
    añadir(fin + 0.56 * (1 - fin), (precarga - a) / (b - a));
  }
  puntos.push([1, 1]);
  return puntos;
}

export function planificar(red, desde, hasta, { traslape = traslapeInicial, inversion = false } = {}) {
  const entra = [],
    sale = [],
    mantiene = [],
    piezas = {};
  for (const [id, c] of Object.entries(red.componentes)) {
    if (c.tipo !== "piston") continue;
    const a = equilibrioPieza(c, desde),
      b = equilibrioPieza(c, hasta);
    const antes = a.residual > eps && a.carrera === 1;
    const despues = b.residual > eps && b.carrera === 1;
    if (antes && despues) mantiene.push(id);
    else if (antes) sale.push(id);
    else if (despues) entra.push(id);
    piezas[id] = {
      c,
      puertos: Object.keys(c.pilotos),
      inicial: a.piloto,
      final: b.piloto,
      referencia: Math.max(a.residual, b.residual, eps),
    };
  }
  const relevo = !!(entra.length && sale.length);
  const ancho = relevo ? Math.max(0, Math.min(0.3, traslape)) : traslapeInicial;
  const margen = inversion ? -0.14 : ancho / 2;
  const inicio = 0.5 - margen,
    fin = 0.5 + margen;
  for (const pieza of Object.values(piezas)) {
    pieza.puntos = perfil(pieza.inicial, pieza.final, pieza.c.resorte, inicio, fin);
  }
  return {
    desde,
    hasta,
    piezas,
    entra,
    sale,
    mantiene,
    inversion,
    intervalo: relevo && fin > inicio ? [inicio, fin] : null,
  };
}

export function muestrear(plan, fraccion) {
  const t = limitar(fraccion),
    presiones = {},
    piezas = {},
    aplicados = [];
  for (const [id, { c, puertos, puntos, referencia }] of Object.entries(plan.piezas)) {
    const u = valor(puntos, t);
    for (const k of puertos) {
      const a = plan.desde[k],
        b = plan.hasta[k];
      presiones[k] = u === 1 ? b : a + (b - a) * u;
    }
    const estado = equilibrioPieza(c, presiones),
      x = estado.carrera;
    const carga = x === 1 && estado.residual > eps ? estado.residual : 0;
    if (carga) aplicados.push(id);
    piezas[id] = {
      ...estado,
      carga,
      fraccionCarga: carga / referencia,
      ...(id in fricciones || id === "tcc" ? paquete(id, x) : transmision(id, x)),
    };
  }
  const activo = (k) => aplicados.includes(k);
  const simultaneo = plan.entra.some(activo) && plan.sale.some(activo);
  return { t, presiones, piezas, aplicados, simultaneo };
}

// Pistón dimensional del banco. La fuerza sólo aparece después de tomar
// el juego físico y antes de agotar la carrera útil. La precarga y la
// rigidez se expresan como presiones referidas a la cara del pistón.
export function empuje(pieza, presiones, geometria, fraccion=1) {
  const {pilotos, resorte}=pieza;
  const {juego,referencia,tope,area,anterior}=geometria;
  const psi=Object.entries(pilotos).reduce((s,[k,a])=>s+a*presiones[k],0);
  const neta=psi-resorte.precarga*fraccion;
  const k=resorte.rigidez*fraccion;
  const fin=Math.min(juego,tope??Infinity);
  const carrera=k ? Math.max(0,Math.min(fin,neta*referencia/k))
                  : neta>0 ? fin : Math.min(fin,neta<0 ? 0 : anterior);
  const holgura=juego-carrera;
  const fuerza=holgura>0?0:Math.max(0,neta-k*carrera/referencia)*0.006894757293168*area;
  return {psi,carrera,holgura,fuerza};
}
