// Posproceso de la 273. Dos superficies elásticas sin tracción tangencial
// en el cálculo de la huella normal. Longitudes en mm, fuerzas en N.
import {acero} from "../hertz/contacto.js";
export function huella(N,L,c,materialLeva=acero){
  const {radio:R,E}=c;
  if(!(N>=0&&L>0&&E>0&&R>0&&[N,L,E,R].every(Number.isFinite)))
    throw Error("Contacto lineal inválido");
  const b=Math.sqrt(4*N*R/(Math.PI*L*E)),p=Math.sqrt(N*E/(Math.PI*L*R));
  // Diferencia de desplazamientos entre centro y borde, no traslación.
  const local=1000*b*b/(2*R);
  const parte=(1-materialLeva.nu**2)*E/materialLeva.E;
  if(!(parte>0&&parte<1))throw Error("Módulos incompatibles");
  return {N,p,ancho:2*b,local,leva:local*parte,pista:local*(1-parte)};
}
export function proyeccion(g,M){
  if(g.i!==273||!Number.isFinite(M))throw Error("Se requiere par de la 273");
  return {i:huella(Math.abs(M)*g.NiPorNm,g.L,g.interna),
          e:huella(Math.abs(M)*g.NePorNm,g.L,g.externa)};
}
