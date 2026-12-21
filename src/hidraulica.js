import { resolverPotencia } from "./potencia.js";
import { chambers, pressureSpec, shiftSignals } from "./datos.js";

// Estimación de la revisión 5. La correspondencia con las galerías físicas está sin verificar.

const ports = Object.keys(chambers);
const emptyPressure = () => Object.fromEntries(ports.map((key) => [key, 0]));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function command(gear, selector = "D", lock = false) {
  const forward = /^[1-5]$/.test(gear);
  const manual = forward && (selector === "M1" || selector === "M2");
  if (forward) {
    // En «2» manual se usa la relación de tercera automática (Ford y ATSG p. 5).
    if (manual) gear = selector === "M2" ? "3" : "1";
    if (selector === "OFF" && gear === "5") gear = "4";
  }
  const range = forward ? (manual ? selector : "D") : gear;
  const bits = manual
    ? selector === "M2"
      ? "1101"
      : "1001"
    : selector === "OFF" && gear === "4"
      ? "0001"
      : shiftSignals[gear];
  const [ss1, ss2, ss3, ss4] = Array.from(bits, (c) => c === "1");
  // La corredera manual decide si la presión va a reversa o a avance.
  // La misma combinación de cuatro señales sirve para P, N, R y D1.
  const routes = {
    fwd: forward,
    direct: range === "R" || (forward && !ss1),
    coast: forward && ss4,
    od: forward && ss3,
    int: forward && ss2,
    low: range === "R" || range === "M1",
    tcc: lock && forward && !manual && +gear >= 3,
  };
  return { gear, range, bits, routes, estacionamiento: gear === "P", manual, selector };
}
function supply(cmd, rpm, load, prime = 1) {
  const spec = pressureSpec[cmd.range] || pressureSpec[cmd.range === "P" ? "N" : "D"];
  const [el, eh, ll, lh] = spec.idle;
  const base = (el + eh) / 2,
    line0 = (ll + lh) / 2;
  const [al, ah, fl, fh] = spec.stall || spec.idle;
  const boost = (al + ah) / 2 - base;
  const epc = base + boost * clamp01(load);
  const regulated = line0 + (boost ? ((epc - base) * ((fl + fh) / 2 - line0)) / boost : 0);
  // El impulsor y la bomba giran con la cubierta aun con la turbina detenida.
  const pump = ((Math.max(0, rpm) * 9.5 * 0.85) / 1000) * clamp01(prime);
  return { pump, regulated, epc, spec };
}
// Red de parámetros concentrados. El caudal útil se reparte entre la
// carga del convertidor, refrigeración, engrase, actuadores y retorno.
function solveOil(cmd, src, previous, dt) {
  const p = { ...previous };
  const incoming = ports.filter((key) => cmd.routes[key]);
  const leaving = ports.filter((key) => !cmd.routes[key]);
  let result;
  const steps = Math.max(1, Math.ceil(dt / 0.002)),
    step = dt / steps;
  for (let n = 0; n < steps; n++) {
    // Antes de aplicar una combinación nueva se descarga el circuito saliente.
    // Evita dos bandas o dos relaciones incompatibles bajo presión simultánea.
    const waiting = dt > 0 && leaving.some((key) => p[key] > 8);
    const feeds = waiting ? [] : incoming;
    const available = Math.min(src.regulated, (src.pump / 0.39) ** 2);
    if (!dt) for (const key of ports) p[key] = cmd.routes[key] ? available : 0;
    const feed = (key, line) => chambers[key][1] * Math.sqrt(Math.max(0, line - p[key]));
    const demand = (line) => 0.39 * Math.sqrt(line) + feeds.reduce((s, key) => s + feed(key, line), 0);
    let line = available;
    if (demand(line) > src.pump + 1e-9) {
      let lo = 0,
        hi = line;
      for (let j = 0; j < 26; j++) {
        let mid = (lo + hi) / 2;
        if (demand(mid) > src.pump) hi = mid;
        else lo = mid;
      }
      line = lo;
    }
    const aux = 0.39 * Math.sqrt(line);
    let used = 0,
      drain = 0;
    for (const key of ports) {
      const C = chambers[key][0];
      const mult = (step * 1000) / (60 * C);
      if (feeds.includes(key) && src.pump > 0) {
        if (line >= p[key]) {
          const q = mult ? Math.min(feed(key, line), (line - p[key]) / mult) : 0;
          p[key] += q * mult;
          used += q;
        } else if (p[key] > available) {
          // El caudal a bajas rpm también limita la presión que puede sostener la cámara.
          const excess = p[key] - available;
          const drop = Math.min(excess, mult * 0.32 * Math.sqrt(excess));
          p[key] -= drop;
          if (mult) drain += drop / mult;
        }
      } else if (!cmd.routes[key] || !src.pump) {
        const drop = Math.min(p[key], mult * 0.59 * Math.sqrt(p[key]));
        p[key] -= drop;
        if (mult) drain += drop / mult;
      }
    }
    const bypass = Math.max(0, src.pump - aux - used);
    result = { p, line, epc: Math.min(line, src.epc), pump: src.pump, bypass, aux, used, drain, waiting };
  }
  return result;
}
function spoolFraction(part, state) {
  if (!part.branch) return travelFraction(part.role, state);
  const key = part.branch;
  if (key === "line" || key === "charge") return clamp01(state.line / 95);
  if (key === "epc") return clamp01(state.epc / 123);
  if (key === "manual") return { P: 0, R: 0.2, N: 0.4, D: 0.6, M2: 0.8, M1: 1 }[state.cmd.range];
  if (key === "reverse") return state.cmd.gear === "R" ? travelFraction("low", state) : 0;
  return travelFraction(key, state);
}
function travelFraction(key, state) {
  if (key === "park") return state.cmd.gear === "P" ? 1 : 0;
  if (!ports.includes(key)) return 0;
  // Umbrales de muelle y final de carrera ilustrativos.
  return clamp01((state.p[key] - 8) / 30);
}
function oilState(cmd, rpm, load, slip, previous = null, dt = 0) {
  const source = supply(cmd, rpm, load);
  const result = solveOil(cmd, source, previous?.p || emptyPressure(), dt);
  result.cmd = cmd;
  result.source = source;
  result.engine = rpm;
  // Adaptador de las siete cámaras del ensamble R5. La presión al tope
  // supera los 38 psi de precarga y carrera de esta revisión.
  result.piezas = Object.fromEntries(
    ports.map((key) => [
      key,
      {
        carrera: travelFraction(key, result),
        carga: Math.max(0, result.p[key] - 38),
      },
    ]),
  );
  result.tren = resolverPotencia(result.piezas, {
    motor: rpm,
    deslizamiento: slip,
    estacionamiento: cmd.estacionamiento,
    aceite: result.pump > 0,
  });
  result.turbine = result.tren.convertidor.turbina;
  result.applied = ports.filter((key) => result.piezas[key].carga > 0).concat(result.tren.pasivos);
  // power es la disponibilidad hidráulica de R5. No condiciona el giro.
  result.power =
    rpm > 0 &&
    !result.waiting &&
    ports.every((key) => key === "tcc" || !cmd.routes[key] || result.piezas[key].carga > 0);
  result.settled = ports.every(
    (key) => Math.abs(result.p[key] - (cmd.routes[key] ? result.line : 0)) < 0.001,
  );
  return result;
}

function isActive(i, oil) {
  return (
    (i.branch && spoolFraction(i, oil) > 0) ||
    oil.applied.includes(i.role) ||
    (i.role?.startsWith("SS") && oil.cmd.bits[Number(i.role[2]) - 1] === "1") ||
    (i.role === "EPC" && oil.epc > 0) ||
    (i.role === "TCC" && oil.cmd.routes.tcc && oil.line > 0)
  );
}

export { command, emptyPressure, isActive, oilState, ports, spoolFraction, travelFraction };
