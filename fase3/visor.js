import { crearCircuito } from "../src/circuito.js";
import { ensayo } from "../src/ordenes.js";
import { familias, calcular, rutaA, situacion, animado, DURACION } from "./flujo.js";
import { escena } from "./escena.js";
import { planificar, muestrear, traslapeInicial } from "../src/actuadores.js";
import { tablero } from "../fase5/tablero.js";
import { banco } from "../fase4/panel.js";
import { ejes } from "./trazado.js";

const $ = (id) => document.getElementById(id);
const activo = (el, v) => el.setAttribute("aria-pressed", String(v));
const on = (el) => el.getAttribute("aria-pressed") === "true";
const number = (v) => v.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const red = crearCircuito();
const nombres = {
  fwd: "Avance",
  direct: "Directo",
  coast: "Retención",
  od: "Banda OD",
  int: "Banda intermedia",
  low: "Baja / reversa",
  tcc: "Bloqueo TCC",
};
const destinos = {
  FWD: "Embrague de avance",
  DIR: "Embrague directo",
  CCL: "Retención",
  OSA: "OD · Aplicación",
  OSR: "OD · Liberación",
  ISA: "Intermedio · Aplicación",
  ISR: "Intermedio · Liberación",
  "CR/R/1": "Baja y reversa",
  D_SERVO: "Servo trasero",
  "CC/BP": "Convertidor · Bypass",
  "CDC/MOD": "Convertidor · Bloqueo",
  LUBE: "Lubricación",
  LINEA: "Presión de línea",
};
const estados = {
  reposo: "En reposo",
  accionada: "Accionada",
  pasante: "Paso libre",
  regulando: "Regulando",
};
let potencia = document.body.dataset.inicio === "tren";
let mecanica = potencia || document.body.dataset.inicio === "actuadores";
let motor = Number($("motor").value);
const tren = tablero(DURACION, () => ({
  motor,
  deslizamiento: Number($("libre").value) / 100,
  estacionamiento: mando.palanca === "P",
  aceite: mando.bombaPsi > 0 && motor > 0,
}));
let plan,
  muestra,
  titulo,
  ultimo,
  cargaAnterior,
  traslape = traslapeInicial;
let marcha = mecanica ? "D3" : "D2",
  sinOD = false,
  mando = ensayo(marcha),
  seleccion = "v12_45",
  filtro = null,
  trace = false;
let resultado,
  camino = null,
  automatico = false,
  sentido = 1,
  pausa = false,
  tiempo = 0,
  edad = 0,
  proxima = 0,
  modificado = false;
let origen = {},
  carreras = {},
  vista;
const ids = Object.keys(ejes);
const cortes = banco(nombres, DURACION, {
  tren,
  buscar(t) {
    secuencia(false);
    congelar(true);
    situar(t);
  },
  repetir() {
    secuencia(false);
    situar(0);
    congelar(false);
  },
  ejemplo(desde, hasta) {
    secuencia(false);
    sinOD = desde.startsWith("C");
    mando = ensayo(desde);
    marcha = desde;
    modificado = false;
    resolver();
    situar(1);
    cambiar(hasta);
  },
  ajustar(v) {
    traslape = v;
    plan = planificar(red, plan.desde, plan.hasta, { traslape, inversion: plan.inversion });
    cortes.preparar(plan, titulo, true);
    actualizarPistones();
  },
});
function situar(t) {
  edad = t * DURACION;
  actualizarPistones();
  moverCarretes();
  informar();
}
function actualizarPistones() {
  muestra = muestrear(plan, edad / DURACION);
  if (mecanica) cortes.mostrar(muestra);
  if (trace) {
    const id = $("destination").value;
    $("portPsi").textContent = number(muestra.presiones[id] ?? resultado.presiones[id]) + " psi";
  }
  const clave = muestra.aplicados.join();
  if (clave === cargaAnterior) return;
  cargaAnterior = clave;
  $("applied").replaceChildren();
  for (const id of muestra.aplicados.length ? muestra.aplicados : [""]) {
    const b = document.createElement("span");
    b.textContent = nombres[id] ?? "Ninguno";
    if (!id) b.className = "off";
    $("applied").append(b);
  }
}
function boton(id, text, parent, action) {
  const b = document.createElement("button");
  b.id = id;
  b.textContent = text;
  b.onclick = action;
  $(parent).append(b);
  return b;
}
for (const [k, c] of Object.entries(familias)) {
  const b = boton("f-" + k, c.nombre, "legend", () => {
    filtro = filtro === k ? null : k;
    if (trace) panel(false);
    actualizarVista();
  });
  b.style.setProperty("--c", c.color);
  b.title = "Aislar " + c.nombre.toLowerCase() + " · pulsa de nuevo para ver todo";
}
for (const k of ids)
  $("piece").add(
    new Option(
      red.componentes[k].bobina ? k + " · " + red.componentes[k].nombre : red.componentes[k].nombre,
      k,
    ),
  );
