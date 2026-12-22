import {pistas, perfilLeva, carasPista, taladro, radioApoyo} from "./pistas.js";
import {contorno,alojamiento,lenguetas,munon,centroSolar,solarDoble,abertura,estriarCamisa} from "./portas.js";
import { Box3, BufferAttribute, BufferGeometry, Float32BufferAttribute, Mesh, SphereGeometry } from "three";
import {
  PI,
  TAU,
  boltPositions,
  flexplateURL,
  fromBoltPlan,
  mmPerUnit,
  panBolts,
  panOutline,
  parkTeeth,
  trains,
  twoDigits,
} from "./datos.js";
import { actuator, orbitOf } from "./cinematica.js";
import {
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
} from "./geometria.js";
import { axisX, axisY, makeMaterial, vec3 } from "./escena.js";
import { buildValveBody } from "./cuerpo-valvulas.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { caraOD, ejeOD, extremoOD, taladrosOD } from "./porta-od.js";
import { seats } from "./alojamientos.js";
import { spoolFraction } from "./hidraulica.js";

for (let i = 0; i < 4; i++) {
  let e = (TAU * i) / 4 + 0.5,
    t = createPart(
      1,
      "Tuerca del convertidor " + (i + 1),
      "379299-S2",
      [-6.09, 1.37 * Math.cos(e), 1.37 * Math.sin(e)],
      { rot: "in", page: 10, cut: true },
    );
  addRing(t, 0.112, 0.067, 0.105, "bright", 0, 0, 0, 0, true, 6);
}
let flexplate = axialPart(1, "Plato flexible · 138 dientes", "F77Z-6375-AA", -5.97, {
  rot: "in",
  cut: true,
  note: "Catálogo Lodi AA-F254 para V6 4.0 L, 1997–2002. Ø exterior de referencia 11.655 pulgadas. Confirma los barrenos y la aplicación en tu motor.",
  source: flexplateURL,
});
addGear(flexplate, 138, 2.05, 0.12, 1.92, "steel");
let crankHoles = boltCircle(8, 0.43, 0.062),
  converterHoles = boltCircle(4, 1.37, 0.079, 0.5);
