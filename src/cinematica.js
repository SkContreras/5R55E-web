import { TAU, parkTeeth } from "./datos.js";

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

function integrateAngles(angles, rpm, seconds, speed) {
  advance(angles, rpm, (TAU / 60) * seconds * speed);
}

export { actuator, indexParking, integrateAngles, orbitOf };
