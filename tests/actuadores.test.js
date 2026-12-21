import assert from "node:assert/strict";
import { test } from "node:test";
import { crearCircuito } from "../src/circuito.js";
import { resolverCircuito } from "../src/equilibrio.js";
import { ensayo, ordenes } from "../src/ordenes.js";
import { planificar, muestrear, transmision } from "../src/actuadores.js";
import { puntoBanda } from "../fase4/cortes.js";

const red = crearCircuito(),
  ids = Object.keys(ordenes);
const resolver = (entrada) => resolverCircuito(red, entrada);
const estados = Object.fromEntries(ids.map((k) => [k, resolver(ensayo(k))]));
const p = (k) => estados[k].presiones;
const cambio = (a, b, opciones) => planificar(red, p(a), p(b), opciones);
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " ≠ " + b);

test("196 transiciones reproducen ambos equilibrios y no inventan aplicaciones intermedias", () => {
  for (const i of ids)
    for (const j of ids) {
      const plan = cambio(i, j);
      for (const [t, k] of [
        [0, i],
        [1, j],
      ]) {
        const s = muestrear(plan, t);
        assert.deepEqual(s.aplicados, estados[k].aplicados);
        assert.equal(Object.keys(s.presiones).length, 11);
        for (const puerto in s.presiones) assert.equal(s.presiones[puerto], p(k)[puerto]);
      }
      let previo = muestrear(plan, 0);
      for (let n = 1; n <= 50; n++) {
        const m = muestrear(plan, n / 50);
        for (const [id, s] of Object.entries(m.piezas)) {
          const antes = estados[i].estados[id].carrera,
            despues = estados[j].estados[id].carrera;
          assert.ok((s.carrera - previo.piezas[id].carrera) * Math.sign(despues - antes) >= -1e-9);
          assert.ok(s.holgura >= 0 && s.holgura <= 1);
          assert.ok(!s.carga || s.holgura === 0);
          assert.ok(s.fraccionCarga >= 0 && s.fraccionCarga <= 1 + 1e-9);
          if (antes === despues) cerca(s.carrera, antes);
          if (plan.mantiene.includes(id)) assert.ok(s.carga > 0);
          if (s.juegos) {
            assert.ok(s.juegos.every((v) => v >= 0));
            cerca(
              s.juegos.reduce((a, b) => a + b),
              s.holgura,
            );
          }
        }
        previo = m;
      }
    }
});

test("traslape medido por carga solo en relevos, en ambos sentidos", () => {
  for (const [a, b, sale, entra] of [
    ["D1", "D2", [], ["od"]],
    ["D2", "D3", ["od"], ["int"]],
    ["D3", "D4", ["int"], ["direct"]],
    ["D4", "D5", [], ["od"]],
    ["M1", "M2", ["low"], ["int"]],
    ["C2", "C3", ["od"], ["coast", "int"]],
  ]) {
    for (const inversa of [true, false]) {
      const plan = inversa ? cambio(b, a) : cambio(a, b);
      assert.deepEqual(plan.sale, inversa ? entra : sale);
      assert.deepEqual(plan.entra, inversa ? sale : entra);
      const ambos = Boolean(sale.length && entra.length);
      assert.equal(!!plan.intervalo, ambos);
      for (let n = 0; n <= 100; n++) {
        const m = muestrear(plan, n / 100);
        assert.equal(m.simultaneo, ambos && n > 44 && n < 56);
        if (m.simultaneo) for (const k of [...sale, ...entra]) assert.ok(m.piezas[k].fraccionCarga < 1);
      }
    }
  }
  for (const traslape of [0, 0.04, 0.2, 0.3]) {
    const plan = cambio("D3", "D4", { traslape });
    const intervalo = plan.intervalo ?? [0, 0];
    cerca(intervalo[1] - intervalo[0], traslape);
    assert.equal(muestrear(plan, 0.5).simultaneo, traslape > 0);
  }
  const invertir = cambio("D3", "R", { inversion: true });
  assert.equal(invertir.intervalo, null);
  assert.deepEqual(muestrear(invertir, 0.5).aplicados, []);
});