for (const k of new Set([...Object.keys(destinos), ...Object.keys(red.nodos)])) {
  if (["ESC", "CARTER"].includes(k)) continue;
  $("destination").add(new Option(k + (destinos[k] ? " · " + destinos[k] : ""), k));
}
$("destination").value = "OSA";
function elegir(id) {
  seleccion = id;
  $("piece").value = id;
  actualizarVista();
  indicador();
}
$("piece").onchange = (e) => elegir(e.target.value);
$("piece").value = seleccion;

function secuencia(v) {
  automatico = v;
  sentido = 1;
  activo($("auto"), v);
  $("auto").lastChild.textContent = v ? "Detener" : "Secuencia";
  proxima = tiempo + 3.7;
}
function botonera() {
  $("gears").replaceChildren();
  for (const id of [
    "P",
    "R",
    "N",
    "M2",
    "M1",
    ...(sinOD ? ["C1", "C2", "C3", "C4", "D5"] : ["D1", "D2", "D3", "D4", "D5"]),
  ]) {
    const b = boton("g-" + id, id, "gears", () => {
      secuencia(false);
      cambiar(id);
    });
    b.disabled = id === "D5" && sinOD;
    activo(b, marcha === id);
  }
}
function cambiar(id) {
  marcha = id;
  if (automatico) seleccion = { 3: "v23", 4: "v34" }[id.at(-1)] ?? "v12_45";
  const base = ensayo(id);
  mando.palanca = base.palanca;
  mando.solenoides = base.solenoides;
  modificado = false;
  botonera();
  resolver();
}
$("auto").onclick = () => {
  if (automatico) return secuencia(false);
  if (pausa) congelar(false);
  if (!mando.bombaPsi) mando.bombaPsi = 350;
  if (!motor) {
    motor = 1800;
    $("motor").value = motor;
    lecturasMotor();
  }
  secuencia(true);
  cambiar(sinOD ? "C1" : "D1");
};
$("odOff").onclick = () => {
  sinOD = !sinOD;
  secuencia(false);
  const n = Number(marcha.at(-1));
  cambiar(/^[CD]/.test(marcha) ? (sinOD ? "C" + Math.min(n, 4) : "D" + n) : marcha);
};
$("pump").onclick = () => {
  secuencia(false);
  if (!motor) {
    motor = 1800;
    $("motor").value = motor;
    lecturasMotor();
    mando.bombaPsi = 350;
  } else mando.bombaPsi = mando.bombaPsi ? 0 : 350;
  resolver();
};
$("restore").onclick = () => {
  secuencia(false);
  mando = ensayo(marcha);
  modificado = false;
  filtro = null;
  resolver();
};
for (const k of ["SSA", "SSB", "SSC", "SSD"]) {
  boton(k, k, "coils", () => {
    secuencia(false);
    mando.solenoides[k] = 1 - mando.solenoides[k];
    modificado = true;
    seleccion = { SSA: "v34", SSB: "v23", SSC: "v12_45", SSD: "retencion" }[k];
    resolver();
  });
}
const sliders = {
  epc: [
    () => mando.solenoides.EPC * 100,
    (v) => {
      mando.solenoides.EPC = v / 100;
      seleccion = "principal";
    },
    "%",
  ],
  tcc: [
    () => mando.solenoides.TCC * 100,
    (v) => {
      mando.solenoides.TCC = v / 100;
      seleccion = "modTCC";
    },
    "%",
  ],
  limit: [
    () => mando.bombaPsi,
    (v) => {
      mando.bombaPsi = v;
      seleccion = "principal";
    },
    " psi",
  ],
  temp: [
    () => mando.temperaturaC,
    (v) => {
      mando.temperaturaC = v;
      seleccion = "termostato";
    },
    " °C",
  ],
};
for (const [id, [get, set, unit]] of Object.entries(sliders)) {
  $(id).oninput = () => {
    secuencia(false);
    set(Number($(id).value));
    modificado = true;
    resolver();
  };
}
function lecturasMotor() {
  for (const k of ["motor", "libre"]) {
    const el = $(k);
    el.style.setProperty("--p", (100 * el.value) / el.max + "%");
    $(k + "Val").textContent = el.value + (k === "motor" ? " rpm" : " %");
  }
}
for (const k of ["motor", "libre"])
  $(k).oninput = () => {
    const anterior = motor;
    motor = Number($("motor").value);
    lecturasMotor();
    if (Boolean(motor) !== Boolean(anterior)) resolver();
    else {
      tren.preparar(plan);
      tren.mostrar(muestra);
    }
  };
