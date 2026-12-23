import { Box3, Raycaster, Vector2 } from "three";
import {
  PI,
  boltPlanURL,
  elementNames,
  gearKeys,
  sections,
  sourceBase,
  sources,
  trains,
  twoDigits,
} from "./datos.js";
import { actuator } from "./cinematica.js";
import { allParts, toothProfile } from "./geometria.js";
import {
  applyPose,
  assembly,
  explodedOffsets,
  extensionHousing,
  flexplate,
  fullOffsets,
  impeller,
  indicators,
  inventory,
  lowDrum,
  parkPawl,
  pumpBody,
  valveBody,
} from "./modelo3d.js";
import { attachPhotos, photoKinds } from "./fotos.js";
import {
  axisY,
  byId,
  controls,
  cutPlane,
  drawScene,
  grid,
  mainCamera,
  modelRoot,
  renderer,
  stage,
  vec3,
} from "./escena.js";
import {senal} from "../fisica/senales.js";
import {coordenada,leerGiro,fraccion,estado,funcion} from "../fisica/piezas.js";
import { exportGLB } from "./glb.js";
import { initBoltPlan } from "./tornillos.js";

function renderPhotoLinks(i) {
  let e = i?.photo;
  (byId("sidePhoto").dataset.key !== i?.number && closeComparison(),
    (byId("photoLink").hidden = !e?.image),
    (byId("pairBtn").hidden = !e?.image),
    (byId("sourceLink").hidden = !e?.url || e?.url === e?.image),
    (byId("noPhoto").hidden = e?.kind !== "s"),
    e?.image
      ? ((byId("photoLink").href = e.image),
        (byId("photoLink").textContent = "Foto · " + photoKinds[e.kind].toLowerCase() + " ↗"),
        (byId("sourceLink").href = e.url))
      : (byId("photoLink").removeAttribute("href"), byId("sourceLink").removeAttribute("href")),
    (byId("allPhotos").textContent = e ? "Índice" : "Fotos de referencia"));
}
function initPhotoIndex(i, e, t, n, s) {
  let r = byId("photoDialog"),
    a = byId("photosList"),
    o = byId("photoSearch"),
    l = byId("grade"),
    c = byId("zone");
  for (let [u, d] of Object.entries(photoKinds))
    l.add(new Option(d + " · " + i.filter((f) => f.photo.kind === u).length, u));
  e.slice(1).forEach(([u], d) => c.add(new Option(u, String(d + 1))));
  function h() {
    let u = t(o.value),
      d = i.filter(
        (g) =>
          (!l.value || g.photo.kind === l.value) &&
          (!c.value || String(g.s) === c.value) &&
          t(g.n + " " + g.ref + " " + g.number + " " + e[g.s][0]).includes(u),
      );
    (a.replaceChildren(), (byId("photoCount").textContent = d.length + " de " + i.length));
    let f = document.createDocumentFragment();
    for (let g of d) {
      let { kind: _, note: m, url: p, image: y } = g.photo,
        x = document.createElement("article");
      ((x.dataset.photo = g.number), (x.className = "photoRow"));
      let v = document.createElement("div"),
        A = document.createElement("b");
      A.textContent = g.number + " · " + g.n;
      let T = document.createElement("small");
      T.textContent = e[g.s][0] + (g.ref ? " · " + g.ref : "");
      let R = document.createElement("p");
      ((R.textContent = m), v.append(A, T, R));
      let z = document.createElement("div"),
        M = document.createElement("button");
      ((M.textContent = "Aislar en 3D"),
        M.addEventListener("click", () => {
          (r.close(), n(g));
        }));
      let E = document.createElement("strong");
      if (((E.textContent = photoKinds[_]), (E.dataset.kind = _), z.append(E, M), y)) {
        let O = document.createElement("button");
        ((O.textContent = "Comparar"),
          (O.className = "referenceAction"),
          (O.onclick = () => {
            (r.close(), n(g), comparePhoto(g));
          }),
          z.append(O));
      }
      if (p)
        for (let [O, K] of p === y
          ? [["Ver foto ↗", y]]
          : [
              ["Ver foto ↗", y],
              ["Fuente ↗", p],
            ]) {
          let Q = document.createElement("a");
          ((Q.href = K),
            (Q.rel = "noopener noreferrer"),
            (Q.target = "_blank"),
            (Q.textContent = O),
            z.append(Q));
        }
      (x.append(v, z), f.append(x));
    }
    (a.append(f),
      d.length || (a.textContent = "Sin coincidencias. Prueba otra referencia o cambia los filtros."),
      (a.scrollTop = 0));
  }
  for (let u of [o, l, c]) u.oninput = h;
  ((byId("closePair").onclick = closeComparison),
    (byId("closePhotos").onclick = () => r.close()),
    (byId("allPhotos").onclick = () => {
      let u = s();
      if (((o.value = ""), (l.value = ""), (c.value = u?.s || ""), h(), r.showModal(), u?.number)) {
        let d = a.querySelector('[data-photo="' + u.number + '"]');
        (d.classList.add("looking"), d.scrollIntoView({ block: "start" }));
      }
    }));
}
// Una imagen de conjunto se compara con las piezas que aparecen juntas.
// No se cambia lo que el usuario ya desmontó ni el orden del inventario.
let comparison = null;
function companionParts(part) {
  const samePhoto = (p) => p.photo.url === part.photo.url;
  let matches;
  if (part.ref.startsWith("7A103")) matches = (p) => p.ref.startsWith("7A103");
  else if (part.ref === "7C498" || part.ref.startsWith("7C498 ")) matches = (p) => p.ref.startsWith("7C498");
  else if (part.photo.kind === "c" && part.photo.more.length) matches = samePhoto;
  if (!matches) return [part];
  return inventory.filter(matches);
}
function composeComparison(part, index, grouped) {
  const members = companionParts(part);
  const toggle = byId("photoGroup");
  toggle.hidden = members.length < 2;
  toggle.textContent = grouped ? "Solo pieza" : "Mostrar conjunto";
  toggle.onclick = () => composeComparison(part, index, !grouped);
  const photoViews = {
    "7D064": [
      [-2.85, 0.14, 1],
      [2.6, 0.38, 1],
      [-0.03, 0.04, 1],
    ],
    "7A103": [
      [-2.5, 0.51, 1],
      [1.8, 0.34, 1],
      [-0.1, 0.075, 1],
    ],
    7653: [
      [-2.08, 0.64, 1],
      [1.6, 0.51, 1],
      [0.05, 0.085, 1],
    ],
    "7D392": [
      [-1.88, 0.73, 1],
      [1.57, 0.76, 1],
      [0.05, 0.06, 1],
    ],
    "7A153": [
      [-1.34, 0.85, 1],
      [1.83, 0.3, 1],
      [0.37, 0.06, 1],
    ],
    "7C498": [
      [-2.5, 0.56, 1],
      [3.5, 0.21, 1],
      [-0.37, 0.1, 1],
    ],
    "7D044": [
      [2.43, 0.22, 1],
      [-1.15, 0.33, 1],
      [0.07, 0.16, 1],
    ],
  };
  const reference = Object.keys(photoViews).find((ref) => members.some((p) => p.ref.startsWith(ref)));
  comparison = {
    members: new Set(grouped ? members : [part]),
    grouped,
    view: photoViews[reference]?.[index],
  };
  byId("angle").value = "iso";
  layout(false, true);
  frameView(true, true);
}

