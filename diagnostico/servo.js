// Sonnax 56532-01K, fig. 1. Diámetros exteriores originales del pistón
// y del cuello, no diámetros de mecanizado ni cotas de los sellos cargados.
// Detalles hidráulicos 07 y 08 de la Ranger 2001. La cámara de aplicación
// empuja por la cara completa y la de descarga actúa sobre la corona.
import {referencia6} from "../evidencia/bandas.js";
export const diametro=3.066*25.4, cuello=1.370*25.4;
export const plena=Math.PI*diametro**2/4, anular=plena-Math.PI*cuello**2/4;
export const psiMPa=0.006894757293168;

// La varilla y el pistón forman un sistema. Los muelles internos no son
// un retorno contra la caja. En el equilibrio transmiten carga a la varilla.
// El muelle exterior de prueba del A4LD no es una carga en servicio.
// Se usa el diámetro de metal como aproximación al diámetro de sellado.
// Para aislar las contribuciones, los controles preservan, de uno en uno,
// el área digital o el resorte equivalente en psi de la etapa 6.
export function variante(version="7"){
  if(!["7","7a","7r"].includes(version))throw Error("Control no identificado");
  const usaPlano=version!=="7r",retorno=version==="7a";
  function servo(pieza,presiones,g){
    const area=usaPlano?plena:g.area;
    const relacion=usaPlano?anular/plena:-pieza.pilotos.D_SERVO;
    const c={...pieza,pilotos:{"CR/R/1":1,D_SERVO:-relacion}};
    const p=presiones["CR/R/1"],q=presiones.D_SERVO;
    if(![area,p,q,g.juego,g.referencia].every(Number.isFinite)||area<=0||g.referencia<=0||g.juego<0)
      throw Error("Datos de servo inválidos");
    const fisica={areaMm2:area,anularMm2:area*relacion,aplicaPsi:p,liberaPsi:q,
      aplicaN:p*psiMPa*area,oponeN:q*psiMPa*area*relacion,
      areaDe:usaPlano?"diámetros de manual, sellado estimado":"malla estimada",
      retornoExterior:retorno,version};
    return {pieza:c,g:{...g,area},fraccion:retorno?1:0,fisica};
  }
  return {...referencia6,adaptadores:{low:servo}};
}