$("actTcc").onclick = () => {
  $("tcc").value = Number($("tcc").value) > 0 ? 0 : 100;
  $("tcc").dispatchEvent(new Event("input"));
};
function panel(v, bancoActivo = false, verTren = false) {
  potencia = verTren;
  $("driveline").hidden = $("converter").hidden = !potencia;
  $("workbench").classList.toggle("drive", potencia);
  activo($("panelDrive"), potencia);
  lecturasMotor();
  mecanica = bancoActivo;
  $("workbench").hidden = !mecanica;
  $("circuit").hidden = mecanica;
  $("timing").hidden = !mecanica;
  $("valve").hidden = mecanica;
  activo($("panelBench"), mecanica && !potencia);
  document.querySelector("h1 span").textContent = potencia
    ? "Cinemática y convertidor"
    : mecanica
      ? "Actuadores y traslape"
      : "Circuito hidráulico";
  if (!mecanica && !vista) {
    vista = escena($("stage"), red, elegir);
    $("wait").hidden = true;
  }
  if (mecanica && plan) {
    cortes.preparar(plan, titulo);
    cortes.mostrar(muestra);
  }
  trace = v;
  filtro = null;
  activo($("panelControls"), !v && !mecanica);
  activo($("panelTrace"), v);
  $("controls").hidden = v;
  $("trace").hidden = !v;
  document.querySelector(".rail").scrollTop = 0;
  if (resultado) {
    actualizarVista();
    avanzar(0);
  }
}
$("panelDrive").onclick = () => panel(false, true, true);
$("panelBench").onclick = () => panel(false, true);
$("panelControls").onclick = $("clearTrace").onclick = () => panel(false);
$("panelTrace").onclick = () => panel(true);
$("destination").onchange = actualizarVista;