axialPlate(
  flexplate,
  1.958,
  [1.23, ...converterHoles, [1.56, -0.48, 0.054], [1.52, -0.64, 0.054]],
  0.051,
  "steel",
);
axialPlate(flexplate, 0.668, [0.24, ...crankHoles], 0.088, "bright", 0.003);
revolve(
  flexplate,
  [
    [-0.028, 0.64],
    [-0.026, 0.7],
    [0.025, 0.77],
    [0.025, 1.14],
    [-0.033, 1.21],
    [-0.033, 1.29],
    [0.019, 1.29],
    [0.021, 1.23],
    [0.078, 1.16],
    [0.078, 0.752],
    [0.024, 0.66],
    [0.024, 0.64],
  ],
  "al",
);
addRing(flexplate, 1.899, 1.833, 0.072, "dark");
radialPattern(4, 1.37, (i, e) => addRing(flexplate, 0.141, 0.079, 0.079, "bright", 0, i, e), 0.5);
radialPattern(8, 0.43, (i, e, t, n) =>
  addBolt(1, "Tornillo de plato al cigüeñal " + (n + 1), "", [-5.92, i, e], 0, 1, 0.072, 0.196, {
    rot: "in",
    bank: "crank",
    cut: true,
    note: "Distribución de referencia para el 4.0 SOHC. Valida la brida y el tornillo original.",
  }),
);
let converterCover = axialPart(1, "Cubierta del convertidor", "7902 · conjunto", -5.45, {
  rot: "in",
  cut: true,
});
revolve(
  converterCover,
  [
    [-0.45, 0.15],
    [-0.45, 0.299],
    [-0.288, 0.366],
    [-0.284, 0.526],
    [-0.415, 0.616],
    [-0.416, 1.385],
    [-0.37, 1.58],
    [-0.16, 1.767],
    [0.25, 1.824],
    [0.317, 1.824],
    [0.317, 1.747],
    [0.24, 1.747],
    [-0.124, 1.691],
    [-0.346, 1.532],
    [-0.346, 1.392],
    [-0.346, 0.56],
    [-0.256, 0.554],
    [-0.256, 0.338],
    [-0.35, 0.245],
    [-0.35, 0.15],
  ],
  "dark",
);
addRing(converterCover, 0.183, 0.012, 0.316, "bright", -0.553);
addRing(converterCover, 0.319, 0.153, 0.041, "steel", -0.45);
addTorus(converterCover, 1.795, 0.021, "steel", 0.297);
radialPattern(4, 1.37, (i, e) => addRing(converterCover, 0.118, 0.053, 0.04, "steel", -0.441, i, e), 0.5);
radialPattern(4, 1.37, (i, e) => addRing(converterCover, 0.052, 0, 0.28, "bright", -0.55, i, e), 0.5);
const lockup = ringPart(1, "Pistón de bloqueo TCC", "7902 · conjunto", -5.746, 1.5, 0.594, 0.06, "brass", {
  rot: "in",
  role: "tcc",
  travel: "lockup",
  cut: true,
});
addRing(lockup, 1.484, 1.265, 0.011, "friction", -0.0355);
// Pasajes curvos entre la concha y el anillo toroidal. Cada álabe sigue
// ambos perfiles y letía de inclinación entre el pie y la punta.
function converterWheel(name, x, side, material) {
  const wheel = axialPart(1, name, "7902 · conjunto", x, { rot: "in", cut: true });
  const arc = (r, d, t) => [side * d * Math.sin(t), 1.1 + r * Math.cos(t)];
  function shell(r, d, thickness) {
    const contour = Array.from({ length: 37 }, (_, j) => arc(r, d, (j * PI) / 36));
    revolve(
      wheel,
      [
        ...contour,
        ...contour
          .slice()
          .reverse()
          .map(([u, v]) => [u + side * thickness, v]),
      ],
      material,
      0,
      0,
      0,
      0,
      true,
      96,
    );
  }
  shell(0.64, 0.437, 0.038);
  shell(0.245, 0.186, 0.025);
  const vertices = [],
    indices = [],
    rows = 28,
    cols = 5;
  for (let j = 0; j <= rows; j++) {
    const theta = (PI * j) / rows;
    for (let k = 0; k <= cols; k++) {
      const fraction = k / cols;
      const [u, r] = arc(0.245 + 0.395 * fraction, 0.204 + 0.235 * fraction, theta);
      const a = side * (0.14 * Math.sin(theta) + 0.18 * fraction - 0.09 * Math.cos(theta));
      vertices.push(u, r * Math.cos(a), r * Math.sin(a));
      if (j && k) {
        const v = j * (cols + 1) + k;
        indices.push(v - cols - 2, v - 1, v, v, v - cols - 1, v - cols - 2);
      }
    }
  }
  // Espesor de chapa y cantos del álabe. La segunda cara invierte la normal.
  const offset = vertices.length / 3,
    original = indices.length;
  for (let v = 0; v < offset; v++) {
    const [x, y, z] = vertices.slice(v * 3, v * 3 + 3);
    vertices.push(x, y * Math.cos(0.009) - z * Math.sin(0.009), z * Math.cos(0.009) + y * Math.sin(0.009));
  }
  for (let j = 0; j < original; j += 3)
    indices.push(indices[j] + offset, indices[j + 2] + offset, indices[j + 1] + offset);
  function closeEdge(a, b) {
    indices.push(b, a, a + offset, b, a + offset, b + offset);
  }
  for (let a = 0; a < cols; a++) {
    closeEdge(a, a + 1);
    closeEdge(offset - 1 - a, offset - 2 - a);
  }
  for (let j = 0; j < rows; j++) {
    const a = j * (cols + 1),
      b = a + cols + 1;
    closeEdge(b, a);
    closeEdge(a + cols, b + cols);
  }
  const blade = new BufferGeometry();
  blade.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  blade.setAttribute("uv", new Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  radialPattern(side > 0 ? 32 : 30, 1, (_, __, a) => {
    addMesh(wheel, blade, material).rotation.x = a;
  });
  // La pestaña de la turbina toma el estriado del eje. El impulsor rodea al soporte fijo.
  revolve(
    wheel,
    [
      [0, 0.464],
      [side * 0.058, 0.492],
      [side * 0.255, 0.382],
      [side * 0.3, 0.266],
      [side * 0.284, side > 0 ? 0.21 : 0.135],
      [side * 0.2, side > 0 ? 0.21 : 0.135],
      [side * 0.18, 0.35],
      [0, 0.42],
    ],
    "steel",
  );
  return wheel;
}
const turbine = converterWheel("Turbina", -5.139, -1, "bronze");
addRing(turbine, 0.232, 0.131, 0.223, "bright", -0.271);
radialPattern(8, 0.317, (y, z) => addRing(turbine, 0.035, 0, 0.052, "dark", -0.197, y, z));
let stator = axialPart(1, "Estator con rueda libre", "7902 · conjunto", -5.075, { cut: true, rot: "stator" });
addRing(stator, 0.365, 0.185, 0.237, "dark");
addRing(stator, 0.736, 0.698, 0.106, "al");
radialPattern(18, 0.529, (y, z, a) => {
  const vane = addBox(stator, 0.113, 0.35, 0.039, "al", 0, y, z);
  vane.rotation.set(a, 0.54, 0);
  addRing(stator, 0.023, 0, 0.202, "brass", 0, y * 0.53, z * 0.53);
});
let impeller = converterWheel("Impulsor y cubo", -5.014, 1, "steel");
addRing(impeller, 1.794, 1.744, 0.112, "steel", -0.062);
addTorus(impeller, 1.775, 0.027, "dark", -0.028);
radialPattern(32, 1.32, (y, z, a) => {
  const lug = addBox(impeller, 0.035, 0.126, 0.036, "dark", 0.454, y, z);
  lug.rotation.set(a, 0, -0.255);
});
// Dos escotaduras opuestas reciben los tetones del rotor impulsor.
const pumpX = -3.6,
  hubStart = -4.78,
  shoulder = pumpX - 0.102;
addRing(impeller, 0.25, 0.2, shoulder - hubStart, "bright", (shoulder + hubStart) / 2 - impeller.b.x);
addRing(impeller, 0.327, 0.25, 0.104, "steel", 0.292);
for (const a of [0, PI])
  sector(impeller, 0.2, 0.25, a + 0.318, a + PI - 0.318, 0.185, shoulder + 0.0925 - impeller.b.x, "bright");
const inputShaft = axialPart(1, "Flecha de entrada", "7017", -3.674, { rot: "in", page: 106 });
addRing(inputShaft, 0.114, 0.033, 3.69, "steel");
for (const end of [-1, 1]) {
  teeth(inputShaft, 20, 0.113, 0.125, 0.249, end * 1.71, "bright");
  addRing(inputShaft, 0.119, 0.107, 0.023, "dark", end * 1.566);
}

for (let i = 0; i < 8; i++) {
  let e = ((i + 0.5) * TAU) / 8;
  addBolt(
    2,
    "Tornillo de campana " + (i + 1),
    "E804595-S300",
    [-3.995, 1.43 * Math.cos(e), 1.43 * Math.sin(e)],
    0,
    -1,
    0.115,
    33 / mmPerUnit,
    { page: 10, cut: true, note: "Campana a carcasa. M10 × 33 en la lista de referencia." },
  );
}
let bellhousing = axialPart(2, "Campana del convertidor", "7976", -4.83, {
    cut: true,
    outer: true,
    page: 10,
  }),
  pumpHoles = boltCircle(8, 1.43, 0.082, PI / 8),
  housingProfile = (i) => {
    let e = (t, n) => Math.exp(-Math.pow(Math.atan2(Math.sin(i - t), Math.cos(i - t)) / n, 4));
    return 0.508 * e(-0.478, 0.312) + 0.513 * e(1.806, 0.304) - 0.06 * e(3.17, 0.57);
  };
function buildBellhousing(i, e, t, n, s = 112) {
  let r = [],
    a = [];
  for (let l = 0; l < e.length; l++) {
    let [c, h, u] = e[l];
    for (let d = 0; d < s; d++) {
      let f = (d * TAU) / s,
        g = h + t(f) * u;
      r.push(c, g * Math.cos(f), g * Math.sin(f));
      let _ = l * s + d,
        m = l * s + ((d + 1) % s),
        p = (l === e.length - 1 ? 1 - e.length : 1) * s;
      a.push(_, m, _ + p, m, m + p, _ + p);
    }
  }
  let o = new BufferGeometry();
  (o.setAttribute("position", new Float32BufferAttribute(r, 3)),
    o.setIndex(a),
    o.setAttribute("uv", new BufferAttribute(new Float32Array((r.length / 3) * 2), 2)),
    o.computeVertexNormals(),
    addMesh(i, o, n));
}
buildBellhousing(
  bellhousing,
  [
    [-1.26, 2.235, 1],
    [-1.26, 2.389, 1],
    [-1.14, 2.389, 1],
    [-1.115, 2.331, 1],
    [-0.84, 2.281, 0.89],
    [-0.29, 2.142, 0.46],
    [0.31, 1.989, 0.2],
    [0.635, 1.86, 0.07],
    [0.907, 1.684, 0],
    [1.165, 1.648, 0],
    [1.165, 1.546, 0],
    [0.922, 1.554, 0],
    [0.686, 1.685, 0.05],
    [0.263, 1.87, 0.2],
    [-0.451, 2.078, 0.61],
  ],
  housingProfile,
  "al",
);
// Contorno asimétrico y apoyos de fundición de la campana 7976.
const flangeAngles = [
  -0.75, -0.28, 0.505, 0.88, 1.295, 1.438, 2.075, 2.383, 2.495, 3.157, 3.949, 4.111, 4.588,
];
for (const angle of flangeAngles) {
  const radius = 2.464 + housingProfile(angle);
  const y = Math.cos(angle) * radius,
    z = Math.sin(angle) * radius;
  addRing(bellhousing, 0.147, 0.069, 0.166, "al", -1.19, y, z);
  addRing(bellhousing, 0.128, 0.071, 0.018, "bright", -1.27, y, z);
  const root = addBox(bellhousing, 0.315, 0.159, 0.128, "al", -1.052, y * 0.963, z * 0.963);
  root.rotation.set(angle, 0, -0.29);
}
axialPlate(bellhousing, 1.635, [1.272, ...pumpHoles], 0.12, "al", 1.093);
for (const [y, z] of pumpHoles) {
  addRing(bellhousing, 0.183, 0.081, 0.198, "al", 0.941, y, z);
  addRing(bellhousing, 0.142, 0.079, 0.02, "bright", 0.844, y, z);
  const angle = Math.atan2(z, y);
  for (const s of [-1, 1]) {
    const a = angle + s * 0.129;
    const rib = addBox(
      bellhousing,
      0.126,
      1.222,
      0.051,
      "al",
      0.918,
      1.033 * Math.cos(a),
      1.033 * Math.sin(a),
    );
    rib.rotation.x = a;
  }
}
for (const r of [0.503, 0.819, 1.148]) addRing(bellhousing, r, r - 0.041, 0.138, "al", 0.916);
for (const angle of [-1.816, -1.216, -0.81, -0.156, 0.318, 1.183, 2.372, 2.83]) {
  const profile = [
    [-1.151, 2.306],
    [-1.151, 2.403],
    [-0.389, 2.282],
    [0.337, 2.077],
    [0.859, 1.782],
    [0.894, 1.667],
    [0.331, 1.928],
    [-0.529, 2.096],
  ];
  const rib = axialPlate(bellhousing, profile, [], 0.073, "al", 0, 2, 0.008);
  rib.rotation.x = angle;
}
addRing(bellhousing, 0.446, 0.342, 0.155, "steel", 0.91);
addRing(bellhousing, 0.48, 0.424, 0.123, "steel", 0.772);
let hubSeal = ringPart(2, "Retén del cubo", "7A248", -4.045, 0.421, 0.263, 0.09, "rubber", { page: 10 });
addRing(hubSeal, 0.409, 0.344, 0.112, "steel");
addTorus(hubSeal, 0.28, 0.023, "rubber", -0.036);
let hubBushing = ringPart(
  2,
  "Buje del cubo del convertidor",
  "Integrado en 7976",
  -3.915,
  0.34,
  0.254,
  0.158,
  "gold",
  {
    page: 15,
    note: "Perfil simplificado. Las ranuras y la profundidad de montaje se verifican en la pieza y el manual.",
  },
);
addRing(hubBushing, 0.277, 0.253, 0.161, "brass");
addTube(
  hubBushing,
  [
    [-0.078, 0.258, -0.022],
    [-0.045, 0.26, 0.005],
    [-0.005, 0.258, 0.039],
    [0.032, 0.254, 0.074],
  ],
  0.006,
  "dark",
);
let adapterPlate = axialPart(2, "Placa adaptadora", "7B472", -3.805, { page: 10, cut: true }),
  ko = boltCircle(6, 1.085, 0.061),
  Sf = [
    [-0.6, -0.67, 0.062],
    [-0.49, -0.76, 0.043],
    [-0.59, -0.466, 0.049],
    [-0.741, -0.427, 0.052],
    [-0.608, 0.327, 0.052],
    [0.193, -0.792, 0.046],
    [0.303, -0.824, 0.055],
    [0.634, 0.218, 0.049],
    [0.516, 0.603, 0.053],
  ];
axialPlate(
  adapterPlate,
  1.225,
  [
    0.317,
    ...ko,
    ...Sf,
    arcPoints(0.399, 0.493, -1.66, 1.56),
    arcPoints(0.417, 0.566, 1.085, 1.37),
    arcPoints(1.103, 1.172, -0.566, 0.432),
  ],
  0.061,
  "bright",
);
for (let i = 0; i < 6; i++) {
  let e = (TAU * i) / 6;
  addBolt(
    2,
    "Tornillo de bomba " + (i + 1),
    "W701429-S309M",
    [-3.371, 1.085 * Math.cos(e), 1.085 * Math.sin(e)],
    0,
    1,
    0.095,
    35 / mmPerUnit,
    {
      page: 10,
      note: "M8 × 35 según la lista de referencia. Las posiciones se muestran de manera esquemática.",
    },
  );
}
let pumpBody = axialPart(2, "Cuerpo de la bomba de aceite", "7A103 · conjunto", -3.55, { cut: true });
axialPlate(
  pumpBody,
  1.265,
  [
    [0.146, 0, 0.852],
    ...ko,
    arcPoints(1.174, 1.224, 1.315, 0.529),
    arcPoints(1.174, 1.224, -1.756, 0.562),
    arcPoints(1.174, 1.224, -0.804, 0.497),
  ],
  0.304,
  "al",
  -0.06,
);
axialPlate(
  pumpBody,
  1.259,
  [0.197, ...ko, ...Sf, arcPoints(0.45, 0.52, -1.668, 1.09), arcPoints(0.48, 0.576, 1.263, 0.891)],
  0.118,
  "steel",
  0.147,
);
// Soporte del estator fijo atravesando el cubo rotativo (ATSG pp. 14 y 61).
addRing(pumpBody, 0.172, 0.135, 1.841, "steel", -0.754);
teeth(pumpBody, 24, 0.171, 0.182, 0.278, -1.506, "bright");
for (const x of [-1.662, -1.35, -0.19]) addRing(pumpBody, 0.181, 0.158, 0.023, "dark", x);
addRing(pumpBody, 0.392, 0.176, 0.063, "bright", 0.21);
addRing(pumpBody, 0.235, 0.153, 0.327, "steel", 0.325);
for (const x of [0.368, 0.432]) {
  teeth(pumpBody, 32, 0.233, 0.249, 0.042, x, "bright");
  addTorus(pumpBody, 0.232, 0.01, "dark", x - 0.028);
}
for (const [y, z] of ko) {
  addRing(pumpBody, 0.154, 0.116, 0.036, "bright", 0.192, y, z);
  const a = Math.atan2(z, y);
  addBox(pumpBody, 0.026, 0.354, 0.083, "al", 0.221, y * 0.685, z * 0.685).rotation.x = a;
}
// Media luna fija entre el rotor de 24 y el anillo de 30 dientes.
const crescent = [];
for (const side of [1, -1])
  for (let j = 0; j <= 48; j++) {
    const angle = PI / 2 + side * (j / 48 - 0.5) * 2.31;
    const r =
      side === 1 ? 0.146 * Math.sin(angle) + Math.sqrt(0.688 ** 2 - (0.146 * Math.cos(angle)) ** 2) : 0.641;
    crescent.push([r * Math.sin(angle), r * Math.cos(angle)]);
  }
axialPlate(pumpBody, crescent, [], 0.176, "al", pumpX - pumpBody.b.x, 0, 0);
let outerPumpGear = createPart(2, "Engrane exterior de bomba", "7A103 · conjunto", [pumpX, 0.146, 0], {
  rot: "pump",
});
addGear(outerPumpGear, 30, 0.73, 0.181, 0.1, "steel", 0, 0, 0, 0.84);
let pumpDriveGear = axialPart(2, "Engrane impulsor de bomba", "7A103 · conjunto", pumpX, { rot: "in" });
for (const sign of [-1, 1]) addBox(pumpDriveGear, 0.156, 0.055, 0.092, "steel", 0, sign * 0.234, 0);
addGear(pumpDriveGear, 24, 0.584, 0.186, 0.255, "bright").rotation.x = PI / 24;

let pumpSeal = axialPart(2, "Sello periférico de la bomba", "7L323", -3.42, { page: 10 });
addTorus(pumpSeal, 1.297, 0.027, "rubber");
let pumpGasket = axialPart(2, "Junta de bomba", "7A136", -3.326, { page: 17 });
axialPlate(
  pumpGasket,
  1.289,
  [
    0.939,
    ...boltCircle(6, 1.085, 0.117),
    arcPoints(1.093, 1.224, 1.5, 0.363),
    arcPoints(1.093, 1.223, -1.596, 0.538),
    arcPoints(1.084, 1.21, 0.546, 0.481),
  ],
  0.024,
  "paper",
);
ringPart(2, "Arandela selectiva n.º 1", "7D014", -3.283, 0.55, 0.251, 0.041, "brass", { page: 15 });
// Los dientes interiores de cada pasta entran entre las estrías del cubo.
// Los platos exteriores se guían en las ranuras del tambor opuesto.
const packs = {
  coast: { drum: 1.165, hub: 0.726, splines: 12 },
  direct: { drum: 1.165, hub: 0.726, splines: 36 },
  fwd: { drum: 1.07, hub: 0.649, splines: 36 },
};
function clutchHub(part, key, from, to) {
  const { hub, splines } = packs[key];
  addRing(part, hub, hub - 0.052, to - from, "steel", (to + from) / 2);
  teeth(part, splines, hub - 0.004, hub + 0.046, to - from, (to + from) / 2, "bright", 0.44);
  addRing(part, hub, hub - 0.047, 0.023, "dark", from + 0.012);
}
function buildClutchPack(section, base, length, count, key, shellRot, hubRot, ref, label, springs) {
  const { drum, hub, splines } = packs[key],
    forward = key === "fwd";
  const page = section === 3 ? 10 : 11;
  const options = { page, role: key, dir: [1, 0, 0], rot: shellRot };
  const suffix = " · " + label;
  const ring = axialPart(
    section,
    "Seguro de platos" + suffix,
    forward ? "E860115-S / 118-S" : "E860126-S / 129-S",
    base + length - 0.034,
    options,
  );
  addRing(ring, drum - 0.063, drum - 0.121, 0.029, "bright", 0, 0, 0, 0, false, 68, 0.004, TAU - 0.18);
  const pressure = ringPart(
    section,
    "Plato de presión" + suffix,
    "7B066",
    base + length - 0.082,
    drum - 0.109,
    hub + 0.065,
    0.063,
    "bright",
    { ...options, cut: true },
  );
  teeth(pressure, 12, drum - 0.114, drum - 0.059, 0.059, 0, "steel", 0.36);
  const pitch = (length - 0.366) / (2 * count);
  // La carrera total elimina la holgura distribuida entre discos sin
  // desplazar la placa de presión ni el seguro.
  const clearance = 0.018,
    thickness = pitch - clearance / (count * 2);
  for (let j = 2 * count - 1; j >= 0; j--) {
    const lined = j % 2 === 1;
    const plate = axialPart(
      section,
      (lined ? "Disco de pasta " : "Disco de acero ") + (1 + (j >> 1)) + suffix,
      lined ? "7B164" : "7B442",
      base + 0.252 + pitch * j + thickness / 2,
      {
        ...options,
        rot: lined ? hubRot : shellRot,
        travel: "pack",
        stroke: clearance * (1 - j / (count * 2)),
        cut: true,
      },
    );
    if (lined) {
      addRing(plate, drum - 0.127, hub + 0.053, thickness * 0.65, "steel");
      teeth(plate, splines, hub + 0.004, hub + 0.062, thickness * 0.64, 0, "steel", 0.43, PI / splines);
      const segments = key === "direct" ? 36 : 24;
      for (const side of [-1, 1]) {
        frictionPads(plate, segments, hub + 0.071, drum - 0.137, thickness, side);
      }
    } else {
      addRing(plate, drum - 0.11, hub + 0.068, thickness, "bright");
      teeth(plate, 12, drum - 0.112, drum - 0.059, thickness * 0.98, 0, "steel", 0.41);
    }
  }
  const moving = { page, rot: shellRot };
  const lock = axialPart(
    section,
    "Seguro del retenedor" + suffix,
    forward ? "E860109-S" : "E860125-S",
    base + 0.231,
    moving,
  );
  addRing(lock, 0.353, 0.302, 0.015, "dark", 0, 0, 0, 0, false, 56, 0.003, TAU - 0.215);
  if (forward)
    ringPart(
      section,
      "Resorte ondulado de avance",
      "7B070",
      base + 0.239,
      drum - 0.123,
      hub + 0.067,
      0.024,
      "dark",
      {
        ...options,
        travel: "clutch",
      },
    );
  ringPart(
    section,
    "Retenedor de resortes" + suffix,
    "7A527",
    base + 0.205,
    hub - 0.07,
    0.309,
    0.034,
    "steel",
    moving,
  );
  radialPattern(springs, 0.468, (y, z, angle, j) => {
    const spring = createPart(
      section,
      "Resorte " + twoDigits(j + 1) + suffix,
      "7A480",
      [base + 0.152, y, z],
      {
        ...moving,
        bank: "spring" + key,
        role: key,
        travel: "spring",
        note: "El pistón comprime los resortes contra el retenedor fijo del tambor. La carrera es ilustrativa.",
      },
    );
    addSpring(spring, 0.058, 0.051, 0.007, 4, "bright");
  });
  // El sello entra por el diámetro entre las crestas del estriado,
  // no por el fondo de la ranura. Trasladar el alojamiento y la falda
  // juntos por el resalto que ya tiene el tambor. Conservar la carrera.
  const punta = drum - .101, fondo = drum - .054, resalto = fondo - punta;
  const piston = ringPart(
    section,
    "Pistón" + suffix,
    "7A262",
    base + 0.079,
    drum - 0.086 - resalto,
    0.327,
    0.071,
    "al",
    {
      ...options,
      travel: "clutch",
      cut: true,
    },
  );
  const tip = forward ? 0.227 : 0.252;
  // Un único plano de diseño para el empujador y la primera cara del paquete.
  piston.apoyoAxial = base+tip;
  const apoyada = allParts.find(p=>p.role===key &&
    (forward ? p.ref==="7B070" : p.n==="Disco de acero 1"+suffix));
  apoyada.apoyoAxial = piston.apoyoAxial;
  addRing(piston, drum - 0.132, drum - 0.207, tip - 0.102, "bright", (tip + 0.102) / 2 - 0.079);
  addRing(piston, 0.378, 0.327, 0.089, "steel", 0.01);
  for (const [j, r] of [0.314, drum - 0.071 - resalto].entries()) {
    const seal = axialPart(
      section,
      "Sello " + (j ? "exterior" : "interior") + suffix,
      j || forward ? "7A548" : "7D404",
      base + 0.078,
      { ...options, travel: "clutch" },
    );
    addTorus(seal, r, 0.0118, "rubber");
  }
  const shell = axialPart(section, (forward ? "Cilindro" : "Tambor") + suffix, ref, base + length / 2, {
    ...moving,
    cut: true,
  });
  const start = -length / 2,
    end = length / 2;
  const bore = forward ? 0.176 : key === "direct" ? 0.191 : 0.256;
  addRing(shell, drum, drum - 0.054, length, "steel");
  addRing(shell, drum, bore, 0.041, "cast", start + 0.021);
  addRing(shell, 0.297, bore, length, "steel");
  teeth(shell, 12, drum - 0.101, drum - 0.047, length - 0.267, 0.0785, "cast", 0.52, PI / 12);
  for (const dx of [start + 0.026, end - 0.019]) addRing(shell, drum, drum - 0.05, 0.029, "bright", dx);
  for (const dx of [start + 0.051, start + 0.065, end - 0.045])
    addTorus(shell, drum - 0.003, 0.005, "dark", dx);
  addRing(shell, 0.386, bore, 0.049, "bright", start + 0.007);
  if (forward) {
    clutchHub(shell, "direct", start - 0.734, start);
    addRing(shell, 0.338, bore, 0.084, "steel", start - 0.039);
    for (const x of [start - 0.068, start - 0.042]) addTorus(shell, 0.333, 0.012, "dark", x);
  } else if (key === "coast") {
    addRing(shell, 0.277, 0.198, 0.303, "bright", end - 0.089);
    radialPattern(3, 0.707, (y, z) => addRing(shell, 0.05, 0.023, 0.021, "bright", start - 0.006, y, z));
  } else {
    teeth(shell, 12, fondo, 1.163, 0.059, end + 0.027, "bright", 0.45);
  }
  // La entrada queda abierta hasta el canto. El tramo liso detrás
  // del estriado recibe el labio y acaba donde empiezan los dientes.
  const inicioDientes = length / 2 + .0785 - (length - .267) / 2;
  const asiento = .021 + .041 / 2;
  addRing(shell,fondo,punta,inicioDientes-asiento,"steel",start+(asiento+inicioDientes)/2);
}
function frictionPads(plate, count, inner, outer, thickness, side) {
  const half = (PI * 0.955) / count;
  radialPattern(count, 1, (_, __, a) =>
    sector(plate, inner, outer, a - half, a + half, thickness * 0.18, side * thickness * 0.41, "friction"),
  );
}

buildClutchPack(3, -3.244, 0.69, 2, "coast", "os", "in", "7L669", "retención", 20);
// Cada tren usa el mismo módulo para sus tres engranes. La corrección de
// perfil del satélite OD aproxima el juego 24/25/72 que muestra Maktrans.
function planetary(section, key, label, annulusRef, carrierRef, sunRef) {
  const { x, sun, planet, ring, count, module: m } = trains[key];
  const od = key === "o",
    front = key === "f",
    rear = key === "b";
  const page = od ? 78 : 11;
  const radius = (teeth) => (teeth * m) / 2;
  const orbitRadius = (radius(ring) + radius(sun)) / 2;
  const pin = od ? ejeOD.radio : 0.055,
    shoulder = od ? 0.276 : 0.226;
  const rim = od ? 115.5 / 2 / mmPerUnit : rear ? 94.1 / 2 / mmPerUnit : 0.645;
  const start = allParts.length;
  const notes = {
    r: od
      ? "La corona de " + ring + " dientes transmite el movimiento a la flecha central."
      : front
        ? "El embrague de avance impulsa esta corona de " +
          ring +
          " dientes. Su dentado interior engrana con los seis satélites."
        : "La corona de " + ring + " dientes gira con la flecha de salida y el portaplanetas de avance.",
    c: od
      ? "Porta 7B446. Ford indica revisar el estacado y sustituir el conjunto si hay pernos flojos. El banco OD muestra el armado estimado. Las ocho ventanas del anillo corresponden al TSS."
      : front
        ? "El cubo estriado une este portaplanetas a la flecha de salida. Los seis pernos soportan los satélites."
        : "Este portaplanetas se acopla al tambor de baja y reversa. La banda trasera lo inmoviliza en reversa.",
    s: od
      ? "La banda de sobremarcha inmoviliza el solar de " + sun + " dientes en segunda y quinta."
      : "Este solar de " +
        sun +
        " dientes comparte el giro con el solar de " +
        (front ? "baja y reversa" : "avance") +
        ". La flecha de salida pasa por el centro y puede girar de forma independiente.",
  };
  function member(type, name, ref, cut = false) {
    return axialPart(section, name + " · " + label, ref, x, {
      rot: key + type,
      cut,
      page,
      note: notes[type],
    });
  }
  // La hélice de la corona y la del satélite son de la misma mano.
  const slope = rear ? -0.22 : 0.22;
  const annulus = member("r", "Corona", annulusRef, true);
  addGear(annulus, ring, radius(ring), 0.36, 0, "steel", 0, 0, 0, rim, true, slope).rotation.x =
    planet % 2 ? PI / ring : 0;
  if (front) {
    teeth(annulus, 72, rim - 0.007, 0.682, 0.462, -0.064, "steel", 0.49);
    addRing(annulus, rim, 0.608, 0.114, "dark", -0.237);
  } else {
    addRing(annulus, rim, rim - 0.045, od ? 0.407 : 0.17, "steel", od ? 0.38 : 0.261);
  }
  if(!front)alojamiento(annulus,key,rim);
  addRing(annulus, rim + 0.005, rim - 0.018, 0.021, "bright", -0.167);
  const carrier = member("c", "Portaplanetas", carrierRef, true);
  const pista=(R,r,l,mat,x)=>axialPlate(carrier,contorno(R,orbitRadius,pin+.025,count),[r],l,mat,x,0,0);
  // Dos mejillas taladradas y puentes entre los satélites. En el tren
  // trasero el acoplamiento al tambor está en la cara delantera.
  for (const end of [-1, 1]) {
    // La boca hacia el solar sigue el diámetro de paso del collar
    // trasero. El cubo estriado de salida permanece en la cara opuesta.
    const bore = od ? (end===1?.131:shoulder) : front&&end===-1?.131:abertura;
    const outer = od && end === -1 ? 0.879 : od ? 0.645 : rear && end === -1 ? 0.92 : 0.492;
    // Las tres antiguas ventanas del OD ocupaban las propias bases de
    // los puentes. Mantener las ocho ventanas del excitador en su anillo.
    const agujeros = boltCircle(count, orbitRadius, pin + (od ? ejeOD.margenTaladro : 0.004));
    const placa = axialPlate(
      carrier, outer, [bore, ...agujeros], od ? ejeOD.espesor : 0.056,
      "cast", end * (od ? ejeOD.apoyo : 0.232),
    );
    taladrosOD(placa.geometry, agujeros);
    if(od)addRing(carrier, outer, outer - 0.038, 0.065, "steel", end * 0.232);
    if(!od&&bore===abertura)pista(bore+.072,bore,.077,"bright",end*.241);
    else addRing(carrier, bore + 0.072, bore, 0.077, "bright", end * 0.241);
    if (rear && end === -1) {
      teeth(carrier, 12, 0.903, 1.01, 0.066, -0.232, "bright", 0.43);
      radialPattern(6, 0.69, (y, z, a) => {
        addBox(carrier, 0.034, 0.29, 0.071, "steel", -0.276, y, z).rotation.x = a;
        addRing(carrier, 0.055, 0.023, 0.024, "dark", -0.266, y, z);
      });
    }
  }
  if (front) {
    // El extremo estriado del eje 7060 entra en el porta por la cara
    // de la arandela n.º 7. Detrás queda libre el taladro del solar.
    addRing(carrier, 0.355, 0.133, 0.14, "steel", -0.31);
    teeth(carrier, 22, 0.119, 0.138, 0.13, -0.303, "bright", 0.424, PI / 22);
    addRing(carrier, 0.492, 0.285, 0.022, "bright", -0.371);
    pista(0.415, abertura, 0.064, "cast", 0.277);
  }
  if (rear) {
    pista(0.471, abertura, 0.133, "bright", -0.314);
    pista(0.468, 0.301, 0.051, "steel", 0.258);
  }
  if (od) {
    // 7B446, corona de lectura fijada al porta, frente al TSS del soporte central.
    addRing(carrier, 0.875, 0.843, 0.583, "steel", 0.051).userData.od = { tipo: "pared" };
    const ports = Array.from({ length: 8 }, (_, j) => arcPoints(0.919, 1.176, (j * TAU) / 8, 0.694));
    axialPlate(carrier, 1.221, [0.837, ...ports], 0.034, "bright", 0.325);
    addRing(carrier, 1.225, 1.195, 0.048, "steel", 0.325);
    // El muñón anterior acababa dentro de la jaula y se estrechaba
    // bajo las levas. Usar una superficie continua hasta la cara de salida.
    const odP=pistas.ofree, pie=.325-.158/2, largo=odP.fin-x-pie;
    const radio=odP.contacto;
    addRing(carrier,radio,.131,largo,"bright",pie+largo/2,0,0,0,false,carasPista,0);
    teeth(carrier, 12, 0.649, 0.725, 0.116, -0.316, "bright", 0.39);
  }
  radialPattern(
    count,
    orbitRadius,
    (y, z, angle) => {
      addBox(carrier, 0.418, od ? 0.158 : 0.105, od ? 0.143 : 0.052, "cast", 0, y, z).rotation.x = angle;
    },
    PI / count,
  );
  radialPattern(count, orbitRadius, (y, z, angle, j) => {
    const satellite = createPart(
      section,
      "Satélite " + (j + 1) + " · " + label,
      carrierRef + " · conjunto",
      [x, y, z],
      {
        rot: key + "p",
        orbit: key + "c",
        page,
        note:
          "El perno sigue al portaplanetas. Los " +
          planet +
          " dientes del satélite engranan con el solar y la corona. La hélice y los flancos son aproximados.",
      },
    );
    // Centros igualmente espaciados. Coincidir un diente con un hueco
    // en ambos contactos incluso cuando el satélite tiene dentado impar.
    const phase = ((sun + planet) * angle + (planet % 2 ? 0 : PI)) / planet;
    addGear(
      satellite,
      planet,
      radius(planet),
      0.353,
      pin + 0.014,
      "steel",
      0,
      0,
      0,
      0,
      false,
      slope,
      od ? -0.5 : 0,
    ).rotation.x = phase;
    addRing(satellite, pin + 0.019, pin + 0.002, 0.369, "brass");
    if (od) {
      // Subpiezas de fabricación. En servicio el porta se sustituye entero.
      const pieza = (m, tipo, lado=0) => {
        m.userData.od = { tipo, lado, sat: Number(268 + j) };
      };
      const cilindro = (radio, a, b) => revolve(carrier,
        [[a,0],[a,radio],[b,radio],[b,0]], "steel", 0, y, z, 0, true, 14);
      pieza(cilindro(pin, -caraOD, caraOD), "perno");
      const {radio, alto} = extremoOD(1);
      for (const end of [-1, 1]) {
        pieza(addRing(carrier, pin + 0.025, pin + 0.003, 0.016, "brass", end * 0.194, y, z), "arandela", end);
        const a = end * caraOD, b = end * (caraOD + alto);
        pieza(cilindro(radio, Math.min(a,b), Math.max(a,b)), "extremo", end);
      }
      return;
    }
    // Un perno y dos arandelas por ventana. El vástago conserva su
    // radio nominal, con topes equivalentes conformados fuera de la jaula.
    const eje=(front?361:375)+j;
    const pieza=(m,tipo,lado=0)=>{m.userData.porta={tipo,lado,sat:eje};};
    const cilindro=(r,a,b)=>revolve(carrier,[[a,0],[a,r],[b,r],[b,0]],"steel",0,y,z,0,true,14);
    pieza(cilindro(pin,-caraOD,caraOD),"perno");
    for(const end of [-1,1]){
      pieza(addRing(carrier,pin+.025,pin+.003,.016,"brass",end*.194,y,z),"arandela",end);
      const r=pin+.008,h=(.54/2-caraOD)*(pin/r)**2;
      const a=end*caraOD,b=end*(caraOD+h);
      pieza(cilindro(r,Math.min(a,b),Math.max(a,b)),"extremo",end);
    }
  });
  const solar = member("s", "Engrane solar", sunRef);
  addGear(solar, sun, radius(sun), 0.373, od ? 0.143 : 0.152, "bright", 0, 0, 0, 0, false, -slope);
  // Giro por unidad de avance en X, con el signo de addGear.
  annulus.helice = slope / radius(ring);
  solar.helice = -slope / radius(sun);
  const side = front ? 1 : -1;
  if(!od)munon(solar,side);
  else addRing(
    solar,
    od ? 0.197 : 0.199,
    od ? 0.133 : 0.151,
    od ? 0.291 : 0.148,
    "steel",
    side * (od ? 0.312 : 0.249),
  );
  addRing(solar, 0.181, od ? 0.132 : 0.152, 0.061, "brass", -side * 0.171);
  for (const part of allParts.slice(start)) {
    part.train = { key, x, at: { o: -2.4, f: 0, b: 2.4 }[key], carrier: part === carrier };
  }
}
let coastAdapter = axialPart(3, "Adaptador de retención al porta OD", "7660", -2.502, {
  rot: "oc",
  page: 80,
});
// La copa recibe las estrías de los discos de retención.
addRing(coastAdapter, 0.725, 0.366, 0.054, "steel");
teeth(coastAdapter, 12, 0.669, 0.731, 0.117, 0.041, "steel", 0.43, PI / 12);
clutchHub(coastAdapter, "coast", -0.48, 0);
ringPart(3, "Pista de empuje del solar OD", "7D235", -2.454, 0.361, 0.206, 0.022, "brass", {
  rot: "os",
  page: 15,
});
planetary(3, "o", "OD", "7653", "7B446", "7D063");
// El rodamiento de empuje nº 2 queda alrededor del alojamiento de OD.
const collarOD=.548;
const pasoOD=115.5/(2*mmPerUnit)-.045;
thrustBearing(3,-1.769,(collarOD+pasoOD)/2,"n.º 2","7L495");
function freewheel(section,ref,name,role,rotation){
  const p=pistas[role];
  const cage=axialPart(section,name,ref,p.centro,{rot:rotation,role,cut:true,
    note:p.nombre+". "+p.codigo+" · "+p.elementos+" levas. Jaula de catálogo Ø "+p.de+" × Ø "+p.di+" × "+p.ancho+" mm. "+(role==="ofree"?"Pistas estimadas.":"Pista interior 4.0 L · Sonnax 56600B Ø 2.70″. Pista exterior estimada.")});
  const leva=perfilLeva(p);
  radialPattern(p.elementos,1,(_y,_z,a)=>{
    const m=axialPlate(cage,leva,[],p.anchoLeva,"steel",0,0,0);
    m.rotation.x=a;
    m.userData.pista="leva";
  });
  // La jaula contiene las levas. La pista exterior forma parte del
  // alojamiento y conserva su propio giro aunque se quite la jaula.
  for(const lado of [-1,1])
    addRing(cage,p.exterior,p.interior,p.tapa,role==="ofree"&&lado>0?"brass":"dark",
      lado*(p.anchoLeva+p.tapa)/2,0,0,0,false,carasPista,0).userData.pista="tapa";
  return cage;
}
freewheel(3,"F77Z-7A089-AB","Rueda libre de OD","ofree","h");
const centerShaft = axialPart(3, "Flecha central de OD", "7A658", -0.729, { rot: "h", page: 78 });
addRing(centerShaft, 0.154, 0.036, 1.526, "steel", 0.014);
lenguetas(centerShaft,"o",-.821,.153,.068,-.822,"cast");
addRing(centerShaft, 0.29, 0.151, 0.116, "bright", -0.799);
const asientoOD=pistas.ofree.inicio, fondoOD=-.729-.89+.087/2;
addRing(centerShaft,collarOD,taladro(pistas.ofree.exterior),fondoOD-asientoOD,"steel",
  (fondoOD+asientoOD)/2-centerShaft.b.x,0,0,0,false,carasPista,0);
teeth(centerShaft, 22, 0.152, 0.174, 0.335, 0.565, "bright");
for (const [x, r, name, ref] of [
  [-1.495, 0.781, "del eje central", "W702037-S300"],
  [-1.441, 1.32, "del soporte central", "W702465-S300"],
]) {
  const retainer = axialPart(3, "Seguro " + name, ref, x, { page: 10, rot: r < 1 ? "h" : undefined });
  addRing(retainer, r, r - 0.058, 0.022, "bright", 0, 0, 0, 0, false, 72, 0.005, TAU - 0.19);
}
thrustBearing(3, -1.477, 0.428, "n.º 3", "7M153");

let centerSupport = axialPart(4, "Soporte central", "7A130", -1.351, { page: 98, cut: true });
// Cuatro ventanas asimétricas y macizo del paso de aceite.
const windows = [0.761, 2.38, 3.905, 5.46].map((angle, j) =>
  arcPoints(0.61, 1.171, angle, [1.2, 1.23, 1.17, 0.81][j], 20),
);
axialPlate(
  centerSupport,
  1.311,
  [0.189, ...windows, [0.237, -0.874, 0.089], [0.136, -1.047, 0.039]],
  0.095,
  "al",
);
addRing(centerSupport, 1.321, 1.218, 0.155, "cast");
addRing(centerSupport, 1.322, 1.266, 0.03, "bright", 0.068);
revolve(
  centerSupport,
  [
    [-0.084, 0.187],
    [-0.084, 0.557],
    [-0.047, 0.603],
    [0.052, 0.595],
    [0.089, 0.485],
    [0.092, 0.187],
  ],
  "al",
);
addRing(centerSupport, 0.435, 0.192, 0.092, "bright", 0.091);
for (const dx of [0.075, 0.116]) addTorus(centerSupport, 0.422, 0.016, "dark", dx);
thrustBearing(4, -1.223, 0.566, "n.º 4", "7D014");
buildClutchPack(4, -1.171, 0.904, 5, "direct", "fs", "h", "7D044", "directa", 20);
thrustBearing(4, -0.217, 0.448, "n.º 5", "7M153");
buildClutchPack(4, -0.16, 0.946, 6, "fwd", "h", "fr", "7A360", "avance", 15);
thrustBearing(4, 0.839, 0.454, "n.º 6A", "7D234");
ringPart(4, "Arandela de empuje 6B", "7D090", 0.895, 0.532, 0.26, 0.025, "brass", { page: 15 });

const forwardHub = axialPart(5, "Cubo de corona de avance", "7B067", 0.941, { rot: "fr", cut: true });
addRing(forwardHub, 0.709, 0.26, 0.043, "steel", -0.003);
clutchHub(forwardHub, "fwd", -0.844, 0);
addRing(forwardHub, 0.695, 0.604, 0.16, "steel", 0.098);
teeth(forwardHub, 72, 0.653, 0.694, 0.039, 0.183, "bright", 0.41, PI / 72);
thrustBearing(5, 0.998, 0.427, "n.º 7", "7F374");
planetary(5, "f", "avance", "7D392", "7A398", "7D063");
let sunShell = axialPart(5, "Camisa de entrada", "7D064", 0.727, {
  rot: "fs",
  cut: true,
  note: "Las lengüetas de la camisa encajan en el tambor de directa. Cuando la banda intermedia sujeta el tambor, los dos solares se detienen.",
});
// Campana de chapa embutida. Las lengüetas se intercalan con el tambor
// de directa, las ventanas quedan abiertas y el cuello cierra sobre el solar.
teeth(sunShell, 12, 1.116, 1.19, 0.065, -0.959, "steel", 0.45, PI / 12);
addRing(sunShell, 1.197, 1.136, 0.043, "steel", -0.913);
teeth(sunShell, 32, 1.154, 1.194, 0.179, -0.804, "steel", 0.33);
revolve(
  sunShell,
  [
    [-0.718, 1.154],
    [-0.718, 1.197],
    [-0.676, 1.197],
    [-0.655, 1.155],
    [0.197, 1.155],
    [0.245, 1.089],
    [0.31, 1.085],
    [0.438, 0.948],
    [0.852, 0.948],
    [0.925, 0.909],
    [1.026, 0.784],
    [1.062, 0.615],
    [1.093, 0.51],
    [1.096, abertura],
    [1.042, abertura],
    [1.029, 0.489],
    [0.998, 0.604],
    [0.974, 0.77],
    [0.87, 0.879],
    [0.821, 0.899],
    [0.425, 0.899],
    [0.282, 1.031],
    [0.206, 1.031],
    [0.169, 1.112],
    [-0.649, 1.112],
  ],
  "steel",
);
for (const [at, r] of [
  [-0.705, 1.183],
  [0.179, 1.149],
  [0.823, 0.944],
  [0.951, 0.837],
])
  addTorus(sunShell, r, 0.013, "bright", at);
estriarCamisa(sunShell);
for (const [i, x] of [1.741, 1.846].entries()) {
  const retainer = axialPart(5, "Seguro de camisa " + (i + 1), "E860121-S", x, { rot: "fs" });
  addRing(retainer, 0.288, 0.204, 0.021, "dark", 0, 0, 0, 0, false, 54, 0.004, TAU - 0.163);
}
solarDoble(axialPart(5, "Cuello del solar doble", "7D063 · conjunto", centroSolar, { rot: "fs", page:77 }));
thrustBearing(6, 1.87, 0.398, "n.º 8", "7M151");
planetary(6, "b", "baja y reversa", "7A153", "7D006", "7D063 · común");
let lowDrum = axialPart(6, "Tambor de baja y reversa", "7C498", 2.534, { rot: "bc", cut: true });
// Boca almenada en el frente, campana y rueda libre interna de 26 elementos.
revolve(
  lowDrum,
  [
    [-0.438, 1.022],
    [-0.438, 1.153],
    [-0.409, 1.176],
    [0.386, 1.176],
    [0.414, 1.149],
    [0.414, 0.679],
    [0.372, 0.656],
    [0.226, 0.656],
    [0.21, 0.729],
    [0.326, 0.785],
    [0.326, 1.081],
    [-0.381, 1.081],
    [-0.381, 1.022],
  ],
  "steel",
);
teeth(lowDrum, 12, 0.927, 1.153, 0.096, -0.48, "steel", 0.48, PI / 12);
addRing(lowDrum, 1.078, 0.927, 0.039, "dark", -0.421);
for (const end of [-0.404, 0.367]) addTorus(lowDrum, 1.165, 0.009, "bright", end);
teeth(lowDrum, 26, 0.653, 0.738, 0.112, 0.289, "dark", 0.57);
ringPart(6, "Manguito de salida", "7B176", 2.558, 0.216, 0.164, 0.096, "steel", { rot: "out" });
thrustBearing(6, 2.61, 0.415, "n.º 9", "7M153");
// Casquillo solidario del tambor. La pista rectificada se representa
// mediante la envolvente de la jaula. La pista 56600B se agrupa con 402.
const bajaP=pistas.bfree;
addRing(lowDrum,.656,taladro(bajaP.exterior),bajaP.largo,"steel",
  bajaP.centro-lowDrum.b.x,0,0,0,false,carasPista,0);
freewheel(6,"7C498 · A56654HA","Rueda libre trasera","bfree","bc");
const outputHub = axialPart(6, "Cubo de salida", "7D164", 2.681, { rot: "out", cut: true });
lenguetas(outputHub,"b",-.012,.195,.066,0,"steel");
addRing(outputHub, 0.32, 0.196, 0.289, "bright", 0.105);
teeth(outputHub, 28, 0.182, 0.204, 0.212, 0.07, "bright", 0.42, PI / 28);
// La corona de empuje 10A se aloja entre el hombro del tambor
// y el fondo del cajeado anular 402. Mantener la posición axial,
// la sección de los rodillos y la proporción radial original.
const paso10=.679/Math.cos(PI/56), exterior10=.737*Math.cos(PI/72), factor10=(exterior10-paso10)/(.708-.523);
for (const side of [-1, 1])
  ringPart(
    6,
    "Pista del rodamiento 10A " + (side < 0 ? "delantera" : "trasera"),
    "7M150",
    3.01 + side * 0.049,
    exterior10,
    paso10,
    0.017,
    "bright",
    { page: 15 },
  );
thrustBearing(6,3.01,paso10+(.612-.523)*factor10,"n.º 10","7M150",factor10);

// En una banda liberada existe holgura radial. Aplicada, el forro
// apoya en el diámetro exterior del tambor, sin hundirse en su pared.
function band(section, x, width, contact, role, label) {
  const rear = section === 6,
    inner = contact + 0.021,
    gap = rear ? 0.203 : 0.155;
  const part = axialPart(section, "Banda de " + label, rear ? "7D095" : "7D034", x, {
    role,
    page: rear ? 94 : 96,
    dir: [0, 0.84, 0.36],
    travel: "band",
    cut: true,
    appliedScale: (contact + 0.00045) / inner,
    note: rear
      ? "Banda de baja y reversa. La varilla del servo inferior actúa en la oreja delantera."
      : "El servo carga la palanca y el puntal de aplicación. El puntal opuesto reacciona contra el ajustador.",
  });
  // El ángulo cero del hueco queda debajo del tambor. En baja se
  // orienta hacia la varilla vertical, en el lado opuesto al selector.
  const center = rear ? PI + 0.664 : PI;
  for (const row of [-1, 0, 1]) {
    const offset = row * width * 0.338;
    const start = center + gap,
      end = center + TAU - gap;
    sector(part, inner, inner + 0.022, start, end, width * 0.309, offset, "friction");
    sector(part, inner + 0.022, inner + 0.049, start, end, width * 0.321, offset, "steel");
  }
  // Puentes del fleje estampado. Los extremos tienen pliegues y remaches.
  for (const a of rear ? [PI] : [0.297, 1.54, PI, TAU - 1.54, TAU - 0.297]) {
    const span = !rear && (a < 0.4 || a > TAU - 0.4) ? 0.13 : 0.071;
    sector(part, inner + 0.022, inner + 0.051, center + a - span, center + a + span, width, 0, "cast");
  }
  function lug(phase, r, sx, sy, sz, mat, offset = 0) {
    const a = center + phase;
    addBox(part, sx, sy, sz, mat, offset, r * Math.cos(a), r * Math.sin(a)).rotation.x = a;
  }
  for (const side of [-1, 1]) {
    lug(side * (gap + 0.087), inner + 0.071, width * 0.996, 0.044, 0.232, "bright");
    lug(side * gap, inner + 0.083, width * 0.94, 0.13, 0.056, "cast");
    lug(side * (gap + 0.023), inner + 0.14, width * 0.84, 0.041, 0.109, "steel");
    for (const row of [-1, 0, 1])
      for (const w of [0.079, 0.152]) {
        const a = center + side * (gap + w);
        addRing(
          part,
          0.021,
          0,
          0.027,
          "dark",
          row * width * 0.317,
          (inner + 0.095) * Math.cos(a),
          (inner + 0.095) * Math.sin(a),
          1,
        ).rotateY(-a);
      }
  }
  // Los extremos remachados reciben el puntal y el anclaje. El aumento
  // de sección queda por fuera del diámetro de trabajo del tambor.
  if (!rear) {
    addBox(part, 0.221, 0.075, 0.233, "cast", 0, -1.252, 0.3355);
    // La cara de reacción es radial para no despegarse del puntal al cerrar.
    axialPlate(
      part,
      [
        [-1.315, -1.315 * 0.3739],
        [-1.188, -1.188 * 0.3739],
        [-1.188, -0.223],
        [-1.315, -0.223],
      ],
      [],
      0.252,
      "cast",
      0,
      0,
      0,
    );
  }
  if (rear) {
    addBox(part, 0.257, 0.082, 0.318, "cast", -0.146, -1.056, -0.802);
    addBox(part, 0.191, 0.221, 0.093, "steel", -0.146, -0.994, -0.957);
    addRing(part, 0.082, 0.039, 0.061, "bright", -0.146, -1.12, -0.802, 1);
  }
}
band(6, 2.436, 0.624, 1.176, "low", "baja y reversa");
function servo(x, role, label) {
  const make = (name, ref, y, z, options = {}) =>
    createPart(7, name + " · " + label, ref, [x, y, z], { dir: [0, 0, 1], role, page: 107, ...options });
  const y = -0.61;
  const lock = make("Seguro de tapa", "E860343-S", y, 1.846);
  addRing(lock, 0.428, 0.381, 0.038, "bright", 0, 0, 0, 2, false, 56, 0.006, TAU - 0.32);
  const cover = make("Tapa de servo", "7D027", y, 1.741);
  revolve(
    cover,
    [
      [-0.053, 0],
      [-0.053, 0.407],
      [-0.031, 0.416],
      [0.037, 0.416],
      [0.065, 0.363],
      [0.067, 0.313],
      [0.113, 0.276],
      [0.132, 0.189],
      [0.132, 0],
    ],
    "cast",
    0,
    0,
    0,
    2,
  );
  addTorus(cover, 0.341, 0.014, "bright", 0, 0, 0.068, 2);
  addRing(cover, 0.143, 0.109, 0.012, "bright", 0, 0, 0.134, 2);
  radialPattern(3, 0.217, (u, v) => addRing(cover, 0.038, 0.015, 0.018, "steel", u, v, 0.128, 2));
  addTorus(make("Sello de tapa", "7D040", y, 1.676), 0.397, 0.0105, "rubber", 0, 0, 0, 2);
  const piston = make("Pistón y vástago", "7D021", y, 1.571, { travel: "side" });
  revolve(
    piston,
    [
      [-0.079, 0.059],
      [-0.079, 0.111],
      [-0.033, 0.178],
      [0.054, 0.312],
      [0.051, 0.357],
      [-0.036, 0.367],
      [-0.058, 0.39],
      [0.068, 0.39],
      [0.088, 0.313],
      [0.009, 0.164],
      [-0.031, 0.123],
      [-0.031, 0.06],
    ],
    "steel",
    0,
    0,
    0,
    2,
  );
  addRing(piston, 0.408, 0.36, 0.148, "rubber", 0, 0, 0.016, 2);
  addTorus(piston, 0.395, 0.017, "rubber", 0, 0, 0.072, 2);
  addRing(piston, 0.064, 0, 0.312, "bright", 0, 0, -0.156, 2);
  addRing(piston, 0.056, 0, 0.043, "steel", 0, 0, -0.3061, 2);
  addSpring(
    make("Resorte de retorno", "7D028", y, 1.39, { travel: "sideSpring" }),
    0.259,
    0.198,
    0.023,
    5,
    "bright",
    0,
    0,
    0,
    2,
  );
  // Orificio y eje de la palanca coincidentes. El extremo largo
  // recibe el pistón y el corto empuja el puntal.
  const lever = make("Palanca del servo", "7330", -1.32, 0.872, { page: 96, travel: "lever" });
  axialPlate(
    lever,
    [
      [-0.08, 0.042],
      [-0.059, -0.076],
      [0.123, -0.108],
      [0.256, -0.058],
      [0.504, 0.21],
      [0.727, 0.283],
      [0.754, 0.353],
      [0.635, 0.36],
      [0.402, 0.26],
      [0.183, 0.115],
    ],
    [[0, 0, 0.059]],
    0.164,
    "cast",
  );
  addRing(lever, 0.087, 0.053, 0.216, "bright");
  const strut = make("Puntal de aplicación", "7D029", -1.239, 0.48, { page: 96, travel: "strut" });
  axialPlate(
    strut,
    [
      [-0.095, -0.014],
      [-0.032, -0.014],
      [-0.032, -0.02],
      [0.032, -0.02],
      [0.032, -0.014],
      [0.095, -0.014],
      [0.096, 0.2765],
      [0.022, 0.2765],
      [0.022, 0.215],
      [-0.022, 0.215],
      [-0.022, 0.2765],
      [-0.096, 0.2765],
    ],
    [],
    0.081,
    "steel",
    0,
    1,
  );
  const anchor = make("Puntal de anclaje", "7D430", -1.239, -0.57, { page: 97, dir: [0, 0, -1] });
  axialPlate(
    anchor,
    [
      [-0.118, -0.39],
      [0.118, -0.39],
      [0.071, 0.085],
      [0.13, 0.087],
      [-0.13, 0.087],
      [-0.071, 0.085],
    ],
    [],
    0.087,
    "steel",
    0,
    1,
  );
  addRing(anchor, 0.114, 0.056, 0.097, "cast", 0, 0, -0.339, 2);
  const adjust = make("Ajustador", "7C492", -1.239, -1.29, { page: 97, dir: [0, 0, -1] });
  addRing(adjust, 0.069, 0, 0.651, "bright", 0, 0, 0, 2);
  for (let j = 0; j < 13; j++)
    addRing(adjust, 0.084, 0.068, 0.019, "steel", 0, 0, -0.319 + j * 0.037, 2, false, 16, 0.004);
  addRing(adjust, 0.077, 0, 0.126, "dark", 0, 0, -0.394, 2, false, 4);
  const nut = make("Contratuerca", "E825100-S100", -1.239, -1.565, { page: 97, dir: [0, 0, -1] });
  addRing(nut, 0.14, 0.1, 0.105, "bright", 0, 0, 0, 2, false, 6);
  addRing(nut, 0.146, 0.089, 0.027, "dark", 0, 0, 0.055, 2);
  addRing(nut, 0.118, 0.089, 0.022, "rubber", 0, 0, 0.07, 2);
  band(7, x, 0.481, packs.direct.drum, role, label);
}
servo(-2.91, "od", "sobremarcha");
servo(-0.747, "int", "intermedia");

let down = [0, -1, 0],
  up = [0, 1, 0],
  [rearServoX, rearServoZ] = fromBoltPlan(572, 472),
  servoPart = (i, e, t, n = {}) =>
    createPart(8, i, e, [rearServoX, t, rearServoZ], { dir: down, role: "low", page: 39, ...n }),
  coverBolts = boltPositions.filter((i) => i.mm === 20),
  ry = [
    [-0.674, -0.512],
    [-0.555, -0.665],
    [0.53, -0.665],
    [0.665, -0.54],
    [0.665, 0.519],
    [0.541, 0.66],
    [-0.52, 0.66],
    [-0.674, 0.52],
  ],
  ch = coverBolts.map(({ x: i, z: e }) => [i - rearServoX, e - rearServoZ, 0.05]);
for (let i of coverBolts) addMappedBolt(i, 8, -1.808, 39);
let rearServoCover = servoPart("Tapa del servo trasero · 914", "7D036", -1.767);
horizontalPlate(rearServoCover, ry, ch, 0.078, "steel");
revolve(
  rearServoCover,
  [
    [-0.141, 0.006],
    [-0.14, 0.401],
    [-0.111, 0.494],
    [-0.041, 0.553],
    [0, 0.529],
    [0, 0.006],
  ],
  "al",
  0,
  0,
  0,
  1,
);
addRing(rearServoCover, 0.459, 0.396, 0.022, "bright", 0, -0.14, 0, 1);
revolve(
  rearServoCover,
  [
    [-0.218, 0.005],
    [-0.215, 0.073],
    [-0.188, 0.133],
    [-0.155, 0.15],
    [-0.137, 0.208],
    [-0.137, 0.005],
  ],
  "steel",
  0,
  0,
  0,
  1,
);
addRing(rearServoCover, 0.517, 0.501, 0.033, "dark", 0, -0.071, 0, 1);
let rearServoGasket = servoPart("Junta de tapa · 307", "7L173", -1.715),
  ay = [
    [-0.665, -0.538],
    [-0.54, -0.638],
    [-0.315, -0.654],
    [0, -0.691],
    [0.319, -0.654],
    [0.531, -0.637],
    [0.659, -0.54],
    [0.689, 0],
    [0.662, 0.54],
    [0.555, 0.639],
    [0, 0.695],
    [-0.537, 0.634],
    [-0.664, 0.512],
    [-0.695, 0],
  ];
horizontalPlate(rearServoGasket, ay, [...ch, [0, 0, 0.569]], 0.018, "paper");
let rearServoPiston = servoPart("Pistón y varilla · 912", "7D189", -1.598, { travel: "rear" });
revolve(
  rearServoPiston,
  [
    [-0.088, 0],
    [-0.088, 0.422],
    [-0.055, 0.446],
    [-0.041, 0.395],
    [0.015, 0.395],
    [0.022, 0.444],
    [0.072, 0.439],
    [0.078, 0.424],
    [0.078, 0.39],
    [0.034, 0.368],
    [0.013, 0.347],
    [0.013, 0.206],
    [0.045, 0.181],
    [0.071, 0.179],
    [0.075, 0.141],
    [0.075, 0.056],
    [0.075, 0],
  ],
  "al",
  0,
  0,
  0,
  1,
);
addRing(rearServoPiston, 0.369, 0.18, 0.017, "steel", 0, 0.014, 0, 1);
addRing(rearServoPiston, 0.181, 0.135, 0.098, "dark", 0, 0.09, 0, 1);
addRing(rearServoPiston, 0.181, 0.113, 0.054, "bright", 0, 0.136, 0, 1);
addRing(rearServoPiston, 0.139, 0.071, 0.038, "steel", 0, 0.106, 0, 1);
addRing(rearServoPiston, 0.084, 0.065, 0.042, "bright", 0, 0.132, 0, 1);
revolve(
  rearServoPiston,
  [
    [0.07, 0],
    [0.07, 0.067],
    [0.176, 0.067],
    [0.18, 0.058],
    [0.193, 0.058],
    [0.2, 0.065],
    [0.223, 0.065],
    [0.23, 0.054],
    [0.339, 0.054],
    [0.368, 0.048],
    [0.396, 0.048],
    [0.402, 0.031],
    [0.447, 0.028],
    [0.4565, 0.024],
    [0.4565, 0],
  ],
  "steel",
  0,
  0,
  0,
  1,
);
addRing(rearServoPiston, 0.03, 0.016, 0.02, "bright", 0, 0.4465, 0, 1);
addTorus(
  servoPart("Sello grande · 363C", "7423", -1.611, { page: 13, travel: "rear" }),

  0.424,
  0.025,
  "rubber",
  0,
  0,
  0,
  1,
);
addTorus(
  servoPart("Sello chico · 363A", "7423", -1.415, { page: 13, travel: "rear" }),
  0.078,
  0.009,
  "rubber",
  0,
  0,
  0,
  1,
);
let servoTools = [];
function servoTool(i, e, t) {
  let n = servoPart(i, e, t, {
    tool: true,
    page: 112,
    note: "Herramienta temporal para seleccionar el vástago. Se retira con el resorte de prueba. Esquema sin escala.",
  });
  return (servoTools.push(n), n);
}
let testSpring = servoTool("Resorte temporal de prueba", "D4ZZ-7D031-A", -1.429);
addSpring(testSpring, 0.322, 0.262, 0.018, 4, "yellow", 0, 0, 0, 1);
let gaugeBridge = servoTool("Puente de medición", "T74P-77190-A", -1.935);
addBox(gaugeBridge, 1.135, 0.092, 0.213, "blue");
for (let i of [-1, 1])
  (addRing(gaugeBridge, 0.065, 0, 0.344, "steel", 0.479 * i, 0.026, 0, 1),
    addRing(gaugeBridge, 0.104, 0, 0.074, "bright", 0.479 * i, -0.139, 0, 1, false, 6));
addRing(gaugeBridge, 0.065, 0, 0.409, "bright", 0, 0, 0, 1);
addRing(gaugeBridge, 0.119, 0, 0.116, "gold", 0, -0.18, 0, 1, false, 6);
let dialGauge = servoTool("Reloj comparador", "TOOL-4201-C", -2.471);
addRing(dialGauge, 0.281, 0, 0.148, "blue", 0, 0, 0, 2);
addRing(dialGauge, 0.25, 0, 0.016, "bright", 0, 0, 0.084, 2);
radialPattern(
  24,
  0.212,
  (i, e, t) => (addBox(dialGauge, 0.031, 0.007, 0.007, "dark", i, e, 0.096).rotation.z = t),
);
addBox(dialGauge, 0.17, 0.014, 0.012, "red", 0.065, 0.056, 0.11).rotation.z = 0.713;
addRing(dialGauge, 0.032, 0, 0.026, "dark", 0, 0, 0.113, 2);
addRing(dialGauge, 0.032, 0, 0.42, "steel", 0, 0.463, 0, 1);

const valveBody = buildValveBody({ down, up, rearServoX, rearServoZ, coverBolts });

let insetOutline = (i, e) => i.map(([t, n]) => [t * (1 - 0.078 * e), n * (1 - 0.135 * e)]),
  panHoles = panBolts.map(([i, e]) => [i, e, 0.063]);
panBolts.forEach(([i, e], t) =>
  addBolt(
    10,
    "Tornillo del cárter " + twoDigits(t + 1),
    "W701203-S309M",
    [i, -1.541, e],
    1,
    -1,
    0.102,
    14 / mmPerUnit,
    {
      note: "18 fijaciones en el plano. ATSG ilustra M8 × 14. Confirma el diámetro en la unidad, existen variaciones.",
    },
  ),
);
let oilPan = createPart(10, "Cárter de aceite", "7A194", [0, -2.024, 0], {
  dir: down,
  outer: true,
  cut: true,
});
horizontalPlate(oilPan, panOutline, panHoles, 0.044, "steel", 0.508, false, insetOutline(panOutline, 1.12));
horizontalPlate(
  oilPan,
  insetOutline(panOutline, 0.98),
  [],
  1.012,
  "dark",
  -0.008,
  true,
  insetOutline(panOutline, 1.19),
);
horizontalPlate(oilPan, insetOutline(panOutline, 0.98), [], 0.057, "dark", -0.515, false);
let _y = [
  [
    [-2.854, 1.452],
    [-2.85, 0.93],
    [-1.288, 0.93],
    [-1.017, 1.18],
    [-0.922, 1.452],
  ],
  [
    [-2.892, -1.456],
    [-2.871, -0.913],
    [-1.853, -0.883],
    [-1.079, -1.461],
  ],
  [
    [0.819, 1.496],
    [1.207, 0.84],
    [1.66, 0.521],
    [2.891, 0.542],
    [2.857, 1.444],
  ],
  [
    [1.031, -1.452],
    [1.102, -0.995],
    [1.618, -0.927],
    [1.852, -0.421],
    [2.879, -0.421],
    [2.89, -1.449],
  ],
];
for (let i of _y) {
  horizontalPlate(oilPan, i, [], 0.114, "steel", -0.548, false, null, 0.023);
  for (let e = 1; e < i.length; e++)
    addWeb(oilPan, ...i[e - 1], ...i[e], -0.594, 0.066, 0.02, "steel", false);
}
for (let i = 0; i < panBolts.length; i++) {
  let e = panBolts[i],
    t = panBolts[(i + 1) % panBolts.length],
    n = (s) => e.map((r, a) => r + (t[a] - r) * s);
  addWeb(oilPan, ...n(0.24), ...n(0.76), 0.484, 0.069, 0.042, "dark", false);
}
let panGasket = createPart(10, "Junta del cárter", "7A191", [0, -1.475, 0], { dir: down });
horizontalPlate(panGasket, panOutline, panHoles, 0.029, "rubber", 0, false, insetOutline(panOutline, 1.085));
addRing(
  createPart(10, "Imán del cárter", "7E290", [2.416, -2.48, 0.62], { dir: down }),
  0.308,
  0.182,
  0.061,
  "steel",
  0,
  0,
  0,
  1,
);
addMappedBolt(boltPositions[27], 10, -2.319, 13);
let filterOutline = [
    [-1.954, -0.256],
    [-1.869, -0.577],
    [-1.582, -0.856],
    [-1.29, -0.856],
    [-1.156, -0.698],
    [-1.003, -0.698],
    [-0.921, -0.856],
    [1.337, -0.856],
    [1.616, -0.63],
    [1.76, -0.327],
    [1.76, 0.141],
    [1.619, 0.393],
    [1.295, 0.487],
    [0.932, 0.824],
    [0.782, 0.876],
    [-1.626, 0.876],
    [-1.802, 0.713],
    [-1.954, 0.365],
  ],
  ph = -1.096,
  mh = -0.136,
  oilFilter = createPart(10, "Filtro de aceite", "7A098", [ph, -2.212, mh], {
    dir: down,
    note: "Perfil de filtro 4×2 con cara metálica acanalada. Comprueba la altura de la toma contra tu cárter.",
  }),
  na = [
    [boltPositions[27].x - ph, boltPositions[27].z - mh, 0.064],
    [-1.315, 0.41, 0.124],
    [1.292, -0.101, 0.124],
  ];
horizontalPlate(oilFilter, filterOutline, na, 0.15, "rubber");
horizontalPlate(
  oilFilter,
  filterOutline.map((i) => i.map((e) => e * 1.026)),
  na,
  0.031,
  "bright",
  0.062,
);
horizontalPlate(
  oilFilter,
  filterOutline.map((i) => i.map((e) => e * 0.963)),
  na,
  0.044,
  "steel",
  0.091,
);
for (let [i, e] of na) {
  let t = i === na[0][0] ? 0.067 : 0.128;
  (addRing(oilFilter, t + 0.071, t, 0.063, "bright", i, 0.113, e, 1),
    addRing(oilFilter, t + 0.053, t, 0.041, "dark", i, -0.083, e, 1),
    t > 0.1 && addRing(oilFilter, 0.171, t, 0.339, "rubber", i, 0.229, e, 1));
}
for (let [i, e, t] of [
  [-1.289, 0.898, 0.604],
  [-1.25, -0.847, 0.369],
  [-0.36, 0.908, 0.369],
  [-1.58, -0.89, 0.121],
  [-0.34, 0.884, 0.121],
  [-1.595, -0.909, -0.126],
  [-0.371, 0.88, -0.126],
  [-1.494, 0.06, -0.389],
  [0.251, 1.303, -0.39],
  [-0.709, 1.226, -0.601],
]) {
  addWeb(oilFilter, i, t, e, t, 0.118, 0.084, 0.047, "al");
  for (let n of [i, e]) addSphere(oilFilter, 0.042, "al", n, 0.101, t);
}
addRing(oilFilter, 0.222, 0.148, 0.028, "gold", 0.158, -0.081, 0.238, 1);
addRing(oilFilter, 0.158, 0.004, 0.028, "friction", 0.158, -0.081, 0.238, 1);
for (let i of [0, 1])
  addTorus(
    createPart(
      10,
      "Sello del filtro " + (i ? "grande" : "chico"),
      "7A469",
      [ph + (i ? 1.292 : -1.315), -1.859, mh + (i ? -0.101 : 0.41)],
      { dir: down },
    ),
    0.19 + i * 0.006,
    0.015,
    "rubber",
    0,
    0,
    0,
    1,
  );
let extensionBolts = [
    [0.926, -0.803],
    [0.956, 0.756],
    [-0.072, 1.311],
    [-0.987, 0.48],
    [-0.914, -0.595],
    [-0.094, -1.19],
  ],
  gh = extensionBolts.map(([i, e]) => [i, e, 0.071]);
for (let [i, [e, t]] of extensionBolts.entries())
  addBolt(
    11,
    i ? "Tornillo de extensión " + i : "Espárrago de extensión",
    i ? "E800152-S72" : "E804137-S72",
    [3.797, e, t],
    0,
    1,
    0.095,
    0.426,
    { cut: true, page: 12 },
  );
let outputSeal = ringPart(11, "Retén de salida", "7052", 5.933, 0.457, 0.27, 0.116, "rubber", { page: 12 });
addRing(outputSeal, 0.471, 0.403, 0.105, "friction", 0.015);
addRing(outputSeal, 0.355, 0.252, 0.173, "rubber", 0.118);
addRing(outputSeal, 0.385, 0.273, 0.09, "rubber", 0.196);
ringPart(11, "Buje de extensión", "7A034", 5.724, 0.401, 0.257, 0.273, "gold", { page: 12 });
let extensionHousing = axialPart(11, "Extensión trasera 4×2", "7A039", 4.755, { outer: true, cut: true });
revolve(
  extensionHousing,
  [
    [-1.144, 1.312],
    [-0.987, 1.312],
    [-0.921, 1.092],
    [-0.53, 0.925],
    [-0.134, 0.719],
    [0.653, 0.47],
    [0.696, 0.539],
    [1.216, 0.539],
    [1.216, 0.478],
    [1.112, 0.478],
    [1.112, 0.411],
    [0.569, 0.401],
    [-0.145, 0.584],
    [-0.627, 0.842],
    [-1.144, 1.002],
  ],
  "al",
);
let xh = [
    [1.133, -0.911],
    [1.13, 0.868],
    [0.749, 1.084],
    [0.28, 1.178],
    [0.129, 1.468],
    [-0.21, 1.468],
    [-0.349, 1.267],
    [-0.973, 1.242],
    [-1.154, 1.071],
    [-1.163, -0.66],
    [-0.98, -0.949],
    [-0.423, -1.182],
    [-0.22, -1.336],
    [0.083, -1.34],
    [0.352, -1.147],
    [0.786, -1.099],
  ],
  yh = [
    [-0.882, -0.608],
    [-0.901, 0.241],
    [-0.767, 0.414],
    [-0.865, 0.688],
    [-0.844, 1.021],
    [-0.391, 1.04],
    [-0.081, 1.151],
    [0.388, 0.944],
    [0.716, 0.643],
    [0.954, 0.25],
    [0.966, -0.308],
    [0.72, -0.697],
    [0.321, -0.912],
    [-0.24, -1.01],
    [-0.63, -0.875],
  ];
axialPlate(extensionHousing, xh, [yh, ...gh], 0.156, "al", -1.066);
axialPlate(axialPart(11, "Junta de extensión", "7086", 3.58, { page: 17 }), xh, [yh, ...gh], 0.044, "paper");
for (let [i, e] of extensionBolts) addRing(extensionHousing, 0.134, 0.071, 0.252, "bright", -1.01, i, e);
for (let i of [-0.28, 0.28, 2.53, -2.59])
  for (let [e, t, n, s] of [
    [-0.985, 1.172, -0.167, 0.806],
    [-0.167, 0.806, 1.054, 0.521],
  ]) {
    let r = addBox(
      extensionHousing,
      Math.hypot(e - n, t - s) + 0.019,
      0.111,
      0.085,
      "al",
      (e + n) / 2,
      (t + s) * 0.5 * Math.cos(i),
      (t + s) * 0.5 * Math.sin(i),
    );
    ((r.rotation.x = i), (r.rotation.z = Math.atan2(s - t, n - e)));
  }
for (let i of [-0.891, 0.891]) {
  (addRing(extensionHousing, 0.185, 0.084, 0.145, "al", -0.588, -1.206, i, 1),
    addBox(extensionHousing, 0.434, 0.147, 0.51, "al", -0.602, -1.208, i * 0.646));
  let e = addBox(extensionHousing, 0.376, 0.747, 0.136, "al", -0.605, -0.886, i * 0.78);
  e.rotation.x = i < 0 ? 0.438 : -0.438;
}
addBox(extensionHousing, 0.572, 0.126, 1.18, "al", -0.618, -1.207, 0);
addRing(extensionHousing, 0.243, 0.123, 0.315, "al", 0.455, 0.134, 0.535, 2);
for (let i = 0; i < 3; i++)
  addRing(extensionHousing, 0.116, 0.049, 0.248, "al", 0.336 + i * 0.242, -0.542, 0, 2);
// Cara de salida. La uña pivota sobre 7D071. El hueco entre dos dientes
// queda a +Z en la posición de referencia para que la punta pueda entrar.
const pawlPivot = [3.382, 0.537, 0.93];

let parkPawl = createPart(11, "Uña de estacionamiento", "7A441", pawlPivot, {
  dir: up,
  travel: "pawl",
  role: "park",
  page: 92,
});
axialPlate(
  parkPawl,
  [
    [0.128, 0.062],
    [0.094, 0.119],
    [-0.11, 0.134],
    [-0.46, 0.081],
    [-0.857, 0.078],
    [-1.07, 0.039],
    [-1.136, -0.052],
    [-1.063, -0.132],
    [-0.85, -0.098],
    [-0.636, -0.093],
    [-0.598, -0.218],
    [-0.481, -0.218],
    [-0.439, -0.105],
    [-0.14, -0.104],
    [-0.076, -0.135],
    [0.068, -0.128],
  ],
  [[0, 0, 0.077]],
  0.149,
  "steel",
);
addRing(createPart(11, "Perno de la uña", "7D071", pawlPivot, { dir: up }), 0.069, 0, 0.464, "bright", 0.086);
let pawlSpring = createPart(11, "Resorte de la uña", "7D070", pawlPivot, { dir: up });
addSpring(pawlSpring, 0.116, 0.105, 0.012, 4, "steel", 0.15);
addTube(
  pawlSpring,
  [
    [0.092, 0.105, 0],
    [0.089, 0.103, 0.108],
    [0.103, -0.245, 0.113],
    [0.102, -0.289, 0.104],
  ],
  0.013,
  "steel",
);
addTube(
  pawlSpring,
  [
    [0.207, 0.105, 0],
    [0.213, 0.167, -0.037],
    [0.148, 0.218, -0.045],
  ],
  0.013,
  "steel",
);
let parkingGear = axialPart(11, "Engrane de estacionamiento", "7M167", 3.382, {
  rot: "out",
  role: "park",
  page: 92,
});
addRing(parkingGear, 0.695, 0.581, 0.214, "steel");
teeth(parkingGear, parkTeeth, 0.69, 113.5 / 2 / mmPerUnit, 0.219, 0, "steel", 0.49, PI / 2 + PI / parkTeeth);
addRing(parkingGear, 0.59, 0.224, 0.109, "cast", -0.033);
addRing(parkingGear, 0.424, 0.224, 0.252, "steel");
addRing(parkingGear, 0.331, 0.223, 0.27, "bright");
teeth(parkingGear, 34, 0.207, 0.229, 0.266, 0, "steel", 0.45, PI / 34);
ringPart(11, "Arandela axial n.º 11", "7B368", 3.219, 0.461, 0.242, 0.039, "brass", { page: 15 });
// Eje escalonado 4×2. La nariz delantera entra en el estriado del
// porta de avance y pasa por dentro del solar común, que gira por separado.
const outputStart = 1.044,
  outputEnd = outputStart + 353 / mmPerUnit;
let outputShaft = axialPart(11, "Flecha de salida", "7060 · base", outputStart, {
  rot: "out",
  page: 92,
  dir: [1, 0, 0],
});
function journal(x1, x2, r, mat = "steel") {
  addRing(outputShaft, r, 0.035, x2 - x1, mat, (x2 + x1) / 2 - outputStart);
}
journal(outputStart, 1.269, 0.116);
teeth(outputShaft, 22, 0.114, 0.126, 0.202, 0.109, "bright");
journal(1.269, 2.493, 0.133, "bright");
journal(2.493, 2.62, 0.161);
journal(2.62, 3.138, 0.18);
teeth(outputShaft, 28, 0.178, 0.193, 0.224, 2.743 - outputStart, "bright");
journal(3.138, 3.562, 0.204);
teeth(outputShaft, 34, 0.203, 0.221, 0.283, 3.382 - outputStart, "bright");
journal(3.562, 3.994, 0.226, "bright");
journal(3.994, 4.371, 0.212);
teeth(outputShaft, 28, 0.21, 0.229, 0.339, 4.183 - outputStart, "steel");
journal(4.371, outputEnd - 57 / mmPerUnit, 0.209, "bright");
journal(outputEnd - 57 / mmPerUnit, outputEnd, 0.193);
teeth(outputShaft, 25, 0.192, 0.213, 57 / mmPerUnit, outputEnd - outputStart - 57 / 2 / mmPerUnit, "bright");
for (const x of [3.542, 3.959, 4.415, 5.173]) addTorus(outputShaft, 0.209, 0.009, "dark", x - outputStart);
ringPart(11, "Retenedor de salpicadura", "7L339", 3.587, 0.756, 0.235, 0.017, "steel");
let outputSnapRing = axialPart(11, "Seguro de flecha de salida", "E860527-S", 2.631, { rot: "out" });
addRing(outputSnapRing, 0.284, 0.197, 0.019, "dark", 0, 0, 0, 0, false, 56, 0.005, TAU - 0.184);
ringPart(11, "Rodamiento de salida", "7R205", 3.547, 0.48, 0.228, 0.059, "bright", { rot: "out" });

for (let [i, e, t, n] of [
  [-2.941, "ODS", "7M183", -1],
  [-1.34, "TSS", "7M101", 1],
  [3.357, "OSS", "7H103", 1],
]) {
  if (e === "TSS") {
    const sensor = createPart(12, "Sensor de velocidad TSS", t, [-1.559, 0.763, 0.618], {
      dir: [-1, 0, 0],
      page: 99,
      note: "El TSS va sujeto al soporte central y lee las ocho ventanas solidarias al portaplanetas de OD.",
    });
    addRing(sensor, 0.103, 0, 0.317, "rubber");
    addRing(sensor, 0.077, 0, 0.047, "steel", -0.154);
    addRing(sensor, 0.089, 0.04, 0.084, "al", 0.121, -0.173, 0);
    addBox(sensor, 0.058, 0.204, 0.147, "rubber", 0.122, -0.082, 0);
    addTube(
      sensor,
      [
        [0.012, 0, 0],
        [0.03, 0.131, 0.097],
        [0.018, 0.163, 0.155],
        [0.019, 0.121, 0.227],
      ],
      0.029,
      "rubber",
    );
    addTorus(
      createPart(12, "Sello de sensor TSS", "", [-1.617, 0.763, 0.618], { dir: [-1, 0, 0], page: 99 }),
      0.115,
      0.01,
      "green",
    );
    continue;
  }
  let s = createPart(12, "Sensor de velocidad " + e, t, [i, 1.429, 0.49 * n], { dir: up });
  addRing(s, 0.141, 0, 0.432, "rubber", 0, 0, 0, 1);
  let r = e === "OSS" ? -1 : 1;
  (addBox(s, 0.228, 0.188, 0.325, "rubber", r * 0.009, 0.24, 0.098),
    addBox(s, 0.214, 0.137, 0.026, "dark", r * 0.009, 0.24, 0.262));
  for (let a of [-1, 1]) addBox(s, 0.026, 0.082, 0.053, "brass", a * 0.044, 0.246, 0.265);
  (addRing(s, 0.107, 0.048, 0.065, "al", r * 0.234, 0.039, 0, 1),
    addBox(s, 0.097, 0.062, 0.152, "rubber", r * 0.151, 0.039, 0),
    addRing(s, 0.112, 0.025, 0.061, "dark", 0, -0.212, 0, 1),
    addRing(s, 0.188, 0, 0.066, "steel", 0, 0.039, 0, 1),
    addTorus(
      createPart(12, "Sello de sensor " + e, "", [i, 1.379, 0.49 * n], { dir: up }),
      0.157,
      0.014,
      "green",
      0,
      0,
      0,
      1,
    ));
}
let harnessConnector = createPart(12, "Conector del arnés · 16 vías", "7Z409", [1.723, 0.872, -1.302], {
  dir: [0, 0, -1],
});
addRing(harnessConnector, 0.303, 0.25, 0.627, "rubber", 0, 0, 0, 2);
addRing(harnessConnector, 0.25, 0, 0.077, "rubber", 0, 0, -0.135, 2);
for (let i of [-0.111, 0.023, 0.077]) addRing(harnessConnector, 0.324, 0.285, 0.047, "dark", 0, 0, i, 2);
for (let i of [-1, 1])
  (addBox(harnessConnector, 0.453, 0.043, 0.264, "rubber", 0, i * 0.196, -0.304),
    addBox(harnessConnector, 0.04, 0.395, 0.264, "rubber", i * 0.212, 0, -0.304));
addBox(harnessConnector, 0.135, 0.054, 0.176, "dark", 0, 0.211, -0.29);
for (let i = 0; i < 16; i++)
  addRing(
    harnessConnector,
    0.017,
    0,
    0.171,
    "brass",
    -0.135 + (i % 4) * 0.091,
    -0.135 + (i >> 2) * 0.091,
    -0.244,
    2,
    false,
    10,
  );
let selectorLever = createPart(12, "Palanca selectora exterior", "7A256", [0.562, -0.638, 1.931], {
  dir: [0, 0, 1],
});
addBox(selectorLever, 0.201, 0.828, 0.087, "steel", -0.14, -0.324, 0).rotation.z = -0.411;
addRing(selectorLever, 0.131, 0.058, 0.101, "gold", -0.306, -0.679, 0, 2);
addRing(selectorLever, 0.151, 0, 0.157, "bright", 0, 0, 0, 2, false, 6);
let rangeSensor = createPart(12, "Sensor de rango TR", "7F293", [0.562, -0.638, 1.573], { dir: [0, 0, 1] }),
  yy = [
    [-0.498, -0.091],
    [-0.518, 0.244],
    [-0.409, 0.427],
    [-0.158, 0.618],
    [0.403, 0.606],
    [0.588, 0.462],
    [0.613, 0.161],
    [0.398, 0.104],
    [0.32, -0.079],
    [0.219, -0.161],
    [0.151, -0.252],
    [-0.182, -0.251],
    [-0.288, -0.094],
  ];
axialPlate(rangeSensor, yy, [0.122], 0.245, "rubber", 0, 2);
addRing(rangeSensor, 0.239, 0.118, 0.315, "dark", 0, 0, 0, 2);
addRing(rangeSensor, 0.15, 0.088, 0.33, "paper", 0, 0, 0, 2);
for (let i of [-1, 1]) {
  let e = 0.363 * i,
    t = 0.078 * i;
  (addRing(rangeSensor, 0.132, 0.066, 0.272, "rubber", e, t, 0, 2),
    addRing(rangeSensor, 0.088, 0.059, 0.283, "bright", e, t, 0, 2));
  for (let n of [0, 1])
    addRing(rangeSensor, 0.036, 0.008, 0.278, "steel", i * (n ? 0.339 : 0.188), n ? 0.406 : -0.139, 0, 2);
}
addBox(rangeSensor, 0.221, 0.318, 0.262, "dark", 0.613, 0.357, 0);
addBox(rangeSensor, 0.119, 0.316, 0.287, "rubber", 0.747, 0.357, 0);
for (let i of [-1, 1]) addBox(rangeSensor, 0.041, 0.285, 0.028, "steel", 0.667, 0.353, i * 0.137);
let selectorShaft = createPart(12, "Eje del selector", "7A308", [0.562, -0.638, 1.54], { dir: [0, 0, 1] });
addRing(selectorShaft, 0.081, 0, 0.778, "bright", 0, 0, 0, 2);
let breather = createPart(12, "Respiradero", "7034", [1.023, 1.603, -0.354], { dir: up });
addRing(breather, 0.073, 0.032, 0.33, "steel", 0, 0, 0, 1);
addRing(breather, 0.132, 0, 0.083, "rubber", 0, 0.144, 0, 1);
// Carcasa 7005. Abertura inferior hacia el bloque de válvulas, pestaña
// mecanizada delantera y nervios de altura decreciente hacia la extensión.
let mainCase = axialPart(12, "Carcasa principal", "7005", 0, { outer: true, cut: true, dir: [0, 1, 0] });
const casting = revolve(
  mainCase,
  [
    [-3.574, 1.593],
    [-3.344, 1.579],
    [-3.31, 1.538],
    [-1.827, 1.48],
    [-1.527, 1.514],
    [-1.246, 1.514],
    [-1.152, 1.458],
    [0.16, 1.451],
    [0.244, 1.478],
    [1.08, 1.463],
    [1.773, 1.414],
    [2.852, 1.395],
    [3.222, 1.284],
    [3.483, 1.281],
    [3.483, 1.161],
    [2.85, 1.314],
    [-1.261, 1.324],
    [-1.472, 1.324],
    [-3.574, 1.364],
  ],
  "al",
  0,
  0,
  0,
  0,
  true,
  100,
  PI + 1.18,
);
casting.rotation.x = PI - 0.59;
// Cerrar las paredes laterales hasta el riel del cárter.
for (const side of [-1, 1]) {
  const section = [
    [-0.567, 1.351],
    [-0.78, 1.28],
    [-1.347, 1.7],
    [-1.35, 1.833],
    [-1.249, 1.805],
    [-1.062, 1.638],
    [-0.632, 1.423],
  ].map(([y, z]) => [y, side * z]);
  axialPlate(mainCase, section, [], 6.515, "cast", -0.037);
  for (const [x, lean] of [
    [-3.218, 0.21],
    [-2.278, -0.29],
    [-1.48, 0.19],
    [-1.164, 0],
    [-0.064, -0.21],
    [0.69, 0.24],
    [1.145, 0],
    [1.85, -0.32],
    [2.349, 0.18],
    [2.99, -0.18],
  ]) {
    const web = axialPlate(
      mainCase,
      [
        [-0.242, 1.442],
        [-0.88, 1.691],
        [-1.341, 1.82],
        [-1.341, 1.613],
        [-0.775, 1.287],
      ].map(([y, z]) => [y, z * side]),
      [],
      0.067,
      "al",
      x,
    );
    web.rotation.z = lean;
  }
  // Almas longitudinales con extremos biselados.
  for (const angle of [0.056, 0.62, 1.105, 1.526]) {
    const path = [
      [-3.54, 1.409],
      [-3.54, 1.644],
      [-3.24, 1.638],
      [2.656, 1.49],
      [3.285, 1.319],
      [3.285, 1.238],
      [2.628, 1.359],
      [0.075, 1.394],
    ];
    const web = axialPlate(mainCase, path, [], 0.065, "al", 0, 2, 0.009);
    web.rotation.x = angle * side;
  }
  for (const [x, y, z] of [
    [-3.036, 0.381, 1.695],
    [-2.533, -0.32, 1.8],
    [-1.573, 0.316, 1.718],
    [0.037, 0.194, 1.71],
    [1.284, -0.368, 1.674],
    [2.805, 0.041, 1.551],
  ]) {
    addRing(mainCase, 0.137, 0.058, z - 1.338, "cast", x, y, (side * (z + 1.338)) / 2, 2);
    addRing(mainCase, 0.144, 0.06, 0.046, "al", x, y, side * z, 2);
    for (const dir of [-1, 1]) {
      const rib = addBox(mainCase, 0.041, 0.352, 0.187, "al", x, y + dir * 0.169, side * (z - 0.223));
      rib.rotation.x = -dir * side * 0.601;
    }
  }
}
for (const [x, r] of [
  [-3.396, 1.611],
  [-1.625, 1.538],
  [-1.25, 1.558],
  [-0.112, 1.493],
  [0.962, 1.521],
  [1.858, 1.468],
  [2.551, 1.457],
  [2.895, 1.443],
  [3.329, 1.339],
]) {
  sector(mainCase, r - 0.104, r, -2.119, 2.119, 0.066, x, "al");
}
const recesses = Array.from({ length: 8 }, (_, j) => arcPoints(1.41, 1.587, (j * PI) / 4, 0.554));
axialPlate(mainCase, 1.651, [1.333, ...pumpHoles, ...recesses], 0.122, "al", -3.581);
addRing(mainCase, 1.652, 1.607, 0.043, "bright", -3.626);
addRing(mainCase, 1.39, 1.332, 0.149, "bright", -3.562);
for (const [y, z] of pumpHoles) addRing(mainCase, 0.142, 0.079, 0.242, "al", -3.49, y, z);
addRing(mainCase, 1.385, 1.319, 0.246, "cast", -1.361);
addRing(mainCase, 1.34, 1.259, 0.047, "al", -1.245);
// Apoyo fijo de la rueda libre trasera, alojamiento de la salida y brida de seis pasos.
addRing(mainCase, radioApoyo, 0.347, 0.352, "steel", 2.895,0,0,0,false,carasPista,0).userData.pista="fija";
axialPlate(
  mainCase,
  1.273,
  [0.256, ...Array.from({ length: 6 }, (_, j) => arcPoints(0.768, 1.151, (TAU * j) / 6, 0.721))],
  0.114,
  "cast",
  3.122,
);
mainCase.r.children.at(-1).userData.pista="brida";
addRing(mainCase, 0.491, 0.244, 0.077, "bright", 3.167).userData.pista="collar";
addRing(mainCase, 0.714, 0.481, 0.122, "al", 3.515);
axialPlate(mainCase, xh, [yh, ...gh], 0.142, "al", 3.491);
for (const [y, z] of extensionBolts) addRing(mainCase, 0.149, 0.077, 0.225, "al", 3.408, y, z);
for (const [x, z] of [
  [-2.941, -0.49],
  [3.357, 0.49],
]) {
  addRing(mainCase, 0.217, 0.155, 0.28, "al", x, 1.362, z, 1);
  addRing(mainCase, 0.173, 0.073, 0.224, "al", x + (x > 0 ? -0.232 : 0.232), 1.369, z, 1);
}
horizontalPlate(mainCase, panOutline, panHoles, 0.105, "al", -1.402, true, insetOutline(panOutline, 1.073));
for (const [x, z] of panBolts) addRing(mainCase, 0.119, 0.056, 0.221, "al", x, -1.329, z, 1);
for (const x of [-2.91, -0.747]) {
  addRing(mainCase, 0.509, 0.42, 0.569, "al", x, -0.61, 1.55, 2);
  addRing(mainCase, 0.536, 0.42, 0.087, "bright", x, -0.61, 1.817, 2);
  addRing(mainCase, 0.184, 0.092, 0.517, "al", x, -1.239, -1.244, 2);
  addRing(mainCase, 0.051, 0, x < -1 ? 0.675 : 0.516, "bright", x, -1.32, 0.872);
  for (const side of [-1, 1]) {
    addRing(mainCase, 0.108, 0.052, 0.121, "cast", x + 0.186 * side, -1.32, 0.872);
    addBox(mainCase, 0.074, 0.573, 0.245, "al", x + side * 0.362, -1.05, 1.578).rotation.z = side * 0.19;
  }
}
addRing(mainCase, 0.515, 0.451, 0.386, "al", rearServoX, -1.493, rearServoZ, 1);
for (const [x, z] of ch)
  addRing(mainCase, 0.123, 0.053, 0.348, "al", x + rearServoX, -1.521, z + rearServoZ, 1);

let parkingRod = createPart(
  12,
  "Varilla de accionamiento de estacionamiento",
  "7A232",
  [1.994, -0.818, 1.228],
  {
    page: 91,
    dir: [0, 0, 1],
    role: "park",
    travel: "rod",
  },
);
addTube(
  parkingRod,
  [
    [-1.413, 0, 0],
    [-1.261, 0, 0.126],
    [-0.57, 0, 0.128],
    [0.711, 0, 0.128],
    [0.932, 0, 0.09],
    [1.117, 0, 0],
    [1.306, 0, 0],
  ],
  0.036,
  "bright",
);
addRing(parkingRod, 0.097, 0.039, 0.157, "steel", 1.239);
addSpring(parkingRod, 0.254, 0.066, 0.011, 6, "steel", 1.021, 0, 0.05).rotateY(0.414);
let manualLever = createPart(12, "Palanca manual interior", "7A115", [0.563, -0.933, 1.205], {
  page: 12,
  dir: down,
});
axialPlate(
  manualLever,
  [
    [-0.241, 0.32],
    [-0.19, 0.461],
    [-0.012, 0.481],
    [0.107, 0.334],
    [0.056, 0.17],
    [0.122, -0.022],
    [0.017, -0.116],
    [-0.086, -0.056],
    [-0.161, 0.159],
  ],
  [
    [0, 0.281, 0.086],
    [0.01, 0.022, 0.039],
  ],
  0.087,
  "steel",
  0,
  2,
);
addRing(manualLever, 0.142, 0.084, 0.186, "steel", 0, 0.288, 0, 2);
let by = [
  [-0.428, -0.184],
  [-0.398, -0.086],
  [-0.306, -0.105],
  [-0.271, -0.026],
  [-0.193, -0.067],
  [-0.133, 0.01],
  [-0.082, -0.042],
  [0, 0.016],
  [0.071, -0.042],
  [0.142, 0.026],
  [0.191, -0.061],
  [0.284, -0.024],
  [0.294, -0.104],
  [0.393, -0.099],
  [0.406, -0.201],
  [0.324, -0.202],
  [0.129, -0.146],
  [-0.158, -0.139],
  [-0.34, -0.224],
];
axialPlate(manualLever, by, [[0, -0.083, 0.019]], 0.082, "bright", -0.05, 2);
addTube(
  parkingRod,
  [
    [-1.419, 0, 0],
    [-1.433, -0.062, -0.012],
    [-1.421, -0.11, -0.02],
    [-1.42, -0.13, -0.038],
  ],
  0.042,
  "steel",
);
addRing(
  createPart(12, "Sello de palanca de mando", "7B498", [0.562, -0.638, 1.353], { dir: [0, 0, 1] }),
  0.169,
  0.088,
  0.098,
  "rubber",
  0,
  0,
  0,
  2,
);
for (let i of [-1, 1])
  addBolt(
    12,
    "Tornillo de sensor TR " + (i < 0 ? "A" : "B"),
    "N806933-S100",
    [0.562 + i * 0.363, -0.638 + i * 0.078, 1.738],
    2,
    1,
    0.083,
    25 / mmPerUnit,
  );
for (let [i, e] of [-2.042, 1.984].entries()) {
  let t = createPart(12, "Tapón de prueba de presión " + (i + 1), "E450102-S80", [e, -0.323, 1.554], {
    dir: [0, 0, 1],
  });
  (addRing(t, 0.129, 0.056, 0.106, "steel", 0, 0, 0, 2, false, 6),
    addRing(mainCase, 0.188, 0.078, 0.212, "al", e, -0.323, 1.43, 2));
}
let connectorSeal = createPart(12, "Sello del conector de 16 vías", "W703015-S300", [1.723, 0.872, -1.162], {
  dir: [0, 0, -1],
});
addTorus(connectorSeal, 0.327, 0.021, "rubber", 0, 0, 0, 2);

// Aplicar los alojamientos de src/alojamientos.js antes de agrupar los detalles por material.
// Las mallas sustituyen únicamente los detalles que reciben una operación de corte.
if (!window.rawStock) {
  for (const part of allParts) {
    if (!Object.hasOwn(seats, part.n)) continue;
    const [count, edits] = seats[part.n];
    const original = [...part.r.children];
    if (count !== original.length) throw Error("Regenerar alojamientos de " + part.n);
    for (const [key, record] of Object.entries(edits)) {
      const mesh = original[+key];
      if (!record) {
        part.r.remove(mesh);
        continue;
      }
      const bin = Uint8Array.from(atob(record), (s) => s.charCodeAt(0)).buffer;
      const n = new DataView(bin).getUint32(0, true);
      const geo = new BufferGeometry();
      geo.setAttribute("position", new Float32BufferAttribute(new Float32Array(bin, 4, 3 * n), 3));
      geo.setIndex(Array.from(new Uint16Array(bin, 4 + 12 * n)));
      mesh.geometry = geo.toNonIndexed();
      mesh.geometry.computeVertexNormals();
      mesh.geometry.setAttribute(
        "uv",
        new Float32BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count * 2), 2),
      );
      mesh.position.set(0, 0, 0);
      mesh.rotation.set(0, 0, 0);
      mesh.scale.setScalar(1);
    }
  }
}

