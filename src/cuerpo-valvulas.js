import {
  addBolt,
  addBox,
  addMappedBolt,
  addRing,
  addSphere,
  addSpring,
  addTorus,
  addTube,
  addWeb,
  axialPlate,
  createPart,
  horizontalPlate,
} from "./geometria.js";
import {
  solenoidPositions,
  surfacePaths,
  valveDisplay,
  boltPositions,
  checkBallPositions,
  fromBoltPlan,
  mmPerUnit,
  valveOutline,
  valveRows,
} from "./datos.js";

// Geometría ilustrativa de R5. Recorridos y cotas hidráulicas sin verificar.

function valveLocation(i, e, t, n) {
  let s = n === 1 ? (e + i) * 0.5 + 0.032 : i,
    r = n === 1 ? e : (e + i) * 0.5 - 0.032,
    a = [[s, r]];
  for (let c of [
    ...boltPositions.filter((h) => h.index <= 23 || h.index === 28),
    { x: 0.196, z: -0.237 },
    { x: -2.411, z: 0.274 },
  ]) {
    let h = Math.abs(c.z - t);
    if (h >= 0.27) continue;
    let u = Math.sqrt(0.27 ** 2 - h ** 2) + (c.index ? 0.04 : 0.112);
    a = a
      .flatMap(([d, f]) => [
        [d, Math.min(c.x - u, f)],
        [Math.max(c.x + u, d), f],
      ])
      .filter(([d, f]) => f - d > 0.28);
  }
  if (!a.length && n === 1 && t === 0.917) return { x: 0.95, length: 0.371, z: t };
  let [o, l] = a.sort(([c, h], [u, d]) => d - u - (h - c))[0];
  return { x: n === 1 ? l : o, length: Math.min(2.18, l - o), z: t };
}

