// Banco OD aislado. Coordenadas absolutas en radianes, inercia en kg·m².
// El porta tiene muñones ideales. Cada satélite gira independientemente.
// No se importa la cinemática del vehículo ni una tabla de velocidades.
const C = 267, R = 266, S = 271;
const vuelta = 2 * Math.PI;
export const dt = 1 / 20000;
const clip = (x, a, b) => Math.min(Math.max(x, a), b);

export function perfil(par, u, v, solo) {
  // Continuación de las dos fronteras medidas por barrido. El sentido y
  // el avance de la frontera salen de los contactos del principio y final.
  const m = par.muestras, n = m.length - 1;
  const fase = (u * par.z) / vuelta, ciclos = Math.floor(fase);
  const x = (fase - ciclos) * n, i = Math.min(n - 1, Math.floor(x));
  const t = x - i, a = m[i], b = m[i + 1];
  const avance = ciclos * Math.sign(m[n][0] - m[0][0]) * vuelta / par.zp;
  const limites = [];
  for (let l = 0; l < 2; l++) {
    if(solo!==undefined&&solo!==l)continue;
    const delta = b[l] - a[l];
    const angulo = avance + a[l] + t * delta;
    const radio = Math.abs(delta);
    // Si la posición está lejos, basta el intervalo de búsqueda.
    // Toda cara que pueda dar una reacción se mide en la malla.
    const cerca = v === undefined || (l ? angulo - v : v - angulo) <= radio;
    const borde = cerca
      ? par.limite(u, i, ciclos, l, angulo, radio)
      : { angulo, punto: (t < .5 ? a : b)[2 + l] };
    limites.push({ ...borde, pendiente: delta * n * par.z / vuelta, cerca });
  }
  return limites;
}

// Filas de no penetración. Con u = central − porta y v = satélite − porta,
// el espacio admisible es inferior(u) ≤ v ≤ superior(u).
function filas(par, q, inv, h, pred) {
  const p = par.satelite, g = par.central;
  const u = q[g] - q[C], v = q[p] - q[C];
  const du = h * (pred[g] - pred[C]);
  return perfil(par, u + du, v + h * (pred[p] - pred[C])).map(({ angulo, pendiente, cerca }, lado) => {
    const jp = lado ? -1 : 1, jg = -pendiente * jp, jc = -jg - jp;
    const k = inv[g] * jg ** 2 + inv[C] * jc ** 2 + inv[p];
    return { p, g, lado, jp, jg, jc, k, du, cerca, libre: jp * (v - angulo + pendiente * du) / h, impulso: 0 };
  });
}
function aplicar(f, w, inv, impulso) {
  w[f.p] += impulso * f.jp * inv[f.p];
  w[f.g] += impulso * f.jg * inv[f.g];
  w[C] += impulso * f.jc * inv[C];
  f.impulso += impulso;
}
function holgura(f, w) {
  return f.libre + f.jp * w[f.p] + f.jg * w[f.g] + f.jc * w[C];
}
function mixto(a, b, inv) {
  return a.jp * b.jp * inv[a.p] + a.jc * b.jc * inv[C] + (a.g === b.g ? a.jg * b.jg * inv[a.g] : 0);
}

// Proyección por bloques. Cada perno aporta un bloque de hasta cuatro
// desigualdades. Se prueban las caras libres, una cara o dos contactos
// simultáneos con impulsos exclusivamente compresivos.
function proyectar(bloque, w, inv) {
  for (const f of bloque) if (f.impulso) aplicar(f, w, inv, -f.impulso);
  let libre = true;
  for (const f of bloque) {
    f.gap = holgura(f, w);
    if (f.gap < 0) libre = false;
  }
  if (libre) return;
  for (const f of bloque) {
    if (f.gap >= 0) continue;
    const l = -f.gap / f.k;
    if (bloque.every(b => b === f || b.gap + mixto(b, f, inv) * l >= -1e-10)) {
      aplicar(f, w, inv, l);
      return;
    }
  }
  for (const a of bloque) for (const b of bloque) {
    if (a.g >= b.g) continue;
    const ab = mixto(a, b, inv), det = a.k * b.k - ab * ab;
    if (det <= 0) continue;
    const x = (ab * b.gap - b.k * a.gap) / det;
    const y = (ab * a.gap - a.k * b.gap) / det;
    if (x >= 0 && y >= 0 &&
      bloque.every(f => f === a || f === b || f.gap + mixto(f, a, inv) * x + mixto(f, b, inv) * y >= -1e-10)) {
      aplicar(a, w, inv, x);
      aplicar(b, w, inv, y);
      return;
    }
  }
  throw Error("No existe proyección admisible en el perno. Revisar el paso temporal.");
}