test("con precarga y presión insuficiente el pistón queda libre o parcial, sin carga", () => {
  const plan = planificar(red, p("N"), { ...p("N"), FWD: 17, CCL: 6, DIR: 28 });
  const m = muestrear(plan, 1);
  assert.equal(m.piezas.coast.carrera, 0);
  cerca(m.piezas.fwd.carrera, 0.5);
  cerca(m.piezas.fwd.resorte, 17);
  assert.equal(m.piezas.direct.carrera, 1);
  assert.deepEqual(m.aplicados, []);
  assert.deepEqual(m.piezas.fwd.juegos.slice(0, 6), Array(6).fill(0));
  for (const [k, n] of [
    ["fwd", 12],
    ["direct", 10],
    ["coast", 4],
    ["tcc", 1],
  ])
    assert.equal(m.piezas[k].placas.length, n);
});

test("cámaras opuestas, bomba parada y retorno progresivo por resorte", () => {
  const osr = cambio("D1", "D2");
  const med = muestrear(osr, 0.3);
  const s = med.piezas.od;
  cerca(s.piloto, med.presiones.OSA - 1.2 * med.presiones.OSR);
  assert.ok(s.carrera > 0 && s.carrera < 1);
  const sinBomba = resolver({ ...ensayo("D2"), bombaPsi: 0 });
  const plan = planificar(red, p("D2"), sinBomba.presiones);
  const retorno = muestrear(plan, 0.67).piezas.od;
  assert.ok(retorno.carrera > 0 && retorno.carrera < 1);
  cerca(retorno.resorte, 6 + 22 * retorno.carrera);
  assert.deepEqual(muestrear(plan, 1).aplicados, []);
  const tcc = ensayo("D4");
  tcc.solenoides.TCC = 1;
  const bloqueo = planificar(red, p("D4"), resolver(tcc).presiones);
  assert.ok(muestrear(bloqueo, 1).aplicados.includes("tcc"));
  assert.deepEqual(bloqueo.entra, ["tcc"]);
});

test("articulaciones sin alargamientos y anclaje fijo", () => {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 0; i <= 100; i++) {
    const x = i / 100;
    const t = transmision("int", x);
    cerca(dist(t.pivote, t.entrada), 117);
    cerca(dist(t.pivote, t.salida), 58);
    cerca(dist(t.salida, t.oreja), 63);
    cerca(t.entrada.x, 153 + 42 * x);
    assert.deepEqual(puntoBanda(t.holgura, 0), puntoBanda(0, 0));
    const [u, v] = puntoBanda(t.holgura, 1);
    cerca(Math.hypot(u - 319, v - 104), 73 + 4.4 * t.holgura);
    const baja = transmision("low", x);
    cerca(baja.vastago, 24 * x);
    assert.ok(!baja.pivote);
  }
});

test("una orden interrumpida parte de las presiones y posiciones instantáneas", () => {
  const plan = cambio("D2", "D3");
  for (const t of [0.2, 0.5, 0.72]) {
    const m = muestrear(plan, t);
    const siguiente = planificar(red, m.presiones, p("D4"));
    const actual = muestrear(siguiente, 0);
    assert.deepEqual(actual.presiones, m.presiones);
    for (const k in m.piezas) {
      cerca(actual.piezas[k].carrera, m.piezas[k].carrera);
      cerca(actual.piezas[k].carga, m.piezas[k].carga);
    }
    assert.deepEqual(muestrear(siguiente, 1).aplicados, estados.D4.aplicados);
  }
});

test("arrancar al contacto conserva el intervalo y el ajuste solo afecta relevos", () => {
  const plan = planificar(red, { ...p("D3"), DIR: 28 }, p("D4"));
  assert.ok(!muestrear(plan, 0.4).simultaneo);
  assert.ok(muestrear(plan, 0.5).simultaneo);
  assert.deepEqual(
    muestrear(cambio("D1", "D2", { traslape: 0 }), 0.3),
    muestrear(cambio("D1", "D2", { traslape: 0.3 }), 0.3),
  );
  const baja = resolver({ ...ensayo("R"), bombaPsi: 10 });
  const m = muestrear(planificar(red, p("R"), baja.presiones), 1);
  cerca(m.piezas.low.carrera, 4 / 22);
  assert.equal(m.piezas.low.carga, 0);
});
