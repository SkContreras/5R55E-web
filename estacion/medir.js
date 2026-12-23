import {banco,dt} from "../trenes/mecanica.js";
import {motor,motorFord} from "../regimen/motor.js";
import {carretera} from "./carga.js";
import {clasificar,observarRelacion,toleranciaEnergia} from "./ventana.js";

// Límite deliberado de esta auditoría. El integrador sólo recibe señales.
// No se recibe un número de marcha o una relación objetivo.
export function validar(m){
  if(!m||m.palanca!=="D"||!m.solenoides||Object.keys(m).some(
    k=>!["palanca","solenoides","bombaPsi","temperaturaC"].includes(k)))throw Error("Sólo señales en D");
  const {SSA,SSB,SSC,SSD,TCC,EPC}=m.solenoides;
  if(![SSA,SSB,SSC,SSD].every(x=>x===0||x===1)||SSA!==1||SSD!==0||
     SSB+SSC>1||TCC!==0||!Number.isFinite(EPC))throw Error("Señal fuera de etapa 3");
}
export function medir(datos,mando,{h=dt,holgura=1,entorno=carretera(),limite=120,registrar=()=>{}}={}){
  validar(mando);
  if(![dt,dt/2,dt/4].includes(h)||!(limite>0&&Number.isFinite(limite)))throw Error("Tiempo no válido");
  const m=motor(),s=banco(datos,{mando,par:0,carga:.02,mu:.1,holgura,inerciaTurbina:.1,
    inerciaCarga:entorno.inercia,precarga:false,metodo:"secante",entorno});
  const {entrada,salida,periferia}=s;
  const elementos=Object.values(periferia.elementos);
  const n=Math.round(.1/h),hist=new Array(n+1);
  const registrarRelacion=observarRelacion(h);
  const datosCara=elementos.map(e=>({id:e.id,capPos:e.pos,capNeg:e.neg,libre:0,sostiene:0,
    patina:0,sinPar:0,libreJ:0,patinaJ:0,calor:0,picoNm:0,picoW:0}));
  const copia=()=>datosCara.map(e=>({...e}));
  hist[0]=copia();
  let t=0,divisiones=0,desenlace="límite de tiempo",fin=null,minVariacion=null,
    maxTt=0,maxExceso=-Infinity,primeraPerdida=null;
  const ms=()=>t*h*1000;
  function paso(f){
    if(m.rpm>motorFord.nominalRPM)throw Error("fin de curva");
    const delta=h*f;
    const p=m.predecir(s.w[entrada],delta);
    if(p.perdida<0)throw Error("Convertidor no pasivo");
    try{s.paso(p.turbina,delta);}
    catch(error){
      if(!error.message.startsWith("El contacto no convergió")||f<=1/4096)throw error;
      divisiones++;paso(f/2);paso(f/2);return;
    }
    m.aceptar(p);t+=f;
    maxTt=Math.max(maxTt,p.turbina);
    const patinan=[],estados={};
    let calor=0;
    for(const [i,e] of elementos.entries()){
      const a=datosCara[i],{estado,calorW}=clasificar(e,s.w);
      if(estado==="patina")patinan.push(e.id);
      a[estado]+=f;
      if(estado==="libre")a.libreJ+=calorW*delta;
      if(estado==="patina")a.patinaJ+=calorW*delta;
      a.calor=e.calor;calor+=e.calor;
      a.picoNm=Math.max(a.picoNm,Math.abs(e.par));a.picoW=Math.max(a.picoW,calorW);
      if(e.tipo==="rueda")estados[e.id]={estado,Nm:e.par,dw:e.deslizamiento,W:calorW};
    }
    const exceso=s.energia+calor-s.trabajo;
    maxExceso=Math.max(maxExceso,exceso);
    const wt=s.w[entrada],ws=s.w[salida];
    const transmite=periferia.elementos.fwd.caras.some(c=>c.par!==0);
    const {instantanea,variacion,primera}=registrarRelacion(t,wt,ws,patinan.length>0,transmite);
    if(variacion!==null&&(minVariacion===null||variacion<minVariacion))minVariacion=variacion;
    if(patinan.length)primeraPerdida??=ms();
    fin={ms:ms(),rpm:m.rpm,wt,ws,instantanea,variacion,primera,Tt:p.turbina,estados,patinan,
         exceso,calor,trabajo:s.trabajo,energia:s.energia,parBanco:s.parBanco};
    registrar(fin);
    if(exceso>toleranciaEnergia)throw Error("balance excedido");
  }
  for(let j=1;j<=Math.floor(limite/h);j++){
    try{paso(1);}
    catch(error){
      if(!/^(fin de curva|balance excedido|Fuera del mapa|El contacto no convergió|No se pudo acotar|Restricciones incompatibles|Residuo en una cara|No convergió la proyección)/.test(error.message))throw error;
      desenlace=error.message;break;
    }
    hist[j%hist.length]=copia();
    if(fin.primera){desenlace="relación válida";break;}
  }
  const resultado=desenlace==="relación válida"?fin.primera:null;
  const inicio=Number.isInteger(t)&&t>=n?hist[(t-n)%hist.length]:null;
  const ultimos100ms=inicio?datosCara.map((a,i)=>{
    const d={id:a.id};
    for(const k of ["libre","sostiene","patina","sinPar"])d[k+"Pct"]=100*(a[k]-inicio[i][k])/n;
    for(const k of ["libreJ","patinaJ","calor"])d[k]=a[k]-inicio[i][k];
    return d;
  }):null;
  return {mando,holgura,h,entorno,desenlace,resultado,fin,primerPatinajeMs:primeraPerdida,
    maxTt,maxExceso,minVariacion,pasos:s.pasos,divisiones,lineaPsi:periferia.presiones.LINEA,
    exterior:s.exterior,residuoMomento:s.error,datosCara,ultimos100ms};
}
