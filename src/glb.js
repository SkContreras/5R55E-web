import { AnimationClip, Group, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { TAU, gearKeys, mmPerUnit } from "./datos.js";
import { actuator, orbitOf } from "./cinematica.js";
import { axisX, makeMaterial } from "./escena.js";
import { command, oilState, spoolFraction } from "./hidraulica.js";
import { fullOffsets, inventory } from "./modelo3d.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

function gearAnimation(i) {
  let t = [],
    n = new Quaternion();
  const cmd = command(i);
  const pressure = oilState(cmd, 1000, 0, 0);
  const e = pressure.tren.rpm;
  for (let s of inventory) {
    let r = spoolFraction(s, pressure);
    if (s.travel) {
      const { angle, position, scale } = actuator(s, r);
      t.push(new VectorKeyframeTrack(s.r.uuid + ".position", [0, 4], [...position, ...position]));
      t.push(new VectorKeyframeTrack(s.r.uuid + ".scale", [0, 4], [...scale, ...scale]));
      if (!s.rot) {
        const q = n.setFromAxisAngle(axisX, angle).toArray();
        t.push(new QuaternionKeyframeTrack(s.r.uuid + ".quaternion", [0, 4], [...q, ...q]));
      }
    }
    if (!s.rot) continue;
    let a = [],
      o = [],
      l = [],
      c = orbitOf(s);
    for (let h = 0; h <= 80; h++) {
      let u = (h * TAU) / (40 * pressure.engine);
      (a.push(h * 0.05),
        o.push(...n.setFromAxisAngle(axisX, e[s.rot] * u).toArray()),
        c &&
          l.push(
            ...s.b
              .clone()
              .applyAxisAngle(axisX, e[c] * u)
              .toArray(),
          ));
    }
    (t.push(new QuaternionKeyframeTrack(s.r.uuid + ".quaternion", a, o)),
      c && t.push(new VectorKeyframeTrack(s.g.uuid + ".position", a, l)));
  }
  return new AnimationClip("Marcha_" + i, 4, t);
}
function exportGeometry(source) {
  let mesh = source.clone();
  mesh.deleteAttribute("uv");
  if (!mesh.index) mesh = mergeVertices(mesh, 1e-5);
  const indices = mesh.index.array;
  const faces = [];
  for (let j = 0; j < indices.length; j += 3) {
    const a = indices[j],
      b = indices[j + 1],
      c = indices[j + 2];
    if (a !== b && a !== c && b !== c) faces.push(a, b, c);
  }
  if (faces.length !== indices.length) mesh.setIndex(faces);
  mesh.normalizeNormals();
  const normals = mesh.attributes.normal;
  for (let j = 0; j < normals.count; j++) {
    if (!normals.getX(j) && !normals.getY(j) && !normals.getZ(j)) normals.setXYZ(j, 1, 0, 0);
  }
  return mesh;
}
async function exportGLB() {
  let i = new Group(),
    e = [],
    t = [],
    n = [];
  ((i.name = "5R55E"),
    i.scale.setScalar(mmPerUnit / 1e3),
    (i.userData = {
      unidades: "metros",
      referencia: "Aro dentado nominal 11.655 in. Geometría aproximada.",
    }));
  let s = inventory.length * 0.33,
    r = new Map(),
    a = new Map();
  inventory.forEach((l, c) => {
    let h = l.g.clone();
    for (const mesh of [...h.children[0].children]) if (mesh.renderOrder === 8) mesh.removeFromParent();
    (h.rotation.set(0, 0, 0),
      (h.userData.indice = l.number),
      (h.uuid = l.g.uuid),
      (h.children[0].uuid = l.r.uuid),
      (h.visible = true),
      h.position.copy(l.b),
      h.children[0].rotation.set(0, 0, 0),
      h.children[0].position.set(0, 0, 0),
      h.children[0].scale.setScalar(1),
      h.children[0].traverse((y) => {
        if (!y.isMesh) return;
        let x = y.material.name;
        (a.has(x) || a.set(x, makeMaterial(x)), (y.material = a.get(x)));
        let v = y.geometry.uuid;

        if (!r.has(v)) {
          r.set(v, exportGeometry(y.geometry));
        }
        y.geometry = r.get(v);
      }),
      i.add(h));
    let u = l.b.toArray(),
      d = l.b.clone().add(fullOffsets.get(l)).toArray(),
      f = l.g.uuid + ".position";
    e.push(new VectorKeyframeTrack(f, [0, 3, 5, 8], [...u, ...d, ...d, ...u]));
    let g = c * 0.33,
      _ = (inventory.length - 1 - c) * 0.33,
      m = l.b.clone().addScaledVector(l.dir, 3.4).toArray(),
      p = l.b.clone().addScaledVector(l.dir, 5).toArray();
    (t.push(
      new VectorKeyframeTrack(
        l.g.uuid + ".scale",
        [g, g + 0.274, g + 0.329],
        [1, 1, 1, 1, 1, 1, 1e-5, 1e-5, 1e-5],
      ),
    ),
      n.push(
        new VectorKeyframeTrack(
          l.g.uuid + ".scale",
          [_, _ + 0.055, _ + 0.329],
          [1e-5, 1e-5, 1e-5, 1, 1, 1, 1, 1, 1],
        ),
      ),
      t.push(new VectorKeyframeTrack(f, [g, g + 0.246, g + 0.329], [...u, ...m, ...p])),
      n.push(new VectorKeyframeTrack(f, [_, _ + 0.083, _ + 0.329], [...p, ...m, ...u])));
  });
  let o = [
    new AnimationClip("Vista_explotada", 8, e),
    new AnimationClip("Desarmar", s, t),
    new AnimationClip("Armar", s, n),
    ...gearKeys.map(gearAnimation),
  ];
  return await new GLTFExporter().parseAsync(i, {
    binary: true,
    animations: o,
    trs: true,
    onlyVisible: false,
  });
}

export { exportGLB };
