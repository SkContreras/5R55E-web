import {actuator,orbitOf} from "../src/cinematica.js";
const ejes={in:267,os:271,or:266,oc:267,h:274,fs:367,fr:359,fc:360,bs:381,br:373,bc:374,out:228};
export const nombresEjes=Object.keys(ejes);
export function coordenada(p,c){
  const id=Number(p.number);
  if(c.pos[id]?.giro)return c.pos[id].giro;
  return ejes[p.rot]??p.rot;
}
export function leerGiro(k,m,rpm=false){
  const id=ejes[k]??k;
  if(id==="engine"||id==="pump"){
    const valor=rpm?m.rpm:m.motorRad;
    return id==="engine"?valor:valor*24/30;
  }
  return rpm?(m.w[id]??0)*30/Math.PI:(m.q[id]??0);
}
export function fraccion(p,c){
  if(p.carrete)return c.valvulas[p.carrete]??0;
  if(p.role==="park")return +(c.solicitud.palanca==="P");
  if(p.role==="tcc")return 0;
  return c.elementos[p.role]?.u??0;
}
export function estado(p,c,m){
  const id=p.role;
  if(p.carrete)return c.estados[p.carrete]??"sin lectura";
  if(/^SS[1-4]$/.test(id))return c.solicitud.bits[+id[2]-1]==="1"?"energizado":"apagado";
  if(id==="EPC")return c.p.EPC>0?"regulando":"descarga";
  if(id==="TCC"||id==="tcc")return "abierto";
  if(id==="park")return fraccion(p,c)?"enclavada":"libre";
  if(m.patinan.includes(id))return "patina";
  if(m.ruedas[id])return ({sinPar:"sin par",libre:"giro libre"})[m.ruedas[id].estado]??m.ruedas[id].estado;
  if(c.elementos[id]?.F>0)return "aplicado";
  if(c.elementos[id])return "liberado";
  return null;
}
export function pose(p,c,m){
  const dato=c.pos[Number(p.number)],k=coordenada(p,c);
  const a=actuator(p,fraccion(p,c));
  if(dato){
    if(["pack","spring","clutch"].includes(p.travel)){
      a.position[0]=dato.dx/c.mm;
      if(p.travel==="spring")a.scale[0]=1-2*dato.dx/(.072*c.mm);
    }
    if(p.travel==="band"&&dato.esc!=null)a.scale[1]=a.scale[2]=dato.esc;
  }
  const orb=orbitOf(p)??(dato?.giro&&(p.b.y||p.b.z)?dato.giro:null);
  a.angle+=leerGiro(k,m);
  a.orbita=leerGiro(orb,m);
  return a;
}


// La descripción explica la función constructiva. Los estados y magnitudes
// se consultan siempre en la muestra elegida del banco.
const funcionPorElemento={
  fwd:"El paquete de avance transmite par a la corona delantera.",
  direct:"El paquete de directa conecta la flecha central con el solar común.",
  coast:"El embrague de retención permite transmitir par en sentido de freno motor.",
  od:"La banda OD frena el tambor unido al solar de sobremarcha.",
  int:"La banda intermedia proporciona reacción al solar común.",
  low:"La banda trasera sujeta el portaplanetas de baja y reversa.",
  ofree:"La rueda de OD acopla en un sentido y permite el rebase en el otro.",
  bfree:"La rueda de baja da apoyo al portaplanetas trasero en un sentido.",
  park:"La uña se acopla al engrane de estacionamiento para inmovilizar la salida.",
  EPC:"El EPC controla la presión piloto de la regulación de línea.",
  TCC:"La orden de bloqueo del convertidor está desactivada.",
  tcc:"El convertidor transmite par por fluido con el embrague abierto.",
};
export function funcion(p){
  if(p.carrete)return p.travel==="valveSpring"?"El resorte se opone al movimiento del carrete.":"El carrete comunica o descarga conductos según su posición.";
  if(p.orbit)return "El satélite gira sobre su perno y orbita con el portaplanetas.";
  if(/^SS[1-4]$/.test(p.role))return "El solenoide conmuta la presión piloto de las válvulas de cambio.";
  if(p.travel==="pack")return "El contacto entre discos transmite par por fricción.";
  if(p.travel==="rear"||p.travel==="side")return "El servo convierte la presión hidráulica en empuje sobre la banda.";
  if(funcionPorElemento[p.role])return funcionPorElemento[p.role];
  if(p.rot==="pump"||p.s===2&&p.rot==="engine")return "El cubo del convertidor mueve la bomba de aceite.";
  if(p.rot==="engine")return "Gira solidario con el motor.";
  if(p.rot==="in"||p.rot==="oc")return "La turbina impulsa el portaplanetas de sobremarcha.";
  if(p.rot==="out"||p.rot==="br"||p.rot==="fc")return "Transmite el giro del conjunto de salida.";
  if(p.rot==="fs"||p.rot==="bs")return "Forma parte del solar común de los dos trenes principales.";
  if(p.rot==="h"||p.rot==="or")return "La corona de sobremarcha impulsa la flecha central.";
  if(p.rot==="stator")return "El estator redirige el flujo de retorno del convertidor.";
  if(p.fast||/^(Tornillo|Tuerca)/.test(p.n))return "Fijación del conjunto.";
  if(/^(Sello|Retén|Junta)/.test(p.n))return "Sella la unión entre componentes.";
  if(/^(Rodamiento|Buje)/.test(p.n))return "Apoya el giro relativo de piezas contiguas.";
  return "";
}
