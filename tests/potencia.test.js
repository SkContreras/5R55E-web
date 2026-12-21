import { test } from "node:test";
import assert from "node:assert/strict";
import { trains } from "../src/datos.js";
import { resolverPotencia, convertidor, resolverTren } from "../src/potencia.js";
import { integrateAngles } from "../src/cinematica.js";
import { crearCircuito } from "../src/circuito.js";
import { resolverCircuito } from "../src/equilibrio.js";
import { ensayo, ordenes } from "../src/ordenes.js";
import { planificar, muestrear } from "../src/actuadores.js";
import { command, oilState } from "../src/hidraulica.js";

const red = crearCircuito();
const condiciones = { motor: 1800, deslizamiento: 0.12 };
const presiones = (m) => resolverCircuito(red, m).presiones;
const ids = Object.keys(ordenes);
const mapas = Object.fromEntries(ids.map((k) => [k, presiones(ensayo(k))]));
const muestra = (p) => muestrear(planificar(red, p, p), 1).piezas;
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " ≠ " + b);
function willis(v) {
  for (const k in v) assert.ok(Number.isFinite(v[k]), k);
  cerca(v.oc, v.in);
  cerca(v.h, v.or);
  cerca(v.fs, v.bs);
  cerca(v.fc, v.br);
  cerca(v.br, v.out);
  for (const [k, { sun, ring, planet }] of Object.entries(trains)) {
    const c = v[k + "c"],
      s = v[k + "s"],
      r = v[k + "r"],
      p = v[k + "p"];
    cerca(sun * (s - c) + ring * (r - c), 0);
    cerca(sun * (s - c) + planet * (p - c), 0);
  }
}

test("14 estados, dentado de estudio y signo de reversa, sin introducir el número de marcha", () => {
  const esperadas = {
    P: null,
    N: null,
    R: -19 / 9,
    D1: 47 / 19,
    D2: 141 / 76,
    D3: 28 / 19,
    D4: 1,
    D5: 0.75,
    M1: 47 / 19,
    M2: 28 / 19,
    C1: 47 / 19,
    C2: 141 / 76,
    C3: 28 / 19,
    C4: 1,
  };
  for (const k of ids) {
    const estado = resolverPotencia(muestra(mapas[k]), { ...condiciones, estacionamiento: k === "P" });
    assert.ok(!estado.conflicto, k);
    if (esperadas[k] === null) assert.equal(estado.relacion, null);
    else cerca(estado.relacion, esperadas[k]);
    cerca(estado.rpm.in, 1584);
    cerca(estado.rpm.out, esperadas[k] ? 1584 / esperadas[k] : 0);
    willis(estado.rpm);
    assert.equal(estado.pasivos.includes("park"), k === "P");
    assert.equal(estado.pasivos.includes("bfree"), ["D1", "D2", "C1", "C2"].includes(k));
  }
});

test("196 cambios, satélites y vínculos compartidos incluso al transmitir carga parcial", () => {
  for (const a of ids)
    for (const b of ids) {
      const plan = planificar(red, mapas[a], mapas[b], { inversion: (a === "R") !== (b === "R") });
      for (let j = 0; j <= 50; j++) {
        const { piezas } = muestrear(plan, j / 50);
        const { rpm, cap, conflicto } = resolverPotencia(piezas, {
          ...condiciones,
          estacionamiento: b === "P",
        });
        willis(rpm);
        if (b === "P") cerca(rpm.out, 0);
        if (conflicto) {
          cerca(rpm.in, 0);
          continue;
        }
        if (cap.int === 1) cerca(rpm.fs, 0);
        if (cap.fwd === 1) cerca(rpm.fr, rpm.h);
        if (cap.direct === 1) cerca(rpm.fs, rpm.h);
        if (cap.low === 1) cerca(rpm.bc, 0);
        if (cap.coast === 1) cerca(rpm.os, rpm.in);
        if (cap.od === 1) cerca(rpm.os, 0);
        assert.ok(rpm.bc >= -1e-7);
      }
    }
});

