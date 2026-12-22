import {Worker,workerData,parentPort} from "node:worker_threads";
import {registro} from "../tests/trenes-traza.mjs";
import {ensayo} from "../src/ordenes.js";
import {banco,dt,prepararBanco} from "./mecanica.js";
import {writeFileSync} from "node:fs";

// Sólo para contrastar con la caja al terminar cada ensayo. Las referencias
// de fábrica nunca forman parte del paquete que recibe el integrador.
const pruebas=[
  ["avance","f",null,null],["baja","b",null,null],
  ["tres trenes","conjunto","D2",1.87],
  ["avance libre","conjunto","D1",2.47],
  ["intermedia","conjunto","D3",1.47],
  ["ambos cubos","conjunto","D4",1],
  ["ambos cubos y OD","conjunto","D5",.75],
  ["directa y baja","conjunto","R",-2.10],
  ["sin satélites OD","conjunto","D2",null,[268,269,270]],
  ["manual 1","conjunto","M1",2.47]
];
const rotar=([x,y,z],a)=>[x,y*Math.cos(a)-z*Math.sin(a),z*Math.cos(a)+y*Math.sin(a)];
const resta=(a,b)=>a.map((x,j)=>x-b[j]);

// El inspector lee triángulos globales en reposo. Llevar los dos sólidos
// al marco instantáneo de la segunda pieza, sin usar el índice de dientes.
export function muestrear(datos,s,ensayo){
  const filas=[],centros={},t={},q=s.q;
  for(const k of ["o","f","b","ejes"])for(const p of datos[k].partes)centros[p.id]=p.centro;
  for(const i of s.ids){
    const p=centros[i];
    t[i]=s.orbita[i]?resta(rotar(p,q[s.orbita[i]]),rotar(p,q[i])):[0,0,0];
  }
  for(const a of s.ids)for(const b of s.ids)if(a<b){
    const f=s.contactos.find(f=>f.a===a&&f.z===b||f.a===b&&f.z===a);
    const medir=f&&f.impulso>0;
    const delta=rotar(resta(t[a],t[b]),-q[b]);
    filas.push({ensayo,paso:s.pasos,a,b,tipo:f?.tipo??"",impulso:f?.impulso??0,
      orden:["pose",a,b,q[a]-q[b],...delta,medir?1:0].join(" ")});
  }
  return filas;
}

function realizar(datos,[nombre,modo,vector,ref,ausentes=[]]){
    const medidas=[],datosFriccion=[],resumen=[];
    const archivo=!ausentes.length&&({D2:"transitorio",R:"reversa",M1:"retencion"})[vector];
    const guardar=archivo?registro(archivo):null;
    const s=banco(datos,{modo,mando:vector?ensayo(vector):undefined,ausentes});
    const {entrada:x,salida:y}=s;
    let a,b;
    const fotos=modo==="conjunto"?[200,600,1000,1400,1800,2000]:[100,200,300,400,500,600,700,800,900,1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000];
    if(nombre==="tres trenes")medidas.push(...muestrear(datos,s,nombre));
    guardar?.(s);
    for(const n of fotos){
      if(guardar)while(s.pasos<n)guardar(s.avanzar());
      else s.avanzar(n-s.pasos);
      if(vector)for(const e of Object.values(s.periferia.elementos)){
        datosFriccion.push([nombre,n*(dt*1000),e.id,e.psi,e.carrera,e.holgura,e.fuerza,e.neg,e.pos,e.par,
          e.deslizamiento,e.potencia,e.calor,e.estado].join(","));
      }
      if(n===1000){a=s.q[x];b=s.q[y];}
      medidas.push(...muestrear(datos,s,nombre));
    }
    const dx=s.q[x]-a,dy=s.q[y]-b,rel=dy?dx/dy:null;
    console.log(nombre,rel,s.error);
    resumen.push([nombre,x,y,s.pasos,vector,ausentes.join(" "),dx,dy,rel,ref,
      ref&&rel?(rel/ref-1)*100:null,s.error,s.trabajo,s.energia].join(","));
    if(guardar)while(s.pasos<4000)guardar(s.avanzar());
    return {medidas,resumen,datosFriccion};
}

if(workerData?.bancoFriccion){
  const datos=prepararBanco(workerData.datos);
  for(const i of workerData.indices)parentPort.postMessage({i,...realizar(datos,pruebas[i])});
}

// Repartir los ensayos independientes sin cambiar su paso ni su orden
// en los CSV. Cada hilo mantiene su propio índice de los triángulos.
export async function validar(datos,m){
  const medidas=[],resumen=["ensayo,entrada,salida,pasos,vector_de_prueba,retirados,rad_entrada_50_100ms,rad_salida_50_100ms,relacion_medida,referencia,desviacion_pct,residuo_max_Nm,trabajo_J,energia_cinetica_J"];
  const datosFriccion=["ensayo,ms,elemento,piloto_psi,carrera_mm,juego_restante_mm,fuerza_N,cap_neg_Nm,cap_pos_Nm,par_Nm,deslizamiento_max_rad_s,potencia_W,calor_J,estado"];
  const series=[];
  await Promise.all([[2,1,4],[7,3,0],[9,6,5,8]].map(indices=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:{bancoFriccion:true,datos,indices}});
    w.on("message",serie=>series[serie.i]=serie);
    w.on("error",reject);
    w.on("exit",n=>n?reject(Error("Falló el ensayo "+indices)):resolve());
  })));
  for(const i of pruebas.keys()){
    medidas.push(...series[i].medidas);
    resumen.push(...series[i].resumen);
    datosFriccion.push(...series[i].datosFriccion);
  }
  writeFileSync("docs/friccion-ensayos.csv",datosFriccion.join("\n")+"\n");
  writeFileSync("docs/trenes-ensayos.csv",resumen.join("\n")+"\n");
  console.log("Revisando",medidas.length,"parejas en 3D");
  const resultado=m.consultar(medidas.map(f=>f.orden));
  const informe=["ensayo,paso,ms,a,b,contacto,impulso_Nms,cruce,distancia_activa_mm"];
  for(const [i,{ensayo,paso,a,b,tipo,impulso}] of medidas.entries()){
    const [cruce,d]=resultado[i];
    informe.push([ensayo,paso,paso*(dt*1000),a,b,tipo,impulso,cruce,d==="-"?"":d].join(","));
  }
  writeFileSync("docs/trenes-giro.csv",informe.join("\n")+"\n");
  comprobarGiro(informe.slice(1),datos.mandos.ruedas);
}

// En un contacto directo la distancia entre los dos cuerpos se anula.
// Para una rueda libre hay una tercera pieza entre ambas pistas. Preservar
// la separación entre pistas en el CSV y comprobar por separado la reacción.
export function comprobarGiro(filas,ruedas){
  let cruces=0,activas=0,indirectas=0,max=0;
  for(const fila of filas){
    const [,,,a,b,tipo,impulso,cruce,d]=fila.split(",");
    if(+cruce)cruces++;
    if(tipo==="fricción"){
      const r=Object.values(ruedas).find(r=>r.a===+b&&r.b===+a||r.a===+a&&r.b===+b);
      if(!r||!+impulso||d===""||!(+d>0))throw Error("Revisar pistas de "+a+" y "+b);
      indirectas++;
    }else if(d!==""){
      if(!["estría","diente"].includes(tipo)||!(+impulso>0))throw Error("Contacto no identificado");
      max=Math.max(max,+d);
      activas++;
    }
  }
  console.log({cruces,activas,indirectas,max});
  if(cruces||max>1e-4)throw Error("El inspector independiente encontró diferencias. Ver trenes-giro.csv");
}
