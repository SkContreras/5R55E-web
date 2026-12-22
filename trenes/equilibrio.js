// Equilibrio de par a paso medio. No usa la relación de catálogo ni
// toma la marcha como entrada. No escribe posiciones o giros en el banco.
import {proyectar} from "./proyeccion.js";
const producto=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0);
function retirar(a,u){
  const t=producto(a,u);
  for(let j=0;j<a.length;j++)a[j]-=t*u[j];
}
export function equilibrio(s,par,carga){
  const fallo=motivo=>({motivo,relacion:null});
  if(!s.periferia)return fallo("Selecciona el conjunto");
  if(!(carga>0))return fallo("Sin carga viscosa");
  if(!par)return fallo("Sin par de entrada");
  // Por cada cuerpo rígido hay una incógnita. El tiempo de relajación
  // sólo precondiciona la iteración. Se exige aceleración residual nula.
  const {grupo,entrada,salida,rotores,inercia}=s;
  const nodos=[...new Set(rotores.map(i=>grupo[i]))].filter(Boolean);
  const k=i=>nodos.indexOf(grupo[i]), I=new Float64Array(nodos.length);
  for(const i of rotores)if(k(i)>=0)I[k(i)]+=inercia[i];
  const h=I.reduce((a,b)=>a+b,0)/carga;
  const raiz=I.map((v,i)=>Math.sqrt(v+(i===k(salida)?h*carga:0)));
  const ejes=[];
  function libre(v){
    for(let paso=0;paso<2;paso++)for(const u of ejes)retirar(v,u);
    return v;
  }
  function fila(...terminos){
    const v=new Float64Array(I.length);
    for(const [i,c] of terminos)if(k(i)>=0)v[k(i)]+=c/raiz[k(i)];
    return libre(v);
  }
  function contacto(...terminos){
    const v=fila(...terminos),mod=Math.sqrt(producto(v,v));
    if(mod>1e-10)ejes.push(v.map(a=>a/mod));
  }
  // Un paso del central desplaza un paso del satélite. La orientación
  // se obtiene de ambos extremos del mapa de contacto de la malla.
  for(const {pareja:p,c} of s.dentados){
    const m=p.muestras,signo=Math.sign(m.at(-1)[0]-m[0][0]);
    contacto([p.central,p.z],[p.satelite,-signo*p.zp],[c,signo*p.zp-p.z]);
  }
  for(const {a,b,lo,hi} of s.estrias)if(lo>-2*Math.PI&&hi<2*Math.PI)contacto([a,1],[b,-1]);
  const limites=s.periferia.caras.filter(f=>f.min||f.max).map(c=>({
    cara:c,n:fila([c.a,1],[c.b,-1]),b:0,min:h*c.min,max:h*c.max,impulso:0
  }));
  const w=new Float64Array(I.length);
  let residuo=Infinity;
  for(let paso=1;paso<=512;paso++){
    const x0=libre(w.map((v,j)=>(I[j]*v+(j===k(entrada)?h*par:0))/raiz[j]));
    for(const l of limites)l.impulso=0;
    const {x}=proyectar(limites,x0);
    residuo=0;
    for(let j=0;j<w.length;j++){
      const nuevo=x[j]/raiz[j];
      residuo+=Math.abs(I[j]*(nuevo-w[j])/h);
      w[j]=nuevo;
    }
    if(residuo>Math.abs(par)*1e-10)continue;
    const velocidad=i=>k(i)<0?0:w[k(i)];
    const a=velocidad(entrada),b=velocidad(salida);
    if(Math.abs(b*carga)<1e-10*Math.abs(par))return fallo("Sin salida en régimen");
    let calor=0;
    const pares={};
    for(const {cara:c,impulso} of limites){
      const t=impulso/h;
      const potencia=-t*(velocidad(c.a)-velocidad(c.b));
      calor+=potencia;
      pares[c.id]=(pares[c.id]??0)+t;
    }
    const errorPotencia=par*a-carga*b*b-calor;
    if(Math.abs(errorPotencia)>1e-8*Math.abs(par*a))return fallo("Balance de potencia abierto");
    return {relacion:a/b,entrada:a,salida:b,pares,calor,residuo,errorPotencia,paso,
      velocidades:Object.fromEntries(rotores.map(i=>[i,velocidad(i)]))};
  }
  return fallo("Sin equilibrio de par");
}
