import {escena} from "./escena.js";
import {prepararBanco,banco,dt,utiles,inicial} from "./mecanica.js";

const $=id=>document.getElementById(id);
const datos=prepararBanco(JSON.parse($("modelo").textContent));
const vista=escena(datos,$("lienzo"));
const nombres={o:"OD",f:"Avance",b:"Baja / reversa"};
const numero=(n,k=1)=>n.toFixed(k).replace(".",",").replace("-","−");
const rpm=w=>numero(w*30/Math.PI);
const marca=(id,valor)=>$(id).setAttribute("aria-pressed",String(valor));
const lista=id=>[...$(id).querySelectorAll("input")];
const tMax=+$("progreso").max;
let s,activo=false,montaje=false,ruta,ref,cuadro;
const tomas=new Map();
function casilla(contenedor,texto,valor,activo){
  const l=document.createElement("label"), i=document.createElement("input");
  i.type="checkbox";i.value=valor;i.checked=activo;
  l.append(i," "+texto);
  $(contenedor).append(l);
}
for(const [k,a,b,n] of utiles)casilla("utiles",n+" · "+a+(b?"–"+b:""),k,inicial.includes(k));
for(const {a,b,tipo,hi,lo} of datos.enlaces){
  const nombre=a+"–"+b;
  if(tipo==="sin bloqueo")casilla("uniones",nombre+" · puente ideal",a+"-"+b,true);
  else{
    const p=document.createElement("small");
    p.textContent=nombre+" · "+(tipo==="flancos"?"juego "+numero((hi-lo)*180/Math.PI,3)+"°":tipo);
    $("uniones").append(p);
  }
}
function arrancar(){
  pausa();
  $("inicio").textContent="Iniciar";
  $("error").hidden=true;
  const modo=$("modo").value,conjunto=modo==="conjunto";
  const puentes=lista("uniones").filter(i=>i.checked).map(i=>i.value);
  const fijar=lista("utiles").filter(i=>i.checked).map(i=>i.value);
  const ausentes=lista("satelites").filter(i=>i.checked).map(i=>+i.value);
  s=banco(datos,{modo,puentes,fijar,ausentes,par:+$("par").value,carga:+$("carga").value});
  ref={x:0,y:0,ms:0};
  tomas.clear();$("intervalos").replaceChildren();
  $("apoyo").textContent=conjunto?"Entrada por el porta OD. Carga viscosa en la flecha de salida.":
    modo==="b"?"Porta 374 fijo. Par al solar 381.":"Solar "+(modo==="o"?271:367)+" fijo. Par a "+s.entrada+".";
  $("red").hidden=!conjunto;
  $("estado").textContent="4 uniones con flancos medidos · "+puentes.length+" de 5 puentes ideales activos.";
  marca("todos",puentes.length===5);marca("estricto",!puentes.length);
  $("aviso").textContent=(conjunto&&!puentes.includes("266-274")?"La corona OD no arrastra la flecha 274. ":"")+
    (modo==="o"?"El ensayo parte del OD ensamblado.":"Armado bloqueado. Giro calculado desde la posición asentada.");
  $("ent").textContent=s.entrada;$("sal").textContent=s.salida;
  pintar();
}
function cambiarModo(){
  const modo=$("modo").value;
  $("vista").value=modo==="conjunto"?"tres":modo;
  $("vista").disabled=modo!=="conjunto";
  $("satelites").replaceChildren();
  for(const k of Object.keys(nombres))if(modo==="conjunto"||k===modo){
    const titulo=document.createElement("b");
    titulo.textContent=nombres[k];
    $("satelites").append(titulo);
    for(const {id} of datos[k].partes.slice(2,-1))casilla("satelites",id,id,false);
  }
  arrancar();
}
function pintar(){
  const {q,w,entrada:x,salida:y,pasos}=s;
  const v=montaje?$("tren").value:$("vista").value;
  $("rotulos").hidden=v!=="tres";
  $("interior").parentElement.hidden=v==="linea";
  vista.actualizar(s,v,$("interior").checked&&v!=="linea",montaje?ruta:null,+$("cursor").value);
  if(montaje){
    const t=+$("cursor").value;
    $("porcentaje").textContent=numero(t*100,3)+" %";
    $("detalle").textContent=ruta.punto&&Math.abs(t-ruta.t)<1e-8?
      "Cruce medido en X, Y, Z = ("+ruta.punto.map(n=>numero(n,3)).join(" · ")+") mm. La marca señala dónde se cruzan las superficies.":
      "Desplazamiento respecto al asiento "+numero((1-t)*Math.hypot(...ruta.d),3)+" mm · giro "+numero((1-t)*ruta.d[0]*ruta.pendiente*180/Math.PI,2)+"°";
    return;
  }
  $("tiempo").textContent=numero(pasos*dt*1000,2)+" ms";
  $("progreso").value=pasos;
  $("rpmE").textContent=rpm(w[x])+" rpm";$("rpmS").textContent=rpm(w[y])+" rpm";
  $("cuenta").textContent=s.contactos.filter(f=>f.impulso>0).length;
  const dx=q[x]-(ref?.x??0),dy=q[y]-(ref?.y??0);
  $("rel").textContent=dy?numero(dx/dy,4):"—";
  $("desde").textContent="· desde "+ref.ms+" ms";
  $("rel").title="Giro de entrada dividido entre giro de salida";
  $("tomas").textContent=s.estrias.map(e=>{
    const t=tomas.get(e.a);
    return e.a+"–"+e.b+" "+(t?numero(t,2)+" ms":"sin carga");
  }).join(" · ");
  $("rpm").replaceChildren();
  for(const k of Object.keys(nombres)){
    const ids=datos[k].partes.map(p=>p.id);
    if(!s.ids.includes(ids[0]))continue;
    const fila=$("rpm").insertRow();
    fila.insertCell().textContent=nombres[k];
    for(const i of [ids.at(-1),ids[1],ids[0],ids[2]]){
      const celda=fila.insertCell();
      celda.textContent=s.ids.includes(i)?rpm(w[i]):"—";celda.title="Pieza "+i;
    }
  }
}
function pausa(){
  activo=false;cancelAnimationFrame(cuadro);
  $("inicio").textContent=s?.pasos>=tMax?"Repetir":s?.pasos?"Continuar":"Iniciar";
}
function avanzar(n){
  try{
    for(let j=0;j<n&&s.pasos<tMax;j++){
      const x=s.entrada,y=s.salida;
      if(s.pasos%1000===0)ref={x:s.q[x],y:s.q[y],ms:s.pasos*dt*1000};
      s.avanzar();
      for(const f of s.contactos)if(f.tipo==="estría"&&f.impulso>0&&!tomas.has(f.a))tomas.set(f.a,s.pasos*dt*1000);
      if(s.pasos%1000===0){
        const fila=$("intervalos").insertRow();
        const dx=s.q[x]-ref.x,dy=s.q[y]-ref.y;
        for(const valor of [ref.ms+"–"+(ref.ms+50),numero(dx,5),numero(dy,5),dy?numero(dx/dy,4):"—"])
          fila.insertCell().textContent=valor;
      }
    }
  }catch(e){
    $("error").hidden=false;$("error").textContent=e.message;pausa();
  }
  pintar();
  if(s.pasos===tMax)pausa();
}
function animar(){
  avanzar(+$("ritmo").value);
  if(activo)cuadro=requestAnimationFrame(animar);
}
$("inicio").onclick=()=>{
  if(activo)return pausa();
  if(s.pasos===tMax)arrancar();
  activo=true;$("inicio").textContent="Pausa";
  cuadro=requestAnimationFrame(animar);
};
$("paso").onclick=()=>{pausa();avanzar(1);pausa();};
$("reiniciar").onclick=arrancar;
$("ajustes").onchange=e=>e.target.id==="modo"?cambiarModo():arrancar();
for(const id of ["todos","estricto"])$(id).onclick=()=>{
  for(const i of lista("uniones"))i.checked=id==="todos";
  arrancar();
};
$("vista").onchange=$("interior").onchange=pintar;
$("centrar").onclick=vista.centrar;
const rutas=()=>datos.rutas.filter(r=>datos[$("tren").value].partes.some(p=>p.id===parseInt(String(r.a).replace(/^\D/,""))));
for(const tipo of ["helicoidal","recta","radial","radial con perno","arandelas","perno en asiento","perno en casquillo"]){
  $("tipo").add(new Option(tipo[0].toUpperCase()+tipo.slice(1),tipo));
}
function ir(){
  $("cursor").value=ruta.t??1;
  pintar();
}
function seleccionar(){
  ruta=datos.rutas[+$("maniobra").value];
  $("titulo").textContent=nombres[$("tren").value]+" · "+ruta.a+" → "+ruta.b;
  $("resultado").textContent={libre:"Recorrido libre",cruce:"Interferencia",indeterminado:"Sin resolver"}[ruta.estado];
  $("resultado").style.color=ruta.estado==="libre"?"var(--verde)":"var(--ambar)";
  $("testigo").hidden=!ruta.punto;
  $("cursor").disabled=!Math.hypot(...ruta.d);
  ir();
}
function opciones(){
  const filas=rutas().filter(r=>r.tipo===$("tipo").value);
  $("maniobra").replaceChildren();
  for(const r of filas){
    const lado=r.d[0]>0?" +X":r.d[0]<0?" −X":"";
    $("maniobra").add(new Option(r.a+" → "+r.b+lado+" · "+r.estado,datos.rutas.indexOf(r)));
  }
  const fallas=filas.filter(r=>r.estado==="cruce");
  if(fallas.length)$("maniobra").value=datos.rutas.indexOf(fallas[0]);
  $("balance").textContent=fallas.length+" cruces en "+filas.length+" comprobaciones de esta maniobra.";
  seleccionar();
}
$("tipo").onchange=$("tren").onchange=opciones;
$("maniobra").onchange=seleccionar;
$("testigo").onclick=ir;$("cursor").oninput=pintar;
function seccion(){
  pausa();
  montaje=location.hash==="#armado";
  marca("armado",montaje);marca("giro",!montaje);
  for(const id of ["ajustes","mando","vistas","pie"])$(id).hidden=montaje;
  for(const id of ["revision","trayecto","titulo"])$(id).hidden=!montaje;
  if(montaje)opciones();else pintar();
}
$("armado").onclick=()=>location.hash="armado";
$("giro").onclick=()=>location.hash="giro";
window.addEventListener("hashchange",seccion);
cambiarModo();seccion();
// El control de calidad puede ejecutar varios pasos sin dibujar los
// cuadros intermedios. Usa el mismo integrador y los mismos controles.
if(location.hash==="#qa")window.trenes={
  hasta(pasos){
    pausa();
    avanzar(pasos-s.pasos);
    pausa();
  }
};
