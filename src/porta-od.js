// Cotas estimadas heredadas del 267. Ford identifica el estacado, pero
// no publica la sección de los extremos. Modelo equivalente de dos topes.
export const ejeOD = Object.freeze({
  radio: 0.075, largo: 0.54, apoyo: 0.232, espesor: 0.056,
  margenTaladro: 0.004, resalte: 0.008,
});
export const caraOD = ejeOD.apoyo + ejeOD.espesor / 2;
export const vueloOD = ejeOD.largo / 2 - caraOD;
// Conservación del volumen para secciones poligonales semejantes.
export function extremoOD(fraccion) {
  const radio = ejeOD.radio + fraccion * ejeOD.resalte;
  return { radio, alto: vueloOD * (ejeOD.radio / radio) ** 2 };
}

// ExtrudeGeometry expande el material al biselar, incluso dentro de un
// taladro. Restituir sólo su pared recta, sobre la circunferencia de diseño.
// Las dos caras exteriores y el resto de los contornos no se desplazan.
export function taladrosOD(geo, centros) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    for (const [y,z,r] of centros) {
      const u = pos.getY(i) - y, v = pos.getZ(i) - z;
      const d = Math.hypot(u,v);
      if (d > 0 && d < r) {
        pos.setY(i, y + u * r / d);
        pos.setZ(i, z + v * r / d);
      }
    }
  }
  geo.computeVertexNormals();
}