function detalle() {
  const id = $("destination").value,
    psi = resultado.presiones[id];
  const ruta = rutaA(resultado, id);
  const escape = resultado.tramos.find(
    (t) => t.paso.desde === id && t.paso.modo === "retorno" && resultado.abiertos.includes(t.paso),
  );
  $("portPsi").textContent = number(muestra.presiones[id] ?? psi) + " psi";
  $("portInfo").textContent = ruta.length
    ? "Cárter → " + id
    : escape
      ? "Escape abierto"
      : "Sin alimentación";
  $("steps").replaceChildren();
  const lista = ruta.length ? ruta : escape ? [escape] : [];
  for (const t of lista) {
    const p = t.paso,
      c = red.componentes[p.via],
      el = document.createElement("li");
    el.style.setProperty("--c", familias[t.familia].color);
    el.textContent = "→ " + p.hasta;
    const detail = document.createElement("span");
    detail.textContent = c.nombre + (p.inferido ? " *" : "");
    el.append(detail);
    $("steps").append(el);
  }
  $("traceNote").textContent =
    (ruta.length
      ? "Se resalta una ruta alimentada. Un paso con presión puede estar en equilibrio sin circulación."
      : escape
        ? "El escape solo descarga aceite si había presión previa."
        : "No llega presión a este puerto con los mandos actuales.") +
    (lista.some((t) => t.paso.inferido) ? " * Paso inferido." : "");
  return new Set(lista.map((t) => t.i));
}
function actualizarVista() {
  camino = trace ? detalle() : null;
  for (const k of Object.keys(familias)) activo($("f-" + k), filtro === k);
  if (!mecanica)
    vista.actualizar(
      resultado,
      {
        inicio: origen,
        filtro,
        seleccion,
        ruta: camino,
        referencia: on($("body")),
        rotulo: on($("labels")),
      },
      edad,
    );
  informar();
}
function informar() {
  // Al aislar una ruta, el estado del destino depende de su último paso.
  // La bomba puede seguir circulando hacia otros ramales con el servo lleno.
  const ultimo = camino ? [...camino].at(-1) : undefined;
  const active = resultado.tramos.filter(
    (t) => (!camino || t.i === ultimo) && (!filtro || t.familia === filtro),
  );
  const mov = active.filter((t) => animado(situacion(t, edad)));
  const count = mov.length;
  $("feedback").classList.toggle("stopped", pausa || !mando.bombaPsi || !motor || count === 0);
  const texto = pausa
    ? "En pausa"
    : !mando.bombaPsi || !motor
      ? "Bomba detenida"
      : mov.some((t) => t.estado === "descarga")
        ? "Descarga"
        : mov.some((t) => t.estado === "llenado")
          ? "Llenado"
          : count
            ? "Circulación"
            : active.some((t) => t.alimentado)
              ? "Presión estable"
              : "Sin alimentación";
  $("feedback").textContent =
    texto + (filtro ? " · " + familias[filtro].nombre : camino ? " · " + $("destination").value : "");
  $("activity").textContent = modificado
    ? "Mando personalizado"
    : automatico
      ? "Secuencia automática"
      : resultado.estados.modTCC.posicion === "accionada"
        ? "CDC/MOD → CC/BP"
        : "CC/BP → CDC/MOD";
  if (!mando.bombaPsi || !motor) $("activity").textContent = "Sin circulación";
  else if (
    !automatico &&
    !modificado &&
    !resultado.tramos.some((t) => t.paso.modo === "circulacion" && t.alimentado)
  )
    $("activity").textContent = "Convertidor sin circulación";
}
function resolver() {
  const interrumpido =
    ultimo &&
    edad < DURACION &&
    muestra &&
    Object.keys(muestra.presiones).some((k) => muestra.presiones[k] !== resultado.presiones[k]);
  titulo =
    !ultimo || ultimo === marcha
      ? marcha + " · " + (mando.bombaPsi ? "Mandos" : "Descarga")
      : ultimo + " → " + marcha;
  if (interrumpido && ultimo !== marcha) titulo += " *";
  const inversion = (ultimo === "R" && /^[DCM]/.test(marcha)) || (marcha === "R" && /^[DCM]/.test(ultimo));
  ultimo = marcha;
  if (mecanica && pausa) congelar(false);
  origen = { ...carreras };
  edad = pausa ? DURACION : 0;
  resultado = calcular(
    red,
    motor ? mando : { ...mando, bombaPsi: 0 },
    resultado && { presiones: { ...resultado.presiones, ...muestra.presiones } },
  );
  plan = planificar(red, muestra?.presiones ?? resultado.presiones, resultado.presiones, {
    traslape,
    inversion,
  });
  if (mecanica) cortes.preparar(plan, titulo);
  actualizarPistones();
  for (const id of ids) {
    if (origen[id] === undefined || pausa) origen[id] = carreras[id] = resultado.estados[id].carrera;
  }
  $("gear").textContent = marcha;
  $("line").textContent = number(resultado.presiones.LINEA);
  $("piece").value = seleccion;
  activo($("odOff"), sinOD);
  activo($("pump"), mando.bombaPsi > 0 && motor > 0);
  $("caseHint").hidden = !sinOD;
  $("caseHint").textContent =
    marcha === "C3"
      ? "C3 es una reconstrucción. Compara SSD activo e inactivo."
      : "C1–C4 muestran recorridos inferidos con sobremarcha cancelada.";
  for (const k of ["SSA", "SSB", "SSC", "SSD"]) activo($(k), !!mando.solenoides[k]);
  for (const [id, [get, set, sufijo]] of Object.entries(sliders)) {
    const v = Math.round(get());
    $(id).value = v;
    $(id).style.setProperty("--p", (100 * v) / Number($(id).max) + "%");
    $(id + "Val").textContent = v + sufijo;
  }
  actualizarVista();
  indicador();
}
function indicador() {
  const s = resultado.estados[seleccion];
  const f = carreras[seleccion],
    x = 17 + 68 * f;
  $("pct").textContent = Math.round(100 * f) + " %";
  $("shaft").setAttribute("transform", "translate(" + x + " 0)");
  $("chamber").setAttribute("width", x - 12);
  const manual = seleccion === "manual";
  $("spring").style.visibility = manual ? "hidden" : "visible";
  let d = "M" + (x + 145) + " 34";
  for (let i = 1; i < 18; i++) d += " L" + (x + 145 + ((143 - x) * i) / 18) + " " + (i % 2 ? 23 : 45);
  $("spring").setAttribute("d", d + " L288 34");
  $("position").textContent =
    Math.abs(s.carrera - f) > 0.003 ? "En movimiento" : (estados[s.posicion] ?? s.posicion);
  $("force").textContent = manual ? "Varillaje" : "Resorte · " + number(s.resorte) + " psi equiv.";
}

