import { ejeOD, extremoOD } from "../src/porta-od.js";
import { plan } from "./montaje.js";
import { banco, dt } from "./contacto.js";
import { preparar } from "./superficies.js";
import { escena } from "./escena.js";

const $=id=>document.getElementById(id);
const datos=preparar(JSON.parse($("modelo").textContent));
const vista=escena(datos,$("lienzo"));
const satelites=datos.armado.enlaces.map(e=>e.id);
const puestos=new Set(satelites);
const n=(v,d=1)=>v.toFixed(d).replace(".",",").replace("-","−");
const rpm=w=>n(w*30/Math.PI);
const activo=(b,s)=>b.setAttribute("aria-pressed",String(s));
const limite=Number($("reloj").max);
let tren,instante,corriendo=true,armando=false,sat=satelites[0],corte=true,ultimo=0,resto=0;
function reiniciar(marcha){
  tren=banco(datos,[266,267,271,...puestos],$("fijo").checked);
  instante=0;
  resto=0;
  $("parVal").textContent=n(+$("par").value)+" N·m";
  $("frenoVal").textContent=n(+$("freno").value)+" N·m";
  pausa(!marcha);
  actualizar();
}
function pausa(si){
  corriendo=!si;
  $("inicio").textContent=si?(instante>=limite?"Repetir":"Continuar"):"Pausa";
}
function actualizar(){
  const a=tren.medir();
  vista.actualizar(a);
  $("rpmC").textContent=rpm(a.w[267])+" rpm";
  $("rpmS").textContent=rpm(a.w[271])+" rpm";
  $("rpmR").textContent=rpm(a.w[266])+" rpm";
  $("tiempo").textContent=n(instante*dt*1000,2)+" ms";
  $("reloj").value=instante;
  const activos=a.enlaces.filter(e=>e.par);
  $("estado").textContent=activos.length?activos.length+" flancos con carga":puestos.size?"Sin reacción":"Sin satélites";
  $("flancos").innerHTML=satelites.map(id=>{
    const celdas=[271,266].map(g=>{
      const c=a.enlaces.find(e=>e.p===id&&e.g===g);
      return c?.par?`<td class="activo" title="${c.par} N·m">${n(c.par,3)}</td>`:"<td>—</td>";
    });
    return `<tr><td>${id}</td><td>${puestos.has(id)?rpm(a.w[id]):"Fuera"}</td>${celdas.join("")}</tr>`;
  }).join("");
}
function avanzar(pasos) {
  try{
    const par=Number($("par").value),freno=Number($("freno").value);
    for(let k=0;k<pasos&&instante<limite;k++){
      tren.paso(par,freno);
      instante++;
    }
    if(instante===limite)pausa(true);
    actualizar();
  }catch(e){
    pausa(true);
    $("estado").textContent="Ensayo detenido";
    $("mandos").querySelector(".nota").textContent=e.message;
    throw e;
  }
}
const {etapas,espera}=plan(datos);
const detalle=e=>{
  const i=e.id;
  switch(e.tipo){
    case "entrada":return ["Entrada del "+i,"El satélite pasa por el centro de la mejilla delantera. Los pernos todavía están fuera."];
    case "espera":return ["Apartar el "+i,"El satélite se aparta a un radio de "+n(espera,2)+" mm para dejar libre la entrada central. Un útil ideal lo sostiene."];
    case "alinear":return ["Centrar el "+i,"Alinea el taladro del satélite con el de ambas mejillas. Queda sitio para introducir las arandelas por el centro."];
    case "arandelas":return ["Arandelas del "+i,"Las dos arandelas entran por la abertura central, una a cada lado del plano de los satélites."];
    case "apoyos":return ["Apoyos del "+i,"Ambas arandelas se desplazan entre el satélite y las mejillas, hasta compartir eje con el barreno."];
    case "perno":return ["Perno del "+i,"El vástago recto cruza el primer apoyo, las arandelas, el casquillo y el segundo apoyo. Sus extremos todavía pueden pasar."];
    case "estacado":return ["Retener los tres pernos","Los topes equivalentes se forman fuera de las mejillas. Cada extremo se ensancha y acorta conservando su volumen. La forma real del estacado sigue sin medir."];
    case "helice":return i===266?["Corona 266","La corona entra desde el lado de salida. El movimiento relativo sigue la hélice del dentado interior. El banco mantiene el porta fijo."]:["Solar 271","El solar entra por el frente y sigue la hélice opuesta. El porta queda entre los dos engranes. El adaptador y los rodamientos externos quedan fuera del ensayo."];
  }
};
for(const [i,e] of etapas.entries())$("etapa").add(new Option((i+1)+" · "+detalle(e)[0],String(i)));
let indice=0,fraccion=.42,reproduciendo=false;
function reproducir(si){
  reproduciendo=si;
  $("reproducir").textContent=si?"Pausa":indice===etapas.length-1&&fraccion===1?"Repetir":"Reproducir";
}
function seccion(t) {
  // Detalle de la mitad superior de la sección radial del extremo.
  const {radio,alto}=extremoOD(t);
  const escala=56/ejeOD.radio;
  const pared=87-(ejeOD.radio+ejeOD.margenTaladro)*escala;
  const tope=87-radio*escala;
  $("metal").setAttribute("d","M0 0H106V"+pared+"H0Z");
  $("eje").setAttribute("d","M0 31H106V"+tope+"h"+alto*escala+"V87H0Z");
  $("cota").textContent=n(radio*datos.mmPerUnit,3)+" mm";
}
function ir(i,t=0){
  indice=i;
  fraccion=t;
  $("etapa").value=String(i);
  $("avance").value=Math.round(t*1000);
  $("anterior").disabled=i===0;
  $("siguiente").disabled=i===etapas.length-1;
  $("numero").textContent=(i+1)+" / "+etapas.length;
  $("fraccion").textContent=Math.round(t*100)+" %";
  const e=etapas[i];
  const [titulo,explica]=detalle(e);
  $("seccion").hidden=e.tipo!=="estacado";
  if(e.tipo==="estacado")seccion(t);
  $("tituloPaso").textContent=titulo;
  $("explica").textContent=explica;
  $("estado").textContent="Paso "+(i+1)+" de "+etapas.length;
  $("veredicto").textContent=e.tipo==="helice"?"Montaje de servicio":"Fabricación estimada";
  const distancia=Math.hypot(...e.hasta.map((x,j)=>x-e.desde[j]));
  $("resultado").textContent=e.tipo==="estacado"?
    "El ensayo de extracción detecta interferencia en los dos sentidos para cada perno estacado.":
    "Recorrido relativo de "+n(distancia,2)+" mm"+(e.giro?" con un giro de "+n(-e.desde[0]*e.giro*180/Math.PI,2)+"°":"")+". Sin cruces en el barrido. La pieza activa aparece en verde.";
  vista.armar(etapas,indice,t,corte);
}
function mostrar(){
  const modo=$("modo").value, sec=modo==="secuencia";
  reproducir(false);
  $("elegir").hidden=$("coordenadas").hidden=sec;
  $("ruta").hidden=$("secuencia").hidden=!sec;
  if(sec){ir(indice,fraccion);return;}
  $("seccion").hidden=true;
  const [movil,fija]=modo==="solar"?[sat,271]:modo==="porta"?[267,sat]:[266,sat];
  const par=datos.armado.pares.find(p=>p.id===movil&&p.fija===fija);
  $("veredicto").textContent="Maniobra bloqueada";
  $("estado").textContent="Cruce de material";
  $("explica").textContent="El punto rojo señala un cruce durante una inserción recta con los pernos ya sujetos. Gira la vista para inspeccionarlo.";
  $("resultado").textContent="La pieza "+movil+" atraviesa la "+fija+" cuando faltan "+n(Math.abs(par.intentos[0].delta[0]),3)+" mm para asentarse. La distancia se mide hasta el asiento.";
  $("coordenadas").textContent="Coordenadas del cruce en mm · "+par.intentos[0].punto.map((x,i)=>"XYZ"[i]+" "+n(x,3)).join("   ·   ");
  vista.inspeccion(par,corte);
}
function elegir(i,t){
  ir(i,t);
  reproducir(false);
}
$("etapa").onchange=()=>elegir(+$("etapa").value,.5);
$("avance").oninput=()=>elegir(indice,+$("avance").value/1000);
$("anterior").onclick=()=>elegir(indice-1,.5);
$("siguiente").onclick=()=>elegir(indice+1,.5);
$("reproducir").onclick=()=>{
  if(indice===etapas.length-1&&fraccion===1)ir(0);
  reproducir(!reproduciendo);
};
function modo(armado) {
  armando=armado;
  activo($("giro"),!armando);
  activo($("armar"),armando);
  $("mandos").hidden=$("lecturas").hidden=armando;
  $("montaje").hidden=$("leyenda").hidden=!armando;
  $("corte").disabled=false;
  reproducir(false);
  vista.centrar(armando);
  if(armando){ pausa(true);mostrar(); }
  else{vista.recorte(corte);actualizar();}
}
$("giro").onclick=()=>modo(false);
$("armar").onclick=()=>modo(true);
$("centrar").onclick=()=>{vista.centrar();vista.dibujar();};
$("modo").onchange=mostrar;
$("corte").onclick=()=>{
  corte=!corte;
  activo($("corte"),corte);
  if(armando)mostrar();
  else{vista.recorte(corte);vista.dibujar();}
};
$("inicio").onclick=()=>instante>=limite?reiniciar(true):pausa(corriendo);
$("reiniciar").onclick=()=>reiniciar(false);
$("paso").onclick=()=>{if(instante>=limite)reiniciar(false);pausa(true);avanzar(1);};
for(const id of ["par","freno","fijo"])$(id).oninput=()=>reiniciar(corriendo||instante>=limite);
for(const b of document.querySelectorAll("[data-id]"))b.onclick=()=>{
  const id=Number(b.dataset.id);
  if(puestos.has(id))puestos.delete(id);else puestos.add(id);
  activo(b,puestos.has(id));
  reiniciar(corriendo||instante>=limite);
};
for(const b of document.querySelectorAll("[data-ver]"))b.onclick=()=>{
  sat=Number(b.dataset.ver);
  for(const e of document.querySelectorAll("[data-ver]"))activo(e,e===b);
  mostrar();
};
function frame(t){
  const segundos=Math.min(.05,(t-ultimo)/1000);
  ultimo=t;
  if(armando&&reproduciendo){
    const f=fraccion+segundos/2;
    if(f<=1)ir(indice,f);
    else if(indice<etapas.length-1)ir(indice+1);
    else elegir(indice,1);
  }
  if(!armando&&corriendo){
    resto+=segundos/(dt*Number($("vel").value));
    const pasos=Math.floor(resto);
    resto-=pasos;
    if(pasos)avanzar(pasos);
  }
  requestAnimationFrame(frame);
}
vista.recorte(corte);
reiniciar(true);
if(location.hash==="#armado")modo(true);
requestAnimationFrame(frame);
if(location.hash==="#qa")window.od={avanzar,pausa,medir:()=>tren.medir()};
