import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { crearCircuito } from "../src/circuito.js";
import { equilibrioPieza, recorrido, resolverCircuito, validarCircuito } from "../src/equilibrio.js";

const red = crearCircuito();
const leer = (archivo) => readFileSync(new URL("../" + archivo, import.meta.url), "utf8");
const fase1 = leer("docs/fase-1.md");
const json = leer("docs/circuito.json");
const cli = (...args) => execFileSync(process.execPath, ["scripts/circuito.mjs", ...args],
  { cwd: new URL("../", import.meta.url), encoding: "utf8" });

function tabla(numero) {
  const seccion = fase1.split("## " + numero + ". ")[1].split("\n## ")[0];
  return seccion.split("\n").filter((l) => l.startsWith("|")).slice(2)
    .map((l) => l.slice(1, -1).split("|").map((v) => v.trim()));
}
const ordenes = tabla(2);
const camaras = new Map(tabla(4).map(([id, ...valores]) => [id.replace("*", ""), valores]));
const puertos = ["FWD", "DIR", "CCL", "OSA", "OSR", "ISA", "ISR", "CR/R/1", "D_SERVO"];

function entrada(palanca, bits, EPC = 0.32, TCC = 0, bombaPsi = 350) {
  const [SSA, SSB, SSC, SSD] = Array.from(bits, Number);
  return { palanca, bombaPsi, solenoides: { SSA, SSB, SSC, SSD, EPC, TCC } };
}
const ejecutar = (...args) => resolverCircuito(red, entrada(...args));

