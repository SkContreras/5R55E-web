import {
  BoxGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Path,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
} from "three";
import { PI, TAU, mmPerUnit, sections } from "./datos.js";
import { axes, makeMaterial, modelRoot, vec3 } from "./escena.js";

const allParts = [],
  geometryCache = new Map(),
  cachedGeometry = (i, e) => (geometryCache.has(i) || geometryCache.set(i, e()), geometryCache.get(i));

let nextPartId = 0;
function createPart(i, e, t, n, s = {}) {
  let r = new Group(),
    a = new Group();
  (modelRoot.add(r), r.add(a), r.position.set(...n));
  let o = {
    s: i,
    n: e,
    ref: t,
    g: r,
    r: a,
    id: ++nextPartId,
    b: r.position.clone(),
    dir: vec3(...(s.dir || [n[0] < 0.1 ? -1 : 1, 0, 0])),
    mats: {},
    page: sections[i][1],
    note: sections[i][2],
    ...s,
  };
  return (
    (o.dir = vec3(...(s.dir || [n[0] < 0.1 ? -1 : 1, 0, 0])).normalize()),
    (r.name = "P" + String(nextPartId).padStart(3, "0") + "_" + e.replace(/[^a-zA-Z0-9À-ÿ]/g, "_")),
    (a.name = "Rot_" + nextPartId),
    (r.userData = { seccion: sections[i][0], pieza: e, referencia: t, ATSG: o.page, nota: o.note }),
    allParts.push(o),
    o
  );
}
function addMesh(i, e, t, n = 0, s = 0, r = 0, a = 0, o = i.cut || false) {
  let l = t + o,
    c = (i.mats[l] ??= makeMaterial(t, o)),
    h = new Mesh(e, c);
  return (
    h.position.set(n, s, r),
    a === 1 && (h.rotation.z = PI / 2),
    a === 2 && (h.rotation.y = -PI / 2),
    (h.name = i.g.name + "_" + i.r.children.length),
    (h.userData.i = i.id),
    i.r.add(h),
    h
  );
}
function capTube(geometry) {
  const ring = geometry.parameters.radialSegments,
    step = ring + 1;
  const ids = Array.from(geometry.index.array);
  const last = geometry.attributes.position.count - step;
  for (let j = 1; j < ring - 1; j++) ids.push(0, j + 1, j, last, last + j, last + j + 1);
  geometry.setIndex(ids);
  return geometry;
}
function revolve(i, e, t, n = 0, s = 0, r = 0, a = 0, o, l = 64, c = TAU) {
  let h = "r" + e.join() + ":" + l + ":" + c,
    u = cachedGeometry(h, () => {
      let d = e.map(([f, g]) => new Vector2(g, f));
      d.push(d[0].clone());
      const lathe = new LatheGeometry(d, l, 0, c);
      if (c < TAU) {
        const end = l * d.length,
          ids = Array.from(lathe.index.array);
        const triangulation = new ExtrudeGeometry(polygon(e), { depth: 1, bevelEnabled: false }).attributes
          .position;
        for (let n = 0; n < triangulation.count; n += 3) {
          const cap = [n, n + 1, n + 2];
          if (!cap.every((j) => triangulation.getZ(j) === 0)) continue;
          const [a, b, f] = cap.map((j) =>
            e.findIndex(
              ([x, r]) =>
                Math.abs(triangulation.getX(j) - x) < 1e-5 && Math.abs(triangulation.getY(j) - r) < 1e-5,
            ),
          );
          if (Math.min(a, b, f) >= 0) ids.push(a, b, f, end + a, end + f, end + b);
        }
        lathe.setIndex(ids);
      }
      return lathe.rotateZ(-PI / 2);
    });
  return addMesh(i, u, t, n, s, r, a, o);
}
function addRing(i, e, t, n, s, r = 0, a = 0, o = 0, l = 0, c, h = 56, u = 0.012, d = TAU) {
  h === 56 && e < 0.35 && (h = e < 0.105 ? 14 : e < 0.215 ? 22 : 32);
  let f = n / 2,
    g = Math.min(u, n * 0.23, (e - t) * 0.3);
  return revolve(
    i,
    [
      [-f, t + g],
      [-f, e - g],
      [-f + g, e],
      [f - g, e],
      [f, e - g],
      [f, t + g],
      [f - g, t],
      [-f + g, t],
    ],
    s,
    r,
    a,
    o,
    l,
    c,
    h,
    d,
  );
}
function addBox(i, e, t, n, s, r = 0, a = 0, o = 0, l) {
  return addMesh(
    i,
    cachedGeometry("b" + [e, t, n], () => new BoxGeometry(e, t, n)),
    s,
    r,
    a,
    o,
    0,
    l,
  );
}
function addSphere(i, e, t, n = 0, s = 0, r = 0) {
  return addMesh(
    i,
    cachedGeometry("s" + e, () => new SphereGeometry(e, 22, 14)),
    t,
    n,
    s,
    r,
  );
}
function addTorus(i, e, t, n, s = 0, r = 0, a = 0, o = 0, l) {
  return addMesh(
    i,
    cachedGeometry("o" + [e, t], () => new TorusGeometry(e, t, 8, e < 0.25 ? 24 : 52).rotateY(PI / 2)),
    n,
    s,
    r,
    a,
    o,
    l,
  );
}
function radialPattern(i, e, t, n = 0) {
  for (let s = 0; s < i; s++) {
    let r = n + (TAU * s) / i;
    t(Math.cos(r) * e, Math.sin(r) * e, r, s);
  }
}
function addRibs(i, e, t, n, s, r, a, o = 0, l, c = 0) {
  radialPattern(e, t, (h, u, d) => (addBox(i, n, s, r, a, o, h, u, l).rotation.x = d), c);
}
function addSpring(i, e, t, n, s, r = "bright", a = 0, o = 0, l = 0, c = 0) {
  let h = cachedGeometry("coil" + [e, t, n, s], () => {
    let u = [];
    for (let d = 0; d <= s * 18; d++) {
      let f = (d / 18) * TAU;
      u.push(vec3((d / (18 * s) - 0.5) * e, t * Math.cos(f), t * Math.sin(f)));
    }
    return capTube(new TubeGeometry(new CatmullRomCurve3(u), s * 12, n, 6, false));
  });
  return addMesh(i, h, r, a, o, l, c);
}
// Coordenadas de montaje. X crece del motor hacia la salida. Los ángulos
// parten de +Y y avanzan hacia +Z. Las cotas lineales se convierten con qn (mm/unidad).
// Perfil transversal de evolvente, con holgura visual y raíz simplificada.
function toothProfile(count, pitch, internal, shift) {
  const module = (2 * pitch) / count,
    pressure = (20 * PI) / 180;
  const base = pitch * Math.cos(pressure);
  const sign = internal ? -1 : 1;
  const root = pitch + module * (shift - sign * 1.3);
  // El escaso diferencial de dientes en la bomba exige despuntar la corona.
  const addendum = internal && count === 30 ? 0.68 : 0.95;
  const tip = pitch + module * (shift + sign * addendum);
  const first = Math.max(base, root),
    last = Math.max(base, tip);
  const involute = (angle) => Math.tan(angle) - angle;
  const half = (r) =>
    (PI / 2 - 0.075 + sign * 2 * shift * Math.tan(pressure)) / count +
    sign * (involute(pressure) - involute(Math.acos(Math.min(1, base / r))));
  const flank = [[root, half(first)]];
  for (let k = root < base ? 0 : 1; k <= 4; k++) {
    const r = first + ((last - first) * k) / 4;
    flank.push([r, half(r)]);
  }
  if (last !== tip) flank.push([tip, half(last)]);
  const points = [];
  for (let j = 0; j < count; j++) {
    for (const side of [-1, 1]) {
      for (const [r, angle] of side < 0 ? flank : [...flank].reverse()) {
        const theta = (TAU * j) / count + side * angle;
        points.push([r * Math.cos(theta), r * Math.sin(theta)]);
      }
    }
  }
  return points;
}
function addGear(
  part,
  count,
  pitch,
  width,
  bore,
  material,
  x = 0,
  y = 0,
  z = 0,
  outer = 0,
  cut,
  helix = 0,
  shift = 0,
) {
  const shape = cachedGeometry("involute" + [count, pitch, width, bore, outer, helix, shift], () => {
    const profile = toothProfile(count, pitch, !!outer, shift);
    const face = new Shape(),
      hole = new Path();
    if (outer) {
      face.absarc(0, 0, outer, 0, TAU);
      polygon(profile, hole);
    } else {
      polygon(profile, face);
      hole.absarc(0, 0, bore, 0, TAU, true);
    }
    face.holes.push(hole);
    const mesh = new ExtrudeGeometry(face, {
      depth: width,
      steps: helix ? 6 : 1,
      curveSegments: 36,
      bevelEnabled: false,
    });
    mesh.translate(0, 0, -width / 2);
    if (helix) {
      const pos = mesh.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const u = pos.getX(v),
          w = pos.getY(v),
          a = (helix * pos.getZ(v)) / pitch;
        pos.setXY(v, u * Math.cos(a) - w * Math.sin(a), w * Math.cos(a) + u * Math.sin(a));
      }
      mesh.computeVertexNormals();
    }
    return mesh.applyQuaternion(new Quaternion(0.5, 0.5, 0.5, 0.5));
  });
  return addMesh(part, shape, material, x, y, z, 0, cut);
}
// Arcos de material entre dos ventanas. Cerrar las caras radiales de cada sector.
function sector(part, inner, outer, start, end, width, x, material, cut = part.cut) {
  const key = "arc" + [inner, outer, end - start, width];
  const geometry = cachedGeometry(key, () => {
    const arc = arcPoints(inner, outer, 0, end - start, Math.max(3, Math.ceil((end - start) * 32)));
    return new ExtrudeGeometry(polygon(arc), { depth: width, bevelEnabled: false })
      .translate(0, 0, -width / 2)
      .applyQuaternion(new Quaternion(0.5, 0.5, 0.5, 0.5));
  });
  const mesh = addMesh(part, geometry, material, x, 0, 0, 0, cut);
  mesh.rotation.x = (start + end) / 2;
  return mesh;
}
function teeth(part, count, inner, outer, width, x, material, fill = 0.46, phase = 0) {
  const half = (PI * fill) / count;
  radialPattern(
    count,
    1,
    (_, __, angle) => sector(part, inner, outer, angle - half, angle + half, width, x, material),
    phase,
  );
}

