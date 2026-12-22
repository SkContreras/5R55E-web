// Pistas de trabajo en unidades del modelo. Las dimensiones son hipótesis
// heredadas del dibujo 3D, sin mediciones en la caja física. ATSG pp. 50,
// 79–80 y 83 determina los componentes solidarios, no sus tolerancias.
// Conservar la envolvente axial original de la jaula y la longitud
// original de las levas. Repartir sólo el material restante entre tapas.
export const anchoRodillo = .119, anchoJaula = .131;
export const tapa = (anchoJaula - anchoRodillo) / 2;
export const radioApoyo = .48;
function pista(elementos, interior, exterior, soporte, fija, nombre) {
  // Ancho tangencial de la leva de la malla anterior. Utilizarlo como
  // diámetro de rodillo equivalente, sin invadir el paso entre vecinos.
  const rodillo = (exterior - interior - .049) * .55 / 2;
  const centro = interior + rodillo;
  if (rodillo >= centro*Math.sin(Math.PI/elementos)) throw Error("Los rodillos se solapan");
  return Object.freeze({elementos, interior, exterior, soporte, fija, nombre, rodillo,
    centro, angulo:.24, rodadura:centro+rodillo});
}
export const pistas = Object.freeze({
  ofree:pista(20,.303,.504,274,267,"Porta OD y flecha central"),
  bfree:pista(26,.483,.651,382,402,"Tambor de baja y apoyo de la carcasa"),
});
