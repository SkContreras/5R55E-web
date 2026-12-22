import {mmPerUnit} from "./datos.js";
// Medidas de catálogo de las JAULAS, en mm (Transparts B56650H y
// A56654HA). No son tolerancias ni diámetros rectificados de las pistas.
// Al faltar el plano de los patines, mantener la proporción axial anterior
// (leva/jaula). El contorno es ilustrativo y no calibra el acuñamiento.
// Sonnax 56600B-IN, p. 1, 4.0 L. Convertir las pulgadas nominales a mm.
// https://d2q1ebiag300ih.cloudfront.net/uploads/instruction/file/1796/56600B-IN.pdf
export const radioApoyo=2.70*25.4/(2*mmPerUnit);
export const carasPista=96;
function pista(codigo,elementos,de,di,ancho,soporte,fija,nombre,cara,lado){
  const exterior=de/(2*mmPerUnit),interior=di/(2*mmPerUnit);
  const largo=ancho/mmPerUnit, anchoLeva=largo*(.119/.131);
  const centro=cara+lado*largo/2;
  const contacto=fija===402?radioApoyo:interior*Math.cos(Math.PI/carasPista);
  return Object.freeze({contacto,codigo,elementos,de,di,ancho,interior,exterior,soporte,fija,nombre,
    centro,largo,anchoLeva,tapa:(largo-anchoLeva)/2,
    inicio:centro-largo/2,fin:centro+largo/2,angulo:.24});
}
export const pistas=Object.freeze({
  // Conservar la cara junto al hombro de la flecha y el inicio del apoyo trasero.
  ofree:pista("B56650H",24,71,55,16.6,274,267,"Porta OD y flecha central",-1.655+.131/2,-1),
  bfree:pista("A56654HA",26,84,69,23,382,402,"Tambor de baja y apoyo de la carcasa",2.895-.352/2,1)
});
// Cara circunscrita para que el polígono del taladro no invada la
// superficie cilíndrica. No se usa el error de teselación como juego.
export const taladro=r=>r/Math.cos(Math.PI/carasPista);
export function perfilLeva(p){
  const media=(p.exterior+p.contacto)/2,semi=(p.exterior-p.contacto)/2;
  const arco=Math.PI/p.elementos;
  return Array.from({length:32},(_,j)=>{
    const t=2*Math.PI*j/32;
    const r=media+semi*Math.cos(t);
    const a=arco*(.55*Math.sin(t)+Math.sin(p.angulo)*Math.cos(t));
    return [r*Math.cos(a),r*Math.sin(a)];
  });
}
