import {leva,cuna} from "../acuna/geometria.js";
// N, mm y MPa. Escenario de referencia de acero templado, no certificado Ford.
export const acero=Object.freeze({E:206000,nu:.30,pAdmisible:4200});
export const referencia=Object.freeze({radioI:4.50,radioE:4.52,alfa:1.5,mu:.10});
export const ideal="acuñamiento ideal", estimado="capacidad estimada";
export function linea(rho,R,signo,L,cam=acero,pista=acero){
  const E=1/((1-cam.nu**2)/cam.E+(1-pista.nu**2)/pista.E);
  const radio=1/(1/rho+signo/R),p=Math.min(cam.pAdmisible,pista.pAdmisible);
  if(![rho,R,L,radio,E,p].every(v=>Number.isFinite(v)&&v>0)||Math.abs(signo)!==1)
    throw Error("Contacto no válido");
  const q=Math.PI*radio*p*p/E;
  return {E,radio,p,q,N:q*L,semiancho:2*radio*p/E};
}
export function hertz(g,opciones={}){
  const {radioI,radioE,alfa,mu,cam=acero,interior=acero,exterior=acero}= {...referencia,...opciones};
  const l=cuna(g,alfa,mu);
  const i=linea(radioI,g.ri,+1,g.L,cam,interior);
  const e=linea(radioE,g.re,-1,g.L,cam,exterior);
  const {Ni,Ne}=l.esfuerzos(1);
  const Ci=i.N/Ni,Ce=e.N/Ne;
  const limite=Math.min(Ci,Ce);
  return {...g,alfa,mu,alfaE:l.alfaExterior,muMin:l.muMin,brazo:l.brazo,acuna:l.acuna,
    radioI,radioE,interna:i,externa:e,Ci,Ce,limita:Ci<=Ce?"interior":"exterior",limite,
    capacidad:l.acuna?limite:0,NiPorNm:Ni,NePorNm:Ne};
}
export function calcularRuedas(d,opciones={}){
  return Object.fromEntries(Object.entries(d.mandos.ruedas).map(([id,p])=>{
    const g=leva(p);
    if(p.i===273&&opciones.diametroOD!=null){
      const ri=opciones.diametroOD/2;
      if(!Number.isFinite(ri)||!(ri>0&&ri<g.re))throw Error("Diámetro de cubo fuera de las pistas");
      g.ri=ri;g.altura=g.re-ri;
    }
    return [id,hertz(g,opciones)];
  }));
}
export function demanda(l,M){
  const presion=(x,N)=>Math.sqrt(N*x.E/(Math.PI*l.L*x.radio));
  const Ni=Math.abs(M)*l.NiPorNm,Ne=Math.abs(M)*l.NePorNm;
  return {Ni,Ne,pi:presion(l.interna,Ni),pe:presion(l.externa,Ne),margen:l.capacidad-Math.abs(M)};
}
