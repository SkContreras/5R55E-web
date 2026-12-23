import {crear} from "./dinamica.js";
import {observarRelacion} from "../estacion/ventana.js";
import {motorFord} from "../regimen/motor.js";
import {carretera} from "../estacion/carga.js";
export function senal(bits){
  if(!["1000","1010","1100"].includes(bits))throw Error("Señal fuera del ensayo");
  const [SSA,SSB,SSC,SSD]=Array.from(bits,Number);
  return {palanca:"D",solenoides:{SSA,SSB,SSC,SSD,EPC:.32,TCC:0},bombaPsi:350,temperaturaC:90};
}
export function ensayo(datos,bits,{modo="control",angulo=null,holgura=1,h=.00005,
    duracion=120,comparacion=false,continuar=false,registrar=()=>{}}={}){
  const mando=senal(bits),entorno=comparacion?carretera({crr:0,cdA:0}):carretera();
  const {s,A,segmento,ruedas,flancos}=crear(datos,mando,{modo,angulo,entorno,holgura});
  const elementos=Object.values(s.periferia.elementos);
  const ventana=observarRelacion(h),resumen={};
  for(const e of elementos){
    const g=ruedas[e.id];
    resumen[e.id]={id:e.id,positivo:g?g.capacidad??null:e.pos,negativo:g?0:e.neg,
      fuerza:e.fuerza,psi:e.psi,pico:0,picoMs:0,patina:0,calor:0,
      ...(g?{libre:0,sostiene:0,sinPar:0,libreJ:0,patinaJ:0}:{})};
  }
  const total=Math.round(duracion/h);
  if(!(total>0&&Number.isSafeInteger(total))||Math.abs(total*h-duracion)>1e-10)throw Error("Duración incompatible");
  let fin,primera=null,motivo="fin de intervalo";
  // Ambos lados de cada impacto. Escala entera para los dos extremos
  // de la ventana y fracciones para los eventos interiores.
  const hist=[],acum={};
  for(const k of Object.keys(resumen))acum[k]={patina:0,libre:0,sostiene:0,sinPar:0,calor:0,libreJ:0};
  const n=Math.round(.1/h);
  let cien=null,pasosCompletos=0;
  ciclo:for(let i=1;i<=total;i++){
    const meta=i*h;
    for(let j=0;A.t<meta;j++){
      if(j>10000)throw Error("Eventos sin resolver a "+A.t);
      const inicio=A.t,antes=A.impactos;
      const v=segmento(meta-inicio),dt=v.h;
      const tick=v.t===meta?i:v.t/h;
      const patina=v.patinan.length>0;
      if(antes!==A.impactos){
        const t0=inicio===(i-1)*h?i-1:inicio/h;
        ventana(t0,v.wt0,v.ws0,patina,v.alcanza,true);
      }
      const lectura=ventana(tick,v.wt,v.ws,patina,v.alcanza);
      primera=lectura.primera;
      for(const id in v.par){
        const a=resumen[id],b=acum[id],M=Math.abs(v.par[id]),q=v.calor[id]??0;
        if(M>a.pico){a.pico=M;a.picoMs=inicio*1000;}
        a.calor+=q;b.calor+=q;
        if(!v.ruedas[id]&&v.patinan.includes(id)){a.patina+=dt;b.patina+=dt;}
      }
      for(const [id,p] of Object.entries(v.ruedas)){
        const a=resumen[id],b=acum[id];
        a[p.estado]+=dt;b[p.estado]+=dt;
        if(p.estado==="libre"){a.libreJ+=p.Q;b.libreJ+=p.Q;}
        if(p.estado==="patina")a.patinaJ+=p.Q;
      }
      fin={...v,cociente:lectura.instantanea,variacion:lectura.variacion};
      registrar(fin,A);
      if(v.rpm>=motorFord.nominalRPM){motivo="fin de curva";break;}
    }
    if(A.t===meta)pasosCompletos=i;
    const bin=hist[i%(n+1)]??={};
    for(const id in acum)Object.assign(bin[id]??={},acum[id]);
    if(motivo==="fin de curva")break ciclo;
    if(primera&&!continuar){motivo="relación válida";break;}
  }
  if(pasosCompletos>=n&&A.t===pasosCompletos*h){
    cien={};
    for(const [id,z] of Object.entries(acum)){
      const r=cien[id]={};
      for(const k in z)r[k]=z[k]-(hist[(pasosCompletos-n)%(n+1)]?.[id]?.[k]??0);
    }
  }
  for(const [id,g] of Object.entries(ruedas)){
    const z=resumen[id];
    z.reparto=g.extremos.map(l=>{
      const f=l.esfuerzos(z.pico);
      return {grados:l.alfaInterior,...f,qMayor:Math.max(f.Ni,f.Ne)/l.L};
    });
  }
  return {bits,modo,angulo,holgura,h,entorno,mando,motivo,primera,fin,A,resumen,cien,
    ruedas,flancos,lineaPsi:s.periferia.presiones.LINEA,estrias:s.estrias.length};
}