function addBolt(i, e, t, n, s, r, a, o, l = {}) {
  let c = createPart(i, e, t, n, { dir: axes[s].clone().multiplyScalar(r).toArray(), fast: true, ...l }),
    h = (u) =>
      axes[s]
        .clone()
        .multiplyScalar(u * r)
        .toArray();
  return (
    addRing(c, a * 0.54, 0, o, "steel", ...h(-o / 2), s, void 0, 16, 0.005),
    addRing(c, a * 1.14, 0, a * 0.23, "bright", ...h(0.08 * a), s, void 0, 24, 0.006),
    addRing(c, a, 0, a * 0.78, "steel", ...h(a * 0.5), s, void 0, t === "W701429-S309M" ? 18 : 6, 0.009),
    addRing(c, 0.44 * a, 0, a * 0.07, "dark", ...h(0.893 * a), s, void 0, 6, 0.002),
    c
  );
}
let axialPart = (i, e, t, n, s = {}) => createPart(i, e, t, [n, 0, 0], s);
function ringPart(i, e, t, n, s, r, a, o, l = {}) {
  let c = axialPart(i, e, t, n, l);
  return (addRing(c, s, r, a, o), c);
}
function thrustBearing(i, e, t, n, s) {
  let r = axialPart(i, "Rodamiento axial " + n, s, e, {
    page: 15,
    note: "Verifica el número y la orientación de las pistas en el plano de rodamientos del manual.",
  });
  for (let a of [-1, 1]) addRing(r, t + 0.085, t - 0.08, 0.018, "bright", a * 0.028);
  return (
    radialPattern(20, t, (a, o, l) => {
      addRing(r, 0.021, 0, 0.126, "gold", 0, a, o, 1, false, 10, 0.002).rotateY(-l);
    }),
    r
  );
}
function splinedShaft(i, e, t, n, s, r, a) {
  let o = axialPart(i, e, t, n, { rot: a });
  addRing(o, r, 0.033, s, "steel");
  for (let l of [-1, 1])
    (addRibs(o, i === 11 && l === 1 ? 25 : 20, r, s * 0.16, 0.029, 0.021, "bright", l * s * 0.41),
      addRing(o, r + 0.023, r * 0.9, 0.045, "dark", l * s * 0.31));
  return o;
}
function axialPlate(i, e, t, n, s, r = 0, a = 0, o = 0.004) {
  function l(d, f) {
    return (
      typeof d == "number"
        ? f.absarc(0, 0, d, 0, TAU)
        : d.length === 3 && typeof d[0] == "number"
          ? f.absarc(...d, 0, TAU)
          : polygon(d, f),
      f
    );
  }
  if (window.rawShapes) window.rawShapes.push([i.id, i.r.children.length, e, t, n, r, a]);
  let c = l(e, new Shape());
  for (let d of t) c.holes.push(l(d, new Path()));
  let h = Math.min(n * 0.19, o),
    u = new ExtrudeGeometry(c, {
      depth: n - 2 * h,
      bevelEnabled: h > 0,
      bevelSize: h,
      bevelThickness: h,
      bevelSegments: 1,
      curveSegments: typeof e == "number" ? 30 : 12,
    });
  return (
    u.translate(0, 0, h - n / 2),
    a === 0 && u.applyQuaternion(new Quaternion(0.5, 0.5, 0.5, 0.5)),
    a === 1 && u.rotateX(PI / 2),
    addMesh(i, u, s, ...axes[a].clone().multiplyScalar(r).toArray())
  );
}
function arcPoints(i, e, t, n, s = 12) {
  let r = [];
  for (let [a, o] of [
    [e, 1],
    [i, -1],
  ])
    for (let l = 0; l <= s; l++) {
      let c = t + o * n * (l / s - 0.5);
      r.push([a * Math.cos(c), a * Math.sin(c)]);
    }
  return r;
}
function boltCircle(i, e, t, n = 0) {
  return Array.from({ length: i }, (s, r) => [
    e * Math.cos((r * TAU) / i + n),
    e * Math.sin((r * TAU) / i + n),
    t,
  ]);
}
function addTube(i, e, t, n) {
  let s = new CatmullRomCurve3(e.map((r) => vec3(...r)));
  return addMesh(i, capTube(new TubeGeometry(s, Math.max(12, e.length * 4), t, 8, false)), n);
}