test("inversión de SSC, fallo de avance y descarga con la misma orden", () => {
  const m = ensayo("D2");
  const antes = resolverTren(muestra(presiones(m)));
  m.solenoides.SSC = 0;
  const despues = resolverTren(muestra(presiones(m)));
  cerca(antes.relacion, 141 / 76);
  cerca(despues.relacion, 47 / 19);
  const sinAvance = muestra({ ...mapas.D2, FWD: 0 });
  assert.equal(resolverTren(sinAvance).relacion, null);
  const cmd = command("2");
  const oil = oilState(cmd, 1800, 0, 0.12);
  const otra = oilState({ ...cmd, gear: "5" }, 1800, 0, 0.12);
  assert.deepEqual(otra.tren, oil.tren);
  assert.equal(
    oilState({ ...cmd, routes: { ...cmd.routes, fwd: false } }, 1800, 0, 0.12).tren.relacion,
    null,
  );
  assert.equal(resolverTren(muestra(presiones({ ...m, bombaPsi: 0 }))).relacion, null);
});

test("el cambio normal transfiere velocidad sin adelantar el acople ni saltar de relación", () => {
  for (const [a, b] of [
    ["D1", "D2"],
    ["D2", "D3"],
    ["D3", "D4"],
    ["D4", "D5"],
  ]) {
    for (const inverso of [true, false]) {
      const plan = planificar(red, mapas[inverso ? b : a], mapas[inverso ? a : b]);
      const velocidad = (t) => resolverTren(muestrear(plan, t).piezas).v.out;
      cerca(velocidad(0.25), velocidad(0));
      let anterior = velocidad(0);
      for (let j = 1; j <= 250; j++) {
        const actual = velocidad(j / 250);
        assert.ok((actual - anterior) * (inverso ? -1 : 1) >= -1e-8, a + " " + b + " " + j);
        assert.ok(Math.abs(actual - anterior) < 0.055);
        anterior = actual;
      }
    }
  }
});

test("sin carga no hay arrastre por fricción, con restricciones incompatibles se cala la turbina", () => {
  const avance = muestra(mapas.D1);
  const incompleto = { ...avance, direct: { carrera: 0.8, carga: 200 }, int: { carrera: 1, carga: 0 } };
  cerca(resolverTren(incompleto).relacion, 47 / 19);
  for (const par of [
    ["od", "coast"],
    ["direct", "int"],
    ["low", "int"],
  ]) {
    const frenos = Object.fromEntries(par.map((id) => [id, { carrera: 1, carga: 105 }]));
    const r = resolverPotencia({ ...avance, ...frenos }, condiciones);
    assert.ok(r.conflicto);
    cerca(r.rpm.engine, 1800);
    cerca(r.rpm.in, 0);
    cerca(r.rpm.out, 0);
  }
});

test("convertidor con calado, carga parcial y bloqueo TCC desde las presiones opuestas", () => {
  const orden = ensayo("D4");
  orden.solenoides.TCC = 1;
  const plan = planificar(red, mapas.D4, presiones(orden));
  const salida = (t) => resolverPotencia(muestrear(plan, t).piezas, condiciones);
  cerca(salida(0.34).rpm.in, 1584);
  assert.ok(salida(0.5).rpm.in > 1584 && salida(0.5).rpm.in < 1800);
  cerca(salida(1).rpm.in, 1800);
  cerca(salida(1).rpm.out, 1800);
  cerca(salida(1).convertidor.deslizamiento, 0);
  const descarga = planificar(red, presiones(orden), mapas.D4);
  const soltando = resolverPotencia(muestrear(descarga, 0.5).piezas, condiciones);
  assert.ok(soltando.rpm.in > 1584 && soltando.rpm.in < 1800);
  const calado = resolverPotencia(muestra(mapas.D4), { motor: 1800, deslizamiento: 1 });
  cerca(calado.rpm.engine, 1800);
  cerca(calado.rpm.pump, 1440);
  cerca(calado.rpm.in, 0);
  cerca(calado.rpm.stator, 0);
  cerca(convertidor(1800, 0.2, { carrera: 1, carga: 12 }).turbina, 1620);
  cerca(convertidor(1800, 0.2, { carrera: 0.99, carga: 85 }).turbina, 1440);
  const angulos = {};
  integrateAngles(angulos, calado.rpm, 0.5, 0.1);
  cerca(angulos.engine, 3 * Math.PI);
  cerca(angulos.in, 0);
  integrateAngles(angulos, salida(1).rpm, 0.5, 0.1);
  cerca(angulos.in, 3 * Math.PI);
  const detenido = resolverPotencia(muestra(mapas.D4), { motor: 0, deslizamiento: 0 });
  assert.ok(Object.values(detenido.rpm).every((v) => v === 0));
});
