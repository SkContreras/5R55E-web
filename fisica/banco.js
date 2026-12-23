import {crear} from "../acuna/dinamica.js";
import {calcularRuedas} from "../hertz/contacto.js";
import {variante} from "../diagnostico/servo.js";
import {observarRelacion} from "../estacion/ventana.js";
import {motorFord} from "../regimen/motor.js";
import {crearCircuito} from "../src/circuito.js";
import {equilibrioPieza} from "../src/equilibrio.js";
import {entrada,detectar} from "./senales.js";
import {proyeccion} from "../regulacion/contacto.js";
export const h=.00005;
export function iniciar(d,solicitud){
  let mando=entrada(solicitud);
  const {modo,carga}=solicitud;
  if(!["ideal","hertz","mixto"].includes(modo))throw Error("Modelo de rueda desconocido");
  const base=variante(),ruedas=calcularRuedas(d,base);
  const a=crear(d,mando,{modo,estudio:{...base,visor:true,ruedas,cargaMotor:carga}});
  const {s,A}=a,red=crearCircuito(),g=s.periferia;
  let paso=0,ventana=observarRelacion(h),lectura=null,v=null,validada=null,fin=null;
  let desde=0,serie=0,cambio=false;
  const Q=Object.fromEntries(Object.keys(g.elementos).map(key=>[key,0]));
  function config(){
    const p=g.presiones;
    const valvulas={},estados={};
    for(const [id,c] of Object.entries(red.componentes)){
      const z=equilibrioPieza(c,p,mando);
      if(z.carrera!=null){valvulas[id]=z.carrera;estados[id]=z.posicion;}
    }
    const elementos={};
    for(const [id,e] of Object.entries(g.elementos)){
      const filas=a.roces.filter(f=>f.id===id);
      elementos[id]={F:e.fuerza,psi:e.psi,carrera:e.carrera,
        u:e.juego?e.carrera/e.juego:0,
        min:filas.reduce((t,x)=>t+x.min,0),max:filas.reduce((t,x)=>t+x.max,0),
        limite:a.ruedas[id]?.capacidad};
    }
    const pos=structuredClone(g.poses);
    for(const id of s.rotores)(pos[id]??={}).giro=id;
    return {p,valvulas,estados,elementos,pos,solicitud,serie,mm:d.mandos.mmPerUnit};
  }
  function cambiar(nuevo){
    if(nuevo.modo!==modo)throw Error("Reinicia para cambiar el modelo de rueda");
    const orden=entrada(nuevo);
    a.conmutar(orden,nuevo.carga);
    if(solicitud.bits!==nuevo.bits||solicitud.palanca!==nuevo.palanca){
      ventana=observarRelacion(h);lectura=null;validada=null;desde=A.t;
    }
    mando=orden;solicitud=nuevo;serie++;cambio=true;v=null;validada=null;
  }
  function avanzar(){
    if(fin)return;
    const meta=++paso*h;
    for(let i=0;A.t<meta;i++){
      if(i>10000)throw Error("Eventos sin resolver");
      const t=A.t,n=A.impactos;
      v=a.segmento(meta-t);cambio=false;
      const patina=!!v.patinan.length;
      if(n!==A.impactos)ventana(t===(paso-1)*h?paso-1:t/h,v.wt0,v.ws0,patina,v.alcanza,true);
      if(n!==A.impactos&&patina)validada=null;
      lectura=ventana(v.t===meta?paso:v.t/h,v.wt,v.ws,patina,v.alcanza);
      for(const key in v.calor)Q[key]+=v.calor[key];
      if(patina||lectura.instantanea==null)validada=null;
      if(lectura.variacion!=null&&lectura.variacion<.001&&v.alcanza){
        const nombre=detectar(s.w);
        if(nombre&&nombre!==validada?.nombre)validada={nombre,t:A.t,relacion:lectura.instantanea};
      }else if(v.t===meta)validada=null;
      if(v.rpm>=motorFord.nominalRPM){fin="Fin de la curva del motor";break;}
    }
  }
  function muestra(){
    const par=v?.par??{};
    const c=proyeccion(ruedas.ofree,par.ofree??0);
    return {t:A.t,desde,serie,fin,cambio,rpm:a.rpm,motorRad:a.motorRad,
      w:s.w.slice(),q:s.q.slice(),Tt:v?.Tt??0,Tm:v?.Tm??0,Tp:v?.Tp??0,
      par,dw:v?.velocidades??{},patinan:v?.patinan??[],Q:{...Q},
      ruedas:v?.ruedas??{},presion273:c.i.p,local273:c.i.leva,
      error:Math.max(A.peorTotal,A.peorBalance),impactos:A.impactos,
      relacion:lectura?.instantanea??null,validada};
  }
  return {avanzar,cambiar,config,muestra,get tiempo(){return A.t;},get fin(){return fin;},get validada(){return validada;}};
}