export function banco(datos, presentes = Object.keys(datos.masas).map(Number), fijo = true) {
  const ids = new Set(presentes);
  if (![C, R, S].every(i => ids.has(i))) throw Error("El banco requiere los tres miembros centrales");
  const contactos = datos.pares.filter(a => ids.has(a.satelite) && ids.has(a.central));
  const grupos = new Map();
  for (const par of contactos) {
    if (!grupos.has(par.satelite)) grupos.set(par.satelite, []);
    grupos.get(par.satelite).push(par);
  }
  const q = {}, w = {}, I = {}, inv = {};
  for (const i of ids) {
    q[i] = w[i] = 0;
    I[i] = datos.masas[i].momento;
  }
  for (const i of ids) I[C] += datos.masas[i].orbital;
  for (const i of ids) inv[i] = fijo && i === S ? 0 : 1 / I[i];
  let tiempo = 0, carga = 0, reaccion = 0, defecto = 0;
  const pasos = new Map(contactos.map(a => [a, { par: a, inferior: 0, superior: 0 }]));

  function paso(parEntrada, freno, h = dt) {
    if (!(h > 0 && h <= dt) || !Number.isFinite(parEntrada) || !Number.isFinite(freno) || freno < 0)
      throw Error("Entrada de banco inválida");
    let pred = w, libre, bloques, l;
    // Corregir la linealización de los contactos a la posición implícita.
    for (let iter = 0; iter < 6; iter++) {
      libre = { ...w };
      libre[C] += parEntrada * h * inv[C];
      bloques = [];
      for (const pares of grupos.values()) {
        const bloque = [];
        for (const a of pares) {
          const dos = filas(a, q, inv, h, pred);
          for (const f of dos) f.estado = pasos.get(a);
          bloque.push(...dos);
        }
        bloques.push(bloque);
      }
      // El freno de carga puede sostener la corona en reposo, nunca impulsarla.
      // Proyectar también DESPUÉS de aplicar los contactos. El impulso
      // del último flanco puede cambiar el sentido de la velocidad que
      // vio el freno. Resolver el impulso total desde el momento sin freno
      // permite decidir entre adherencia y deslizamiento en cada barrido.
      l = 0;
      const frenar = () => {
        const momento = libre[R] * I[R] - l;
        l = clip(-momento, -h * freno, h * freno);
        libre[R] = (momento + l) * inv[R];
      };
      frenar();
      for (let j = 0; j < 40; j++) {
        const antes = libre[R];
        for (const b of bloques) proyectar(b, libre, inv);
        frenar();
        if (Math.abs(libre[R] - antes) < 1e-10 &&
            bloques.every(b => b.every(f => f.impulso ? Math.abs(holgura(f, libre)) < 1e-8 : holgura(f, libre) >= -1e-8))) break;
      }
      if (bloques.every(b => b.every(f => !f.impulso ||
          (f.cerca && Math.abs(f.du - h * (libre[f.g] - libre[C])) <= 1e-12)))) break;
      pred = libre;
    }
    reaccion = 0;
    carga = l / h;
    defecto = 0;
    for (const bloque of bloques) for (const f of bloque) {
      f.estado[f.lado ? "superior" : "inferior"] = f.impulso / h;
      if (f.g === S && fijo) reaccion -= f.jg * f.impulso / h;
      defecto = Math.max(defecto, Math.max(0, -holgura(f, libre)) * h);
    }
    for (const i of ids) {
      w[i] = libre[i];
      q[i] += w[i] * h;
    }
    tiempo += h;
  }
  function medir() {
    const enlaces = [];
    for (const { par, inferior, superior } of pasos.values()) {
      const p = par.satelite, g = par.central;
      const [lo, hi] = perfil(par, q[g] - q[C], q[p] - q[C]);
      const v = q[p] - q[C], a = v - lo.angulo, b = hi.angulo - v;
      const lado = superior > 0 || (!inferior && b < a) ? hi : lo;
      enlaces.push({ p, g, juego: Math.min(a, b), punto: lado.punto, par: inferior - superior });
    }
    let energia = 0, momento = 0;
    for (const i of ids) {
      energia += I[i] * w[i] ** 2 / 2;
      momento += I[i] * w[i];
    }
    return { tiempo, q: { ...q }, w: { ...w }, enlaces, carga, reaccion, defecto, energia, momento };
  }
  return { paso, medir };
}
