import test from "node:test";
import assert from "node:assert/strict";
import { crearCircuito } from "../src/circuito.js";
import { ordenes, ensayo } from "../src/ordenes.js";
import { calcular, familias, tipo, situacion, animado, rutaA, DURACION } from "../fase3/flujo.js";
import { ejes, puertos } from "../fase3/trazado.js";
import { curva } from "../fase3/escena.js";
import { vec } from "../replica/modelo.js";
const red = crearCircuito();
const coord = ([x, z, h]) => vec(x, h, z);
const tramo = (s, a, b) => s.tramos.find((t) => t.paso.desde === a && t.paso.hasta === b);

test("Los 98 conductos unen los puertos del grafo en el sentido correcto", () => {
  assert.deepEqual(new Set(Object.keys(puertos)), new Set(Object.keys(red.nodos)));
  assert.equal(red.pasos.length, 98);
  assert.equal(Object.keys(puertos).length, 64);
  assert.deepEqual(new Set(red.pasos.map(tipo)), new Set(Object.keys(familias)));
  for (const p of red.pasos) {
    const c = curva(p);
    assert.ok(c.getLength() > 0);
    assert.ok(c.getPoint(0).distanceTo(coord(puertos[p.desde])) < 1e-5);
    assert.ok(c.getPoint(1).distanceTo(coord(puertos[p.hasta])) < 1e-5);
    for (let i = 0; i <= 20; i++) {
      assert.ok(
        c
          .getPoint(i / 20)
          .toArray()
          .every(Number.isFinite),
      );
    }
  }
  assert.deepEqual(
    new Set(Object.keys(ejes)),
    new Set(
      Object.keys(red.componentes).filter((k) =>
        ["reguladora", "manual", "valvula"].includes(red.componentes[k].tipo),
      ),
    ),
  );
});

test("Cada ruta se alimenta desde el cárter sin atravesar pasos cerrados ni contrapresiones", () => {
  for (const orden of Object.keys(ordenes))
    for (const TCC of [0, 1])
      for (const temperaturaC of [20, 90]) {
        const entrada = ensayo(orden);
        entrada.solenoides.TCC = TCC;
        entrada.temperaturaC = temperaturaC;
        const s = calcular(red, entrada);
        for (const [puerto, psi] of Object.entries(s.presiones)) {
          const nueva = rutaA(s, puerto);
          if (psi > 0) {
            assert.equal(nueva[0].paso.desde, "CARTER");
            assert.equal(nueva.at(-1).paso.hasta, puerto);
            for (let i = 1; i < nueva.length; i++)
              assert.equal(nueva[i - 1].paso.hasta, nueva[i].paso.desde);
          } else if (puerto !== "ASP") assert.equal(nueva.length, 0);
        }
        for (const { paso: p, estado, alimentado } of s.tramos) {
          if (!s.abiertos.includes(p)) assert.equal(estado, "cerrado");
          if (alimentado && !["bomba", "aspiracion"].includes(p.modo))
            assert.ok(s.presiones[p.desde] + 1e-6 >= s.presiones[p.hasta]);
          if (p.modo === "retorno" && p.desde !== "ESC" && !s.presiones[p.desde])
            assert.ok(!animado(estado));
        }
      }
});

test("D1 → D2 presuriza OSA y descarga OSR una sola vez. La cámara cerrada queda estática", () => {
  const d1 = calcular(red, ensayo("D1")),
    d2 = calcular(red, ensayo("D2"), d1);
  assert.equal(d1.estados.v12_45.carrera, 0);
  assert.equal(d2.estados.v12_45.carrera, 1);
  assert.equal(tramo(d1, "LINEA", "OSR").estado, "llenado");
  assert.equal(situacion(tramo(d1, "LINEA", "OSR"), DURACION), "presion");
  assert.equal(tramo(d2, "LINEA", "OSR").estado, "cerrado");
  assert.equal(tramo(d2, "OSR", "ESC").estado, "descarga");
  assert.equal(situacion(tramo(d2, "OSR", "ESC"), DURACION), "sin flujo");
  assert.equal(tramo(d2, "OSA_OR", "OSA").estado, "presion");
  assert.equal(tramo(d2, "ESC", "CARTER").estado, "circulacion");
  assert.equal(tramo(d2, "CARTER", "ASP").estado, "circulacion");
});

test("Invertir TCC cambia el sentido en el mismo arco. El termostato elige la alimentación de lubricación", () => {
  const e = ensayo("D4"),
    a = calcular(red, e);
  e.solenoides.TCC = 1;
  const b = calcular(red, e, a);
  const ida = tramo(a, "CC/BP", "CDC/MOD"),
    vuelta = tramo(b, "CDC/MOD", "CC/BP");
  assert.equal(ida.estado, "circulacion");
  assert.equal(vuelta.estado, "circulacion");
  assert.equal(tramo(b, "CC/BP", "CDC/MOD").estado, "cerrado");
  assert.equal(tramo(a, "CDC/MOD", "CC/BP").estado, "cerrado");
  const c = curva(ida.paso),
    d = curva(vuelta.paso);
  for (let i = 0; i <= 20; i++) assert.ok(c.getPoint(i / 20).distanceTo(d.getPoint(1 - i / 20)) < 0.01);
  const frio = calcular(red, { ...e, temperaturaC: 15 });
  assert.equal(tramo(frio, "BYPASS", "LUBE").estado, "circulacion");
  assert.equal(tramo(b, "FRIO", "LUBE").estado, "circulacion");
  assert.equal(tramo(b, "COOLER", "CC/ACC").estado, "sin flujo");
});

test("Sin bomba no se animan recorridos, incluso después de pasar por reversa", () => {
  const anterior = calcular(red, ensayo("R"));
  for (const id of Object.keys(ordenes)) {
    const s = calcular(red, { ...ensayo(id), bombaPsi: 0 }, anterior);
    assert.ok(s.tramos.every((t) => !t.alimentado && !animado(t.estado)));
    assert.deepEqual(s.aplicados, []);
  }
});
