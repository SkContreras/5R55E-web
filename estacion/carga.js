import {ranger,reflejar} from "../trenes/vehiculo.js";
// Estimaciones para la prueba, no coeficientes homologados para esta unidad.
// La velocidad lineal es omega228 * radio/diferencial y la pendiente es tan(theta).
export function carretera({vehiculo=ranger,pendiente=0,crr=.012,cdA=.95,rho=1.225}={}){
  if(![pendiente,crr,cdA,rho].every(Number.isFinite)||Math.min(crr,cdA,rho)<0)
    throw Error("Carga de carretera inválida");
  const brazo=vehiculo.radio/vehiculo.diferencial;
  const normal=vehiculo.masa*9.80665/Math.hypot(1,pendiente);
  return Object.freeze({inercia:reflejar(vehiculo),brazo,pendiente,crr,cdA,rho,
    rodadura:crr*normal*brazo, rampa:normal*pendiente*brazo,
    aerodinamica:rho*cdA*brazo**3/2});
}
// El freno del dinamómetro aporta un impulso externo medido. No se conecta
// simultáneamente una masa del vehículo ni una carretera.
export function dinamometro(radS){
  if(!Number.isFinite(radS))throw Error("Consigna inválida");
  return Object.freeze({fija:radS,inercia:0,rodadura:0,rampa:0,aerodinamica:0});
}
