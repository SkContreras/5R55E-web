import {crear} from "../acuna/dinamica.js";
import {calcularRuedas,referencia,ideal,estimado} from "./contacto.js";
import {motorFord} from "../regimen/motor.js";
import {observarRelacion} from "../estacion/ventana.js";
export const ordenes=["D1000","D1010","D1100","D0000","D0010","R1000"];
export function entrada(orden){
  if(!ordenes.includes(orden))throw Error("Se necesitan palanca y cuatro señales");
  const [palanca,...bits]=orden,[SSA,SSB,SSC,SSD]=bits.map(Number);
  return {palanca,bombaPsi:350,temperaturaC:90,solenoides:{SSA,SSB,SSC,SSD,EPC:palanca==="R" ? .52 : .32,TCC:0}};
}
export function montar(d,orden,{modo,cargaMotor=1,invertirINT=false,geometriaBanda=null,adaptadores=null,diametroOD=null,alfa=referencia.alfa,mu=referencia.mu}={}){
  if(!["ideal","hertz","mixto"].includes(modo))throw Error("Indicar ideal, hertz o mixto");
  const mando=entrada(orden),ruedas=calcularRuedas(d,{alfa,mu,diametroOD});
  const estudio={ruedas,cargaMotor,invertirINT,geometriaBanda,adaptadores};
  const a=crear(d,mando,{modo,estudio});
  const caps={};
  function leerCapacidades(){
   for(const [id,e] of Object.entries(a.s.periferia.elementos)){
    const caras=a.roces.filter(f=>f.id===id);
    caps[id]={pos:caras.reduce((v,c)=>v+c.max,0),neg:-caras.reduce((v,c)=>v+c.min,0),psi:e.psi,F:e.fuerza};
    if(e.fisica)caps[id].fisica=e.fisica;
    if(e.tipo==="rueda")caps[id].pos=a.ruedas[id].capacidad;
   }
  }
  leerCapacidades();
  function aplicarEPC(epc){
    a.aplicarEPC(epc);
    mando.solenoides.EPC=epc;
    leerCapacidades();
  }
  return {...a,mando,caps,aplicarEPC,origen:modo==="mixto"?"273 acuñamiento ideal y 385 capacidad estimada":modo==="ideal"?ideal:estimado};
}
export function ensayo(d,orden,config,registrar=()=>{}){
  const {modo,cargaMotor=1,invertirINT=false,h=.00005,duracion=120}=config;
  const {s,A,segmento,ruedas,mando,caps,origen,aplicarEPC}=montar(d,orden,config);
  const ventana=observarRelacion(h);
  const n=Math.round(.1/h),programa=config.programaEPC??[],eventos=[];
  for(const [k,{paso,demanda}] of programa.entries()){
    if(!Number.isSafeInteger(paso)||paso<0||paso>=Math.round(duracion/h)||
      (k&&paso<=programa[k-1].paso)||!Number.isFinite(demanda)||demanda<0||demanda>1)
      throw Error("Programa EPC inválido");
  }
  const resumen={},hist=[],ids=Object.keys(caps);
  for(const id of ids)resumen[id]={max:0,min:0,pico:0,pico_s:null,patina:0,Q:0,libre:0,Qlibre:0,sostiene:0,sinCuna:0};

  const pref={orden,origen,modo,cargaMotor,invertirINT,alfa:modo==="ideal"?null:ruedas.ofree.alfa,mu:modo==="ideal"?null:ruedas.ofree.mu};
  let fin,primera=null,motivo="límite de tiempo",tMax=0,maximo=null,ultimo=0,antes100=null;
  const N=Math.round(duracion/h);
  for(let i=1;i<=N;i++){
    const cambio=programa[eventos.length];
    if(cambio?.paso===i-1){
      if(A.t!==(i-1)*h)throw Error("Evento fuera de tiempo");
      aplicarEPC(cambio.demanda);
      eventos.push({t:A.t,...cambio,presiones:s.periferia.presiones,caps:structuredClone(caps)});
    }
    const meta=i*h;
    for(let j=0;A.t<meta;j++){
      if(j>10000)throw Error("Eventos sin resolver a "+A.t);
      const inicio=A.t,antes=A.impactos;
      const v=segmento(meta-inicio);
      if(A.peorBalance>=1e-6||A.peorTotal>=1e-6)throw Error("Residuo fuera de tolerancia");
      const tick=v.t===meta?i:v.t/h;
      const patina=!!v.patinan.length;
      if(antes!==A.impactos)ventana(inicio===(i-1)*h?i-1:inicio/h,v.wt0,v.ws0,patina,v.alcanza,true);
      const lectura=ventana(tick,v.wt,v.ws,patina,v.alcanza);
      primera=lectura.primera;
      for(const id of ids){
        const b=resumen[id],M=v.par[id]??0;
        if(M>b.max)b.max=M;if(M<b.min)b.min=M;
        if(Math.abs(M)>b.pico){b.pico=Math.abs(M);b.pico_s=inicio;}
        if(v.patinan.includes(id))b.patina+=v.h;
        b.Q+=v.calor[id]??0;
        const z=v.ruedas[id];
        if(z?.estado==="libre"){b.libre+=v.h;b.Qlibre+=z.Q;}
        if(z?.estado==="sostiene")b.sostiene+=v.h;
        if(z?.estado==="sin cuña")b.sinCuna+=v.h;
      }
      fin={...v,cociente:lectura.instantanea,variacion:lectura.variacion};
      if(v.Tt>tMax){tMax=v.Tt;maximo=fin;}
      registrar(fin,A,pref,eventos.at(-1));
      if(v.rpm>=motorFord.nominalRPM){motivo="fin de curva";break;}
    }
    const bin=hist[i%(n+1)]??={};
    for(const id of ids)Object.assign(bin[id]??={},resumen[id]);
    if(A.t===meta)ultimo=i;
    if(motivo==="fin de curva")break;
    if(primera){motivo="relación válida";break;}
  }
  if(ultimo>=n&&A.t===ultimo*h){
    antes100={};
    for(const id of ids){
      const z=antes100[id]={};
      for(const k of ["patina","libre","sostiene","sinCuna","Q","Qlibre"])
        z[k]=resumen[id][k]-(hist[(ultimo-n)%(n+1)]?.[id]?.[k]??0);
    }
  }
  return {...pref,mando,h,motivo,primera,fin,maximo,A,resumen,cien:antes100,caps,
    ruedas:modo==="ideal"?null:ruedas,impulsos:modo!=="hertz"?Object.fromEntries(Object.entries(ruedas).filter(([,g])=>g.capacidad===null).map(([k,g])=>[k,g.maxImpulso??0])):null,
    lineaPsi:s.periferia.presiones.LINEA,...(programa.length?{eventos}:{})};
}