for (let i of allParts) {
  let e = new Map();
  for (let t of i.r.children) (e.has(t.material) || e.set(t.material, []), e.get(t.material).push(t));
  for (let [t, n] of e)
    if (!window.rawShapes && n.length >= 3) {
      let s = n.every((a) => a.geometry.index),
        r = mergeGeometries(
          n.map(
            (a) => (
              a.updateMatrix(),
              (!s && a.geometry.index ? a.geometry.toNonIndexed() : a.geometry.clone()).applyMatrix4(a.matrix)
            ),
          ),
        );
      if (r) {
        i.r.remove(...n);
        let a = new Mesh(r, t);
        ((a.userData.i = i.id), (a.name = "Detalle_" + i.id), i.r.add(a));
      }
    }
}
const indicators = [];
for (const part of allParts)
  if (part.train) {
    const key = part.train.key;
    const type = part.rot.slice(1);
    const markRadius = {
      s: 0.196,
      c: key === "b" ? 0.739 : 0.335,
      r: key === "o" ? 0.787 : 0.632,
      p: key === "o" ? 0.166 : 0.108,
    }[type];
    const color = { s: 0xffac47, c: 0x4bffdf, r: 0x66aaff, p: 0xff7455 }[type];
    const material = makeMaterial("dark");
    material.emissive.setHex(color);
    material.emissiveIntensity = 1.52;
    material.depthTest = false;
    const marker = new Mesh(new SphereGeometry(type === "p" ? 0.016 : 0.028, 12, 8), material);
    marker.renderOrder = 8;
    marker.visible = false;
    marker.position.set(type === "c" ? 0.285 : 0.192, markRadius, 0);
    if (!window.rawShapes) part.r.add(marker);
    indicators.push(marker);
  }
