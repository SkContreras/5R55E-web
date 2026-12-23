// Vista axial desde la campana, cárter abajo. Positivo = horario.
// Las flechas representan la fuerza tangencial sobre la banda, nunca el giro impuesto.
// El signo del par de reacción fuerte sobre el tambor es el momento de su anclaje.
// INT tiene el ajuste a la derecha por debajo del eje y el puntal del servo a la
// izquierda. En baja la varilla sube a la izquierda. El par del anclaje se opone
// al de la varilla. Ver evidencia/README.md para la identificación y los límites.
export const montaje=Object.freeze({
  int:Object.freeze({anclaje:"tornillo",accion:"puntal",sentidoAncla:1,ramales:["fleje"]}),
  low:Object.freeze({anclaje:"dos pasadores",accion:"varilla",sentidoAncla:-1,ramales:["central","exteriores en paralelo"]})
});
// Un tramo entre puntos de unión tiene la misma relación de tensiones para
// las dos tiras exteriores en paralelo. En el puente se suman sus tensiones.
// No se duplica la fuerza de entrada ni se cuenta una tercera vuelta.
export function limitesBanda(g,T,r,mu,arco){
  if(![T,r,mu,arco].every(Number.isFinite)||T<0||r<=0||mu<0||arco<=0||arco>2*Math.PI||
     ![1,-1].includes(g.sentidoAncla)||!g.ramales.length)throw Error("Datos de banda inválidos");
  // Cada pista de forro del generador tiene el mismo arco. Se conserva ese
  // arco estimado, que no es una medición Ford del apoyo efectivo.
  const theta=g.ramales.reduce(total=>total+arco,0);
  const fuerte=T*r*Math.expm1(mu*theta);
  const debil=-T*r*Math.expm1(-mu*theta);
  const limites=g.sentidoAncla===1?{min:-debil,max:fuerte}:{min:-fuerte,max:debil};
  return {...limites,theta,fuerte,debil};
}
export function geometriaBanda(id,traccion,r,mu,arco){
  return Object.hasOwn(montaje,id)?limitesBanda(montaje[id],traccion,r,mu,arco):null;
}
// Diámetro publicado del cubo del porta OD, versión de 72 dientes.
// Esta referencia sólo sustituye la aproximación obtenida del polígono de la jaula.
export const referencia6=Object.freeze({geometriaBanda,diametroOD:54.80});
