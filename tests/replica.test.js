import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster, Box3 } from "three";
import { modelo, centros, componentes, canicas, vec } from "../replica/modelo.js";

const parts = modelo();
parts.root.updateMatrixWorld(true);

test("La réplica conserva siete grupos desmontables y seis solenoides", () => {
  assert.equal(parts.root.children.length, 7);
  assert.deepEqual(
    parts.actuators.children.map((o) => o.name),
    ["TCC", "SSD", "SSB", "EPC", "SSC", "SSA"],
  );
  assert.deepEqual(
    componentes.filter((p) => p[3] < 0).map((p) => p[0]),
    ["SSC", "SSA"],
  );
  assert.equal(parts.balls.children.length, 4);
  assert.equal(centros.length, 28);
  assert.equal(new Set(centros.map(String)).size, 28);
});

test("Los asientos reciben las cuatro canicas bajo la placa", () => {
  const plate = new Box3().setFromObject(parts.plate);
  for (const [i, [x, z]] of canicas.entries()) {
    const ball = new Box3().setFromObject(parts.balls.children[i]);
    assert.ok(ball.max.y < plate.min.y && Math.abs(ball.max.y) < 1e-4);
    assert.ok(ball.getCenter(new Vector3()).distanceTo(vec(x, -8.6, z)) < 1e-4);
  }
});

test("Los ejes de las fijaciones y la ventana del servo atraviesan la placa", () => {
  const rays = new Raycaster();
  for (const [x, z] of [...centros, [701, 143], [59, 225]]) {
    rays.set(vec(x, 50, z), new Vector3(0, -1, 0));
    assert.equal(rays.intersectObject(parts.plate).length, 0, `Paso obstruido en ${x},${z}`);
  }
  rays.set(vec(120, 50, 150), new Vector3(0, -1, 0));
  assert.ok(rays.intersectObject(parts.plate).length);
});

test("Todos los triángulos usan índices válidos y atributos finitos", () => {
  parts.root.traverse((o) => {
    if (!o.isMesh) return;
    const { attributes: a, index } = o.geometry;
    for (const key of ["position", "normal", "color"]) {
      assert.ok(a[key].array.every(Number.isFinite), o.name);
      assert.equal(a[key].count, a.position.count);
    }
    assert.equal((index?.count ?? a.position.count) % 3, 0);
    if (index) assert.ok(index.array.every((i) => i < a.position.count));
  });
});
