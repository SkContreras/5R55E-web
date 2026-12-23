// Balance estacionario con turbina inmóvil, en un cálculo separado.
// No hay objetivos, interpolación inversa ni cambios en el integrador.
import {motorFord,parMotor,convertidor,aRPM} from "../regimen/motor.js";
import {equilibrio} from "../hertz/mapa.js";
export function punto(rpm,carga=1){
  const w=rpm/aRPM,c=convertidor(w,0),Tm=carga*parMotor(rpm);
  return {rpm,carga,Tm,Tp:c.bomba,Tt:c.turbina,TR:c.turbina/c.bomba,
    K:w/Math.sqrt(c.bomba),saldo:Tm-c.bomba,perdidaW:c.perdida};
}
export function limite(){
  // Cota incluso si el motor produjera su máximo par a cualquier régimen.
  return aRPM*Math.sqrt(motorFord.parMax/convertidor(1,0).bomba);
}
export function calado(carga){
  const r=equilibrio(carga,0);
  if(!r)throw Error("Sin equilibrio");
  return punto(r.rpm,carga);
}
