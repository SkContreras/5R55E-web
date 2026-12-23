// Prueba del integrador temporal. No importa órdenes, tablas de relaciones,
// el solucionador de régimen, ni datos de la interfaz.
import {banco,dt} from "../trenes/mecanica.js";
import {inerciaRanger} from "../trenes/vehiculo.js";
import {motor,motorFord} from "./motor.js";

export const muestras = Math.round(.1/dt);
export const tolerancia = .001;

// Ventana deslizante cerrada: 2001 puntos y 2000 intervalos. Las colas
// monótonas conservan cualquier pico entre los extremos. No hay filtrado.
export function vigilancia(n=muestras) {
  const min=[], max=[];
  const cola=(q,i,v,d)=>{
    while(q.length && q[0].i<i-n)q.shift();
    while(q.length && d*(q.at(-1).v-v)>=0)q.pop();
    q.push({i,v});
  };
  let i=-1;
  return (v,t=i+1)=>{
    if(!Number.isFinite(v))throw Error("Velocidad no finita");
    i=t;cola(min,i,v,1);cola(max,i,v,-1);
    const a=min[0].v,b=max[0].v;
    if(i<n || a*b<=0)return null;
    return (b-a)/Math.min(Math.abs(a),Math.abs(b));
  };
}

export function medir(datos,mando,{holgura=1,limiteS=120,registrar=()=>{}}={}) {
  const {palanca,solenoides}=mando;
  if (!['D','R'].includes(palanca)||solenoides.TCC!==0||Object.keys(mando).some(
    k=>!['palanca','solenoides','bombaPsi','temperaturaC'].includes(k)))throw Error("Sólo señales con TCC abierto");
  if (!(limiteS>0 && Number.isFinite(limiteS)))throw Error("Horizonte no válido");
  const m=motor(), e0=m.energia;
  const s=banco(datos,{mando,par:0,carga:.02,mu:.1,holgura,inerciaTurbina:.1,
    inerciaCarga:inerciaRanger,precarga:false});
  const {entrada,salida,periferia}=s;
  const piezas=Object.values(periferia.elementos);
  const ids=piezas.map(e=>e.id);
  const leerT=()=>s.w[entrada],leerS=()=>s.w[salida];
  const observar=vigilancia(),observarT=vigilancia();
  observar(0);observarT(0);
  const hist=new Array(muestras+1);
  let histTrabajo=0,motorJ=0,fluidoJ=0,maxErrorEnergia=0,minVar=null,primera=null;
  const detalle=piezas.map(e=>({id:e.id,capPos:e.pos,capNeg:e.neg,
     psi:e.psi,fuerza:e.fuerza,activo:0,patina:0,primerPar:null,primerPatinaje:null,
     picoDesl:0,maxPar:0,calor:0}));
  const copia=()=>({e:s.q[entrada],s:s.q[salida],we:leerT(),ws:leerS(),
    cal:detalle.map(x=>x.calor),des:detalle.map(x=>x.patina),act:detalle.map(x=>x.activo)});
  hist[0]=copia();
  let v=null,vt=null,p=null,evento="Horizonte agotado",ventana=null;
  let reloj=0,divisiones=0;
  const ms=()=>reloj*dt*1000;
  const evidencia=()=>({ms:ms(),motorRPM:m.rpm,entrada:leerT(),salida:leerS(),variacion:v,
    variacionTurbina:vt,parMotor:p?.motor,parImpulsor:p?.bomba,parTurbina:p?.turbina,
    perdidaW:p?.perdida,calor:detalle.map(x=>x.calor),par:piezas.map(x=>x.par),
    desl:piezas.map(x=>x.deslizamiento)});
  // No se relaja el criterio angular. Si las caras activas alternan,
  // subdividir el paso fallido antes de comprometer posiciones o pares.
  // En este banco el mando es fijo: preparar() no avanza un relevo.
  function avanzar(fraccion) {
    if(m.rpm>motorFord.nominalRPM)throw Error("Motor fuera de curva");
    const h=dt*fraccion;
    const paso=m.predecir(leerT(),h);
    if(paso.perdida<0)throw Error("El convertidor entrega energía neta");
    try{s.paso(paso.turbina,h);}
    catch(e){
      if(!e.message.startsWith("El contacto no convergió")||fraccion<=1/4096) throw e;
      divisiones++;
      avanzar(fraccion/2);
      avanzar(fraccion/2);
      return;
    }
    reloj+=fraccion;
    p=paso;
    m.aceptar(p);
    motorJ+=h*p.motor*p.w;
    fluidoJ+=h*p.perdida;
    // Impulsor explícito, entrada y salida en Euler implícito. Se separan
    // los términos discretos al comprobar la suma de los dos balances.
    const balance=h*((p.motor-p.bomba)*(p.w+p.dw/2)+p.turbina*leerT()-.02*leerS()**2);
    maxErrorEnergia=Math.max(maxErrorEnergia,Math.abs((m.energia-e0)+s.trabajo-
      (histTrabajo+=balance)));
    for(let i=0;i<piezas.length;i++){
      const e=piezas[i], a=detalle[i];
      if(e.caras.some(f=>f.par!==0)){a.activo+=fraccion;a.primerPar??=ms();}
      if(e.potencia>1e-8){
        a.patina+=fraccion;a.primerPatinaje??=ms();
        a.picoDesl=Math.max(a.picoDesl,Math.abs(e.deslizamiento));
      }
      a.calor=e.calor;a.maxPar=Math.max(a.maxPar,Math.abs(e.par));
    }
    v=observar(leerS(),reloj);vt=observarT(leerT(),reloj);
  }
  for(let j=1;j<=Math.floor(limiteS/dt);j++){
    try{avanzar(1);}catch(e){
      if(!/^(El contacto no convergió|Motor fuera de curva|Fuera del mapa|No se pudo acotar|No convergió la proyección|Residuo en una cara activa|Restricciones incompatibles)/.test(e.message))throw e;
      evento=e.message;break;
    }
    hist[j%hist.length]=copia();
    if(v!==null && (minVar===null || v<minVar))minVar=v;
    if(j%200===0)registrar(evidencia());
    if(v!==null && v<tolerancia){
      primera??=ms();
      if(vt!==null && vt<tolerancia){evento="Estable";break;}
    }
  }
  if(Number.isInteger(reloj)&&reloj>=muestras){
    const a=hist[(reloj-muestras)%hist.length],b=copia();
    ventana={inicio:ms()-100,fin:ms(),salidaInicial:a.ws,salidaFinal:b.ws,
      entradaInicial:a.we,entradaFinal:b.we,
      variacionSalida:v,variacionEntrada:vt,
      elementos:Object.fromEntries(ids.map((id,k)=>[id,{
        activo:(b.act[k]-a.act[k])/muestras,patina:(b.des[k]-a.des[k])/muestras,
        calor:b.cal[k]-a.cal[k],par:piezas[k].par,deslizamiento:piezas[k].deslizamiento
      }]))};
  }
  const ok=evento==="Estable";
  return {mando,holgura,elementos:ids,evento,divisiones,pasos:s.pasos,fin:evidencia(),
    linea:periferia.presiones.LINEA,primeraSalidaMs:primera,estableMs:ok?ms():null,
    relacion:ok?leerT()/leerS():null, minVar,ventana,detalle,
    energia:{motorJ,fluidoJ,entradaNetaJ:s.trabajo,cineticaJ:s.energia,
      maxErrorEnergia,residuoMomento:s.error}};
}
