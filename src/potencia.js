import { trains } from "./datos.js";

const limitar = (x) => Math.max(0, Math.min(1, x));
const eps = 1e-8;
// Presión residual equivalente para acople pleno. Parámetros de estudio.
export const umbrales = { friccion: 48, tcc: 24 };
function acople(pieza, umbral) {
  return pieza?.carrera === 1 && pieza.carga > 0 ? limitar(pieza.carga / umbral) : 0;
}

// Las rpm de bomba hidráulica y de impulsor siguen al motor aunque se cale
// la turbina. La orden eléctrica del TCC no entra en esta función.
export function convertidor(motor, deslizamiento, piston, aceite = true, calado = false) {
  const impulsor = Math.max(0, motor);
  const contacto = acople(piston, umbrales.tcc);
  const bloqueo = impulsor && !calado ? contacto : 0;
  const relacion =
    calado || !impulsor ? 0 : bloqueo + (1 - bloqueo) * (aceite ? 1 - limitar(deslizamiento) : 0);
  const turbina = impulsor * relacion;
  // Aproximación de la rueda libre del estator en tracción. Por encima
  // del punto de acoplamiento desaparece la reacción multiplicadora.
  const estator = aceite ? impulsor * limitar((relacion - 0.85) / 0.15) : 0;
  const multiplicacion = aceite ? 1 + (1 - bloqueo) * limitar(1 - relacion / 0.85) : null;
  const estado = !impulsor
    ? "Parado"
    : calado || (aceite && turbina === 0)
      ? "Calado"
      : bloqueo === 1
        ? "Bloqueado"
        : bloqueo > 0
          ? "Modulando"
          : !aceite
            ? "Sin alimentación"
            : piston?.carrera > 0
              ? "Sin carga"
              : "Abierto";
  return {
    impulsor,
    turbina,
    estator,
    estado,
    bloqueo,
    multiplicacion,
    diferencia: impulsor - turbina,
    deslizamiento: impulsor ? 1 - relacion : 0,
  };
}

// Sistema de dos incógnitas (salida y solar común) después de eliminar
// la corona de avance y el porta de baja mediante Willis. Cada fila impone
// a·salida + b·solar = c. Los contactos con deslizamiento tienen peso finito.
// La solución ponderada en 2D es la media de las intersecciones independientes
// con pesos w1*w2*det². Se conservan primero todas las restricciones rígidas.
function resolverFilas(filas) {
  const rigidas = filas.filter((r) => r[3] === 1);
  let peso = 0,
    out = 0,
    solar = 0;
  const w = (k) => (k === 1 ? 1 : k / (1 - k));
  for (let i = 0; i < filas.length; i++) {
    const [a, b, c, k] = filas[i];
    if (!k) continue;
    for (let j = 0; j < i; j++) {
      const [d, e, f, l] = filas[j];
      const det = a * e - b * d;
      if (!l || Math.abs(det) < eps) continue;
      const x = (c * e - b * f) / det,
        y = (a * f - c * d) / det;
      if (rigidas.some(([u, v, z]) => Math.abs(u * x + v * y - z) > eps)) continue;
      const factor = w(k) * w(l) * det * det;
      peso += factor;
      out += factor * x;
      solar += factor * y;
    }
  }
  return peso ? { out: out / peso, solar: solar / peso } : null;
}

export function resolverTren(piezas, estacionamiento = false) {
  // En avance, el paquete mantenido sirve como referencia de presión
  // disponible para las fricciones que se relevan.
  const umbral = Math.max(umbrales.friccion, 0.85 * (piezas.fwd?.carga ?? 0));
  const cap = Object.fromEntries(
    ["fwd", "direct", "coast", "od", "int", "low"].map((id) => [id, acople(piezas[id], umbral)]),
  );
  const { fwd, direct, coast, od, low, int: intermedia } = cap;
  const f = trains.f.ring / trains.f.sun,
    b = trains.b.ring / trains.b.sun;
  // Bajo tracción la rueda libre OD impide que el eje central quede atrás.
  // La banda OD detiene el solar. Retención lo une a la entrada.
  // Una retención que aún desliza no puede levantar una banda ya firme.
  const frenado = od === 1 ? 1 : (od * (1 - coast)) / (1 - od * coast);
  const os = 1 - frenado;
  const h = 1 + ((1 - os) * trains.o.sun) / trains.o.ring;
  const corona = [(1 + f) / f, -1 / f],
    porta = [b / (1 + b), 1 / (1 + b)];
  const referencia = porta.map((v) => (v * (1 + b)) / (1 + b / (1 + f)));
  // Si ambas vías del solar ya cubren la reacción, eliminar el sesgo
  // del porta libre. En un relevo parcial sólo se pondera la parte sin cubrir.
  const libre = Math.max(0, 1 - intermedia - direct) / Math.max(eps, (1 - intermedia) * (1 - direct));
  const filas = [
    [...corona, h, fwd],
    [0, 1, h, direct],
    [0, 1, 0, intermedia],
    [...porta, 0, low],
    [1, 0, 0, estacionamiento ? 1 : 0],
    // En ausencia de reacción completa se representa un vehículo detenido.
    // Con avance bajo tracción, la referencia libre es el porta trasero.
    ...(fwd
      ? [
          [...referencia, 0, libre / (1 + libre)],
          [...corona, 0, 0.5],
        ]
      : [
          [1, 0, 0, 0.5],
          [0, 1, 0, 0.5],
        ]),
  ];
  let solucion = resolverFilas(filas);
  // La rueda libre trasera no permite que el portaplanetas retroceda.
  if (solucion && solucion.solar + b * solucion.out < -eps)
    solucion = resolverFilas([...filas, [...porta, 0, 1]]);
  const conflicto = !solucion || (od === 1 && coast === 1);
  const { out, solar } = conflicto ? { out: 0, solar: 0 } : solucion;
  const fr = out + (out - solar) / f,
    bc = (solar + b * out) / (1 + b);
  const v = { in: 1, h, os, oc: 1, or: h, fs: solar, fc: out, fr, bs: solar, bc, br: out, out };
  for (const [clave, dientes] of Object.entries(trains)) {
    const c = v[clave + "c"];
    v[clave + "p"] = c + ((c - v[clave + "s"]) * dientes.sun) / dientes.planet;
  }
  const pasivos = [];
  if (estacionamiento) pasivos.push("park");
  if (!conflicto && (fwd || direct) && !od && !coast) pasivos.push("ofree");
  if (!conflicto && fwd && Math.abs(bc) < eps && !low) pasivos.push("bfree");
  const resbala = Object.values(cap).some((x) => x > 0 && x < 1);
  const estado = estacionamiento
    ? "Estacionamiento"
    : conflicto
      ? "Restricciones incompatibles"
      : Math.abs(out) < eps
        ? "Sin tracción"
        : resbala
          ? "En transición"
          : out < 0
            ? "Reversa"
            : "Avance";
  return { v, cap, pasivos, estado, conflicto, resbala, relacion: Math.abs(out) > eps ? 1 / out : null };
}

export function resolverPotencia(piezas, { motor, deslizamiento, estacionamiento = false, aceite = true }) {
  const tren = resolverTren(piezas, estacionamiento);
  const c = convertidor(motor, deslizamiento, piezas.tcc, aceite, tren.conflicto);
  const rpm = { engine: c.impulsor, pump: (c.impulsor * 24) / 30, stator: c.estator };
  for (const [key, v] of Object.entries(tren.v)) rpm[key] = v * c.turbina;
  return { ...tren, convertidor: c, rpm };
}