// Conservar la numeración que utiliza el informe de inspección.
const assembly = allParts.filter((i) => !i.tool),
  assemblyOrder = [1, 10, 8, 9, 7, 2, 11, 3, 4, 5, 6, 12],
  inventory = assemblyOrder.flatMap((i) => assembly.filter((e) => e.s === i));
inventory.forEach((i, e) => (i.number = String(e + 1).padStart(3, "0")));

// La cubierta y su cubo mueven el engrane impulsor de la bomba.
for (const part of allParts)
  if (
    (part.s === 1 && part !== turbine && part !== inputShaft && part !== lockup && part.rot === "in") ||
    part === pumpDriveGear
  )
    part.rot = "engine";

for (let i of allParts)
  ((i.bounds = new Box3().setFromObject(i.g)),
    (i.size = i.bounds.getSize(vec3())),
    (i.local = i.bounds.clone().translate(i.b.clone().negate())),
    (i.offset = vec3()),
    (i.target = i.b.clone()),
    (i.init = true));

function explodedOffsets(i, e) {
  let t = new Map();
  for (let n of e) {
    let { x: s, y: r, z: a } = n.b,
      o = vec3();
    if (!i)
      ((o.x = s * 1.05),
        n.s === 10 && (o.y = -4.8 + (r + 2) * 1.7),
        n.s === 9 && (o.y = -2.32 + (r + 1.6) * 2.5),
        n.s === 8 && (o.y = -1.65 + (r + 1.65) * 4),
        n.s === 7 && (n.travel === "band" ? (o.y = 2.9) : (o.z = a * 1.91)),
        n.s === 6 && n.role === "low" && (o.y = 2.8),
        n.s === 12 && (n.outer ? (o.y = 4.38) : o.addScaledVector(n.dir, 2.02)),
        n.s === 2 && n.outer && (o.y = 3.4),
        n.s === 11 && n.outer && (o.y = 2.4),
        n === outputShaft && (o.x = 5.88),
        n.s === 1 && n === flexplate && (o.x -= 1.14),
        n.s === 10 && n.fast && (o.y = -6.73));
    else if (i === 7)
      ((o.z = a > 0 ? (a - 0.95) * 4.8 : a * 1.78),
        n.travel === "band" && (o.y = 2.18),
        n.n.startsWith("Seguro") && (o.z += 0.6),
        n.n.startsWith("Sello") && (o.z -= 0.29),
        n.n.startsWith("Puntal") && (o.y = -1.22));
    else if (i === 8) {
      let l = n.fast
        ? -2.12
        : n === rearServoCover
          ? -1.54
          : n === rearServoGasket
            ? -0.99
            : n === rearServoPiston
              ? -0.247
              : n.n.includes("363C")
                ? -0.618
                : 0.5;
      o.y = l + 0.8;
    } else if (i === 9 || i === 10)
      i === 9
        ? ((o.y = n.fast
            ? -2.99
            : n === valveBody
              ? 0
              : n.n.includes("Canica")
                ? 1.31
                : n.n.includes("Pasador")
                  ? 0.717
                  : n.n.includes("Junta")
                    ? r < -1.4
                      ? 1.83
                      : 2.65
                    : n.n.includes("Placa")
                      ? 2.25
                      : n.n.includes("Abrazadera")
                        ? -1.85
                        : n.n.includes("Solenoide")
                          ? -1.12
                          : -0.639),
          n.dir.x &&
            (o.x =
              (0.64 + (n.n.startsWith("Tapón") ? 2.34 : n.n.startsWith("Resorte") ? 1.72 : 0.15)) * n.dir.x),
          n.dir.z && (o.z = (n.n.startsWith("Sello") ? 0.587 : 1.151) * n.dir.z))
        : (o.y = n.fast
            ? -2.07
            : n === oilPan
              ? -1.04
              : n === panGasket
                ? 1.47
                : n === oilFilter
                  ? 0.331
                  : n.n.includes("Imán")
                    ? -0.338
                    : 0.758 + (r + 1.91) * 3);
    else if (i === 12) n.outer || o.addScaledVector(n.dir, 1.35 + Math.abs(r) + Math.abs(a));
    else {
      let l = { 1: 2.45, 2: 3.23, 3: 2.42, 4: 2.49, 5: 4.15, 6: 2.96, 11: 1.25 }[i],
        c = { 1: -5.31, 2: -3.704, 3: -2.38, 4: -0.17, 5: 1.44, 6: 2.49, 11: 4.16 }[i];
      ((o.x = (s - c) * l),
        n.orbit && ((o.y = r * 1.39), (o.z = a * 1.39)),
        n.bank && ((o.y = r * 0.74), (o.z = a * 0.74)),
        n.n.includes("Sello") && (o.x -= 0.123),
        n === sunShell && (o.y = 2.85),
        n.travel === "band" && (o.y = 2.93),
        n.n.includes("solar") && (o.x -= 1.19),
        n.n.includes("Corona") && (o.x += 1.23),
        (n.n.includes("Tambor") || n.n.includes("Cilindro")) && (o.y = 2.653),
        n === extensionHousing && (o.y = 2.5),
        n === outputShaft && (o.x = 5.61),
        n.fast && (o.x += n.dir.x * 0.54),
        n.s === 11 && n.dir.y && (o.y = 1.37));
    }
    t.set(n, o);
  }
  return t;
}
let fullOffsets = explodedOffsets(0, inventory);

function applyPose(angles, oil, trainsOnly) {
  for (const part of allParts) {
    if (!part.g.visible) continue;
    const orbit = orbitOf(part);
    part.g.position.copy(part.b);
    if (orbit) part.g.position.applyAxisAngle(axisX, angles[orbit] || 0);
    part.r.rotation.x = angles[part.rot] || 0;
    if (part.travel) {
      const { angle, position, scale } = actuator(part, spoolFraction(part, oil));
      part.r.rotation.x += angle;
      part.r.position.fromArray(position);
      part.r.scale.fromArray(scale);
    }
    if (trainsOnly && part.train) {
      part.g.position.x -= part.train.x;
      part.g.position.applyAxisAngle(axisY, -PI / 2);
      part.g.position.x += part.train.at;
    }
  }
}

export {
  applyPose,
  assembly,
  explodedOffsets,
  extensionHousing,
  flexplate,
  fullOffsets,
  impeller,
  indicators,
  inventory,
  lowDrum,
  parkPawl,
  pumpBody,
  valveBody,
};
