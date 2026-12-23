// Audita la primera violación individual por encima del umbral de energía.
// No interviene en los impulsos ni en los ángulos resueltos.
import {readFileSync} from "node:fs";
import {banco,prepararBanco,dt} from "../trenes/mecanica.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {inerciaRanger} from "../trenes/vehiculo.js";
import {perfil} from "../od/contacto.js";
import {motor,motorFord} from "../regimen/motor.js";
import {toleranciaEnergia} from "./ventana.js";
const datos=prepararBanco(leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8")));
const m=motor(),s=banco(datos,{mando:{palanca:"D",bombaPsi:350,temperaturaC:90,
  solenoides:{SSA:1,SSB:0,SSC:1,SSD:0,EPC:.32,TCC:0}},inerciaCarga:inerciaRanger,
  inerciaTurbina:.1,par:0,metodo:"original"});
const q=s.q.slice();
let prueba=null;
for(let i=1;i<=120/dt && m.rpm<=motorFord.nominalRPM && !prueba;i++){
  q.set(s.q);
  const c=m.predecir(s.w[s.entrada],dt);
  s.paso(c.turbina);m.aceptar(c);
  for(const f of s.contactos){
    if(f.tipo!=="diente")continue;
    const trabajo=f.impulso*f.J.reduce((v,[k,j])=>v+j*s.w[k],0);
    if(trabajo<=toleranciaEnergia)continue;
    const {pareja}=s.dentados.find(({pareja:p})=>p.central===f.a&&p.satelite===f.z);
    const u=q[f.a]-q[f.c],v=q[f.z]-q[f.c],sg=f.lado?-1:1;
    const a0=perfil(pareja,u,undefined,f.lado)[0].angulo;
    const {angulo:a1,pendiente}=perfil(pareja,u+f.du,undefined,f.lado)[0];
    const brecha=sg*(v-a0);
    const trabajoCierre=-f.impulso*brecha/dt;
    const errorDePendiente=f.impulso*sg*(a1-a0-pendiente*f.du)/dt;
    prueba={paso:i,ms:i*dt*1000,central:f.a,satelite:f.z,lado:f.lado,du:f.du,
      angulo0:a0,angulo1:a1,pendiente,secante:(a1-a0)/f.du,brecha,
      impulso:f.impulso,trabajo,trabajoCierre,errorDePendiente,
      residuo:trabajo-trabajoCierre-errorDePendiente};
    break;
  }
}
if(!prueba||Math.abs(prueba.residuo)>1e-8)throw Error("No se aisló el trabajo de la cara");
console.log(JSON.stringify(prueba,null,2));
