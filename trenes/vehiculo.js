// Referencia externa, independiente de los dientes y de la señal de marcha.
// EPA MY2001, 01tstcar.csv, Ford 1R31-4.0-C-661, 1031372 y 1031373.
// Peso de ensayo equivalente, no el peso en vacío de una unidad particular.
// Ford Ranger 2001, folleto p. 6, XLT 4×2. Radio geométrico sin deflexión.
export const ranger=Object.freeze({
  masa:3750*0.45359237,
  diferencial:3.55,
  radio:(15*25.4/2+225*70/100)/1000
});
export function reflejar({masa,radio,diferencial}){
  if(![masa,radio,diferencial].every(x=>Number.isFinite(x)&&x>0))throw Error("Datos de vehículo inválidos");
  // Igualar la energía traslacional m·v²/2 a J·ω²/2 en la salida 228.
  return masa*(radio/diferencial)**2;
}
export const inerciaRanger=reflejar(ranger);