for (const id of ["body", "labels"])
  $(id).onclick = () => {
    activo($(id), !on($(id)));
    actualizarVista();
  };
for (const b of document.querySelectorAll("[data-view]"))
  b.onclick = () => {
    for (const v of document.querySelectorAll("[data-view]")) activo(v, b === v);
    vista.encuadre(b.dataset.view);
  };
$("reset").onclick = () => vista.encuadre();
$("plus").onclick = () => vista.zoom(1.25);
$("minus").onclick = () => vista.zoom(0.8);
function congelar(v) {
  pausa = v;
  $("playIcon").setAttribute("d", v ? "M6 4 20 12 6 20z" : "M6 5h4v14H6zm8 0h4v14h-4z");
  const label = v ? "Reanudar" : "Pausar";
  $("play").querySelector("span").textContent = label;
  $("play").setAttribute("aria-label", label + " movimiento");
  informar();
}
$("play").onclick = () => congelar(!pausa);
$("help").onclick = () => $("guide").showModal();
$("close").onclick = () => $("guide").close();
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    congelar(!pausa);
  }
});
function avanzar(dt) {
  if (!pausa) {
    const delta = dt * Number($("speed").value);
    tiempo += delta;
    const anterior = edad;
    edad += delta;
    if (automatico && tiempo >= proxima) {
      // Al avanzar el reloj de prueba por saltos, completar el cambio
      // anterior antes de tomar las presiones de la siguiente marcha.
      if (anterior < DURACION) situar(1);
      const actual = Number(marcha.at(-1));
      if (actual === (sinOD ? 4 : 5)) sentido = -1;
      if (actual === 1) sentido = 1;
      const next = actual + sentido;
      cambiar((sinOD ? "C" : "D") + next);
      proxima = tiempo + 3.7;
    }
    if (anterior < DURACION && edad >= DURACION) informar();
    if (anterior <= 0.86 || edad === 0) {
      moverCarretes();
    }
    if (anterior < DURACION || edad === 0) actualizarPistones();
    if (potencia && edad > DURACION) tren.continuar(Math.min(edad - DURACION, delta));
  }
  if (!mecanica) vista.dibujar(tiempo, edad, carreras, !pausa && dt > 0);
}
function moverCarretes() {
  const v = Math.min(1, edad / 0.85),
    progress = v * v * (3 - 2 * v);
  for (const id of ids) carreras[id] = origen[id] + (resultado.estados[id].carrera - origen[id]) * progress;
  indicador();
}
function arrancar() {
  panel(false, mecanica, potencia);
  botonera();
  resolver();
  if (mecanica) {
    situar(1);
    cambiar("D4");
    situar(potencia ? 1 : 0.32);
    congelar(!potencia);
  }
  avanzar(0);
  if (location.hash === "#qa") {
    window.hidraulica = {
      avanzar,
      leer: () => ({
        tiempo,
        edad,
        marcha,
        pausa,
        carreras,
        seleccion,
        ...vista?.inspeccion(),
        muestra,
        mecanica,
        potencia: tren.resolver(muestra),
        intervalo: plan.intervalo,
        linea: resultado.presiones.LINEA,
        activos: muestra.aplicados,
        tramos: resultado.tramos.map((t) => situacion(t, edad)),
      }),
    };
    return;
  }
  let ultima = performance.now();
  function frame(now) {
    if (now - ultima > 1000 / 46) {
      avanzar(Math.min(0.12, (now - ultima) / 1000));
      ultima = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
try {
  arrancar();
} catch (error) {
  $("wait").hidden = false;
  $("wait").textContent =
    "No se pudo iniciar el visor. Comprueba la disponibilidad de WebGL 2 en el navegador.";
  throw error;
}
