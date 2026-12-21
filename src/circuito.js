// Grafo funcional 5R55E. Cada nodo es un puerto de presión común y cada
// arista es un paso dirigido por un componente. Sin callbacks en los datos.
// Los coeficientes son equivalentes ilustrativos, no cotas ni ajustes Ford.
export function crearCircuito() {
  const componentes = {};
  const nodos = {};
  const pasos = [];

  function nodo(id, tipo = "conducto") {
    nodos[id] ??= { tipo };
  }
  function pieza(id, tipo, nombre, fuentes, datos = {}) {
    if (Object.hasOwn(componentes, id)) throw new Error("Componente repetido: " + id);
    componentes[id] = { tipo, nombre, fuentes: fuentes.split(" "), ...datos };
  }
  function paso(via, desde, hasta, posicion = "*", modo = "paso", inferido = false) {
    nodo(desde);
    nodo(hasta);
    pasos.push({ via, desde, hasta, posicion, modo, inferido });
  }
  function escape(via, desde, posicion, inferido = true) {
    paso(via, desde, "ESC", posicion, "retorno", inferido);
  }
  // Fuerzas por unidad de área de referencia. Los signos de los pilotos
  // indican el lado del carrete. La rigidez corresponde a la carrera completa.
  function movil(id, tipo, nombre, fuentes, pilotos, precarga, rigidez, extra = {}) {
    pieza(id, tipo, nombre, fuentes, { pilotos, resorte: { precarga, rigidez }, ...extra });
  }
  function valvula(id, nombre, fuentes, pilotos, precarga = 10, rigidez = 18, extra = {}) {
    movil(id, "valvula", nombre, fuentes, pilotos, precarga, rigidez, { umbral: 0.5, ...extra });
  }
  function reguladora(id, nombre, fuentes, entrada, salida, pilotos, precarga, rigidez, extra = {}) {
    movil(id, "reguladora", nombre, fuentes, pilotos, precarga, rigidez, { entrada, ...extra });
    paso(id, entrada, salida, "*", "regulado");
  }
  function orificio(id, desde, hasta, fuentes, inferido = false) {
    pieza(id, "orificio", "Restricción " + desde + " → " + hasta, fuentes, { areaMm2: null });
    paso(id, desde, hasta, "*", "restriccion", inferido);
  }
  function selectora(id, izquierda, derecha, salida, fuentes, tipo = "canica") {
    pieza(id, tipo, "Selectora " + id, fuentes, { izquierda, derecha });
    paso(id, izquierda, salida, "izquierda");
    paso(id, derecha, salida, "derecha", "paso", tipo === "selectora");
  }

  nodo("CARTER", "deposito");
  nodo("ESC", "retorno");
  pieza("retorno", "conducto", "Drenaje al cárter", "F97");
  paso("retorno", "ESC", "CARTER", "*", "retorno");
  pieza("filtro", "filtro", "Filtro de aspiración", "Bomba A6");
  paso("filtro", "CARTER", "ASP", "*", "aspiracion");
  pieza("bomba", "bomba", "Bomba de engranes y media luna", "Bomba F97");
  paso("bomba", "ASP", "BOMBA", "*", "bomba");

  // La presión de R y el refuerzo EPC se oponen a la descarga de la principal.
  reguladora("principal", "Reguladora principal", "F97 F103 F109 MC2",
    "BOMBA", "LINEA", { EPCB: -1.5, R: -0.25 }, 60, 4);
  paso("principal", "BOMBA", "ASP", "regulando", "retorno");
  reguladora("EPC", "Solenoide de fuerza variable", "A22 PCM F109",
    "LINEA", "EPC", {}, 0, 0.5, { bobina: { senal: "EPC", fuerza: -135 } });
  valvula("refuerzo", "Refuerzo EPC", "MC2 F109", { EPC: 1 }, 1, 4);
  paso("refuerzo", "EPC", "REF", "accionada", "paso", true);
  reguladora("limiteEPC", "Limitadora EPC", "A54 A58 F109", "REF", "EPCB", {}, 132, 2);
  escape("limiteEPC", "REF", "regulando");
  reguladora("regSol", "Reguladora de solenoides", "Det01 F97", "LINEA", "SOL2", {}, 48, 3);

  for (const [id, ref] of [["SSA", "Det02"], ["SSB", "Det03"], ["SSC", "Det04"], ["SSD", "Det05"]]) {
    valvula(id, "Solenoide " + id, "A22 " + ref, { SOL2: -0.08 }, 3, 8,
      { bobina: { senal: id, fuerza: 19 } });
    paso(id, "SOL2", id, "accionada");
    escape(id, id, "reposo", false);
  }

  // El distribuidor manual tiene enclavamientos mecánicos. El TCS no lo mueve.
  pieza("manual", "manual", "Distribuidor de la palanca", "A5 F97 F103 F109 F137 F143", {
    posiciones: ["P", "R", "N", "D", "M2", "M1"],
  });
  for (const [puerto, posiciones] of [
    ["R", ["R"]], ["D/2/1", ["D", "M2", "M1"]], ["2/1", ["M2", "M1"]], ["MAN1", ["M1"]],
  ]) {
    paso("manual", "LINEA", puerto, posiciones);
    escape("manual", puerto, componentes.manual.posiciones.filter((p) => !posiciones.includes(p)));
  }

  // Avance y selección de pilotos. La presión de trabajo no procede de SOL2.
  valvula("modAvance", "Moduladora de avance", "Det08 F109", { "D/2/1": 1, EPCB: -0.2 });
  paso("modAvance", "D/2/1", "CF/2/1", "accionada");
  orificio("oFWD", "CF/2/1", "CF_OR", "Det08");
  valvula("acople", "Control de acoplamiento de avance", "Det08 F109", { "D/2/1": 1, CF_OR: 0.25 });
  paso("acople", "CF_OR", "CF/D/2/1", "accionada");
  paso("acople", "D/2/1", "D_SERVO", "accionada");
  escape("acople", "CF/D/2/1", "reposo");
  orificio("oExtension", "D/2/1", "EXT", "Det08 A54");
  selectora("A", "R", "2/1", "2/1/R", "Det07 F137 F143 A54");
  selectora("C", "SSA", "2/1/R", "SSA/2/1/R", "Det02 Det07 A54");

  // B se modela como derivación unidireccional del orificio de reversa.
  valvula("modReversa", "Moduladora de reversa", "Det07 F103", { R: 1, SSA: 0.1, EPC: -0.2 });
  paso("modReversa", "R", "CR/R", "accionada");
  escape("modReversa", "CR/R", "reposo");
  orificio("oR", "CR/R", "CR_OR", "Det07");
  pieza("B", "canica", "Retención del paso de reversa", "Det07 A54", {
    entrada: "CR_OR", salida: "CR/R", diferencialPsi: 0,
  });
  paso("B", "CR_OR", "CR/R", "abierta", "paso", true);

  valvula("v34", "Cambio 3–4", "Det02 Det07 Det11 Det12",
    { "SSA/2/1/R": 1, EPC: -0.08 });
  paso("v34", "D/2/1", "D3", "reposo");
  paso("v34", "CR_OR", "D3", "accionada");
  paso("v34", "CF/2/1", "CF_34");
  paso("v34", "CF/2/1", "CF_3_4", "reposo");
  valvula("v23", "Cambio 2–3", "Det03 Det07 Det10 Det11 Det12 Det14",
    { SSB: 1, EPC: -0.09, "2/1": 0.02, HC_REL: -0.01 });
  paso("v23", "D3", "HC_APPL_REL", "reposo");
  paso("v23", "CF_34", "ISA", "accionada");
  paso("v23", "CF_3_4", "ISA", "reposo");
  paso("v23", "CF_34", "CF_23");
  paso("v23", "R/1", "CR/R/1", "reposo");
  escape("v23", "HC_APPL_REL", "accionada");
  escape("v23", "CR/R/1", "accionada");

  valvula("kd43", "Reducción forzada 4–3", "Det02 Det11 Det14",
    { "SSA/2/1/R": 1, MAN1: 0.5, D3: -0.05 });
  paso("kd43", "MAN1", "MAN1_KD", "accionada");
  paso("kd43", "D3", "ISR", "reposo");
  valvula("temporizadora", "Temporizadora de manual 1", "Det03 Det11 Det14",
    { MAN1_KD: 1, SSB: -1 });
  paso("temporizadora", "MAN1_KD", "MAN1_T", "accionada");
  paso("temporizadora", "D3", "HC_T", "reposo");
  selectora("E", "R", "MAN1_T", "R/1", "Det07 Det14 A54");
  valvula("td43", "Reducción por demanda 4–3", "Det04 Det11 F103 F131",
    { SSC: 1, HC_APPL_REL: -0.04 });
  paso("td43", "HC_APPL_REL", "ISR", "reposo");
  paso("td43", "HC_T", "HC_REL", "reposo");

  // Un único carrete conmuta 1–2 y 4–5. La selectora sin letra no es B.
  selectora("selectora", "SSD", "SSA", "OSR_SEL", "Det05 Det13", "selectora");
  valvula("v12_45", "Cambio 1–2 / 4–5", "Det04 Det05 Det09 Det12 Det13 FDON",
    { SSC: 1, OSR_SEL: -0.1, SSD: -0.8, "2/1": -0.3 });
  paso("v12_45", "LINEA", "OSR", "reposo");
  escape("v12_45", "OSR", "accionada", false);
  paso("v12_45", "LINEA", "M/CCLEX", "reposo");
  paso("v12_45", "2/1", "2/1/CCLEX", "reposo");
  valvula("retencion", "Reguladora de retención", "Det05 Det13 F125 F137 F143 CCL",
    { SSD: 1, "2/1/CCLEX": 0.2 });
  paso("retencion", "M/CCLEX", "CCL_OR", "accionada", "paso", true);
  escape("retencion", "CCL_OR", "reposo");
  orificio("oCCL", "CCL_OR", "CCL", "Det13");
  paso("retencion", "SOL2", "SOL1", "*", "paso", true);

  reguladora("regTCC", "Reguladora de carga del convertidor", "F97 Det06 MC2",
    "LINEA", "CC_PRE", {}, 65, 3);
  reguladora("alivioCC", "Alivio del convertidor", "Det06 A58", "CC_PRE", "CC", {}, 66, 2);
  escape("alivioCC", "CC_PRE", "regulando");
  valvula("TCC", "Solenoide PWM del convertidor", "A6 A22 Det06", { SOL1: -0.05 }, 1, 14,
    { bobina: { senal: "TCC", fuerza: 18 } });
  paso("TCC", "SOL1", "P_TCC", "*", "dosificado");
  valvula("modTCC", "Moduladora del convertidor", "F109 Det06 Det14",
    { P_TCC: 1, "R/1": -0.55 });
  for (const [estado, ida, vuelta] of [
    ["reposo", "CC/BP", "CDC/MOD"], ["accionada", "CDC/MOD", "CC/BP"],
  ]) {
    paso("modTCC", "CC", ida, estado, "paso", estado === "reposo");
    paso("modTCC", vuelta, "COOLER", estado, "paso", estado === "reposo");
  }
  pieza("convertidor", "convertidor", "Circulación por el convertidor", "Det06 F109", {
    fraccionRetorno: 0.2,
  });
  paso("convertidor", "CC/BP", "CDC/MOD", "*", "circulacion");
  paso("convertidor", "CDC/MOD", "CC/BP", "*", "circulacion");
  paso("modTCC", "CC", "CC/ACC");
  orificio("oCooler", "COOLER", "CC/ACC", "Det06");
  reguladora("limiteCooler", "Limitadora del enfriador", "Det06 Det09 Det12",
    "CC/ACC", "BYPASS", {}, 45, 3);
  paso("limiteCooler", "CF_23", "OSA_OR");
  orificio("oOSA", "OSA_OR", "OSA", "Det09 Det12");
  valvula("termostato", "Derivación termostática", "Det06 F109",
    { BYPASS: 0.03 }, 12, 15, { termico: { referenciaC: 40, fuerzaPorC: 0.5 } });
  paso("termostato", "BYPASS", "LUBE", "reposo", "paso", true);
  pieza("enfriador", "enfriador", "Enfriador de aceite", "F109 Det06");
  paso("enfriador", "COOLER", "FRIO");
  paso("termostato", "FRIO", "LUBE", "accionada", "paso", true);
  pieza("lubricacion", "conducto", "Lubricación y retorno", "F109 Det08");
  for (const destino of ["DELANTERA", "CENTRAL", "TRASERA", "BUJE"]) {
    paso("lubricacion", "LUBE", destino);
    escape("lubricacion", destino, "*");
  }
  escape("lubricacion", "EXT", "*");

  // Las dos caras de cada servo actúan sobre un mismo pistón.
  pieza("ramales", "conducto", "Conductos de aplicación", "Det08 Det11");
  paso("ramales", "CF/D/2/1", "FWD");
  paso("ramales", "HC_APPL_REL", "DIR");
  for (const [id, nombre, pilotos, fuentes] of [
    ["fwd", "Embrague de avance", { FWD: 1 }, "FWD Det08"],
    ["direct", "Embrague directo", { DIR: 1 }, "DIR Det11"],
    ["coast", "Embrague de retención", { CCL: 1 }, "CCL Det13"],
    ["od", "Servo delantero", { OSA: 1, OSR: -1.2 }, "F109 F113 Det09"],
    ["int", "Servo intermedio", { ISA: 1, ISR: -1.2 }, "F119 F125 Det11"],
    ["low", "Servo de baja y reversa", { "CR/R/1": 1, D_SERVO: -0.4 }, "Det07 Det14"],
    ["tcc", "Pistón de bloqueo", { "CDC/MOD": 1, "CC/BP": -1 }, "F109 Det06"],
  ]) {
    movil(id, "piston", nombre, fuentes, pilotos, 6, 22);
    for (const puerto of Object.keys(pilotos)) nodos[puerto].tipo = "camara";
  }
  // Capacidad equivalente en paralelo. No se han identificado depósitos
  // físicos independientes en las láminas de la fase 1.1.
  for (const [id, puerto, fuente] of [["accFWD", "FWD", "Det08"], ["accISA", "ISA", "Det10"]]) {
    movil(id, "acumulador", "Acumulación equivalente " + puerto, fuente, { [puerto]: 1 },
      12, 135, { equivalente: true, capacidadMl: 4 });
  }
  return {
    version: 1, aplicacion: "Ranger 2001 4.0 SOHC 4×2 · 5R55E",
    referencia: "docs/fase-1.md", calibrado: false,
    unidades: { presion: "psi", carrera: "fracción 0–1", fuerzaPorArea: "psi", volumen: "ml" },
    hipotesis: [
      "Los resortes, áreas relativas y fuerzas de bobina son ilustrativos.",
      "Los acumuladores son capacidades equivalentes, sin ubicación física confirmada.",
      "C1–C4 son reconstrucciones. En C3 debe compararse SSD activo e inactivo.",
      "Las fuentes identifican funciones y conexiones, no verifican los coeficientes.",
    ],
    nodos, componentes, pasos,
  };
}
