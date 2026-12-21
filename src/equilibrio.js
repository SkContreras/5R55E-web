// Punto de operación cuasiestático. No requiere DOM ni conoce las marchas.
const limitar = (x) => Math.max(0, Math.min(1, x));
const tolerancia = 1e-7;

function comprobar(condicion, detalle) {
  if (!condicion) throw new Error("Circuito hidráulico: " + detalle);
}

export function validarCircuito({ nodos, pasos, componentes }) {
  const puertos = new Set();
  const enlazados = new Set();
  const tiene = (id) => Object.hasOwn(nodos, id);
  for (const { via, desde, hasta, modo, posicion } of pasos) {
    comprobar(Object.hasOwn(componentes, via), "componente desconocido " + via);
    comprobar(tiene(desde) && tiene(hasta) && desde !== hasta, "paso inválido en " + via);
    comprobar(["paso", "bomba", "aspiracion", "regulado", "retorno", "restriccion",
      "dosificado", "circulacion"].includes(modo), "modo desconocido en " + via);
    if (Array.isArray(posicion)) {
      comprobar(posicion.every((p) => componentes[via].posiciones?.includes(p)), "palanca en " + via);
    }
    puertos.add(desde);
    puertos.add(hasta);
    enlazados.add(via);
  }
  for (const [id, c] of Object.entries(componentes)) {
    comprobar(c.fuentes.length > 0, "falta fuente en " + id);
    comprobar(enlazados.has(id) || ["piston", "acumulador"].includes(c.tipo), "pieza aislada " + id);
    for (const k of [c.entrada, c.salida, c.izquierda, c.derecha, ...Object.keys(c.pilotos ?? {})]) {
      if (k !== undefined) comprobar(tiene(k), "puerto inválido " + k + " en " + id);
    }
    if (c.tipo === "orificio" && c.areaMm2 !== null) {
      comprobar(Number.isFinite(c.areaMm2) && c.areaMm2 >= 0, "área de orificio en " + id);
    }
    if (c.resorte) {
      const { precarga, rigidez } = c.resorte;
      comprobar(Number.isFinite(precarga) && precarga >= 0 && Number.isFinite(rigidez) && rigidez > 0,
        "resorte inválido en " + id);
      comprobar(Object.values(c.pilotos).every(Number.isFinite), "piloto inválido en " + id);
    }
  }
  for (const id of Object.keys(nodos)) comprobar(puertos.has(id), "puerto aislado " + id);
}

// Las fuerzas se expresan como F/Aref en psi equivalentes. Un área negativa
// actúa en sentido contrario. En los topes queda una reacción residual.
export function equilibrioPieza(c, p, entrada) {
  if (c.tipo === "manual") {
    return { posicion: entrada.palanca, carrera: c.posiciones.indexOf(entrada.palanca) / (c.posiciones.length - 1) };
  }
  if (c.izquierda) {
    const deltaPsi = p[c.izquierda] - p[c.derecha];
    // En empate con presión se elige un solo lado para no unir las ramas.
    const posicion = Math.max(p[c.izquierda], p[c.derecha]) === 0 ? "libre"
      : deltaPsi >= 0 ? "izquierda" : "derecha";
    return { posicion, deltaPsi };
  }
  if (c.tipo === "canica") {
    const deltaPsi = p[c.entrada] - p[c.salida];
    return { posicion: deltaPsi > c.diferencialPsi ? "abierta" : "cerrada", deltaPsi };
  }
  if (c.tipo === "orificio") return { posicion: c.areaMm2 === 0 ? "obstruido" : "abierto" };
  if (!c.resorte) return { posicion: "fija" };

  const { precarga, rigidez } = c.resorte;
  const piloto = Object.entries(c.pilotos).reduce((f, [k, area]) => f + area * p[k], 0);
  const bobina = c.bobina ? entrada.solenoides[c.bobina.senal] * c.bobina.fuerza : 0;
  const termico = c.termico ? (entrada.temperaturaC - c.termico.referenciaC) * c.termico.fuerzaPorC : 0;
  const mando = piloto + bobina + termico;
  // Reguladora: la reacción de la salida es Pin*(1-x). Despejar x evita
  // alternar entre totalmente abierta y totalmente cerrada en cada iteración.
  const reguladora = c.tipo === "reguladora";
  const suministro = reguladora ? p[c.entrada] : 0;
  const carrera = limitar((suministro + mando - precarga) / (rigidez + suministro));
  const salida = suministro * (1 - carrera);
  const resorte = precarga + rigidez * carrera;
  const estado = { carrera, piloto, bobina, termico, resorte, residual: salida + mando - resorte };
  if (reguladora) {
    estado.posicion = carrera > 0 ? "regulando" : "pasante";
    estado.salidaPsi = salida;
  } else if (c.tipo === "valvula") {
    estado.posicion = carrera >= c.umbral ? "accionada" : "reposo";
  } else if (c.tipo === "acumulador") {
    estado.posicion = carrera === 0 ? "vacio" : carrera === 1 ? "lleno" : "parcial";
    estado.volumenMl = c.capacidadMl * carrera;
  } else {
    estado.posicion = carrera === 0 ? "libre" : carrera === 1 ? "aplicado" : "parcial";
  }
  return estado;
}

