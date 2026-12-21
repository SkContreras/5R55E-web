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
function mostrar(){
  const modo=$("modo").value, lazo=modo==="lazo";
  const enlace=datos.armado.enlaces.find(e=>e.id===sat);
  const [movil,fija]=modo==="solar"?[sat,271]:modo==="porta"?[267,sat]:[266,sat];
  const par=lazo?null:datos.armado.pares.find(p=>p.id===movil&&p.fija===fija);
  $("corte").disabled=lazo;
  $("veredicto").textContent=enlace.ciclo.length?"Satélite cautivo":"Enlace sin confirmar";
  $("estado").textContent=lazo?"Enlace rígido":"Cruce de material";
  $("explica").textContent=lazo?
    "El recorrido rojo sigue el material del porta y atraviesa una vez el disco limitado por el aro verde del satélite. Ambos quedan enlazados incluso si se intenta otro orden de montaje.":
    "El punto rojo indica un cruce transversal de los triángulos con la dirección de inserción original del visor. Arrastra para verlo desde otro ángulo.";
  $("resultado").textContent=lazo?
    `El 267 incluye los pernos y las mejillas. Para probar un montaje por separado hay que documentar cómo se desmontan los pernos. Radio del aro de prueba en ${sat} · ${n(enlace.radio,3)} mm.`:
    `La pieza ${movil} atraviesa la ${fija} cuando faltan ${n(Math.abs(par.intentos[0].delta[0]),3)} mm para asentarse. Esta cifra es distancia al asiento, no profundidad del cruce.`;
  $("base").textContent=datos.armado.pares.filter(p=>p.reposo).length+" pares con cruce transversal de "+datos.armado.pares.length+" revisados en reposo.";
  $("leyenda").textContent=lazo?"Rojo · recorrido cerrado en 267     /     Verde · aro interior de "+sat:"Coordenadas locales del cruce en mm     /     "+par.intentos[0].punto.map((x,i)=>"XYZ"[i]+" "+n(x,3)).join("   ·   ");
  vista.inspeccion(enlace,par,corte);
}
function modo(armado) {
  armando=armado;
  activo($("giro"),!armando);
  activo($("armar"),armando);
  $("mandos").hidden=$("lecturas").hidden=armando;
  $("montaje").hidden=$("leyenda").hidden=!armando;
  $("corte").disabled=false;
  vista.centrar();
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
requestAnimationFrame(frame);
if(location.hash==="#qa")window.od={avanzar,pausa,medir:()=>tren.medir()};
