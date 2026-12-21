// Trayectoria relativa al porta en mm. Sólo se usa para el montaje.
// La dinámica del banco no consulta las poses de inserción.
import { caraOD, extremoOD } from "../src/porta-od.js";
import { abrir } from "./superficies.js";

const cero=[0,0,0];
const por=(p,t)=>p.map(x=>x*t);
export function clave(id,od) {
  if(!od||od.tipo==="pared")return String(id);
  return od.tipo==="arandela" ? (od.lado<0?"A":"B")+od.sat : "P"+od.sat;
}

// Transformar el extremo alrededor del plano de apoyo, sin escalar el vástago.
// La envolvente combina el máximo diámetro con la longitud sin deformar.
export function extremo(datos,od,f,envolvente=false) {
  const fin=extremoOD(1), actual=extremoOD(f);
  const [_,y,z]=datos.partes.find(p=>p.id===od.sat).centro;
  const x=od.lado*Math.fround(caraOD)*datos.mmPerUnit;
  const r=envolvente?1:actual.radio/fin.radio, h=actual.alto/fin.alto;
  return {escala:[h,r,r],origen:[x*(1-h),y*(1-r),z*(1-r)]};
}
export function plan(datos) {
  const {partes,mmPerUnit:mm}=datos;
  const sat=partes.filter(p=>Math.hypot(p.centro[1],p.centro[2])>0);
  const porta=partes.find(p=>p.id===267);
  const puntos=b=>abrir(b.vertices,Float32Array);
  let radio=0,minX=Infinity,maxX=-Infinity;
  for(const p of partes)for(const m of p.mallas){
    const v=puntos(m);
    for(let i=0;i<v.length;i+=3){
      minX=Math.min(minX,v[i]*mm);maxX=Math.max(maxX,v[i]*mm);
      if(sat.includes(p))radio=Math.max(radio,mm*Math.hypot(v[i+1],v[i+2]));
    }
  }
  // Distancia del eje a la cuerda más próxima de la pared interior.
  const pared=porta.mallas.find(m=>m.od?.tipo==="pared");
  const v=puntos(pared), ix=abrir(pared.indices,Uint16Array);
  let limite=Infinity;
  for(let i=0;i<ix.length;i++){
    const a=3*ix[i],b=3*ix[i%3===2?i-2:i+1];
    const y=v[a+1],z=v[a+2],u=v[b+1]-y,w=v[b+2]-z;
    const k=Math.min(1,Math.max(0,-(u*y+w*z)/(u*u+w*w||1)));
    limite=Math.min(limite,mm*Math.hypot(y+k*u,z+k*w));
  }
  // Apartar los dos primeros a mitad del intervalo libre. Los tres
  // no caben por el centro si los dos primeros ya están en sus ejes.
  const espera=(2*radio+limite-radio)/2;
  if(espera<=2*radio)throw Error("El hueco central no permite aparcar dos satélites");
  const recorrido=maxX-minX+radio, frente=[-recorrido,0,0];
  const etapas=[];
  const paso=(tipo,id,grupo,desde,hasta=cero,giro=0)=>{
    etapas.push({tipo,id,grupo,desde,hasta,giro});
  };
  const paquete=id=>[String(id)];
  const estacionados=[];
  for(const {id,centro:c} of sat){
    const eje=por(c,-1);
    const aparcar=id!==sat.at(-1).id;
    const fuera=aparcar?por(c,espera/Math.hypot(...c)-1):cero;
    paso("entrada",id,paquete(id),[frente[0],...eje.slice(1)],eje);
    paso(aparcar?"espera":"alinear",id,paquete(id),eje,fuera);
    if(aparcar)estacionados.push([id,fuera]);
  }
  for(const [id,fuera] of estacionados)paso("alinear",id,paquete(id),fuera);
  // Los anillos de refuerzo limitan la carrera radial si las arandelas
  // se aparcan junto con el satélite. Introducirlas al terminar de centrar.
  for(const {id,centro:c} of sat){
    const eje=por(c,-1), par=["A"+id,"B"+id];
    paso("arandelas",id,par,[frente[0],...eje.slice(1)],eje);
    paso("apoyos",id,par,eje);
  }
  for(const {id} of sat)paso("perno",id,["P"+id],frente);
  paso("estacado",267,sat.map(p=>"P"+p.id),cero);
  for(const id of [266,271]){
    const {helice}=partes.find(p=>p.id===id);
    paso("helice",id,[String(id)],id===266?por(frente,-1):frente,cero,helice);
  }
  return {etapas,radio,limite,espera,recorrido};
}

// Una subpieza sólo aparece cuando entra desde el exterior. Las anteriores
// permanecen en la pose alcanzada, incluso durante la espera radial.
export function postura(etapas,indice,t) {
  const poses={"267":{delta:cero,angulo:0}};
  let formado=0;
  for(let k=0;k<=indice;k++){
    const {tipo,grupo,desde,hasta,giro}=etapas[k];
    const f=k===indice?t:1;
    const delta=desde.map((x,j)=>x*(1-f)+hasta[j]*f+0);
    for(const id of grupo)poses[id]={delta,angulo:giro*delta[0]+0};
    if(tipo==="estacado")formado=f;
  }
  return {poses,formado};
}