function abierto(paso, estado, p) {
  const { posicion, modo, desde, hasta } = paso;
  if (modo === "restriccion") return estado.posicion === "abierto";
  if (modo === "circulacion") return p[desde] > p[hasta];
  if (modo === "dosificado") return estado.carrera > 0;
  return posicion === "*" || (Array.isArray(posicion)
    ? posicion.includes(estado.posicion) : posicion === estado.posicion);
}

function transmite(paso, c, estado, p, entrada) {
  const pin = p[paso.desde];
  switch (paso.modo) {
    case "bomba": return entrada.bombaPsi;
    case "regulado": return estado.salidaPsi;
    case "dosificado": return pin * estado.carrera;
    case "circulacion": return pin * c.fraccionRetorno;
    case "aspiracion":
    case "retorno": return 0;
    // En equilibrio sin consumo, un orificio abierto iguala presiones.
    case "restriccion":
    case "paso": return pin;
  }
}

export function resolverCircuito(red, entrada) {
  validarCircuito(red);
  const { nodos, componentes, pasos } = red;
  const { palanca, bombaPsi, temperaturaC = 90, solenoides } = entrada;
  comprobar(componentes.manual.posiciones.includes(palanca), "palanca inválida");
  comprobar(Number.isFinite(bombaPsi) && bombaPsi >= 0, "bombaPsi inválida");
  comprobar(Number.isFinite(temperaturaC), "temperatura inválida");
  const senales = Object.values(componentes).filter((c) => c.bobina).map((c) => c.bobina.senal);
  for (const id of senales) {
    const v = solenoides?.[id];
    comprobar(Number.isFinite(v) && v >= 0 && v <= 1, "señal inválida " + id);
  }
  comprobar(Object.keys(solenoides).every((id) => senales.includes(id)), "solenoide desconocido");
  const mando = { palanca, bombaPsi, solenoides, temperaturaC };
  const piezas = Object.entries(componentes);
  const puertos = Object.keys(nodos);
  const ceros = Object.fromEntries(puertos.map((k) => [k, 0]));
  let p = ceros;
  for (let iteracion = 1; iteracion <= 160; iteracion++) {
    const estados = Object.fromEntries(piezas.map(([id, c]) => [id, equilibrioPieza(c, p, mando)]));
    // Doble búfer: el orden de las aristas no decide qué piloto recibe aceite.
    // Una vía sin alimentación queda descargada en régimen permanente.
    const siguiente = { ...ceros };
    const abiertos = [];
    for (const paso of pasos) {
      const { via, hasta } = paso;
      if (!abierto(paso, estados[via], p)) continue;
      abiertos.push(paso);
      const psi = transmite(paso, componentes[via], estados[via], p, mando);
      siguiente[hasta] = Math.max(siguiente[hasta], psi);
    }
    if (puertos.every((k) => Math.abs(siguiente[k] - p[k]) <= tolerancia)) {
      const aplicados = piezas.filter(([id, c]) =>
        c.tipo === "piston" && estados[id].posicion === "aplicado").map(([id]) => id);
      return { presiones: p, estados, abiertos, aplicados, iteraciones: iteracion };
    }
    p = siguiente;
  }
  throw new Error("El circuito no alcanzó el equilibrio. Revisar pilotos y resortes.");
}

// Ruta de alimentación más corta, sin cruzar retornos, pilotos ni pasos cerrados.
export function recorrido(resultado, destino) {
  const { abiertos, presiones } = resultado;
  comprobar(Object.hasOwn(presiones, destino), "destino desconocido " + destino);
  if (presiones[destino] <= 0) return [];
  const cola = ["CARTER"];
  const anterior = new Map();
  for (const nodo of cola) {
    if (nodo === destino) break;
    for (const paso of abiertos) {
      if (paso.desde !== nodo || paso.modo === "retorno" || anterior.has(paso.hasta)) continue;
      if (paso.modo !== "aspiracion" && !presiones[paso.hasta]) continue;
      anterior.set(paso.hasta, paso);
      cola.push(paso.hasta);
    }
  }
  const ruta = [];
  for (let fin = destino; anterior.has(fin); fin = anterior.get(fin).desde) ruta.unshift(anterior.get(fin));
  return ruta;
}
