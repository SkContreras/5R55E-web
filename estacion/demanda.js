// Cálculo de dimensionamiento independiente. Ni señales de control ni consignas de velocidad.
// Se usa la curva de motor al equilibrio de impulsor, no rpm elegidas a mano.
import {aRPM,convertidor,parMotor,motorFord} from "../regimen/motor.js";
export function punto(s){
  if(!(s>=0&&s<1))throw Error("Punto del mapa no válido");
  const evaluar=rpm=>{
    const wi=rpm/aRPM,c=convertidor(wi,s*wi);
    return {s,rpm,parMotor:parMotor(rpm),Tp:c.bomba,Tt:c.turbina,residuo:parMotor(rpm)-c.bomba};
  };
  let lo=0,hi=motorFord.nominalRPM;
  if(evaluar(hi).residuo>0)return null;
  for(let i=0;i<64;i++){
    const mid=(lo+hi)/2;
    if(mid===lo||mid===hi)break;
    if(evaluar(mid).residuo>0)lo=mid;else hi=mid;
  }
  return evaluar(hi);
}
// Sólo para auditar esfuerzos de entrada. Equilibrio ideal de las tres reacciones
// medias, antes de descontar las aceleraciones de los rotores y las pérdidas.
// Con el sol OD libre, la rueda 273 da la vía directa porta→corona. Con la
// banda OD aplicada, la corona transmite la fracción Zr/(Zr+Zs).
export function dimensionar(datos){
  const z=(g,id)=>datos[g].pares.find(p=>p.central===id).z;
  const reduccionOD=z("o",266)/(z("o",266)+z("o",271));
  const kFrontal=z("f",367)/z("f",359),kTrasero=z("b",381)/z("b",373);
  // El sol trasero recibe el par que reacciona en el sol delantero.
  // La reacción en el porta trasero suma los de su corona y su sol.
  const soporte=kFrontal*(1+1/kTrasero);
  return {directa:{rueda273:1,rueda385:soporte,salida:1+soporte},
    sobremarcha:{rueda273:0,rueda385:soporte*reduccionOD,salida:(1+soporte)*reduccionOD},
    intermedia:{rueda273:1,rueda385:0,salida:1+kFrontal}};
}
export function levas(g,capacidad,par,mu){
  // Carga lineal necesaria con reparto uniforme. No cambia la capacidad.
  const NporLeva=par/((g.radio/1000)*g.n*mu);
  return {id:g.i,n:g.n,radio:g.radio,longitud:g.longitud,capacidad,par,
    factor:par/capacidad,normalMinimaN:NporLeva,linealMinima:NporLeva/g.longitud};
}