function buildValveBody({ down, up, rearServoX, rearServoZ, coverBolts }) {
  let valvePart = (i, e, t, n, s, r = {}) => createPart(9, i, e, [t, n, s], { dir: down, page: 53, ...r }),
    boltHoles = boltPositions.filter((i) => i.index < 24 || i.index === 28).map((i) => [i.x, i.z, 0.049]),
    boltHeadY = (i) => -1.797 - (i - 30) / mmPerUnit;
  for (let i of boltPositions.slice(0, 23)) addMappedBolt(i, 9, boltHeadY(i.mm), 39);
  let detentBolt = boltPositions[12],
    detentSpring = valvePart("Resorte de detente manual", "7E332", detentBolt.x, -1.78, detentBolt.z, {
      page: 12,
    });
  axialPlate(
    detentSpring,
    [
      [-0.476, -0.103],
      [-0.353, -0.103],
      [-0.247, -0.063],
      [-0.137, -0.063],
      [-0.073, -0.101],
      [0.285, -0.101],
      [0.285, -0.041],
      [0.19, -0.041],
      [0.19, 0.04],
      [0.285, 0.04],
      [0.285, 0.101],
      [-0.084, 0.101],
      [-0.147, 0.066],
      [-0.237, 0.066],
      [-0.313, 0.106],
      [-0.476, 0.106],
    ],
    [
      [0, 0, 0.052],
      [
        [-0.433, -0.055],
        [-0.356, -0.055],
        [-0.316, 0],
        [-0.356, 0.054],
        [-0.433, 0.054],
      ],
    ],
    0.028,
    "bright",
    0,
    1,
  );
  addRing(detentSpring, 0.074, 0, 0.139, "steel", -0.454, -0.034, 0, 2);
  let clampPositions = [
    [-1.429, 1.131],
    [0.904, -1.278],
  ];
  for (let i = 0; i < 2; i++) {
    let [e, t] = clampPositions[i];
    addBolt(
      9,
      "Tornillo de abrazadera " + (i + 1),
      "E800155-S",
      [e, -2.06, t],
      1,
      -1,
      0.077,
      12 / mmPerUnit,
      { page: 53 },
    );
    let n = valvePart("Abrazadera de solenoides " + (i + 1), "7L491", e, -2.04, t);
    addBox(n, i ? 1.012 : 1.94, 0.053, 0.082, "bright");
    for (let s of [-1, 1]) addBox(n, 0.061, 0.118, 0.095, "steel", s * (i ? 0.466 : 0.935), 0.059, 0);
  }

  for (let [i, e, t, n] of solenoidPositions) {
    let [s] = fromBoltPlan(e, t),
      r = n * 1.384,
      a = i === "EPC",
      o = i === "TCC" ? "TCC" : a ? "EPC" : i + " · SS" + "ABCD"[Number(i.at(-1)) - 1],
      l = valvePart("Solenoide " + o, i === "TCC" ? "7G136" : a ? "7G383" : "7G484", s, -1.713, r, {
        dir: [0, 0, n],
        role: i,
        page: 54,
        note: "Ubicación indicada en la figura de control principal de Sonnax. Comprueba conectores, soporte y versión de la placa.",
      }),
      c = a ? 0.202 : i === "TCC" ? 0.186 : 0.163;
    if (
      (addRing(l, c, 0, 0.418, a || i === "TCC" ? "steel" : "rubber", 0, 0, 0, 2),
      addRing(l, c + 0.009, 0.111, 0.125, "rubber", 0, 0, n * 0.173, 2),
      addRing(l, c + 0.015, 0, 0.037, "bright", 0, 0, -n * 0.164, 2),
      addRing(l, 0.078, 0.039, 0.369, a || i === "TCC" ? "bright" : "dark", 0, 0, -n * 0.369, 2),
      addRing(l, c * 0.73, 0.069, 0.093, "bright", 0, 0, -n * 0.216, 2),
      addRing(l, 0.107, 0.045, 0.056, "steel", 0, 0, -n * 0.408, 2),
      i === "TCC")
    )
      for (let h of [-1, 1]) addBox(l, 0.168, 0.027, 0.043, "steel", 0.246, h * 0.061, -n * 0.185);
    if (a || i === "TCC")
      for (let h of [0.351, 0.461]) addRing(l, 0.098, 0.076, 0.023, "red", 0, 0, -n * h, 2);
    for (let h of [-1, 1]) addBox(l, 0.038, 0.15, 0.132, "rubber", h * 0.128, 0, n * 0.257);
    addBox(l, 0.168, 0.148, 0.155, "rubber", 0, -0.062, n * 0.265);
    for (let h of [-1, 1]) addBox(l, 0.024, 0.046, 0.106, "brass", h * 0.042, -0.062, n * 0.329);
    for (let h = 0; h < 2; h++) {
      let u = valvePart(
        "Sello " + (h ? "chico" : "grande") + " · " + i,
        a || i === "TCC" ? "" : h ? "W702951-S300" : "W702949-S300",
        s,
        -1.713,
        r - n * (h ? 0.49 : 0.315),
        { dir: [0, 0, n], page: 13 },
      );
      addTorus(u, 0.098 - h * 0.006, 0.011, "rubber", 0, 0, 0, 2);
    }
  }
  let bodyY = -1.665,
    valveBody = valvePart("Cuerpo hidráulico", "7A100", 0, bodyY, 0, { cut: true }),
    bodyOutline = valveOutline.slice(0, 18).concat(
      [
        [3.09, -1.44],
        [3.017, -1.649],
        [1.624, -1.649],
      ],
      valveOutline.slice(23),
    ),
    servoOpening = [rearServoX, rearServoZ, 0.571],
    plateHoles = [
      [132, 88],
      [153, 96],
      [164, 103],
      [181, 97],
      [198, 82],
      [200, 92],
      [204, 107],
      [219, 111],
      [238, 84],
      [246, 94],
      [257, 109],
      [272, 115],
      [278, 103],
      [290, 92],
      [299, 107],
      [308, 84],
      [151, 119],
      [161, 132],
      [173, 143],
      [187, 120],
      [195, 133],
      [203, 127],
      [210, 124],
      [219, 130],
      [238, 133],
      [263, 124],
      [277, 132],
      [290, 151],
      [311, 154],
      [345, 148],
      [154, 167],
      [169, 162],
      [170, 177],
      [193, 164],
      [202, 170],
      [220, 163],
      [242, 180],
      [254, 161],
      [268, 157],
      [297, 165],
      [309, 181],
      [335, 173],
      [346, 175],
      [358, 189],
      [174, 195],
      [198, 185],
      [211, 194],
      [261, 189],
      [282, 186],
      [314, 201],
      [321, 215],
      [347, 204],
      [364, 184],
    ]
      .map(([i, e]) => [(i - 250) * 0.02229, (e - 148) * 0.01865, 0.022])
      .filter(
        ([i, e]) =>
          boltHoles.every(([t, n]) => Math.hypot(i - t, e - n) > 0.113) &&
          checkBallPositions.every(([t, n]) => Math.hypot(i - t, e - n) > 0.093) &&
          Math.hypot(i - rearServoX, e - rearServoZ) > 0.623 &&
          !(i > 1.255 && i < 1.94 && e > 0.77),
      ),
    coverHoles = coverBolts.map((i) => [i.x, i.z, 0.05]),
    bodyHoles = [...boltHoles, servoOpening, ...coverHoles];
  horizontalPlate(valveBody, bodyOutline, bodyHoles, 0.204, "al");
  addRing(valveBody, 0.651, 0.572, 0.169, "al", rearServoX, -0.092, rearServoZ, 1);
  for (let [i, e, t, n] of [
    [337, 285, 398, 359],
    [418, 275, 486, 357],
    [510, 291, 591, 375],
    [518, 401, 608, 355],
    [546, 293, 625, 349],
    [346, 393, 411, 465],
    [410, 345, 486, 280],
    [499, 361, 545, 289],
    [511, 409, 586, 308],
  ]) {
    let s = fromBoltPlan(i, e),
      r = fromBoltPlan(t, n);
    for (let a = 0; a < 12; a++) {
      let o = (h) => s.map((u, d) => u + ((r[d] - u) * h) / 12),
        [l, c] = o(a + 0.5);
      boltHoles.every(([h, u]) => Math.hypot(h - l, u - c) > 0.162) &&
        addWeb(valveBody, ...o(a), ...o(a + 1), -0.17, 0.051, 0.152, "al");
    }
  }
  for (let i of boltPositions.slice(0, 23)) {
    let e = bodyY - boltHeadY(i.mm);
    (addRing(valveBody, 0.133, 0.05, e, "al", i.x, -e * 0.5, i.z, 1),
      addRing(valveBody, 0.118, 0.058, 0.016, "bright", i.x, -e + 0.006, i.z, 1));
  }

  for (let [i, [e, t, n]] of valveRows.entries()) {
    let s = boltHoles
        .filter(([a, o]) => Math.abs(o - n) < 0.18)
        .map((a) => a[0])
        .sort((a, o) => a - o),
      r = e;
    for (let a of [...s, t + 0.16]) {
      let o = Math.min(t, a - 0.16);
      (o - r > 0.058 && addWeb(valveBody, r, n, o, n, -0.149, 0.064, 0.101, "steel"),
        (r = Math.max(r, a + 0.16)));
    }
    for (let a of [-1, 1]) {
      const indice=i * 2 + (a === 1 ? 1 : 0);
      const { name: o, branch } = valveDisplay[indice];
      const carrete=["principal","refuerzo","acople","v23","modAvance","v34","kd43","retencion",
        "temporizadora","td43","modReversa","manual","modTCC","limiteEPC","regTCC","v12_45",
        "alivioCC","regSol"][indice];
      let l = bodyY - 0.248,
        { x: c, length: h } = valveLocation(e, t, n, a),
        u = [a, 0, 0];
      addRing(valveBody, 0.143, 0.101, h + 0.023, "al", c - (a * h) / 2, -0.248, n);
      for (let _ of [0.04, 0.36, 0.91])
        addRing(valveBody, 0.152, 0.103, 0.053, "steel", c - a * _ * h, -0.248, n);
      addBox(valveBody, h, 0.129, 0.246, "al", c - (a * h) / 2, -0.105, n);
      let d = valvePart("Tapón · " + o, "", c, l, n, { dir: u });
      if (
        (addRing(d, 0.105, 0, 0.079, "steel"),
        addRing(d, 0.108, 0.095, 0.012, "dark", -0.017 * a),
        addRing(d, 0.108, 0.095, 0.011, "dark", 0.017 * a),
        addRing(d, 0.088, 0.035, 0.038, "dark", a * 0.042),
        i < 3)
      ) {
        let _ = valvePart("Pasador en L · " + o, "7E355", c - a * 0.057, l, n, {
          dir: up,
          note: "Retenedor de tapón representativo de la familia. Verifica la forma y la ranura en el plano de tu versión.",
        });
        addTube(
          _,
          [
            [0, -0.122, 0],
            [0, 0.08, 0],
            [0, i === 0 && a < 0 ? 0.082 : 0.122, 0],
            [-a * 0.011, i === 0 && a < 0 ? 0.082 : 0.143, 0],
            [-a * 0.031, i === 0 && a < 0 ? 0.081 : 0.15, 0],
            [-a * 0.06, i === 0 && a < 0 ? 0.079 : 0.15, 0],
          ],
          0.007,
          "steel",
        );
      }
      // Alojamiento del muelle entre el tapón y el primer escalón del carrete.
      // El movimiento representa la rama comandada, no una carrera calibrada.

      const seat = i < 3 ? 0.084 : 0.052;
      const shoulder = 0.4165 * h - 0.009;
      const length = shoulder - seat;
      const stroke = Math.min(0.017, length * 0.17);
      const spring =
        o === "manual"
          ? null
          : valvePart("Resorte · " + o, "", c - (a * (seat + shoulder)) / 2, l, n, {
              dir: u,
              travel: "valveSpring",
              stroke: a * stroke,
              compression: stroke / length,
              branch,carrete,
              note: "El resorte se apoya entre el tapón y el carrete. El desplazamiento de estudio conserva el asiento del extremo fijo.",
            });
      const f = valvePart("Válvula " + o, "", c - a * 0.68 * h, l, n, {
        dir: u,
        travel: "spool",
        stroke: a * stroke,
        branch,carrete,
        note: "Carrete de estudio. El desplazamiento indica la función hidráulica asociada. La carrera y los pasos internos requieren el plano de la variante.",
      });
      if (o !== "manual") {
        if (i < 3) {
          addRing(d, 0.071, 0, 0.013, "steel", -a * (seat - 0.0065));
          for (const sign of [-1, 1]) addBox(d, 0.043, 0.043, 0.023, "steel", -a * 0.053, 0, sign * 0.054);
        } else addRing(d, 0.078, 0, 0.023, "steel", -a * (seat - 0.0115));
        addRing(f, 0.079, 0, 0.014, "bright", a * (0.68 * h - shoulder - 0.007));
        const turns = Math.max(3, Math.min(9, Math.floor(length / 0.032)));
        const coil = addSpring(
          spring,
          length,
          0.057,
          Math.min(0.009, (length / (turns + 1)) * 0.31),
          turns,
          "gold",
        );
        coil.geometry.computeBoundingBox();
        const { min, max } = coil.geometry.boundingBox;
        coil.scale.x = length / (max.x - min.x);
        coil.position.x = -(max.x + min.x) * 0.5 * coil.scale.x;
      }
      addRing(f, 0.041, 0, h * 0.527, "bright");
      let g = o.includes("refuerzo")
        ? [-0.214, -0.102, 0.179]
        : o === "manual"
          ? [-0.19, -0.064, 0.074, 0.209]
          : o.includes("moduladora")
            ? [-0.21, -0.14, 0.04, 0.208]
            : [-0.21, -0.07, 0.109, 0.21];
      for (let [_, m] of g.entries())
        (addRing(
          f,
          _ === 0 ? 0.087 : 0.094,
          0.019,
          Math.min(0.087, h * (_ === 1 ? 0.061 : 0.087)),
          "steel",
          m * h,
        ),
          h > 0.77 && addRing(f, 0.0945, 0.087, 0.006, "dark", m * h + 0.008));
    }
  }

  for (let i of surfacePaths)
    for (let e = 1; e < i.length; e++)
      addWeb(valveBody, ...fromBoltPlan(...i[e - 1]), ...fromBoltPlan(...i[e]), 0.131, 0.03, 0.059, "bright");
  for (let [i, [e, t]] of checkBallPositions.entries()) {
    addRing(valveBody, 0.112, 0.079, 0.052, "dark", e, 0.127, t, 1);
    let n = valvePart("Canica de retención " + (i + 1), "7E195", e, -1.494, t, {
      dir: up,
      page: 58,
      checkIndex: i + 1,
      note: "Una de cuatro canicas en el dibujo de ATSG. Posición aproximada sobre la cara de la placa. Comprueba el asiento físico con las páginas 57–58.",
    });
    addSphere(n, 0.062, "yellow");
  }
  for (let [i, e] of ["Junta del separador", "Placa separadora", "Junta hacia la carcasa"].entries()) {
    let t = valvePart(e, ["7D100", "7A008", "7C155"][i], 0, -1.418 + i * 0.021, 0, {
      dir: up,
      cut: true,
      page: 13,
    });
    horizontalPlate(
      t,
      bodyOutline,
      [...bodyHoles, ...(i === 1 ? plateHoles : []), ...checkBallPositions.map(([n, s]) => [n, s, 0.028])],
      i === 1 ? 0.025 : 0.014,
      i === 1 ? "steel" : "paper",
    );
  }
  return valveBody;
}

export { buildValveBody };