function closeComparison() {
  let i = byId("sidePhoto");
  i.hidden ||
    ((i.hidden = true),
    byId("photoImage").removeAttribute("src"),
    (byId("photoImage").onerror = byId("photoImage").onload = null),
    byId("workspace3d").classList.remove("pair"),
    delete i.dataset.key);
  if (comparison) {
    comparison = null;
    if (isolated && selected) {
      layout(false, true);
      frameView(true, true);
    }
  }
}
function comparePhoto(i) {
  if (!i?.photo?.image) return;
  let e = byId("sidePhoto"),
    t = byId("photoImage"),
    n = byId("photoState");
  if (e.dataset.key === i.number) {
    closeComparison();
    return;
  }
  let { note: s, kind: r, url: a, image: o } = i.photo;
  ((e.dataset.key = i.number),
    (byId("pairTitle").textContent = i.n),
    (byId("pairType").textContent = "Foto · " + photoKinds[r]),
    (byId("pairNote").textContent = s),
    (byId("pairSource").href = a),
    (byId("pairRaw").href = o),
    byId("workspace3d").classList.add("pair"),
    (e.hidden = false),
    (n.textContent = "Cargando foto externa…"),
    (n.hidden = false),
    (t.hidden = true),
    (t.onload = () => {
      ((n.hidden = true), (t.hidden = false));
    }),
    (t.onerror = () => {
      ((n.hidden = false),
        (t.hidden = true),
        (n.textContent = "El servidor no mostró la imagen. Prueba los enlaces de foto y fuente."));
    }),
    (t.alt = i.n + " · referencia de " + photoKinds[r].toLowerCase()),
    (t.src = o));
  composeComparison(i, 0, true);
  const photos = [o, ...(i.photo.more || [])];
  const strip = byId("photoAngles");
  strip.replaceChildren();
  strip.hidden = photos.length === 1;
  if (!strip.hidden)
    photos.forEach((url, index) => {
      const btn = document.createElement("button");
      btn.textContent = "Foto " + (index + 1);
      btn.setAttribute("aria-pressed", String(index === 0));
      btn.classList.toggle("on", index === 0);
      btn.onclick = () => {
        for (const item of strip.children) {
          item.classList.toggle("on", item === btn);
          item.setAttribute("aria-pressed", String(item === btn));
        }
        n.textContent = "Cargando foto externa…";
        n.hidden = false;
        t.hidden = true;
        t.src = url;
        t.alt = i.n + " · foto " + (index + 1);
        byId("pairRaw").href = url;
        composeComparison(i, index, comparison.grouped);
      };
      strip.append(btn);
    });
}

attachPhotos(inventory);
initPhotoIndex(
  inventory,
  sections,
  normalizeSearch,
  (i) => {
    (chooseSection(i.s),
      selectPart(i, true),
      isolated || byId("solo").click(),
      innerWidth <= 820 && byId("stage").scrollIntoView({ block: "start" }));
  },
  () => selected,
);

byId("sources").innerHTML = sources
  .map(
    ([i, e]) =>
      '<a target="_blank" rel="noopener" href="' +
      (typeof e == "number" ? sourceBase + e : e) +
      '">' +
      i +
      " ↗</a>",
  )
  .join(" ");

let controlador,actual=null,config=null,registro=[],revision=-1,viendo=false,origenVideo=0,
    ultimoDibujo=0,pendiente=false,fallo="",marca="",firma="",enviado=false;
