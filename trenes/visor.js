import {gunzipSync,strFromU8} from "three/addons/libs/fflate.module.js";
import {abrir} from "../od/superficies.js";
import {escena} from "./escena.js";
import {prepararBanco,banco,dt} from "./mecanica.js";

import {inerciaRanger} from "./vehiculo.js";
import {equilibrio} from "./equilibrio.js";
import {ford} from "./referencia.js";
import {ensayo} from "../src/ordenes.js";
import {mandoInicial,desmontables} from "./friccion.js";
const $=id=>document.getElementById(id);
const datos=prepararBanco(JSON.parse(strFromU8(gunzipSync(abrir($("modelo").textContent,Uint8Array)))));
const vista=escena(datos,$("lienzo"));
const nombres={o:"OD",f:"Avance",b:"Baja / reversa"};
const numero=(n,k=1)=>{
  const valor=n.toFixed(k);
  return (+valor===0?Math.abs(n).toFixed(k):valor).replace(".",",").replace("-","−");
};
const rpm=w=>numero(w*30/Math.PI,w!==0&&Math.abs(w)<1?3:1);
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
const etiquetas={coast:"Retención",direct:"Directa",fwd:"Avance",od:"Banda OD",int:"Intermedia",low:"Baja",ofree:"Libre OD",bfree:"Libre trasera"};
const g=datos.mandos;
for(const k of ["SSA","SSB","SSC","SSD"])casilla("bobinas",k,k,!!mandoInicial.solenoides[k]);
for(const i of desmontables(g)){
  const p=g.partes.find(p=>p.id===i);
  $("retirar").add(new Option(i+" · "+p.nombre,i));
}
for(const [k,p] of Object.entries(g.ruedas))casilla("invertir","Invertir "+etiquetas[k]+" · "+p.i,p.i,false);
function mando(){
  const solenoides={EPC:+$("epc").value,TCC:0};
  for(const i of lista("bobinas"))solenoides[i.value]=+i.checked;
  return {...mandoInicial,palanca:$("palanca").value,solenoides};
}
for(const {a,b,tipo="flancos",hi,lo} of [...datos.enlaces,...g.inspeccion.enlaces]){
  const nombre=a+"–"+b;
  const p=document.createElement("small");
  p.textContent=nombre+" · "+(tipo==="flancos"?"juego "+numero((hi-lo)*180/Math.PI,3)+"°":
    tipo==="sección"?"sección del solar único":tipo);
  $("uniones").append(p);
}
// El selector sólo configura las señales. El equilibrio se resuelve
// también con señales manuales, piezas ausentes y cargas distintas.
let estable,objetivo,animacionMedia;
const botones=new Map();
for(const id of ["D1","D2","D3","D4","D5","R","M1","M2","N","P"]){
  const btn=document.createElement("button");
  btn.textContent=id;btn.id="prueba"+id;
  btn.onclick=()=>{
    const r=ensayo(id);
    $("palanca").value=r.palanca;
    for(const c of lista("bobinas"))c.checked=!!r.solenoides[c.value];
    for(const op of $("epc").options)if(+op.value===r.solenoides.EPC)$("epc").value=op.value;
    arrancar();
  };
  $("ordenes").append(btn);botones.set(id,btn);
}
function pararMedia(){
  cancelAnimationFrame(animacionMedia);animacionMedia=null;
  $("etiquetaMedia").hidden=true;
  $("verEstable").textContent="Animar régimen";
  $("mando").hidden=montaje;
}
function actualizarEquilibrio(opciones){
  pararMedia();
  const visible=!montaje&&opciones.modo==="conjunto";
  $("equilibrio").hidden=$("ordenes").hidden=!visible;
  if(!visible)return;
  const r=opciones.mando;
  let vector;
  for(const [id,boton] of botones){
    const orden=ensayo(id);
    const coincide=r.palanca===orden.palanca&&Object.keys(r.solenoides).every(k=>r.solenoides[k]===orden.solenoides[k]);
    boton.setAttribute("aria-pressed",String(coincide));
    if(coincide)vector=id;
  }
  // El objeto de régimen es independiente del estado angular transitorio.
  objetivo=banco(datos,{...opciones,precarga:false});
  try{estable=equilibrio(objetivo,opciones.par,opciones.carga);}
  catch(error){estable={relacion:null,motivo:"No se pudo cerrar el balance. "+error.message};}
  const rel=estable.relacion,refFord=ford[vector];
  $("estable").textContent=rel==null?"—":numero(rel,4);
  $("nominal").textContent=refFord==null?"—":numero(refFord,2);
  $("diferencia").textContent=rel==null||refFord==null?"—":numero(100*(rel/refFord-1),2)+" %";
  $("verEstable").disabled=rel==null;
  $("observacion").textContent=vector==="D2"
    ?"La segunda combina primera y sobremarcha. ATRA publica 1,86 y Ford 2001 indica 1,87."
    :vector==="R"?"El signo negativo indica giro inverso. La corona tiene 57 dientes y el solar 27."
    :"El cálculo usa el paso medio de los dientes y las fuerzas de los embragues.";
  const aplicados=Object.entries(estable.pares??{}).filter(([,par])=>Math.abs(par)>1e-8).map(([id])=>etiquetas[id]);
  $("flujoPar").textContent=(vector??"Señales manuales")+" · "+(estable.motivo??
    rpm(estable.entrada)+" → "+rpm(estable.salida)+" rpm · "+aplicados.join(" + "));
}
$("verEstable").onclick=()=>{
  if(animacionMedia!=null){pararMedia();pintar();return;}
  pausa();
  $("etiquetaMedia").hidden=false;$("mando").hidden=true;
  $("verEstable").textContent="Volver al arranque";
  const t0=performance.now();
  function mover(t){
    // Girar una copia de presentación. No alimentar el integrador de contactos.
    for(const id of objetivo.rotores)objetivo.q[id]=estable.velocidades[id]*((t-t0)/20000);
    vista.actualizar(objetivo,$("vista").value,$("interior").checked&&$("vista").value!=="linea");
    animacionMedia=requestAnimationFrame(mover);
  }
  animacionMedia=requestAnimationFrame(mover);
};
function parametros(){
  const invertidas=lista("invertir").filter(i=>i.checked).map(i=>+i.value);
  const ausentes=lista("satelites").filter(i=>i.checked).map(i=>+i.value);
  const modo=$("modo").value;
  if(modo==="conjunto"&&+$("retirar").value)ausentes.push(+$("retirar").value);
  const inicio=modo==="conjunto"?$("lanzamiento").value:"banco";
  return {modo,inerciaCarga:inicio==="banco"?0:inerciaRanger,precarga:inicio==="freno",mando:mando(),invertidas,mu:+$("mu").value,perfiles:!!+$("perfiles").value,ausentes,par:+$("par").value,carga:+$("carga").value};
}
function arrancar(){
  pausa();
  $("inicio").textContent="Iniciar";
  $("error").hidden=true;
  const modo=$("modo").value,conjunto=modo==="conjunto";
  const opciones=parametros();
  s=banco(datos,opciones);
  actualizarEquilibrio(opciones);
  ref={x:s.q[s.entrada],y:s.q[s.salida],ms:0};
  $("antes").hidden=$("condicion").hidden=!conjunto;
  $("masa").hidden=!s.inerciaCarga;
  $("inerciaExt").textContent="J externa · "+numero(s.inerciaCarga,3)+" kg·m²";
  $("condicion").textContent=s.apoyoInicial?
    "El par ya tomó los juegos. Reacción previa en el freno de "+numero(s.apoyoInicial.reaccion,3)+" N·m. Se suelta al iniciar.":
    opciones.precarga?"Sin apoyo estático. Se parte con los juegos centrados."+(s.errorAsiento?" "+s.errorAsiento:""):
    "Los juegos empiezan centrados. Al tomar contacto, el cociente puede ser muy alto si la salida apenas se mueve.";
  tomas.clear();$("intervalos").replaceChildren();
  $("apoyo").textContent=conjunto?"Par en el porta OD. La carga viscosa se suma a la inercia seleccionada.":
    "Freno auxiliar de 1 N·m en "+({b:374,o:271,f:367})[modo]+". Par a "+s.entrada+".";
  $("red").hidden=$("mediciones").hidden=!conjunto;
  $("estado").textContent=s.estrias.length+" uniones por flancos · solar doble 7D063 en tres secciones.";
  $("aviso").textContent=conjunto&&!s.periferia.perfiles?"Acoples originales. Los pares 263–271 y 354–274 giran sin tocar flancos.":"El banco parte con la presión estabilizada. Falta medir la pista de OD y verificar esta unidad.";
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
  const v=montaje?(ruta.k??$("tren").value):$("vista").value;
  $("rotulos").hidden=v!=="tres";
  $("interior").parentElement.hidden=v==="linea"||!!g.bandas[v];
  const rueda=g.ruedas[v];
  $("fichaPista").hidden=!rueda;
  if(rueda)$("fichaPista").textContent=rueda.n+" levas · "+rueda.codigo+" · Jaula Ø "+rueda.de+" × Ø "+rueda.di+" × "+numero(rueda.anchoJaula)+" mm · "+(rueda.pista===402?"Apoyo 402 · Pista 56600B Ø "+numero(rueda.radioPista*2,2)+" mm nominal (4.0 L)":"Muñón OD 267 · Pista estimada")+
    " · Apoyo axial estimado "+numero(rueda.longitud,3)+" de "+numero(rueda.ancho,3)+" mm. Pista exterior estimada.";
  $("corte").textContent=rueda?"Mostrar levas":g.paquetes[v]?"Ocultar tambor y cubo":"Ocultar mejillas";
  $("pie").hidden=montaje||!!etiquetas[v];
  if(animacionMedia==null)vista.actualizar(s,v,$("interior").checked&&v!=="linea",montaje?ruta:null,+$("cursor").value);
  if(montaje){
    const t=+$("cursor").value;
    $("porcentaje").textContent=numero(t*100,3)+" %";
    const d=(ruta.desde??ruta.d).map((n,i)=>n*(1-t)+(ruta.hasta?.[i]??0)*t);
    $("detalle").textContent=ruta.moviles?.[0]?.[0]==="T"?"Conformado estimado de ambos extremos a volumen constante.":
      ruta.punto&&Math.abs(t-ruta.t)<1e-8?
      "Cruce medido en X, Y, Z = ("+ruta.punto.map(n=>numero(n,3)).join(" · ")+") mm. La marca señala dónde se cruzan las superficies.":
      "Desplazamiento respecto al asiento "+numero(Math.hypot(...d),3)+" mm · giro "+numero(d[0]*(ruta.helice??ruta.pendiente??0)*180/Math.PI,2)+"°";
    return;
  }
  $("tiempo").textContent=numero(pasos*dt*1000,2)+" ms";
  $("progreso").value=pasos;
  $("rpmE").textContent=rpm(w[x])+" rpm";$("rpmS").textContent=rpm(w[y])+" rpm";
  $("cuenta").textContent=s.contactos.filter(f=>!f.cara&&f.impulso>0).length;
  const dx=q[x]-(ref?.x??0),dy=q[y]-(ref?.y??0);
  const cociente=dy?dx/dy:null;
  $("rel").textContent=cociente==null?"—":Math.abs(cociente)>=1e4?cociente.toExponential(2).replace(".",","):numero(cociente,4);
  $("desde").textContent="· desde "+numero(ref.ms,0)+" ms";
  $("rel").title="Giro de entrada dividido entre giro de salida";
  $("tomas").textContent=s.estrias.map(e=>{
    const t=tomas.get(e.a);
    return e.a+"–"+e.b+" "+(t?numero(t,2)+" ms":"sin carga");
  }).join(" · ");
  $("friccion").replaceChildren();
  if(s.periferia)for(const e of Object.values(s.periferia.elementos)){
    const fila=$("friccion").insertRow(),boton=document.createElement("button");
    boton.textContent=etiquetas[e.id];
    boton.onclick=()=>{$("vista").value=e.id;pintar();};
    fila.insertCell().append(boton);
    fila.className=e.estado;
    for(const dato of [e.psi==null?"—":numero(e.psi),numero(e.holgura,3),numero(e.par,3),
        numero(-e.neg)+" / "+numero(e.pos),rpm(e.deslizamiento),numero(e.calor,5),e.estado])
      fila.insertCell().textContent=dato;
  }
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
  activo=false;cancelAnimationFrame(cuadro);limite=tMax;
  $("inicio").textContent=s?.pasos>=tMax?"Repetir":s?.pasos?"Continuar":"Iniciar";
}
function avanzar(n){
  try{
    for(let j=0;j<n&&s.pasos<tMax;j++){
      const x=s.entrada,y=s.salida;
      if(s.pasos%1000===0)ref={x:s.q[x],y:s.q[y],ms:s.pasos*(dt*1000)};
      s.avanzar();
      for(const f of s.contactos)if(f.tipo==="estría"&&f.impulso>0&&!tomas.has(f.a))tomas.set(f.a,s.pasos*dt*1000);
      if(s.pasos%1000===0){
        const fila=$("intervalos").insertRow();
        const dx=s.q[x]-ref.x,dy=s.q[y]-ref.y;
        for(const valor of [ref.ms+"–"+(ref.ms+50),numero(dx,8),numero(dy,8),dy?numero(dx/dy,4):"—"])
          fila.insertCell().textContent=valor;
      }
    }
  }catch(e){
    $("error").hidden=false;$("error").textContent=e.message;pausa();
  }
  pintar();
  if(s.pasos===tMax)pausa();
}
let limite=tMax;
function animar(){
  const n=Math.min(+$("ritmo").value,limite-s.pasos);
  avanzar(n);
  if(s.pasos>=limite)pausa();
  if(activo)cuadro=requestAnimationFrame(animar);
}
$("inicio").onclick=()=>{
  if(activo)return pausa();
  if(s.pasos===tMax)arrancar();
  activo=true;$("inicio").textContent="Pausa";
  cuadro=requestAnimationFrame(animar);
};
$("ventana").onclick=()=>{
  pausa();
  if(s.pasos===tMax)arrancar();
  limite=Math.min(tMax,s.pasos+1000);
  activo=true;$("inicio").textContent="Pausa";
  cuadro=requestAnimationFrame(animar);
};
$("lanzamiento").onchange=arrancar;
$("paso").onclick=()=>{pausa();avanzar(1);pausa();};
$("reiniciar").onclick=arrancar;
$("ajustes").onchange=e=>{
  if(e.target.closest("#senales")&&s.pasos&&s.pasos<tMax){
    try{
      s.periferia.actualizar(mando());
      actualizarEquilibrio(parametros());
      $("aviso").textContent="Cambio de señales a los "+numero(s.pasos*dt*1000,2)+" ms. Se conservan los giros y el calor acumulado.";
      $("error").hidden=true;
    }catch(error){pausa();$("error").hidden=false;$("error").textContent=error.message;}
  }else if(e.target.id==="modo")cambiarModo();
  else arrancar();
};
$("vista").onchange=$("interior").onchange=pintar;
$("centrar").onclick=vista.centrar;
const rutas=()=>datos.rutas.filter(r=>datos[$("tren").value].partes.some(p=>p.id===parseInt(String(r.a).replace(/^\D/,""))));
for(const tipo of new Set(datos.rutas.map(r=>r.tipo))){
  $("tipo").add(new Option(tipo[0].toUpperCase()+tipo.slice(1),tipo));
}
$("tipo").value="helicoidal";
for(const e of datos.etapas)$("etapa").add(new Option(e.numero+" · "+e.nombre,e.numero));
let animacion;
function pararPaso(){
  cancelAnimationFrame(animacion);
  animacion=null;
  $("repetir").textContent=$("reproducir").textContent="Reproducir";
}
function etapa(){
  pararPaso();
  ruta=datos.etapas[$("etapa").selectedIndex];
  $("anterior").disabled=ruta.numero===1;
  $("siguiente").disabled=ruta.numero===datos.etapas.length;
  $("titulo").textContent=(nombres[ruta.k]??"Conjunto")+" · "+ruta.nombre;
  $("avancePlan").textContent="Paso "+ruta.numero+" de "+datos.etapas.length+
    (ruta.solidarias.length?" · El tambor "+ruta.solidarias.join(", ")+" gira con el porta durante la inserción.":"");
  $("resultado").textContent=ruta.fallos.length?"Revisar interferencia":("Recorrido libre · "+ruta.total+" pares comprobados");
  $("resultado").style.color=ruta.fallos.length?"var(--ambar)":"var(--verde)";
  $("testigo").hidden=true;
  $("cursor").disabled=false;
  $("cursor").value=0;
  pintar();
}
$("etapa").onchange=etapa;
for(const [id,n] of [["anterior",-1],["siguiente",1]])$(id).onclick=()=>{
  $("etapa").selectedIndex+=n;
  etapa();
};
$("reproducir").onclick=()=>{
  if(animacion!=null)return pararPaso();
  $("repetir").textContent=$("reproducir").textContent="Pausa";
  const final=ruta.punto?ruta.t:1;
  const inicio=performance.now(),t=+$("cursor").value>=final?0:+$("cursor").value;
  function cuadroPaso(ahora){
    const f=Math.min(final,t+(ahora-inicio)/3000);
    $("cursor").value=f;
    pintar();
    if(f<final)animacion=requestAnimationFrame(cuadroPaso);else pararPaso();
  }
  animacion=requestAnimationFrame(cuadroPaso);
};
$("repetir").onclick=$("reproducir").onclick;
const {revision,montadas,fallos,rutas:total}=g.inspeccion;
const recorridos=revision.slice();
for(const nombre of new Set(montadas.map(r=>r.etapa))){
  const par=montadas.filter(r=>r.etapa===nombre);
  recorridos.push({...par[0],moviles:par.map(r=>r.a),fijas:[par[0].b],estado:Math.max(...par.map(r=>r.estado))});
}
const selector=$("obstaculo");
const camino=r=>(r.moviles?.join(" + ")??r.a)+" → "+r.b;
let grupo,alterno=false;
for(const [i,r] of recorridos.entries()){
  if(i===0||i===16||i===22){
    grupo=document.createElement("optgroup");
    grupo.label=i===0?"Entradas verificadas":i===16?"Comparar ambos lados":"Conjuntos montados";
    selector.append(grupo);
  }
  grupo.append(new Option((r.moviles?r.etapa:i+1)+" · "+camino(r),i));
}
$("resumenMontaje").textContent=(total-fallos.length)+" de "+total+" barridos libres. Los seis choques se conservan para comparar el lado de entrada.";
const nombrePieza=id=>g.partes.find(p=>p.id===id)?.nombre??({267:"Porta OD",271:"Solar OD",274:"Flecha central",368:"Camisa del solar",382:"Tambor de baja"}[id]??"");
function bloqueo(otro=false){
  pararPaso();
  const i=selector.selectedIndex,base=recorridos[i];
  alterno=otro&&!!base.alternativa;
  const r=alterno?base.alternativa:base;
  ruta={...r,k:"linea",d:[r.dx,0,0],punto:r.estado===1?r.punto:null};
  $("titulo").textContent=camino(r)+" · "+(r.moviles?r.etapa:nombrePieza(r.a));
  $("resultado").textContent=(r.estado===1?"Interferencia":r.estado?"Sin resolver":"Recorrido libre")+" · desde "+(r.dx<0?"−X":"+X");
  $("resultado").style.color=r.estado?"var(--ambar)":"var(--verde)";
  $("testigo").hidden=!ruta.punto;
  $("contrario").hidden=!base.alternativa;
  $("contrario").textContent=alterno?"Volver al cruce":"Ver entrada libre";
  $("previo").disabled=i===0;
  $("proximo").disabled=i===recorridos.length-1;
  const texto=r.moviles?"La rueda libre se desplaza junto con su soporte.":base.alternativa?
    "El choque depende del lado de entrada. Compara las dos trayectorias.":r.antes==="indeterminado"?
    "Las dos caras llegan al mismo plano de apoyo. Se verificó la pérdida de precisión al exportarlas.":
    "El cruce anterior quedó libre al corregir el perfil del tambor y su alojamiento.";
  $("historia").textContent=texto+" Se mantiene fija la pieza "+r.b+" ("+nombrePieza(r.b)+").";
  $("cursor").disabled=false;
  ir();
}
selector.onchange=()=>bloqueo();
$("contrario").onclick=()=>bloqueo(!alterno);
for(const [id,n] of [["previo",-1],["proximo",1]])$(id).onclick=()=>{
  selector.selectedIndex+=n;
  bloqueo();
};
for(const [id,v] of [["frontal","ofree"],["trasera","bfree"]])$(id).onclick=()=>{
  if($("modo").value!=="conjunto"){$("modo").value="conjunto";cambiarModo();}
  $("vista").value=v;$("interior").checked=true;location.hash="giro";
};
function analisis(){
  pararPaso();
  const plan=$("analisis").value==="secuencia";
  $("plan").hidden=!plan;
  const fallos=$("analisis").value==="friccion";
  $("alternativas").hidden=plan||fallos;
  $("bloqueos").hidden=!fallos;
  if(plan)etapa();else if(fallos)bloqueo();else opciones();
}
$("analisis").onchange=()=>{
  const ver=$("analisis").value==="friccion";
  history.replaceState(null,"",ver?"#revision":"#armado");
  marca("armado",!ver);marca("rutas22",ver);
  analisis();
};
function ir(){
  $("cursor").value=ruta.t??(ruta.dx!=null?0:1);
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
$("testigo").onclick=ir;$("cursor").oninput=()=>{pararPaso();pintar();};
function seccion(){
  pausa();
  const ver=location.hash==="#revision";
  montaje=ver||location.hash==="#armado";
  if(ver)$("analisis").value="friccion";
  else if(montaje)$("analisis").value="secuencia";
  marca("rutas22",ver);
  marca("armado",montaje&&!ver);marca("giro",!montaje);
  for(const id of ["ajustes","mando","vistas","pie"])$(id).hidden=montaje;
  for(const id of ["panelRevision","trayecto","titulo"])$(id).hidden=!montaje;
  pararPaso();
  actualizarEquilibrio(parametros());
  if(montaje)analisis();else pintar();
}
$("rutas22").onclick=()=>location.hash="revision";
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
