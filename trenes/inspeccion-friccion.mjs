import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {inspector} from "./medicion.mjs";
import {completarPerfiles,datosMecanismos} from "./periferia.mjs";
import {masaEInercia} from "../od/inercia.mjs";

const archivo="trenes/inspeccion-friccion.json";
function medir(d,g,dir,base){
  const {consultar,grupos}=inspector(dir,{o:d.o,f:d.f,b:d.b,ejes:{...d.ejes,partes:[...d.ejes.partes,...g.partes]}});
  const pares=[[263,271],[354,274],[264,267],[317,368]];
  for(const p of Object.values(g.paquetes)){
    for(const disco of p.discos)pares.push([disco.i,disco.pasta?p.cubo:p.tambor]);
    pares.push([p.plato,p.tambor]);
  }
  const enlaces=consultar(pares.map(([a,b])=>"unir "+a+" "+b)).map((r,i)=>{
    const [a,b]=pares[i],[mm,cruce,lo,hi]=r.map(Number);
    return {a,b,mm,cruce,lo,hi};
  });
  console.log("Enlaces",enlaces.length);
  const cotas={};
  for(const [i,ms] of Object.entries(grupos)){
    let izq=Infinity,der=-Infinity;
    for(const m of ms)for(let k=0;k<m.length;k+=3){
      izq=Math.min(izq,m[k]);der=Math.max(der,m[k]);
    }
    cotas[i]={izq,der};
  }
  const rutas=[];
  function meter(etapa,piezas,previas,signo=1){
    // Distancia común para todo el subensamble. El extremo inicial está
    // al menos 1 mm fuera de la envolvente axial de los obstáculos.
    const dx=signo*(1+Math.max(0,...piezas.flatMap(i=>previas.map(j=>signo>0?
      cotas[j].der-cotas[i].izq:cotas[i].der-cotas[j].izq))));
    for(const a of piezas)for(const b of previas)rutas.push({etapa,a,b,dx});
  }
  for(const [id,p] of Object.entries(g.paquetes)){
    const previas=[p.tambor],i=p.piston,r=p.resortes[0]-1;
    for(const piezas of [[i,i+1,i+2],p.resortes,[r],[p.plato+p.discos.length+1],
        ...(p.ondulado?[[334]]:[]),...p.discos.map(x=>[x.i]),[p.plato],[p.plato-1],[p.cubo]]){
      meter(id,piezas,previas);
      previas.push(...piezas);
    }
  }
  for(const [a,b] of [[263,271],[274,354],[264,267],[317,368],[273,267],[274,273],[385,382],[177,263],[188,317],[390,382]]){
    for(const s of [-1,1])meter("pareja",[a],[b],s);
  }
  // Dos subconjuntos solidarios, ya montados. Comprobar cada
  // componente contra el miembro opuesto durante la misma traslación.
  meter("OD montada",[273,274],[267],1);
  meter("Baja montada",[385,382],[402],-1);
  const res=consultar(rutas.map(({a,b,dx})=>"ruta "+[a,b,dx,0,0,0,0,0,0].join(" ")));
  rutas.forEach((r,i)=>{
    r.estado=+res[i][0];
    if(r.estado){r.t=+res[i][1];r.punto=JSON.parse(res[i][2]);}
  });
  console.log("Rutas",rutas.length);
  const ids=g.partes.map(p=>p.id),otros=[...d.o.partes,...d.f.partes,...d.b.partes,...d.ejes.partes].map(p=>p.id);
  const estaticas=[];
  for(const [j,a] of ids.entries())for(const b of [...otros,...ids.slice(0,j)])estaticas.push([a,b]);
  for(const b of otros)if(b!==271)estaticas.push([271,b]);
  const poses=consultar(estaticas.map(([a,b])=>"pose "+a+" "+b+" 0 0 0 0 0"));
  const cruces=estaticas.filter((_,i)=>+poses[i][0]);
  const csv=(ruta,filas)=>writeFileSync("docs/friccion-"+ruta+".csv",filas.map(f=>f.join(",")).join("\n")+"\n");
  csv("montaje",[["grupo","movil","obstaculo","inicio_mm","resultado","t","x_mm","y_mm","z_mm"],
    ...rutas.map(r=>[r.etapa,r.a,r.b,r.dx,["libre","cruce","indeterminado"][r.estado],r.t,...r.punto??["","",""]])]);
  csv("enlaces",[["perfil","a","b","distancia_mm","cruce","limite_min_rad","limite_max_rad"],
    ...base.map((r,i)=>["base",...pares[i],...r]),...enlaces.map(({a,b,mm,cruce,lo,hi})=>["banco",a,b,mm,cruce,lo,hi])]);
  const pistas=[[273,274],[273,267],[385,382],[385,402],[177,263],[188,317],[390,382]];
  const dist=consultar(pistas.map(([a,b])=>"separar "+a+" "+b));
  const historial=readFileSync("trenes/recorridos-base.csv","utf8").trim().split("\n").slice(1);
  const revision=historial.map(fila=>{
    const [etapa,a,b,x,antes]=fila.split(",");
    const registro=rutas.find(r=>r.etapa===etapa&&r.a===+a&&r.b===+b&&r.dx*x>0);
    if(!registro)throw Error("Falta revisión de "+fila);
    const alternativa=registro.estado?rutas.find(r=>r.a===+a&&r.b===+b&&r.dx*x<0&&!r.estado):undefined;
    return {...registro,antes,alternativa};
  });
  const montadas=rutas.filter(r=>r.etapa.endsWith("montada"));
  csv("revision",[["grupo","movil","obstaculo","antes","inicio_mm","ahora","entrada_alterna_mm"],
    ...revision.map(r=>[r.etapa,r.a,r.b,r.antes,r.dx,["libre","cruce","indeterminado"][r.estado],r.alternativa?.dx])]);
  csv("planos",[["pieza","x_exportada_mm","x_diseno_mm","diferencia_mm"],
    ...g.partes.filter(p=>p.apoyo).map(({id,apoyo:r})=>[id,r.original,r.plano,r.original-r.plano])]);
  console.log("Revisión",revision.length,"fallos",rutas.filter(r=>r.estado).map(r=>[r.a,r.b,r.estado]),"estáticas",estaticas.length,cruces);
  if(cruces.length||rutas.some(r=>r.estado&&(r.etapa!=="pareja"||r.estado!==1||
    !rutas.some(q=>q.a===r.a&&q.b===r.b&&q.dx*r.dx<0&&!q.estado))))
    throw Error("Revisar armado, hay cruces sin alternativa o recorridos sin certificar");
  return {enlaces,cruces,revision,montadas,poses:poses.length,rutas:rutas.length,fallos:rutas.filter(r=>r.estado),
    pistas:pistas.map(([a,b],i)=>({a,b,mm:+dist[i][0]}))};
}
export function prepararMandos(d,g,dir,repetir=false){
  let base;
  if(repetir){
    execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
    const m=inspector(dir,{o:d.o,f:d.f,b:d.b,ejes:{...d.ejes,partes:[...d.ejes.partes,...g.partes]}});
    base=m.consultar(["unir 263 271","unir 354 274"]);
    console.log("Originales",base);
  }
  const originales=g.partes.filter(p=>p.id===263||p.id===354);
  const geometriaBase={cuello:structuredClone(originales.find(p=>p.id===263).mallas[21]),
    masas:{...masaEInercia({...g,partes:originales}),271:d.o.masas[271]}};
  completarPerfiles(d,g);
  Object.assign(g,datosMecanismos(g,d),{masas:masaEInercia(g)});
  const huella=createHash("sha256").update(JSON.stringify([g,d.o.partes,d.ejes.partes,d.b.huella,d.f.huella])).digest("hex");
  if(repetir)writeFileSync(archivo,JSON.stringify({huella,...medir(d,g,dir,base)},null,2)+"\n");
  const informe=JSON.parse(readFileSync(archivo));
  if(informe.huella!==huella)throw Error("Repetir inspección de los elementos de fricción");
  g.base=geometriaBase;
  d.mandos=g;
  g.inspeccion=informe;
}