const ports=["fwd","direct","coast","od","int","low"];
const fmt=(n,d=1)=>Number.isFinite(n)?n.toFixed(d).replace(".",","):"—";
const ver=(id,t)=>{const n=byId(id);if(n.textContent!==String(t))n.textContent=t;};
function solicitud(){
  return {...senal(selectedGear,byId("selector").value),epc:+byId("load").value/100,
    carga:+byId("torque").value/100,modo:byId("wheelModel").value};
}
function enviar(tipo,resto={}){
  controlador?.postMessage({tipo,ritmo:+byId("slow").value,activo:running,ciclo:cycling,...resto});
}
function terminar(){
  controlador?.terminate();controlador=null;actual=null;config=null;registro=[];
  revision=-1;viendo=false;pendiente=false;fallo="";firma="";enviado=false;
  byId("cierres").replaceChildren();
}
function errorBanco(s){
  fallo=s;running=false;cycling=false;pendiente=false;
  renderSimulation();
}
function iniciarBanco(aviso=""){
  terminar();marca=aviso;
  const url=URL.createObjectURL(new Blob([__FISICA__],{type:"text/javascript"}));
  const w=controlador=new Worker(url);
  URL.revokeObjectURL(url);
  w.onerror=e=>{if(w===controlador)errorBanco(e.message||"El navegador bloqueó el banco");};
  w.onmessage=({data:r})=>{
    if(w!==controlador||!simulating)return;
    if(r.error){errorBanco(r.error);return;}
    if(r.config){
      config=r.config;
      const {bits,palanca}=config.solicitud;
      config.tecla=["M1","M2"].includes(palanca)?(palanca==="M1"?"1":"3"):
        palanca==="D"?(bits==="0001"?"4":gearKeys.find(k=>/^\d$/.test(k)&&senal(k).bits===bits)):palanca;
      enviado=false;
    }
    const m=r.muestra;
    const f={c:config,m,tasa:r.tasa};
    const ultimo=registro.at(-1);
    if(ultimo?.m.t===m.t&&ultimo.c===config)registro[registro.length-1]=f;
    else if(registro.length>1&&m.t-registro.at(-2).m.t<.001&&!r.config&&!r.pasoHecho&&!r.pausa&&!m.fin
      &&ultimo.c===registro.at(-2).c&&ultimo.m.validada?.t!==ultimo.m.t)registro[registro.length-1]=f;
    else registro.push(f);
    if(registro.length>5000&&revision<0){
      registro.splice(0,500);
      for(const boton of [...byId("cierres").children])if(boton.t<registro[0].m.t)boton.remove();
    }
    if(m.validada&&m.validada.nombre!==ultimo?.m.validada?.nombre){
      const b=document.createElement("button"),v=m.validada;
      b.t=m.t;b.title="Revisar a "+fmt(m.t,5)+" s";
      b.textContent=v.nombre+" · "+fmt(v.relacion,4);
      b.onclick=()=>{
        const i=registro.findIndex(x=>x.m.t===b.t&&x.c===f.c);
        if(i>=0){byId("history").value=i;byId("history").oninput();}
      };
      const hitos=byId("cierres");
      if(hitos.children.length===6)hitos.firstElementChild.remove();
      hitos.append(b);
    }
    if(m.fin){running=false;cycling=false;fallo=m.fin;}
    if(revision<0)actual=f;
    pendiente=true;
    if(r.config||r.pausa||r.pasoHecho||m.fin)ultimoDibujo=0;
    if(r.umbral&&cycling&&running&&!enviado&&config.solicitud.bits===solicitud().bits){
      if(m.validada.nombre!=="D"+selectedGear){
        marca="El estado detectado difiere de la orden";cycling=false;pausar();return;
      }
      if(+selectedGear<(byId("selector").value==="OFF"?4:5))shift(String(+selectedGear+1),true);
      else{cycling=false;pausar();}
    }
  };
  enviar("iniciar",{solicitud:solicitud()});
  dirty=true;
}
function pausar(){
  running=false;viendo=false;enviar("pausa");renderSimulation();
}
function volver(){
  revision=-1;viendo=false;
  actual=registro.at(-1)??null;
  pendiente=true;ultimoDibujo=0;
}
function configurar(){
  volver();enviado=true;
  enviar("cambiar",{solicitud:solicitud()});
  renderSimulation();
}
function shift(tecla,ciclo=false){
  if(!simulating)return;
  const previo=selectedGear;
  const selector=byId("selector").value;
  if(!ciclo)cycling=false;
  if(/^\d$/.test(tecla)){
    if(selector==="M1")tecla="1";
    if(selector==="M2")tecla="3";
    if(selector==="OFF"&&tecla==="5")tecla="4";
  }
  selectedGear=tecla;
  const reinicio=previo!==tecla&&([tecla,previo].some(x=>x==="P"||x==="R"));
  if((previo==="R")!==(tecla==="R"))byId("load").value=demanda[tecla==="R"?"R":"D"];
  marca="";
  if(reinicio||fallo||!controlador)iniciarBanco("Nuevo ensayo desde reposo");
  else configurar();
  renderSimulation();dirty=true;
}
function isActive(p){
  if(!actual)return false;
  return ["accionada","energizado","regulando","enclavada","patina","sostiene","aplicado"].includes(estado(p,actual.c,actual.m));
}
function ficha(c,m){
  const p=selected??inventory[+byId("livePart").value-1];
  if(!p)return;
  const k=coordenada(p,c),id=p.role,d=c.elementos[id],u=estado(p,c,m);
  ver("partFunction",funcion(p));
  const partes=[];
  if(k==="stator")partes.push("Estator sin rotor independiente");
  else if(k)partes.push(fmt(leerGiro(k,m,true))+" rpm");
  if(p.orbit)partes.push("órbita "+fmt(leerGiro(p.orbit,m,true))+" rpm");
  if(p.carrete)partes.push("carrera del carrete "+fmt(100*fraccion(p,c))+" %");
  if(u)partes.push(u);
  if(d){
    if(d.psi!=null)partes.push(fmt(d.psi)+" psi netos",fmt(d.F,0)+" N de aplicación",fmt(d.carrera,3)+" mm de carrera");
    if(!m.cambio)partes.push("par del conjunto "+fmt(m.par[id]??0)+" N·m",fmt(m.Q[id],2)+" J");
    if(m.ruedas[id])partes.push("Δ "+fmt(m.ruedas[id].dw*30/Math.PI)+" rpm");
    if(m.ruedas[id])partes.push(d.limite==null?"Acuñamiento ideal":"Límite estimado "+fmt(d.limite)+" N·m");
    else if(m.dw[id]!=null)partes.push("Δ máx. "+fmt(m.dw[id]*30/Math.PI)+" rpm");
    if(id==="ofree"&&!m.cambio)partes.push("Hertz estimado "+fmt(m.presion273,0)+" MPa",fmt(m.local273,2)+" µm locales");
  }
  if(/^SS[1-4]$/.test(id))partes.push(fmt(c.p["SS"+"ABCD"[+id[2]-1]])+" psi");
  if(p.role==="EPC")partes.push(fmt(c.p.EPC)+" psi");
  if(k==="engine"&&!m.cambio)partes.push(fmt(m.Tm)+" N·m de motor");
  if(!partes.length)partes.push("Sin movimiento independiente en el banco");
  byId("partState").textContent=partes.join(" · ");
}
function renderSimulation(){
  if(!simulating)return;
  const selector=byId("selector").value,manual=selector.startsWith("M");
  const verGrabacion=revision>=0;
  const m=actual?.m,c=actual?.c;
  const s=c?.solicitud??solicitud();
  const rango=s.palanca;
  const lectura=verGrabacion?"Revisión":fallo||(!actual?"Preparando…":enviado?"Conmutando":running?"En vivo":"Pausa");
  if(!m)ver("liveState",lectura);
  byId("liveState").toggleAttribute("data-warn",!!fallo);
  ver("pause",running||viendo?"Ⅱ Pausa":"▶ Seguir");
  ver("cycle",cycling?"■ Ciclo":selector==="OFF"?"▶ 1–4":"▶ 1–5");
  byId("cycle").disabled=manual;
  byId("stepPhysics").disabled=!!fallo;
  byId("review").disabled=registro.length<2;
  byId("history").max=Math.max(0,registro.length-1);
  byId("history").value=verGrabacion?revision:registro.length-1;
  byId("live").classList.toggle("on",!verGrabacion);
  for(const o of byId("gears").children){
    const tecla=o.dataset.gear;
    o.classList.toggle("on",verGrabacion?c.tecla===tecla:selectedGear===tecla);
    o.disabled=tecla==="5"&&selector==="OFF"||manual&&/^[1-5]$/.test(tecla)&&tecla!==(selector==="M1"?"1":"3");
  }
  ver("modeTitle", "Palanca "+rango+" · "+s.bits);
  ver("detected",m?.validada?.nombre??"—");
  ver("torqueRead",Math.round(100*s.carga)+" %");ver("loadRead",Math.round(100*s.epc)+" %");
  const libre=rango==="N"||rango==="P";
  ver("driveNote",fallo?fallo+" · Reinicia para continuar.":!m?"Iniciando la dinámica desde reposo…":
    (marca?marca+" · ":"")+(libre?(rango==="P"?"Estacionamiento":"Neutral"):
    m.cambio?"Mando nuevo · avanza para medir":m.patinan.length?"Patina · "+m.patinan.map(id=>elementNames[id]).join(", "):
    m.validada?"Relación válida a "+fmt(m.validada.t,4)+" s":"En transición · midiendo 100 ms"));
  if(!m){
    for(const id of ["partFunction","ratio","out","speedOut","turboOut","axleOut","simTime","partState","calc","driveHow","linePressure","epcPressure","turbineTorque"])ver(id,"—");
    return;
  }
  ver("simTime",fmt(m.t,4)+" s");
  ver("liveState",lectura+(running&&!verGrabacion&&!fallo&&actual.tasa?" ×"+fmt(actual.tasa,3):""));
  const rpm=k=>leerGiro(k,m,true);
  ver("speedOut",fmt(m.rpm,0)+" rpm");ver("turboOut",fmt(rpm("in"),0));ver("axleOut",fmt(rpm("out"),0));
  ver("out",fmt(rpm("out")));ver("outUnit",rpm("out")<0?"Giro inverso":rpm("out")>0?"Avance":"Reposo");
  ver("ratio",libre||!Number.isFinite(m.relacion)?"—":Math.abs(m.relacion)>999?m.relacion.toExponential(1):fmt(m.relacion,4));
  ver("ratioState",libre?"Sin tracción":m.validada?"Validada · 100 ms":"Instantánea");
  ver("oilMode",rango+" · "+(s.modo==="hertz"?"Estimada":s.modo==="ideal"?"Ideal":"Mixta"));
  ver("linePressure",fmt(c.p.LINEA));ver("epcPressure",fmt(c.p.EPC));ver("turbineTorque",m.cambio?"—":fmt(m.Tt));
  ver("calc",(m.cambio?"Par pendiente":"Motor "+fmt(m.Tm)+" N·m")+" · Deslizamiento del convertidor "+fmt((1-rpm("in")/m.rpm)*100)+" %");
  ver("driveHow","Residuo máximo "+m.error.toExponential(2)+" J · "+m.impactos+" impactos · Paso 0,05 ms");
  for(const key of ports){
    const fila=byId("ch-"+key),psi=c.elementos[key].psi;
    fila.children[1].value=Math.max(0,psi);fila.children[2].textContent=fmt(psi);
    fila.classList.toggle("fed",psi>0);
  }
  for(const btn of byId("solState").children){
    const j=+btn.dataset.ss[2]-1;
    btn.textContent="SS"+"ABCD"[j]+" "+s.bits[j];btn.classList.toggle("lit",s.bits[j]==="1");
  }
  for(const btn of byId("active").children){
    const role=btn.dataset.role;
    btn.classList.toggle("lit",isActive({role}));btn.classList.toggle("slipping",m.patinan.includes(role));
    btn.title=estado({role},c,m)??"";
  }
  if(trainsOnly)byId("kinematics").innerHTML=["o","f","b"].map((k,j)=>
    "<div><b>"+["OD","Avance","Baja / R"][j]+"</b><span>Solar "+fmt(rpm(k+"s"),0)+"</span><span>Corona "+fmt(rpm(k+"r"),0)+"</span><span>Porta "+fmt(rpm(k+"c"),0)+"</span></div>").join("");
  if(selected?.number)byId("livePart").value=Number(selected.number);
  byId("focusPart").textContent=isolated?"Volver":"Aislar";
  ficha(c,m);
}
function dibujarBanco(ahora){
  if(viendo){
    const objetivo=(ahora-origenVideo)/1000;
    while(revision<registro.length-1&&registro[revision+1].m.t<=objetivo)revision++;
    actual=registro[revision];pendiente=true;
    if(revision>=registro.length-1){viendo=false;ultimoDibujo=0;}
  }
  if(!actual||(!dirty&&!pendiente))return;
  const {c,m}=actual;
  const clave=[c.serie,m.patinan.join(),m.ruedas.ofree?.estado,m.ruedas.bfree?.estado].join("/");
  if(clave!==firma){firma=clave;updateMaterials();}
  applyPose(c,m,trainsOnly);
  if(ahora-ultimoDibujo>65||!running&&!viendo){renderSimulation();ultimoDibujo=ahora;}
  pendiente=false;dirty=true;
}

