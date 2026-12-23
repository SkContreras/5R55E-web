import {trains,mmPerUnit} from "../src/datos.js";
// Datos del generador de los dientes en src/perfil.js y src/modelo3d.js.
// Se evalúa la evolvente transversal continua antes de reducirla a cuatro cuerdas.
// Las fases del constructor ubican el diente en el centro del hueco.
const alfa=20*Math.PI/180;
const inv=a=>Math.tan(a)-a;
export function flanco(serie,p,distancia){
  const t=trains[serie],m=t.module*mmPerUnit;
  if(p.zp!==t.planet||![t.ring,t.sun].includes(p.z))throw Error("Dentado ajeno al generador");
  const lado=p.z===t.ring?-1:1; // dentado interior o exterior
  const x=serie==="o"?-.5:0;
  const b=m*p.z*Math.cos(alfa)/2,bp=m*p.zp*Math.cos(alfa)/2;
  const trabajo=Math.acos((b+lado*bp)/distancia);
  const semi=(z,orientacion,despl)=>(Math.PI/2-.075+orientacion*2*despl*Math.tan(alfa))/z+
      orientacion*(inv(alfa)-inv(trabajo));
  const medioPaso=Math.PI*m*Math.cos(alfa)/2;
  const holgura=medioPaso-b*semi(p.z,lado,0)-bp*semi(p.zp,1,x);
  // Longitud transversal de contacto de las dos evolventes. Extremos de
  // cabeza, pie y base. La hélice no acorta el recubrimiento transversal.
  const tramo=(z,b0,s,k)=>{
    const rp=m*z/2,pie=rp+m*(k-s*1.3),punta=rp+m*(k+s*.95);
    const ala=r=>Math.sqrt(Math.max(0,r*r-b0*b0))-b0*Math.tan(trabajo);
    return [ala(Math.min(pie,punta)),ala(Math.max(pie,punta))];
  };
  const [a1,a2]=tramo(p.z,b,lado,0);
  const [p1,p2]=tramo(p.zp,bp,1,x);
  const [d1,d2]=lado===1?[-p2,-p1]:[p1,p2];
  const recubrimiento=(Math.min(a2,d2)-Math.max(a1,d1))/(2*medioPaso);
  if(!(holgura>0&&recubrimiento>=1))throw Error("Revisar juego o discontinuidad del engrane "+p.central);
  return {serie,central:p.central,satelite:p.satelite,b,bp,lado,x,distancia,
    presionGrados:trabajo*180/Math.PI,holgura,recubrimiento};
}
export function geometria(datos,s){
  const conjuntos=new Map();
  for(const k of ["o","f","b"])for(const a of datos[k].partes)conjuntos.set(a.id,k);
  return s.dentados.map(({pareja:p,c})=>{
    const k=conjuntos.get(p.central),piezas=datos[k].partes;
    const centro=id=>piezas.find(x=>x.id===id).centro;
    const a=centro(p.central),z=centro(p.satelite);
    const d=Math.hypot(a[1]-z[1],a[2]-z[2]);
    return {...flanco(k,p,d),c};
  });
}
// Longitud de apoyo axial máxima por el ancho del patín o la pista.
// En baja sólo está documentado el diámetro de la pista de 4.0 L.
export function leva(p){
  const n=p.n,ri=p.i===385?2.70*25.4/2:p.radio;
  const re=p.de/2; // estimación geométrica. La jaula no certifica la pista exterior.
  const L=p.i===273?Math.min(.460*25.4,p.longitud):p.longitud;
  if(!(ri>0&&re>ri&&L>0&&n>0))throw Error("Pista inválida");
  return {i:p.i,n,ri,re,L,altura:re-ri};
}
// Línea de acción por leva. El mismo brazo d desde el eje da los ángulos
// de ambos apoyos. La reacción P a lo largo de la línea cumple M = n d P.
export function cuna(g,alfaInterior,mu){
  if(!(alfaInterior>0&&alfaInterior<90&&mu>=0))throw Error("Geometría de leva inválida");
  const a=alfaInterior*Math.PI/180,d=g.ri*Math.sin(a),b=Math.asin(d/g.re);
  const acuna=Math.tan(a)<mu&&Math.tan(b)<mu;
  const L=Math.sqrt(g.re**2-d*d)-Math.sqrt(g.ri**2-d*d);
  if(!(a-b<2*Math.PI/g.n))throw Error("Los apoyos rebasan el sector");
  return {...g,alfaInterior,alfaExterior:b*180/Math.PI,arco:a-b,segmento:L,
    brazo:d,acuna,muMin:Math.max(Math.tan(a),Math.tan(b)),
    esfuerzos(M){
      const P=Math.abs(M)*1000/(g.n*d);
      return {resultante:P,Ni:P*Math.cos(a),Ne:P*Math.cos(b),
        Fi:P*Math.sin(a),Fe:P*Math.sin(b),q:P*Math.cos(a)/g.L};
    }};
}
// Intervalo de referencia de EP2174032A1. No son cotas identificadas con Ford.
// Se conserva la incertidumbre: no se elige un ángulo para obtener una marcha.
export function familia(g,mu){
  const extremos=[1.2,1.8,3].map(a=>cuna(g,a,mu));
  const algunos=extremos.some(l=>l.acuna),todos=extremos.every(l=>l.acuna);
  return {extremos,estado:todos?"acuña":algunos?"indeterminado":"no acuña"};
}
// Reparto uniforme y límite de carga lineal en las dos pistas. Se informa
// aparte del ensayo de demanda rígida. No es un par nominal certificado.
export function limiteLineal(l,q){
  if(!Number.isFinite(q)||q<0)throw Error("Carga lineal no válida");
  if(!l.acuna)return 0;
  const {Ni,Ne}=l.esfuerzos(1);
  return q*l.L/Math.max(Ni,Ne);
}