test("JSON reproducible, utilizable sin funciones y con referencias de fase 1.1", () => {
  assert.equal(cli("--json"), json);
  const copia = JSON.parse(json);
  validarCircuito(copia);
  assert.deepEqual(resolverCircuito(copia, entrada("D", "1010")), ejecutar("D", "1010"));
  for (const c of Object.values(copia.componentes)) {
    for (const k of c.fuentes) assert.match(copia.fuentes[k], /^https:\/\//);
  }
  assert.deepEqual(Object.keys(copia.componentes).filter((k) =>
    copia.componentes[k].tipo === "canica").sort(), ["A", "B", "C", "E"]);
});

test("14 estados de fase 1.1, nueve cámaras y bandas, salvo la celda incierta de C3", () => {
  assert.equal(ordenes.length, 14);
  assert.equal(camaras.size, 14);
  let comparadas = 0;
  for (const [id, a, b, c, d] of ordenes) {
    const referencia = camaras.get(id);
    const palanca = /^[CD]/.test(id) ? "D" : id;
    const r = ejecutar(palanca, a + b + c + d[0]);
    for (const [i, k] of puertos.entries()) {
      if (referencia[i] === "?") {
        assert.equal(id + "/" + k, "C3/CCL");
        continue;
      }
      const activa = referencia[i] === "P";
      assert.equal(r.presiones[k] > 0, activa, id + " " + k);
      assert.equal(recorrido(r, k).length > 0, activa, id + " ruta " + k);
      comparadas++;
    }
    const bandas = { od: "OD", int: "INT", low: "L/R" };
    const aplicadas = r.aplicados.filter((k) => bandas[k]).map((k) => bandas[k]);
    assert.equal(aplicadas.join() || "—", referencia[9], id);
    for (const [k, nombre] of ["fwd", "direct", "coast"].entries()) {
      if (referencia[k] !== "?") assert.equal(r.aplicados.includes(nombre), referencia[k] === "P", id);
    }
  }
  assert.equal(comparadas, 125);
});

test("reversa, manual 1 y doble alimentación del servo trasero", () => {
  const r = ejecutar("R", "1000");
  const baja = ejecutar("M1", "1001");
  assert.equal(r.estados.E.posicion, "izquierda");
  assert.equal(baja.estados.E.posicion, "derecha");
  assert.equal(r.presiones.D_SERVO, 0);
  assert.ok(baja.presiones.D_SERVO > 0 && baja.aplicados.includes("low"));
  assert.deepEqual(recorrido(baja, "CR/R/1").slice(-4).map((p) => p.via),
    ["kd43", "temporizadora", "E", "v23"]);
  assert.deepEqual(recorrido(r, "DIR").slice(-5).map((p) => p.via),
    ["modReversa", "oR", "v34", "v23", "ramales"]);
  const b = red.componentes.B;
  assert.equal(equilibrioPieza(b, { CR_OR: 0, "CR/R": 50 }).posicion, "cerrada");
  assert.equal(equilibrioPieza(b, { CR_OR: 50, "CR/R": 0 }).posicion, "abierta");
});

test("cambio de solenoide, resorte u orificio sin cambiar la palanca", () => {
  const d2 = entrada("D", "1010");
  const normal = resolverCircuito(red, d2);
  assert.equal(normal.estados.v12_45.posicion, "accionada");
  assert.ok(normal.abiertos.some((p) => p.desde === "OSR" && p.hasta === "ESC"));
  assert.equal(normal.presiones.OSR, 0);
  assert.ok(normal.aplicados.includes("od"));
  const duro = crearCircuito();
  duro.componentes.v12_45.resorte.precarga = 90;
  const fallo = resolverCircuito(duro, d2);
  assert.ok(fallo.presiones.OSR > 0 && !fallo.aplicados.includes("od"));
  assert.deepEqual(fallo.aplicados, ejecutar("D", "1000").aplicados);
  const tapado = crearCircuito();
  tapado.componentes.oOSA.areaMm2 = 0;
  const sinBanda = resolverCircuito(tapado, d2);
  assert.ok(sinBanda.presiones.OSA_OR > 0 && sinBanda.presiones.OSA === 0);
  assert.deepEqual(sinBanda.aplicados, ["fwd"]);
  assert.deepEqual(ejecutar("D", "1011").aplicados, ["fwd", "coast"]);
});

test("C3 separa ambas hipótesis de SSD. M2 tiene la vía 2/1 adicional", () => {
  const inactivo = ejecutar("D", "1100");
  const activo = ejecutar("D", "1101");
  assert.equal(inactivo.presiones.CCL, 0);
  assert.ok(activo.presiones.CCL > 0 && activo.presiones["2/1"] === 0);
  assert.ok(ejecutar("M2", "1101").presiones["2/1/CCLEX"] > 0);
  assert.match(cli("C3", "CCL"), /1100[\s\S]+1101/);
});

test("TCC invierte puertos, el termostato conmuta y el pistón responde al diferencial", () => {
  const libre = ejecutar("D", "0000");
  const bloqueo = ejecutar("D", "0000", 0.32, 1);
  for (const [r, alta, baja] of [[libre, "CC/BP", "CDC/MOD"], [bloqueo, "CDC/MOD", "CC/BP"]]) {
    assert.ok(r.presiones[alta] > r.presiones[baja]);
    assert.ok(r.abiertos.some((p) => p.via === "convertidor" && p.desde === alta && p.hasta === baja));
    assert.ok(r.presiones.LUBE > 0);
  }
  assert.ok(!libre.aplicados.includes("tcc") && bloqueo.aplicados.includes("tcc"));
  const frio = resolverCircuito(red, { ...entrada("D", "0000"), temperaturaC: 15 });
  assert.notEqual(frio.estados.termostato.posicion, libre.estados.termostato.posicion);
});

test("EPC, presión disponible, carrera parcial y acumulación equivalente", () => {
  const bajo = ejecutar("D", "1100", 0.22);
  const alto = ejecutar("D", "1100", 0.8);
  assert.ok(alto.presiones.LINEA > bajo.presiones.LINEA);
  assert.ok(alto.estados.accISA.volumenMl > bajo.estados.accISA.volumenMl);
  assert.equal(ejecutar("D", "1000").estados.accISA.volumenMl, 0);
  const parcial = ejecutar("D", "1000", 0.15, 0, 25);
  assert.ok(parcial.estados.fwd.carrera > 0 && parcial.estados.fwd.carrera < 1);
  assert.ok(Math.abs(parcial.estados.fwd.residual) < 1e-6);
  assert.deepEqual(ejecutar("D", "1010", 0.32, 0, 10).aplicados, []);
});

test("sin bomba no hay presión. Ninguna combinación crea presión ni depende del orden", () => {
  const invertida = crearCircuito();
  invertida.pasos.reverse();
  for (const palanca of red.componentes.manual.posiciones) {
    for (let n = 0; n < 16; n++) {
      const bits = n.toString(2).padStart(4, "0");
      const apagado = ejecutar(palanca, bits, 1, 1, 0);
      assert.deepEqual(apagado.aplicados, []);
      assert.ok(Object.values(apagado.presiones).every((psi) => psi === 0));
      const mando = entrada(palanca, bits);
      const r = resolverCircuito(red, mando);
      assert.deepEqual(r.presiones, resolverCircuito(invertida, mando).presiones);
      assert.ok(Object.values(r.presiones).every((psi) => psi >= 0 && psi <= mando.bombaPsi));
      for (const e of Object.values(r.estados)) {
        if (e.carrera !== undefined) assert.ok(e.carrera >= 0 && e.carrera <= 1);
      }
    }
  }
});

test("rechaza referencias rotas y mandos inválidos", () => {
  const defectuosa = crearCircuito();
  delete defectuosa.nodos.OSR;
  assert.throws(() => validarCircuito(defectuosa), /paso inválido/);
  assert.throws(() => ejecutar("D2", "1000"), /palanca/);
  assert.throws(() => ejecutar("D", "1000", NaN), /EPC/);
  assert.throws(() => ejecutar("D", "1000", 0, 0, -1), /bombaPsi/);
});
