import { AnimationClip, Group, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mmPerUnit } from "./datos.js";
import { pose } from "../fisica/piezas.js";
import { axisX, makeMaterial } from "./escena.js";

import { fullOffsets, inventory } from "./modelo3d.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// Sólo muestras capturadas. No reconstruir el giro con una marcha de catálogo.
function captura(frames) {
  if(frames.length<2)return [];
  const t=frames.map(f=>f.m.t-frames[0].m.t);
  const tracks=[], q=new Quaternion();
  for(const p of inventory){
    if(!p.rot&&!p.travel&&!frames[0].c.pos[+p.number]?.giro)continue;
    const giros=[],centros=[],pos=[],escalas=[];
    for(const {c,m} of frames){
      const a=pose(p,c,m);
      giros.push(...q.setFromAxisAngle(axisX,a.angle).toArray());
      centros.push(...p.b.clone().applyAxisAngle(axisX,a.orbita).toArray());
      pos.push(...a.position);escalas.push(...a.scale);
    }
    tracks.push(new QuaternionKeyframeTrack(p.r.uuid+".quaternion",t,giros),
      new VectorKeyframeTrack(p.g.uuid+".position",t,centros));
    if(p.travel)tracks.push(new VectorKeyframeTrack(p.r.uuid+".position",t,pos),
      new VectorKeyframeTrack(p.r.uuid+".scale",t,escalas));
  }
  return [new AnimationClip("Ensayo_fisico",t.at(-1),tracks)];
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
async function exportGLB(frames=[]) {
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
    ...captura(frames),
  ];
  return await new GLTFExporter().parseAsync(i, {
    binary: true,
    animations: o,
    trs: true,
    onlyVisible: false,
  });
}

export { exportGLB };
