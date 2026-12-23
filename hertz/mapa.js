// Nada de este módulo alimenta el integrador. Equilibrio de pares en los
// contactos ya establecidos. Con inercia interna, M real puede diferir de k Tt.
import {convertidor,parMotor,motorFord,aRPM} from "../regimen/motor.js";
export function coeficientes(d,caps){
  const z=(g,id)=>d[g].pares.find(p=>p.central===id).z;
  const r=z("o",266),s=z("o",271),a=z("f",367)/z("f",359),b=z("b",381)/z("b",373);
  const act=id=>caps[id].pos>0||caps[id].neg>0;
  const u=act("od")?r/(r+s):1;
  const k={coast:0,direct:0,fwd:0,od:u-1,int:0,low:0,ofree:act("od")?0:1,bfree:0};
  if(act("low")&&act("direct")&&!act("fwd")){
    k.direct=u;k.low=-(1+1/b)*u;
  }else if(act("fwd")&&act("direct")){
    k.direct=u*a/(1+a);k.fwd=-u/(1+a);
  }else if(act("fwd")){
    k.fwd=-u;
    if(act("int"))k.int=a*u;
    else k.bfree=a*(1+1/b)*u;
  }else throw Error("Topología sin auditar");
  return k;
}
export function limites(d,caps){
  const k=coeficientes(d,caps);
  const filas=Object.entries(k).map(([id,factor])=>{
    const c=caps[id],C=factor>0?c.pos:factor<0?c.neg:null;
    const entradaMax=factor&&C!==null?C/Math.abs(factor):null;
    const estado=factor?C===null?"reacción ideal sin tope":"transmite":
      id==="ofree"||id==="bfree"?"giro libre previsto":"descargado";
    return {id,factor,estado,capPos:c.pos,capNeg:c.neg,C,entradaMax};
  });
  const primero=filas.filter(a=>a.entradaMax!=null).sort((a,b)=>a.entradaMax-b.entradaMax)[0];
  return {filas,primero};
}
export function equilibrio(fraccion,s){
  if(!(fraccion>0&&fraccion<=1&&s>=0&&s<1))throw Error("Entrada no válida");
  function muestra(rpm){
    const w=rpm/aRPM,c=convertidor(w,s*w);
    const Tm=fraccion*parMotor(rpm);
    return {s,rpm,Tm,Tp:c.bomba,Tt:c.turbina,delta:Tm-c.bomba,TR:c.turbina/c.bomba};
  }
  let a=0,b=motorFord.nominalRPM;
  if(muestra(b).delta>0)return null;
  for(let i=0;i<64;i++){
    const m=(a+b)/2;
    if(muestra(m).delta>0)a=m;else b=m;
  }
  return muestra((a+b)/2);
}
