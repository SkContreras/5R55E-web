import { PI, TAU } from "./datos.js";

// Perfil transversal de evolvente, con holgura visual y raíz simplificada.
export function toothProfile(count, pitch, internal, shift) {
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
