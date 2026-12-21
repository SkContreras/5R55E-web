import { ejeOD } from "../src/porta-od.js";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { abrir } from "./superficies.js";
import { clave, extremo, plan, postura } from "./montaje.js";

const cero=[0,0,0];
const menos=(a,b)=>a.map((x,i)=>x-b[i]);
const nombre=(k,f)=>k.startsWith("P")?k+"_"+f:k;

// El mismo despiece y la misma función de desplazamiento que el visor.
// Cada subpieza se exporta en su asiento a escala, incluidos ambos apoyos.
function exportar(geo,dir) {
  const partes=new Map();
  for(const {id,centro,mallas} of geo.partes)for(const m of mallas){
    const k=clave(id,m.od);
    const pos=abrir(m.vertices,Float32Array), ix=abrir(m.indices,Uint16Array);
    for(const f of k.startsWith("P")?[0,1,2]:[0]){
      const n=nombre(k,f);
      if(!partes.has(n))partes.set(n,[]);
      const v=partes.get(n);
      const tr=m.od?.tipo==="extremo"?extremo(geo,m.od,f===1?1:0,f===2):null;
      for(const i of ix)for(let d=0;d<3;d++){
        const x=pos[3*i+d]*geo.mmPerUnit;
        v.push(centro[d]+(tr?tr.origen[d]+tr.escala[d]*x:x));
      }
    }
  }
  writeFileSync(dir+"/grupos.bin",Buffer.concat([...partes.values()].map(v=>Buffer.from(new Float64Array(v).buffer))));
  return [...partes].map(([k,v])=>k+" "+v.length/9).join("\n")+"\n-\n";
}
export function verificar(dir,geo) {
  const {etapas}=plan(geo),casos=[];
  const entrada=exportar(geo,dir);
  function par(paso,a,b,desde,hasta,giro=0,control="recorrido"){
    casos.push({paso,a,b,desde,hasta,giro,control});
  }
  for(const [i,e] of etapas.entries()){
    const {poses,formado}=postura(etapas,i,0);
    const union=e.tipo==="estacado";
    const otros=Object.keys(poses).filter(k=>!e.grupo.includes(k));
    for(const [j,k] of e.grupo.entries()){
      const a=nombre(k,union?2:formado);
      for(const l of otros){
        const {delta}=poses[l];
        if(poses[l].angulo||e.giro&&delta[0])throw Error("Referencia móvil sin resolver");
        par(i+1,a,nombre(l,formado),menos(e.desde,delta),menos(e.hasta,delta),e.giro);
        if(e.giro&&l==="268")par(i+1,a,l,e.desde,e.hasta,0,"sin_giro");
        if(union&&l==="267"){
          for(const s of [-1,1]){
            const d=[s*planSalida(geo),0,0];
            par(i+1,nombre(k,1),l,cero,d,0,s<0?"extraccion_menos":"extraccion_mas");
            par(i+1,nombre(k,0),l,cero,d,0,s<0?"libre_menos":"libre_mas");
          }
        }
      }
      // Verificar también las parejas internas del grupo que entra.
      for(const otra of e.grupo.slice(0,j)){
        par(i+1,a,nombre(otra,union?2:formado),cero,cero);
      }
    }
  }
  // Intento anterior. La arandela de atrás invade el refuerzo al aparcar.
  for(const e of etapas.filter(e=>e.tipo==="espera")){
    par(etapas.indexOf(e)+1,"B"+e.id,"267",e.desde,e.hasta,0,"arandela_anticipada");
  }
  // Perno colocado antes de centrar el satélite, en su propio eje.
  for(const e of etapas.filter(e=>e.tipo==="alinear")){
    par(etapas.indexOf(e)+1,String(e.id),nombre("P"+e.id,0),e.desde,e.hasta,0,"perno_previo");
  }
  const input=entrada+casos.map(p=>[p.a,p.b,...p.desde,...p.hasta,p.giro].join(" ")).join("\n")+"\n";
  const salida=execFileSync(dir+"/recorrido",[dir+"/grupos.bin"],{input,encoding:"utf8"});
  const filas=salida.trim().split("\n");
  if(filas.length!==casos.length)throw Error("Resultados incompletos");
  const csv=["paso,movil,fija,prueba,resultado,dx0,dy0,dz0,dx1,dy1,dz1,rad_por_mm,t_cruce,x_mm,y_mm,z_mm,origen"];
  for(const [i,linea] of filas.entries()){
    const [estado,t,punto]=linea.split(" ");
    const c=casos[i];
    c.resultado=["separado_o_apoyo","cruce","indeterminado"][+estado];
    c.ok=c.control==="recorrido"||c.control.startsWith("libre_")?+estado===0:+estado===1;
    csv.push([c.paso,c.a,c.b,c.control,c.resultado,...c.desde,...c.hasta,c.giro,...(+estado===1?[t,...JSON.parse(punto)]:["","","",""]),"medido en modelo"].join(","));
  }
  const fallos=casos.filter(c=>!c.ok);
  writeFileSync(dir+"/montaje.csv",csv.join("\n")+"\n");
  console.log("Pares de montaje",casos.filter(c=>c.control==="recorrido").length,"Controles",casos.filter(c=>c.control!=="recorrido").length,"Fallos",fallos.length);
  if(fallos.length)throw Error("Revisar "+dir+"/montaje.csv\n"+JSON.stringify(fallos.slice(0,6)));
  return csv.join("\n")+"\n";
}
// El semiespesor de la mejilla permite comprobar un cruce del tope por
// el interior del alojamiento sin confundir contacto inicial y penetración.
function planSalida(geo){return ejeOD.espesor*geo.mmPerUnit/2;}
