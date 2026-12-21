import {banco,dt,prepararBanco} from "./mecanica.js";
import {writeFileSync} from "node:fs";

// Sólo para contrastar con la caja al terminar cada ensayo. Las referencias
// de fábrica nunca forman parte del paquete que recibe el integrador.
const pruebas=[
  ["avance","f",[],null],["baja","b",[],null],
  ["tres trenes","conjunto",["od","avance","baja"],1.87],
  ["retención y baja","conjunto",["retencion","avance","baja"],2.47],
  ["solar común frenado","conjunto",["retencion","avance","intermedia"],1.47],
  ["ambos cubos","conjunto",["retencion","avance","directa"],1],
  ["ambos cubos y OD","conjunto",["od","avance","directa"],.75],
  ["directa y baja","conjunto",["retencion","directa","baja"],-2.10],
  ["sin puentes","conjunto",["od","avance","baja"],null,false]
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

export function validar(datos,m){
  prepararBanco(datos);
  const puentes=datos.enlaces.filter(e=>e.tipo==="sin bloqueo").map(e=>e.a+"-"+e.b);
  const medidas=[],resumen=["ensayo,entrada,salida,pasos,fijaciones,puentes,rad_entrada_50_100ms,rad_salida_50_100ms,relacion_medida,referencia,desviacion_pct,residuo_max_Nm,trabajo_J,energia_cinetica_J"];
  for(const [nombre,modo,fijar,ref,con=true] of pruebas){
    const usar=con&&modo==="conjunto"?puentes:[];
    const s=banco(datos,{modo,fijar,puentes:usar});
    const {entrada:x,salida:y}=s;
    let a,b;
    const fotos=modo==="conjunto"?[200,600,1000,1400,1800,2000]:[100,200,300,400,500,600,700,800,900,1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000];
    if(nombre==="tres trenes")medidas.push(...muestrear(datos,s,nombre));
    for(const n of fotos){
      s.avanzar(n-s.pasos);
      if(n===1000){a=s.q[x];b=s.q[y];}
      medidas.push(...muestrear(datos,s,nombre));
    }
    const dx=s.q[x]-a,dy=s.q[y]-b,rel=dy?dx/dy:null;
    console.log(nombre,rel,s.error);
    resumen.push([nombre,x,y,s.pasos,fijar.join(" "),usar.join(" "),dx,dy,rel,ref,
      ref&&rel?(rel/ref-1)*100:null,s.error,s.trabajo,s.energia].join(","));
  }
  writeFileSync("docs/trenes-ensayos.csv",resumen.join("\n")+"\n");
  console.log("Revisando",medidas.length,"parejas en 3D");
  const resultado=m.consultar(medidas.map(f=>f.orden));
  const informe=["ensayo,paso,ms,a,b,contacto,impulso_Nms,cruce,distancia_activa_mm"];
  let cruces=0,activas=0,max=0;
  for(const [i,{ensayo,paso,a,b,tipo,impulso}] of medidas.entries()){
    const [cruce,d]=resultado[i];
    if(+cruce)cruces++;
    if(d!=="-"){max=Math.max(max,+d);activas++;}
    informe.push([ensayo,paso,paso*(dt*1000),a,b,tipo,impulso,cruce,d==="-"?"":d].join(","));
  }
  writeFileSync("docs/trenes-giro.csv",informe.join("\n")+"\n");
  console.log({cruces,activas,max});
  if(cruces||max>1e-4)throw Error("El inspector independiente encontró diferencias. Ver trenes-giro.csv");
}