function polygon(i, e = new Shape()) {
  return (i.forEach(([t, n], s) => e[s ? "lineTo" : "moveTo"](t, n)), e.closePath(), e);
}
function horizontalPlate(i, e, t, n, s, r = 0, a = i.cut, o = null, l = 0.005) {
  if (window.rawShapes) window.rawShapes.push([i.id, i.r.children.length, e, o ? [...t, o] : t, n, r, 1]);
  let c = polygon(e);
  for (let [d, f, g] of t) {
    let _ = new Path();
    (_.absarc(d, f, g, 0, TAU, true), c.holes.push(_));
  }
  o && c.holes.push(polygon(o, new Path()));
  let h = Math.min(l, n * 0.21),
    u = new ExtrudeGeometry(c, {
      depth: n - 2 * h,
      bevelEnabled: h > 0,
      bevelSize: h,
      bevelThickness: h,
      bevelSegments: 1,
      curveSegments: 9,
    });
  return addMesh(i, u.translate(0, 0, -n / 2 + h).rotateX(PI / 2), s, 0, r, 0, 0, a);
}
function addWeb(i, e, t, n, s, r, a, o, l, c) {
  let h = n - e,
    u = s - t;
  addBox(i, Math.hypot(h, u) + 0.006, o, a, l, (e + n) / 2, r, (t + s) / 2, c).rotation.y = -Math.atan2(u, h);
}
function addMappedBolt(i, e, t, n) {
  let { index: s, x: r, z: a, mm: o } = i,
    l = {
      20: "E800156-S",
      30: "E800185-S",
      35: "E800163-S",
      40: "E800153-S",
      45: "E800154-S",
      55: "E800329-S",
    }[o],
    h = addBolt(
      e,
      (e === 8
        ? "Tapa del servo"
        : e === 10
          ? "Filtro"
          : o === 30
            ? "Detente manual"
            : "Cuerpo de válvulas") +
        " · #" +
        s +
        " · M6 × " +
        o,
      l,
      [r, t, a],
      1,
      -1,
      5.77 / mmPerUnit,
      o / mmPerUnit,
      {
        page: n,
        mapIndex: s,
        mm: o,
        note:
          "Posición " +
          s +
          " de la lámina Sonnax, M6 × " +
          o +
          " mm bajo la cabeza. La numeración del plano no corresponde a la marca estampada en la cabeza. Coteja tu variante antes del montaje.",
      },
    );
  return ((h.g.userData.planoSonnax = s), (h.g.userData.largoNominalMM = o), h);
}

export {
  addBolt,
  addBox,
  addGear,
  addMappedBolt,
  addMesh,
  addRing,
  addSphere,
  addSpring,
  addTorus,
  addTube,
  addWeb,
  allParts,
  arcPoints,
  axialPart,
  axialPlate,
  boltCircle,
  createPart,
  horizontalPlate,
  radialPattern,
  revolve,
  ringPart,
  sector,
  teeth,
  thrustBearing,
  toothProfile,
};