let savedView = null,
  trainsOnly = false,
  sectionId = 0,
  simulating = false,
  viewMode = "cut",
  selected = null,
  isolated = false,
  spread = 0,
  removed = new Set(),
  servoTest = false,
  autoStep = 0,
  stepDirection = 1,
  nextStepAt = 0,
  selectedGear = "1",
  running = true,
  cycling = false,
  labelsEnabled = false,
  dirty = true,
  cameraGoal = null,
  lastTime = 0;
let stepTime = 0,
  movingPart = null,
  stepMessage = null;

function sectionParts(i) {
  return i === 0 ? inventory : inventory.filter((e) => e.s === i);
}
function listedParts() {
  return servoTest
    ? allParts.filter((i) => i.s === 8 && (i.tool || i.travel === "rear"))
    : sectionParts(sectionId);
}


const cameraViews = {
  iso: [-0.455, 0.345, 1],
  side: [0, 0, 1],
  bottom: [0, -1, 0.001],
  top: [0, 1, 0.001],
  front: [-1, 0, 0],
  back: [1, 0, 0],
};
function frameView(i = false, e = false) {
  let t = cameraViews[byId("angle").value];
  if (viewMode === "full" && byId("angle").value === "iso" && !sectionId) t = [-0.625, 0.395, 1];
  isolated &&
    selected &&
    byId("angle").value === "iso" &&
    ([1, 2, 3, 4, 5, 6, 11].includes(selected.s)
      ? (t = [["7A360", "7D044", "7L669"].includes(selected.ref) ? 1.23 : -1.23, 0.48, 0.82])
      : selected.ref === "7D189"
        ? (t = [-0.13, 0.88, 1])
        : selected.ref === "7D021"
          ? (t = [-0.94, 0.14, -0.52])
          : selected.ref === "7D029"
            ? (t = [-0.16, 1, 0.2])
            : selected.ref === "7Z409"
              ? (t = [0.57, 0.36, -1])
              : selected.ref === "7A008"
                ? (t = [0, 1, 0.001])
                : [8, 9, 10].includes(selected.s) &&
                  (t = [-0.265, selected.ref === "7A098" ? 1 : -1, 0.453]));
  if (isolated && comparison?.view && byId("angle").value === "iso") t = comparison.view;
  let n = i ? vec3(...t).normalize() : mainCamera.position.clone().sub(controls.target).normalize();
  n.length() || (n = vec3(...cameraViews.iso).normalize());
  let s = new Box3(),
    r = [];
  if (trainsOnly) {
    let d = Math.max(6.88, 3.86 / (Math.tan((mainCamera.fov * PI) / 360) * mainCamera.aspect));
    ((cameraGoal = { target: vec3(), pos: n.multiplyScalar(d) }),
      e &&
        (mainCamera.position.copy(cameraGoal.pos),
        controls.target.set(0, 0, 0),
        controls.update(),
        (cameraGoal = null)),
      (dirty = true));
    return;
  }
  for (let d of allParts)
    if (d.wanted) {
      let f = d.local.clone().translate(d.target);
      if (simulating && (d.orbit || d.bank)) {
        let g = Math.hypot(d.b.y, d.b.z) + d.size.y / 2;
        ((f.min.y = f.min.z = -g), (f.max.y = f.max.z = g));
      }
      (s.union(f), r.push(f));
    }
  if (s.isEmpty()) {
    for (let d of listedParts()) (s.union(d.bounds), r.push(d.bounds));
    if (s.isEmpty()) return;
  }
  let a = s.getCenter(vec3()),
    o = vec3().crossVectors(axisY, n).normalize(),
    l = vec3().crossVectors(n, o),
    c = 0.3,
    h = Math.tan((mainCamera.fov * PI) / 360),
    u = h * mainCamera.aspect;
  for (let d of r)
    for (let f = 0; f < 8; f++) {
      let g = vec3(f & 1 ? d.max.x : d.min.x, f & 2 ? d.max.y : d.min.y, f & 4 ? d.max.z : d.min.z).sub(a);
      c = Math.max(
        c,
        g.dot(n) +
          Math.max(
            (Math.abs(g.dot(o)) / u) * 1.135,
            (Math.abs(g.dot(l)) / h) * (sectionId || isolated ? 1.22 : 1.41),
          ),
      );
    }
  if (
    !trainsOnly &&
    !sectionId &&
    !isolated &&
    Math.abs(n.z) > 0.68 &&
    spread < 0.45 &&
    Math.abs(n.y) < 0.5
  ) {
    let d = mainCamera.aspect > 1.14 ? 0.785 : 0.95;
    ((c *= d), a.addScaledVector(o, -0.49 * Math.sign(n.z) * Math.min(1, Math.abs(n.x) * 2.8)));
  }
  (Math.abs(n.y) > 0.999 && ((n.x = 0), (n.z = 1e-4), n.normalize()),
    (cameraGoal = { target: a, pos: a.clone().addScaledVector(n, c) }),
    e &&
      (mainCamera.position.copy(cameraGoal.pos),
      controls.target.copy(a),
      controls.update(),
      (cameraGoal = null)),
    (dirty = true));
}
function resize() {
  let i = stage.clientWidth,
    e = stage.clientHeight;
  (renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65)),
    renderer.setSize(i, e, false),
    (mainCamera.aspect = i / e),
    mainCamera.updateProjectionMatrix(),
    frameView(true, true));
}
function updateMaterials() {
  for (let i of allParts)
    for (let e of Object.values(i.mats)) {
      let t = simulating && isActive(i),
        n = i === selected && !isolated,
        s = !!(trainsOnly && i.train?.carrier && !n);
      (e.transparent !== s &&
        ((e.transparent = s), (e.opacity = s ? 0.145 : 1), (e.depthWrite = !s), (e.needsUpdate = true)),
        e.emissive.setHex(n ? 16749086 : t ? (actual.m.patinan.includes(i.role)?0xff4238:52391) : 0),
        (e.emissiveIntensity = n ? 0.75 : t ? 0.53 : 0));
      const sectionCut = e.userData.cut && ![7, 8].includes(sectionId);
      const r =
        !trainsOnly &&
        viewMode === "cut" &&
        !isolated &&
        !n &&
        !servoTest &&
        spread < 0.03 &&
        (sectionId ? sectionCut : !i.orbit && !i.n.startsWith("Engrane solar"));
      r !== (e.clippingPlanes?.length === 1) &&
        ((e.clippingPlanes = r ? [cutPlane] : []), (e.needsUpdate = true));
    }
  dirty = true;
}
function layout(i = false, e = false) {
  for (const marker of indicators) marker.visible = trainsOnly;
  let t = listedParts(),
    n = new Set(t),
    s = sectionId ? explodedOffsets(sectionId, t) : fullOffsets;
  for (let r of allParts) {
    let a =
      isolated && comparison
        ? comparison.members.has(r)
        : n.has(r) &&
          (!isolated || r === selected) &&
          (servoTest || simulating || isolated || !removed.has(r.id) || r === movingPart);
    if (
      ((!sectionId || simulating) &&
        viewMode === "inside" &&
        r !== selected &&
        !isolated &&
        (r.outer || r.fast || r.s === 10 || r.s === 12 || r === flexplate) &&
        (a = false),
      sectionId === 9 &&
        viewMode === "inside" &&
        (r === valveBody || r.n.includes("Junta") || r.n === "Placa separadora") &&
        r !== selected &&
        !isolated &&
        (a = false),
      (r.wanted = a),
      trainsOnly && simulating && (a = !!r.train && (!isolated || r === selected)),
      (r.g.rotation.y = trainsOnly && r.train ? -PI / 2 : 0),
      !a)
    ) {
      r.g.visible = false;
      continue;
    }
    (r.target.copy(r.b),
      !simulating && !servoTest && !isolated && r.target.addScaledVector(s.get(r), spread),
      r === movingPart &&
        !isolated &&
        r.target.addScaledVector(r.dir, Math.max(0.87, Math.min(3.9, r.size.length() * 0.751))),
      (!r.g.visible || e || r.init) && (r.g.position.copy(r.target), (r.init = false)),
      (r.g.visible = true),
      simulating || ((r.r.rotation.x = 0), r.r.position.set(0, 0, 0), r.r.scale.setScalar(1)));
  }
  ((byId("kinematics").hidden = !trainsOnly),
    (byId("labelButton").disabled = trainsOnly),
    (grid.visible =
      !trainsOnly && !sectionId && !isolated && spread < 0.075 && byId("angle").value !== "bottom"),
    updateMaterials(),
    i && frameView(false, e),
    (dirty = true));
}
function exportCSV() {
  let i = [
      [
        "ID",
        "Sección",
        "Pieza del modelo",
        "Referencia base o de conjunto",
        "Página ATSG",
        "Posición Sonnax",
        "Largo nominal mm",
        "Fuente de referencia",
        "Base de verificación",
        "Estado del visor",
        "Verificado físicamente",
        "Evidencia fotográfica",
        "Página de la foto",
        "URL de la foto",
        "Comparación visual",
      ],
      ...listedParts().map((n) => [
        n.number || "Útil",
        sections[n.s][0],
        n.n,
        n.ref,
        n.page,
        n.mapIndex || "",
        n.mm || "",
        n.mapIndex ? boltPlanURL : n.source || sourceBase + n.page,
        n.mapIndex ? "Medida y posición de referencia" : n.source ? "Catálogo" : "Esquema",
        n.tool ? "Prueba" : removed.has(n.id) ? "Retirada" : "En su lugar",
        "",
        n.photo ? photoKinds[n.photo.kind] : "Útil",
        n.photo?.url || "",
        n.photo?.image || "",
        n.photo?.note || "",
      ]),
    ],
    e = URL.createObjectURL(
      new Blob(
        [
          "\uFEFF" +
            i.map((n) => n.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(",")).join(`\r
`),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    ),
    t = document.createElement("a");
  ((t.href = e),
    (t.download = "5R55E_lista_" + twoDigits(sectionId) + ".csv"),
    t.click(),
    setTimeout(() => URL.revokeObjectURL(e), 15e3));
}
byId("csv").onclick = exportCSV;
function normalizeSearch(i) {
  return i
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}
function renderList() {
  let i = normalizeSearch(byId("find").value);
  byId("list").innerHTML =
    listedParts()
      .filter((e) => normalizeSearch(e.n + " " + e.ref + " " + e.number + " " + sections[e.s][0]).includes(i))
      .map(
        (e) =>
          '<button data-i="' +
          e.id +
          '"><small>' +
          (e.number || "Útil") +
          "</small>" +
          e.n +
          "<em>" +
          (e.ref || "").split(" ·")[0] +
          "</em></button>",
      )
      .join("") || '<p style="padding:12px">Sin resultados en esta sección.</p>';
}
function refreshPanel(i = false) {
  let e = listedParts(),
    t = e.filter((s) => removed.has(s.id)).length;
  if (
    ((byId("section").value = sectionId),
    (byId("qty").textContent = servoTest ? "Vista de prueba" : e.length + " piezas"),
    (byId("warning").textContent = servoTest
      ? "Puente, reloj y resorte para medir el recorrido. Retira las herramientas y el resorte antes del montaje final."
      : sections[sectionId][2]),
    (byId("test").hidden = simulating || sectionId !== 8),
    (byId("test").textContent = servoTest
      ? "Volver al montaje final"
      : "Ver resorte y herramienta de prueba"),
    (byId("vbLinks").hidden = sectionId !== 9),
    (byId("disBottom").hidden = simulating || servoTest),
    (byId("driveBottom").hidden = !simulating),
    (byId("assemblyPanel").hidden = simulating),
    (byId("simulation").hidden = !simulating),
    byId("dis").classList.toggle("on", !simulating),
    byId("sim").classList.toggle("on", simulating),
    (byId("inspect").hidden = !(selected || servoTest || isolated || (!simulating && t === e.length))),
    (byId("inspect").innerHTML = selected
      ? "<small>" +
        sections[selected.s][0] +
        (selected.ref ? " · " + selected.ref : "") +
        "</small>" +
        selected.n
      : servoTest
        ? "Medición temporal · ATSG 111–112"
        : "Sección vacía · Pulsa Armar"),
    (byId("hint").textContent = isolated
      ? "Vista aislada · Doble clic para volver"
      : innerWidth < 750
        ? "Gira con un dedo · Usa dos para ampliar"
        : "Arrastra para girar · Rueda para acercar · Clic en una pieza"),
    (simulating || !isolated) && closeComparison(),
    simulating)
  ) {
    renderSimulation();
    return;
  }
  ((byId("which").textContent = selected
    ? selected.number
      ? "N.º " + selected.number + (removed.has(selected.id) ? " · Retirada" : " · En su lugar")
      : "Útil temporal"
    : servoTest
      ? "Herramienta de medición"
      : "Despiece interactivo"),
    (byId("name").textContent = selected
      ? selected.n
      : servoTest
        ? "Resorte D4ZZ-7D031-A"
        : sectionId
          ? sections[sectionId][0]
          : "12 secciones · " + assembly.length + " piezas"),
    (byId("desc").textContent = selected
      ? selected.note
      : servoTest
        ? "El manual indica un recorrido de 3 a 5.6 mm. Esta vista solo ilustra la medición."
        : sectionId
          ? "Selecciona una pieza para consultar su función y referencia."
          : "Representación didáctica 4×2. Comprueba la placa de tu caja antes de usar el manual para repararla."),
    (byId("ref").textContent = selected ? selected.ref || "Sin código" : ""),
    renderPhotoLinks(selected),
    (byId("solo").hidden = !selected),
    (byId("solo").textContent = isolated ? "Volver al conjunto" : "Aislar"),
    (byId("do").hidden = !selected || servoTest),
    (byId("do").textContent = selected && removed.has(selected.id) ? "Colocar" : "Quitar"));
  let n = selected ? selected.page : servoTest ? 112 : sections[sectionId][1];
  ((byId("page").href = selected?.mapIndex ? boltPlanURL : selected?.source || sourceBase + n),
    (byId("page").textContent = selected?.mapIndex
      ? "Sonnax ↗"
      : selected?.source
        ? "Catálogo ↗"
        : "ATSG p. " + n + " ↗"),
    (byId("exp").textContent = Math.round(spread * 100) + " %"),
    (byId("explode").value = Math.round(spread * 100)),
    (byId("progress").max = e.length),
    (byId("progress").value = t),
    (byId("stepCount").textContent = t + " / " + e.length + " retiradas"),
    (byId("event").textContent =
      stepMessage || "Siguiente · " + (e.find((s) => !removed.has(s.id))?.n || "Sección desmontada")),
    (byId("back").disabled = !t),
    (byId("next").disabled = t === e.length),
    (byId("play").textContent = autoStep ? "\u2161 Pausa" : "\u25B6 Auto"));
  for (let s of byId("list").children)
    if (s.dataset.i) {
      let r = +s.dataset.i;
      (s.classList.toggle("on", selected?.id === r),
        s.classList.toggle("gone", removed.has(r)),
        i &&
          selected?.id === r &&
          (byId("list").scrollTop =
            s.offsetTop - byId("list").firstElementChild.offsetTop - byId("list").clientHeight * 0.35));
    }
}
function stopSteps() {
  ((autoStep = 0), (movingPart = null), (stepMessage = null));
}
function selectPart(i, e = false) {
  (simulating || stopSteps(),
    (selected = i),
    (isolated = !!(isolated && i)),
    refreshPanel(e),
    layout(isolated, isolated),
    !isolated &&
      i &&
      removed.has(i.id) &&
      !simulating &&
      ((isolated = true), refreshPanel(), layout(true, true)));
}
function resetSelection() {
  (stopSteps(),
    (servoTest = false),
    (selected = null),
    (isolated = false),
    (labelsEnabled = false),
    byId("labelButton").classList.remove("on"),
    (byId("find").value = ""),
    byId("tags").replaceChildren());
}
function chooseSection(i) {
  (resetSelection(),
    (sectionId = i),
    (trainsOnly = false),
    byId("train").classList.remove("on"),
    (byId("train").textContent = "Solo trenes"),
    (spread = 0),
    (byId("angle").value = "iso"),
    renderList(),
    refreshPanel(),
    layout(false, true),
    frameView(true),
    renderLabels());
}
function movePart(i, e, t = false) {
  ((isolated = false),
    (selected = i),
    (movingPart = e ? i : null),
    e
      ? removed.add(i.id)
      : (removed.delete(i.id),
        (i.g.visible = true),
        i.g.position.copy(i.b).addScaledVector(i.dir, Math.min(3.35, 0.891 + i.size.length() * 0.5))),
    (stepMessage = (e ? "Retirada · " : "Colocada · ") + i.n),
    (stepDirection = e ? 1 : -1),
    (stepTime = performance.now()),
    refreshPanel(true),
    layout(false),
    (t || !autoStep) && frameView());
}
function stepAssembly(i, e = false) {
  e && stopSteps();
  let t = listedParts(),
    n =
      i > 0
        ? t.find((s) => !removed.has(s.id))
        : t
            .slice()
            .reverse()
            .find((s) => removed.has(s.id));
  if (!n) {
    (stopSteps(), (selected = null), refreshPanel(), layout(true));
    return;
  }
  movePart(n, i > 0, e);
}
function seekAssembly(i) {
  (stopSteps(),
    (isolated = false),
    (selected = null),
    listedParts().forEach((e, t) => {
      t < i ? removed.add(e.id) : removed.delete(e.id);
    }),
    (stepDirection = i === listedParts().length ? -1 : 1),
    refreshPanel(),
    layout(true, true));
}
function renderLabels() {
  if ((byId("tags").replaceChildren(), !(!labelsEnabled || isolated || sectionId || trainsOnly)))
    for (let i of [
      impeller,
      pumpBody,
      allParts.find((e) => e.n === "Corona · OD"),
      allParts.find((e) => e.n === "Cilindro · avance"),
      lowDrum,
      extensionHousing,
    ]) {
      let e = document.createElement("div");
      ((e.className = "tag"),
        (e.textContent = ["Convertidor", "Bomba", "OD", "Avance", "Baja / R", "Salida"][
          byId("tags").childElementCount
        ]),
        (e.dataset.i = i.id),
        byId("tags").appendChild(e));
    }
}
function setSimulation(i) {
  if (simulating !== i) {
    if (
      (i && (savedView = { section: sectionId, spread: spread, view: viewMode, angle: byId("angle").value }),
      resetSelection(),
      (trainsOnly = false),
      byId("train").classList.remove("on"),
      (byId("train").textContent = "Solo trenes"),
      (simulating = i),
      (cycling = false),
      (running = true),
      (sectionId = 0),
      (byId("angle").value = "iso"),
      simulating)
    ) {
      document.body.classList.add("fisica");
      iniciarBanco();
      if (viewMode === "full") {
        viewMode = "cut";
        for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
      }
    } else {
      terminar();
      document.body.classList.remove("fisica");
      if (savedView) {
        ((sectionId = savedView.section),
          (spread = savedView.spread),
          (viewMode = savedView.view),
          (byId("angle").value = savedView.angle));
        for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
      }
      renderList();
    }
    (refreshPanel(), layout(false, true), frameView(true));
  }
}
sections.forEach(([i], e) => byId("section").add(new Option((e ? twoDigits(e) + "  ·  " : "") + i, e)));
byId("section").onchange = () => chooseSection(+byId("section").value);
byId("dis").onclick = () => setSimulation(false);
byId("sim").onclick = () => setSimulation(true);
byId("test").onclick = () => {
  let i = !servoTest;
  (resetSelection(),
    (servoTest = i),
    (spread = 0),
    renderList(),
    refreshPanel(),
    layout(false, true),
    frameView(true));
};
byId("list").onclick = (i) => {
  let e = i.target.closest("button")?.dataset.i;
  e && selectPart(allParts[e - 1]);
};
byId("find").oninput = () => {
  (renderList(), refreshPanel());
};
byId("explode").oninput = () => {
  (stopSteps(),
    (isolated = false),
    (spread = +byId("explode").value / 100),
    layout(true, true),
    refreshPanel());
};
byId("progress").oninput = () => seekAssembly(+byId("progress").value);
byId("next").onclick = () => stepAssembly(1, true);
byId("back").onclick = () => stepAssembly(-1, true);
byId("end").onclick = () => seekAssembly(listedParts().length);
byId("reset").onclick = () => {
  (removed.clear(), (stepDirection = 1), chooseSection(sectionId));
};
byId("play").onclick = () => {
  if (autoStep) {
    (stopSteps(), layout(true), refreshPanel());
    return;
  }
  let i = +byId("progress").value;
  ((autoStep = i === 0 ? 1 : i === listedParts().length ? -1 : stepDirection),
    (nextStepAt = 0),
    (isolated = false),
    (selected = null),
    frameView(),
    refreshPanel());
};
byId("solo").onclick = () => {
  (stopSteps(),
    (isolated = !isolated),
    refreshPanel(),
    layout(false, true),
    frameView(true, true),
    renderLabels());
};
byId("pairBtn").onclick = () => {
  (isolated || byId("solo").click(),
    comparePhoto(selected),
    innerWidth <= 820 && byId("stage").scrollIntoView({ block: "start" }));
};
byId("do").onclick = () => {
  selected && (stopSteps(), movePart(selected, !removed.has(selected.id), true));
};
byId("views").onclick = (i) => {
  if (i.target.dataset.v) {
    (trainsOnly && chooseSection(0), (viewMode = i.target.dataset.v));
    for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
    layout(true);
  }
};
byId("home").onclick = () => {
  (isolated && ((isolated = false), (selected = null), layout(false, true), refreshPanel()),
    (byId("angle").value = trainsOnly ? "side" : "iso"),
    frameView(true));
};
byId("angle").onchange = () => {
  (layout(), frameView(true));
};
for (let [i, e] of [
  ["plus", 0.74],
  ["minus", 1.34],
])
  byId(i).onclick = () => {
    ((cameraGoal = null),
      mainCamera.position.sub(controls.target).multiplyScalar(e).add(controls.target),
      controls.update(),
      (dirty = true));
  };
byId("labelButton").onclick = () => {
  ((labelsEnabled = !labelsEnabled),
    byId("labelButton").classList.toggle("on", labelsEnabled),
    renderLabels(),
    (dirty = true));
};
byId("gears").innerHTML = gearKeys
  .map((i) => '<button data-gear="' + i + '">' + (isNaN(i) ? i : i + "ª") + "</button>")
  .join("");
byId("gears").onclick = (i) => {
  i.target.dataset.gear && shift(i.target.dataset.gear, false, true);
};
byId("active").innerHTML = Object.entries(elementNames)
  .map(([i, e]) => '<button data-role="' + i + '">' + e + "</button>")
  .join("");
byId("active").onclick = (i) => {
  let e = i.target.dataset.role;
  if (!e) return;
  let t = assembly.find(
    (n) =>
      n.role === e &&
      (n.travel === "band" ||
        n.travel === "clutch" ||
        n.travel === "lockup" ||
        n.role.endsWith("free") ||
        n === parkPawl),
  );
  t &&
    ((trainsOnly || (sectionId && sectionId !== t.s)) && chooseSection(0),
    selectPart(t === selected ? null : t));
};
byId("solState").innerHTML=[1,2,3,4].map(j=>'<button data-ss="SS'+j+'"></button>').join("");
byId("solState").onclick = (i) => {
  let e = i.target.dataset.ss;
  if (!e) return;
  chooseSection(9);
  let t = assembly.find((n) => n.role === e);
  selectPart(t);
};
byId("train").onclick = () => {
  let i = !trainsOnly;
  (chooseSection(0),
    (trainsOnly = i),
    byId("train").classList.toggle("on", i),
    (byId("train").textContent = i ? "Ver conjunto" : "Solo trenes"),
    i && (byId("angle").value = "side"),
    layout(false, true),
    frameView(true));
};
byId("chambers").innerHTML = ports
  .map(
    (key) =>
      '<button id="ch-' +
      key +
      '" type="button" data-port="' +
      key +
      '"><span>' +
      elementNames[key] +
      '</span><progress max="350" value="0"></progress><output></output></button>',
  )
  .join("");
byId("chambers").onclick = (event) => {
  const key = event.target.closest("button")?.dataset.port;
  if (key)
    byId("active")
      .querySelector('[data-role="' + key + '"]')
      .click();
};
byId("locateOil").onclick = () => {
  chooseSection(2);
  selectPart(pumpBody);
};
byId("selector").onchange=()=>shift("12345".includes(selectedGear)?selectedGear:"1");
const demanda={D:32,R:52};
for(const id of ["torque","load"])byId(id).oninput=()=>{
  if(id==="load")demanda[selectedGear==="R"?"R":"D"]=+byId(id).value;
  if(!fallo)configurar();
};
byId("wheelModel").onchange=()=>{cycling=false;iniciarBanco("Nuevo modelo de rueda");renderSimulation();};
byId("slow").onchange=()=>enviar("ritmo");
byId("replay").onclick=()=>{cycling=false;running=true;iniciarBanco();renderSimulation();};
byId("pause").onclick=()=>{
  if(viendo||running)pausar();
  else if(revision>=0&&revision<registro.length-1){
    viendo=true;origenVideo=performance.now()-registro[revision].m.t*1000;
  }else if(fallo)byId("replay").click();
  else{volver();running=true;enviar("ritmo");}
  renderSimulation();
};
byId("stepPhysics").onclick=()=>{
  cycling=false;running=false;volver();enviar("paso",{n:200});renderSimulation();
};
byId("cycle").onclick=()=>{
  if(cycling){cycling=false;enviar("ritmo");renderSimulation();return;}
  cycling=true;running=true;selectedGear="1";byId("load").value=demanda.D;
  iniciarBanco("Ciclo desde reposo");renderSimulation();
};
byId("history").oninput=()=>{
  if(!registro.length)return;
  if(running){running=false;enviar("pausa");}
  viendo=false;revision=+byId("history").value;
  actual=registro[revision];pendiente=true;renderSimulation();
};
byId("live").onclick=()=>{
  volver();running=!fallo;enviar("ritmo");renderSimulation();
};
byId("review").onclick=()=>{
  if(registro.length<2)return;
  running=false;enviar("pausa");revision=0;viendo=true;actual=registro[0];
  origenVideo=performance.now()-actual.m.t*1000;renderSimulation();
};
for(const p of inventory)byId("livePart").add(new Option(p.number+" · "+p.n,+p.number));
byId("livePart").value="267";
byId("livePart").onchange=()=>{
  const p=inventory[+byId("livePart").value-1];
  if((sectionId&&sectionId!==p.s)||trainsOnly&&!p.train)chooseSection(p.s);
  selectPart(p);layout(false,true);frameView(true,true);
};
byId("focusPart").onclick=()=>{
  if(!isolated)byId("livePart").onchange();
  byId("solo").click();
};
byId("help").onclick = () => {
  (byId("guide").showModal(), autoStep && (stopSteps(), layout(), refreshPanel()));
};
byId("close").onclick = () => byId("guide").close();
controls.addEventListener("start", () => {
  cameraGoal = null;
});
controls.addEventListener("change", () => {
  dirty = true;
});
let raycaster = new Raycaster(),
  pointer = new Vector2(),
  pointerStart = null;
renderer.domElement.addEventListener("pointerdown", (i) => {
  pointerStart = i.isPrimary ? [i.clientX, i.clientY] : null;
});
renderer.domElement.addEventListener("pointerup", (i) => {
  if (
    !pointerStart ||
    Math.hypot(i.clientX - pointerStart[0], i.clientY - pointerStart[1]) > 5 ||
    isolated ||
    i.button !== 0
  )
    return;
  let e = stage.getBoundingClientRect();
  (pointer.set((2 * (i.clientX - e.left)) / e.width - 1, 1 - (2 * (i.clientY - e.top)) / e.height),
    raycaster.setFromCamera(pointer, mainCamera));
  let t = raycaster
      .intersectObjects(
        allParts.filter((s) => s.g.visible).map((s) => s.r),
        true,
      )
      .find((s) => !s.object.material.clippingPlanes?.length || cutPlane.distanceToPoint(s.point) >= 0),
    n = allParts[(t?.object.userData.i || 0) - 1];
  selectPart(selected === n ? null : n || null, true);
});
renderer.domElement.ondblclick = () => {
  isolated && byId("solo").click();
};
window.addEventListener("keydown", (i) => {
  byId("photoDialog").open ||
    byId("boltDialog").open ||
    byId("guide").open ||
    ["INPUT", "SELECT", "BUTTON"].includes(i.target.tagName) ||
    (i.key === "Escape" && ((isolated = false), selectPart(null), frameView()),
    simulating && gearKeys.includes(i.key.toUpperCase()) && shift(i.key.toUpperCase(), false, true),
    !servoTest &&
      !simulating &&
      ["ArrowRight", "ArrowLeft"].includes(i.key) &&
      (stepAssembly(i.key === "ArrowRight" ? 1 : -1, true), i.preventDefault()));
});

// Evitar que la cola de fotogramas bloquee la interacción en GPU lentas.
let pendienteGPU=null;
function dibujarEscena(){
  const gl=renderer.getContext();
  if(pendienteGPU){
    if(gl.clientWaitSync(pendienteGPU,0,0)===gl.TIMEOUT_EXPIRED)return;
    gl.deleteSync(pendienteGPU);pendienteGPU=null;
  }
  renderer.info.reset();drawScene(simulating);dirty=false;
  if(simulating&&gl.fenceSync){
    pendienteGPU=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
  }
}
function animateFrame(i) {
  requestAnimationFrame(animateFrame);
  let e = Math.min(0.18, (i - lastTime) / 1e3 || 0.016);
  if (((lastTime = i), byId("photoDialog").open || byId("boltDialog").open || byId("guide").open)) return;
  (autoStep && i > nextStepAt && (stepAssembly(autoStep), (nextStepAt = i + 950)),
    simulating && dibujarBanco(i));
  let t = 1 - Math.exp(-e * 11);
  if (!simulating) {
    movingPart &&
      !isolated &&
      i - stepTime > 695 &&
      ((movingPart.g.visible = false), (movingPart = null), (dirty = true), autoStep || frameView());
    for (let n of allParts)
      n.g.visible &&
        n.g.position.distanceToSquared(n.target) > 1e-7 &&
        (n.g.position.lerp(n.target, t), (dirty = true));
  }
  if (
    (cameraGoal &&
      (mainCamera.position.lerp(cameraGoal.pos, t),
      controls.target.lerp(cameraGoal.target, t),
      (dirty = true),
      mainCamera.position.distanceToSquared(cameraGoal.pos) < 1e-5 &&
        (mainCamera.position.copy(cameraGoal.pos),
        controls.target.copy(cameraGoal.target),
        (cameraGoal = null))),
    controls.update(),
    !!dirty)
  ) {
    if (labelsEnabled)
      for (let n of byId("tags").children) {
        let s = allParts[+n.dataset.i - 1],
          r = s.g.position
            .clone()
            .add(vec3(0, s.size.y * 0.53, 0))
            .project(mainCamera);
        ((n.hidden = !s.g.visible || r.z > 1),
          (n.style.top = (1 - r.y) * stage.clientHeight * 0.5 - 18 + "px"),
          (n.style.left = (r.x + 1) * stage.clientWidth * 0.5 + "px"));
      }
    dibujarEscena();
  }
}

byId("export").onclick = async () => {
  let i = byId("export");
  ((i.disabled = true), (i.textContent = "Preparando…"));
  try {
    let e = await exportGLB(simulating?registro.slice(-1000).filter((f,i,a)=>f.m.t!==a[i+1]?.m.t):[]),
      t = URL.createObjectURL(new Blob([e], { type: "model/gltf-binary" })),
      n = document.createElement("a");
    ((n.href = t),
      (n.download = "Ford_5R55E.glb"),
      n.click(),
      setTimeout(() => URL.revokeObjectURL(t), 45e3));
  } catch (e) {
    (console.error(e),
      alert("No se pudo exportar el archivo GLB. Cierra otras pestañas y vuelve a intentar."));
  } finally {
    ((i.textContent = "\u2193 GLB"), (i.disabled = false));
  }
};
initBoltPlan(
  inventory,
  (i) => {
    (simulating && setSimulation(false), chooseSection(i.s), (viewMode = "full"));
    for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
    ((byId("angle").value = "bottom"), selectPart(i, true), layout(false, true), frameView(true, true));
  },
  () => (autoStep && (stopSteps(), layout(), refreshPanel()), selected),
);
renderList();
refreshPanel();
layout(false, true);
resize();
new ResizeObserver(resize).observe(stage);
requestAnimationFrame(animateFrame);
function abrirEnlace(){if(location.hash==="#simulacion")setSimulation(true);}
window.addEventListener("hashchange",abrirEnlace);
abrirEnlace();
location.hash === "#qa" &&
  (window.qa = {
    parts: allParts,
    master: inventory,
    cam: mainCamera,
    stage,
    model: modelRoot,
    renderer,
    all: assembly,
    actual:()=>actual,
    frames:()=>registro.length,
    actualizar:()=>dibujarBanco(performance.now()),
    iniciarPausado:(tecla,selector="D")=>{
      byId("selector").value=selector;
      selectedGear=tecla;running=false;cycling=false;
      byId("load").value=demanda[tecla==="R"?"R":"D"];
      iniciarBanco();
    },
    avanzarPasos:n=>enviar("paso",{n}),
    fallo:()=>fallo,
    trains,
    actuator,
    toothProfile,
    exportGLB,
    step: stepAssembly,
    shift,
    layout,
    frame: frameView,
    chooseSection,
    seek: seekAssembly,
    get: () => ({
      gearKey: selectedGear,
      sim: simulating,
      run: running,
      section: sectionId,
      count: removed.size,
      vis: allParts.filter((i) => i.g.visible).length,
      alone: isolated,
      spread,
      view: viewMode,
      test: servoTest,
      render: renderer.info.render,
    }),
  });
