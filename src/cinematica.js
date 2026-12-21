import { TAU, parkTeeth, trains } from "./datos.js";

// Ecuación de Willis. El porta delantero y la corona trasera comparten la salida.
// Velocidades firmadas en vueltas por vuelta de la turbina.
function speedsForGear(gear) {
  const od = gear === "2" || gear === "5";
  const h = od ? 1 + trains.o.sun / trains.o.ring : 1;
  const f = trains.f.ring / trains.f.sun;
  const b = trains.b.ring / trains.b.sun;
  let out = 0,
    common = 0,
    forward = 0,
    rear = 0;
  switch (gear) {
    case "R":
      common = h;
      out = -common / b;
      forward = out + (out - common) / f;
      break;
    case "1":
    case "2":
      forward = h;
      out = (forward * f) / (f + 1 + b);
      common = -b * out;
      break;
    case "3":
      forward = h;
      out = (forward * f) / (f + 1);
      rear = (b * out) / (b + 1);
      break;
    case "4":
    case "5":
      out = common = forward = rear = h;
      break;
  }
  const speeds = {
    in: 1,
    engine: 1,
    pump: 24 / 30,
    h,
    out,
    os: od ? 0 : 1,
    oc: 1,
    or: h,
    fs: common,
    fc: out,
    fr: forward,
    bs: common,
    bc: rear,
    br: out,
  };
  for (const [key, train] of Object.entries(trains)) {
    const carrier = speeds[key + "c"];
    speeds[key + "p"] = carrier + ((carrier - speeds[key + "s"]) * train.sun) / train.planet;
  }
  return speeds;
}

// La simulación y el GLB utilizan las mismas carreras y los mismos pivotes.
function actuator(part, applied) {
  const scale = [1, 1, 1],
    position = [0, 0, 0];
  let angle = 0;
  if (part.travel === "pawl" && !applied) angle = -0.211;
  if (applied)
    switch (part.travel) {
      case "spool":
        position[0] = part.stroke;
        break;
      case "valveSpring":
        scale[0] = 1 - part.compression;
        position[0] = part.stroke / 2;
        break;
      case "band":
        scale[1] = scale[2] = part.appliedScale;
        break;
      case "side":
        position[2] = -0.061;
        break;
      case "sideSpring":
        position[2] = -0.0305;
        scale[2] = 1 - 0.061 / 0.259;
        break;
      case "lever":
        angle = -0.083;
        break;
      case "strut":
        position[2] = -0.011;
        break;
      case "rear":
        position[1] = 0.021;
        break;
      case "spring":
        position[0] = 0.009;
        scale[0] = 0.75;
        break;
      case "clutch":
        position[0] = 0.018;
        break;
      case "pack":
        position[0] = part.stroke;
        break;
      case "rod":
        position[0] = 0.162;
        break;
    }
  const fraction = Number(applied);
  if (part.travel === "lockup") position[0] = -0.009;
  if (part.travel !== "pawl") {
    for (let axis = 0; axis < 3; axis++) {
      position[axis] *= fraction;
      scale[axis] = 1 + (scale[axis] - 1) * fraction;
    }
    angle *= fraction;
  }
  return { scale, position, angle };
}
function orbitOf(part) {
  return part.orbit || (part.bank || part.fast || part.ref === "379299-S2" ? part.rot : null);
}

function advance(angles, ratios, delta) {
  for (const key in ratios) angles[key] = (angles[key] || 0) + delta * ratios[key];
}

function indexParking(angles, ratios) {
  // Indexar la salida al hueco más próximo sin perder la fase de los planetarios.
  if (angles.out) {
    const step = TAU / parkTeeth;
    const correction = Math.round(angles.out / step) * step - angles.out;
    if (ratios.out) advance(angles, ratios, correction / ratios.out);
    else
      for (const key of ["out", "fc", "br", "fs", "bs", "fp", "bp", "fr", "bc"])
        angles[key] = (angles[key] || 0) + correction;
  }
}

function integrateAngles(angles, ratios, oil, seconds, speed) {
  const rate = (TAU / 60) * seconds * speed;
  const input = oil.power ? oil.turbine : 0;
  advance(angles, ratios, input * rate);
  angles.engine += (oil.engine - input) * rate;
  angles.pump += ((oil.engine - input) * rate * 24) / 30;
}

export { actuator, indexParking, integrateAngles, orbitOf, speedsForGear };
