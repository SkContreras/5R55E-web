// Reconstrucción visual. Los perfiles XZ comparten la referencia de la guía rápida.
// +Y mira hacia el separador. -Y mira hacia el cárter. No hay escala de fabricación.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import plan from "./planos.json" with { type: "json" };

export const centros = plan.bolts;
export const canicas = plan.balls;
export const componentes = [
  ["TCC", 93, 503, 1, 32],
  ["SSD", 166, 503, 1, 32],
  ["SSB", 244, 503, 1, 32],
  ["EPC", 336, 503, 1, 36],
  ["SSC", 196, 68, -1, 32],
  ["SSA", 531, 68, -1, 32],
];
const vec = (x, h, z) => new T.Vector3(x - 425, h, z - 282);
export { vec };

export function modelo() {
  const root = new T.Group();
  root.name = "5R55E · Referencia visual sin escala metrológica";
  const layer = (name, group = root) => {
    const g = new T.Group();
    g.name = name;
    group.add(g);
    return g;
  };
  const body = layer("7A100 · Fundición"),
    balls = layer("7E195 · Retenciones"),
    plate = layer("7A008 · Separador"),
    servo = layer("Tapa del servo"),
    fasteners = layer("Fijaciones"),
    actuators = layer("Electroválvulas"),
    brackets = layer("Abrazaderas");
  const material = (name, color, metalness, roughness) => {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness, vertexColors: true });
    m.name = name;
    return m;
  };
  const cast = material("Aluminio fundido", 0xbfc1bf, 0.56, 0.46),
    land = material("Plano fresado", 0xd2d4cf, 0.67, 0.35),
    floor = material("Fondo de galería", 0x5e605d, 0.42, 0.58),
    steel = material("Acero", 0x8b949a, 0.78, 0.32),
    polished = material("Acero pulido", 0xdeddd5, 0.85, 0.22),
    black = material("Acero pavonado", 0x414448, 0.73, 0.36),
    rubber = material("Polímero", 0x1b1e23, 0.08, 0.42),
    dark = material("Interior", 0x191b1c, 0.24, 0.65),
    brass = material("Contacto", 0xc5a369, 0.71, 0.35),
    seat = material("Canica • color de identificación", 0xeaa33f, 0.48, 0.29),
    zinc = material("Zinc", 0x99a4ac, 0.73, 0.37);
  // Intensidad por vértice para distinguir los fondos y el plano de cierre al girar.
  function mesh(g, name, geo, m, x = 425, h = 0, z = 282, shade = null) {
    const p = geo.attributes.position,
      color = new Float32Array(3 * p.count);
    color.fill(1);
    if (shade)
      for (let j = 0; j < p.count; j++) {
        const t = shade(p.getX(j), p.getY(j), p.getZ(j), j);
        color[3 * j] = color[3 * j + 1] = color[3 * j + 2] = t;
      }
    geo.setAttribute("color", new T.BufferAttribute(color, 3));
    const o = new T.Mesh(geo, m);
    o.name = name;
    o.position.copy(vec(x, h, z));
    g.add(o);
    return o;
  }
  function slab(g, name, polys, a, b, m, bevel, shade) {
    const points = (arr) => arr.map(([x, z]) => new T.Vector2(x - 425, 282 - z));
    const shapes = polys.map(([rim, ...cuts]) => {
      const s = new T.Shape(points(rim));
      s.holes = cuts.map((loop) => new T.Path(points(loop)));
      return s;
    });
    const geo = new T.ExtrudeGeometry(shapes, {
      depth: b - a - 2 * bevel,
      bevelEnabled: !!bevel,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
    });
    geo.deleteAttribute("uv");
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, a + bevel, 0);
    return mesh(g, name, mergeVertices(geo), m, 425, 0, 282, shade);
  }
  function cylinder(g, name, x, h, z, r, len, m, axis = "y", sides = 36) {
    const geom = new T.CylinderGeometry(r, r, len, sides);
    if (axis === "z") geom.rotateX(Math.PI / 2);
    if (axis === "x") geom.rotateZ(Math.PI / 2);
    return mesh(g, name, geom, m, x, h, z);
  }
  function block(g, name, x, h, z, w, t, d, m, r = 1.6) {
    return mesh(
      g,
      name,
      new RoundedBoxGeometry(w, t, d, 1, Math.min(r, w * 0.45, t * 0.45, d * 0.45)),
      m,
      x,
      h,
      z,
    );
  }
  // Perfil radial con escalones. Los anillos se cierran por dentro para dejar ver la luz.
  function turn(g, name, x, h, z, points, m, axis = "y", ambient = false) {
    const geo = new T.LatheGeometry(
      points.map(([v, r]) => new T.Vector2(r, v)),
      40,
    );
    if (axis === "z") geo.rotateX(Math.PI / 2);
    if (axis === "x") geo.rotateZ(-Math.PI / 2);
    return mesh(
      g,
      name,
      geo,
      m,
      x,
      h,
      z,
      ambient ? (_, y) => 0.31 + 0.69 * T.MathUtils.smoothstep(-y, -10, 17) : null,
    );
  }
  function ring(g, name, x, h, z, r, inner, t, m, axis = "y") {
    const a = t / 2,
      d = Math.min(t / 4, (r - inner) / 3, 1.5);
    return turn(
      g,
      name,
      x,
      h,
      z,
      [
        [-a, inner],
        [-a, r - d],
        [d - a, r],
        [a - d, r],
        [a, r - d],
        [a, inner],
        [-a, inner],
      ],
      m,
      axis,
    );
  }
  function hardware(g, x, h, z, r = 11) {
    ring(g, "Arandela", x, h, z, r * 1.39, r * 0.49, 3, black);
    cylinder(g, "Cabeza hexagonal", x, h - 5, z, r, 9, black, "y", 6);
    cylinder(g, "Estampado", x, h - 9.55, z, r * 0.7, 0.6, steel);
    cylinder(g, "Centro", x, h - 9.9, z, r * 0.48, 0.54, black, "y", 6);
  }
  slab(body, "Base", plan.base, -25, -14, floor, 0.25);
  slab(
    body,
    "Tabiques y asientos",
    plan.lands,
    -14,
    0,
    land,
    0.53,
    (_, y) => 0.18 + 0.82 * T.MathUtils.smoothstep(y, -13, -0.55),
  );
  slab(
    body,
    "Retícula de refuerzo",
    plan.web,
    -73,
    -25,
    cast,
    0.9,
    (_, y) => 0.26 + 0.74 * T.MathUtils.smoothstep(-y, 29, 72),
  );
  // Solo se representan las bocas visibles. No se inventan conexiones internas.
  for (const [x, z, r] of [
    [115, 401, 8],
    [326, 230, 5],
    [514, 167, 5],
    [687, 304, 7],
    [743, 366, 6],
    [416, 211, 4],
    [490, 303, 4],
    [566, 163, 6],
    [378, 363, 4],
    [442, 350, 4],
    [98, 126, 4],
    [497, 122, 4],
    [547, 265, 4],
    [640, 350, 12],
  ]) {
    cylinder(body, "Boca", x, -13.8, z, r, 0.6, dark);
    ring(body, "Labio", x, -13.6, z, r + 1.3, r, 1.2, steel);
  }
  for (const [i, [x, z]] of canicas.entries()) {
    ring(body, "Asiento " + (i + 1), x, -16.5, z, 9.4, 6.4, 3, steel);
    cylinder(body, "Fondo de asiento", x, -21.5, z, 9.8, 7, floor);
    mesh(balls, "Canica " + (i + 1), new T.SphereGeometry(8.6, 32, 20), seat, x, -8.6, z);
  }
  slab(plate, "Placa y pasos visibles", plan.plate, 0.35, 3, steel, 0.18);
  slab(servo, "Tapa", plan.cover, -34, -6, black, 1);
  turn(
    servo,
    "Copa",
    701,
    0,
    143,
    [
      [-6, 0],
      [-6, 95],
      [-31, 95],
      [-39, 92],
      [-47, 87],
      [-50, 82],
      [-51, 74],
      [-49, 72],
      [-46, 68],
      [-44, 62],
      [-44, 47],
      [-46, 43],
      [-51, 39],
      [-54, 35],
      [-55, 30],
      [-56, 28],
      [-58, 25],
      [-58, 0],
    ],
    black,
  );
  for (const r of [28, 39, 76, 88])
    ring(servo, "Estampación", 701, r < 39 ? -56 : r === 39 ? -50 : -48, 143, r + 1.2, r - 1, 2, black);
  cylinder(servo, "Centro de la tapa", 701, -58, 143, 23, 2, black);

  // Los abultamientos son exteriores. El despiece de Sonnax muestra dos familias
  // de ejes perpendiculares entre sí, no una serie de carretes paralelos idénticos.
  function barrel(x, z0, z1, r, axis = "z") {
    const p = [
      [z0, 0],
      [z0, r * 0.87],
      [z0 + 3, r],
      [z0 + 8, r],
      [z0 + 10, r * 0.89],
    ];
    for (let s = z0 + 18; s < z1 - 18; s += 44) {
      for (const [d, k] of [
        [0, 0.9],
        [4, 1],
        [10, 1],
        [14, 0.93],
        [22, 0.88],
        [32, 0.89],
      ])
        if (s + d < z1 - 10) p.push([s + d, r * k]);
    }
    p.push([z1 - 8, r], [z1 - 3, r], [z1, r * 0.87], [z1, 0]);
    const axial = axis === "z";
    turn(body, "Alojamiento exterior", axial ? x : 0, -44, axial ? 0 : x, p, cast, axis, true);
    const end = (v) => (axial ? [x, -44, v] : [v, -44, x]);
    for (const s of [z0 - 1, z1 + 1]) {
      cylinder(body, "Tapón", ...end(s), r * 0.76, 3, steel, axis);
      ring(body, "Retén", ...end(s), r * 0.92, r * 0.78, 3, black, axis);
    }
  }
  for (const row of [
    [105, 20, 448, 22],
    [160, 112, 453, 17],
    [222, 111, 451, 26],
    [265, 32, 320, 17],
    [336, 22, 444, 30],
    [415, 22, 431, 26],
    [488, 22, 423, 20],
    [79, 286, 413, 16],
  ])
    barrel(...row);
  for (const row of [
    [301, 603, 838, 21],
    [355, 611, 665, 25],
    [355, 718, 839, 29],
    [415, 584, 836, 27],
    [472, 551, 830, 23],
  ])
    barrel(...row, "x");
  for (let i = 1; i <= 6; i++) ring(body, "Nervio anular", 734 + i * 14, -44, 301, 24, 19, 7, cast, "x");
  // Resorte a la vista junto al rebaje del mando manual.
  const helix = Array.from({ length: 181 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return vec(666 + (52 * i) / 180, -46 + 18 * Math.sin(a), 355 + 18 * Math.cos(a));
  });
  mesh(body, "Resorte visible", new T.TubeGeometry(new T.CatmullRomCurve3(helix), 180, 2.5, 10), black);
  cylinder(body, "Vástago", 469, -46, 473, 6, 161, steel, "x");
  for (const x of [399, 413, 487, 538]) cylinder(body, "Collar", x, -46, 473, 13, 10, polished, "x");
  for (const [x, z] of [
    [59, 225],
    [637, 351],
  ]) {
    ring(body, "Brocal", x, -62, z, 34, 22, 64, cast);
    ring(body, "Borde pulido", x, -94, z, 33, 23, 4, land);
    ring(body, "Interior", x, -75, z, 22, 21, 34, steel);
  }
  cylinder(body, "Interior del mando", 637, -74, 351, 21, 2, dark);
  block(body, "Borde de la corredera", 625, -77, 351, 12, 5, 28, steel, 2);
  cylinder(body, "Tapón ranurado", 693, -74, 312, 16, 16, steel);
  block(body, "Ranura", 693, -82, 312, 24, 2, 4, dark).rotation.y = 0.32;
  for (const [x, z] of [
    [105, 146],
    [105, 260],
    [105, 327],
    [157, 316],
    [157, 251],
    [221, 300],
    [263, 175],
    [335, 229],
    [414, 403],
    [485, 158],
    [488, 287],
    [675, 427],
  ]) {
    block(body, "Resalte", x, -65, z, 19, 6, 10, cast, 3);
    block(body, "Rebaje", x, -68, z, 13, 2, 6, dark, 2);
  }
  for (const [i, [x, z]] of centros.entries()) {
    const lid = i >= 23 && i < 27;
    if (!lid) {
      ring(body, "Apoyo " + (i + 1), x, -49, z, 16, 7.5, 50, cast);
      ring(body, "Cara del apoyo", x, -74, z, 15, 8, 2, land);
    }
    const head = lid ? -36 : -76;
    hardware(fasteners, x, head, z, lid ? 10 : 11);
    const length = 7 - head;
    cylinder(fasteners, "Vástago " + (i + 1), x, head + length / 2, z, 6.1, length, steel, "y", 16);
  }

  for (const x of [682, 716, 748])
    ring(body, "Apoyo de la pestaña", x, -31, 530, 12, x === 716 ? 9 : 6, 13, cast);
  for (const [name, x, z, sign, r] of componentes) {
    const g = layer(name, actuators);
    const y = -45,
      metal = name === "EPC" || name === "TCC";
    const point = (v) => [x, y, z + sign * v];
    cylinder(g, "Bobina", ...point(0), r, 68, metal ? steel : rubber, "z");
    for (const [v, t, offset, m] of [
      [-36, 8, -2, land],
      [-30, 4, 1, polished],
      [-23, 3, 0, black],
      [25, 6, 1, black],
      [32, 5, -1, rubber],
      [37, 4, -5, rubber],
    ]) {
      cylinder(g, "Reborde", ...point(v), r + offset, t, m, "z");
    }
    cylinder(g, "Cuello", ...point(-47), r * 0.65, 15, cast, "z");
    for (const dx of [-1, 1]) {
      block(g, "Conector", x + dx * 19, y, z + sign * 36, 13, 34, 13, rubber, 2.8);
      block(g, "Terminal", x + dx * 13, y - 10, z + sign * 39, 6, 9, 9, brass);
    }
    block(g, "Guía", x, y - 22, z + sign * 35, 23, 16, 15, rubber);
    if (!metal)
      for (const s of [-1, 1]) block(g, "Ventana lateral", x + s * (r - 3), y - 6, z, 9, 21, 41, black);
  }
  for (const [x, z, w] of [
    [198, 424, 339],
    [351, 98, 452],
  ]) {
    block(brackets, "Abrazadera", x, -83, z, w, 9, 34, zinc, 3);
    block(brackets, "Refuerzo embutido", x, -89, z, w - 20, 5, 8, steel, 2);
    for (const s of [-1, 1]) {
      block(brackets, "Patilla", x + s * (w / 2 - 11), -81, z + 9, 26, 12, 59, zinc, 2);
      block(brackets, "Codo", x + s * (w / 2 - 11), -68, z + 35, 24, 26, 6, steel, 2);
    }
    const a = x === 198 ? 36 : 367;
    cylinder(brackets, "Orejeta", a, -85, z + 15, 18, 10, zinc);
    hardware(brackets, a, -92, z + 15, 12);
  }
  for (const x of [183, 262, 371, 407, 500]) {
    block(brackets, "Pliegue", x, -89, 98, 6, 5, 36, steel, 1.5);
  }
  for (const x of [172, 238]) {
    block(brackets, "Retenedor", x, -82, 470, 24, 10, 70, zinc, 4);
    block(brackets, "Resalte", x, -88, 478, 8, 5, 31, steel, 2);
  }
  return { root, body, plate, servo, brackets, balls, fasteners, actuators };
}
