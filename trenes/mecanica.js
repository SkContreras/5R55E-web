import {dt,perfil} from "../od/contacto.js";
import {preparar} from "../od/superficies.js";
import {proyectar} from "./proyeccion.js";

export {dt};
export function prepararBanco(datos){
  // Continuar la bisección hasta agotar la precisión del número de coma flotante.
  for(const k of ["o","f","b"])preparar(datos[k],Infinity);
  return datos;
}

// Condiciones de contorno del útil de ensayo, elegidas en reposo.
// Las fijaciones no representan fricción ni capacidad de embrague.
export const utiles=[
  ["od",271,0,"Frenar solar OD"],
  ["retencion",271,267,"Unir solar y porta OD"],
  ["avance",274,357,"Acoplar cubo de avance"],
  ["directa",274,368,"Acoplar camisa de directa"],
  ["intermedia",368,0,"Frenar camisa de directa"],
  ["baja",382,0,"Frenar tambor trasero"]
];
export const inicial=["od","avance","baja"];
export const montajes={
  conjunto:[267,228],o:[267,266,271],f:[359,360,367],b:[381,373,374]
};

export function banco(datos,{modo="conjunto",ausentes=[],fijar=inicial,par=1,carga=.02}={}){
  const [entrada,salida,apoyo]=montajes[modo], todos=modo==="conjunto";
  const ids=[],masas={},dentados=[],orbita={},inercia={};
  for(const k of todos?["o","f","b","ejes"]:[modo]){
    const t=datos[k],c=t.partes[1].id;
    for(const {id} of t.partes)if(!ausentes.includes(id)){
      ids.push(id);
      masas[id]=t.masas[id];
      inercia[id]=masas[id].momento;
    }
    for(const pareja of t.pares??[]){
      const p=pareja.satelite;
      if(!masas[p])continue;
      if(!orbita[p]){
        orbita[p]=c;
        inercia[c]+=masas[p].orbital;
      }
      dentados.push({pareja,c});
    }
  }
  if(ausentes.some(i=>!datos.o.pares.concat(datos.f.pares,datos.b.pares).some(p=>p.satelite===i)))
    throw Error("Solo se pueden retirar satélites");
  const grupo=[0,...ids].reduce((m,i)=>(m[i]=i,m),{});
  function unir(a,b){
    const ra=grupo[a], rb=grupo[b];
    for(const i of ids)if(grupo[i]===ra||grupo[i]===rb)grupo[i]=Math.min(ra,rb);
  }
  const estrias=[];
  if(todos){
    for(const [k,a,b] of utiles)if(fijar.includes(k))unir(a,b);
    for(const e of datos.enlaces){
      if(e.tipo==="flancos")estrias.push(e);
      // Tres zonas identificables del mismo solar. Nunca fusionar ejes
      // por proximidad, por mera coincidencia de caras o por una marcha.
      else if(e.tipo==="sección"&&e.cuerpo&&e.nodos)unir(e.a,e.b);
    }
  }else unir(apoyo,0);
  const libres=[...new Set(ids.map(i=>grupo[i]))].filter(Boolean);
  const indice={},I=new Float64Array(libres.length);
  for(const i of ids){
    indice[i]=libres.indexOf(grupo[i]);
    if(grupo[i])I[indice[i]]+=inercia[i];
  }
  const h=dt,raiz=I.map((m,j)=>Math.sqrt(m+(j===indice[salida]?h*carga:0)));
  const q=new Float64Array(Math.max(...ids)+1),w=q.slice();
  const estado={ids,entrada,salida,grupo,orbita,inercia,dentados,estrias,q,w,pasos:0,
    contactos:[],energia:0,trabajo:0,reaccion:0,error:0};
  function paso(){
    const x0=I.map((m,j)=>(m*w[libres[j]]+(j===indice[entrada]?h*par:0))/raiz[j]);
    const siguiente=w.slice();
    for(const i of ids)if(grupo[i])siguiente[i]=x0[indice[i]]/raiz[indice[i]];
    let contactos;
    for(let vuelta=0;vuelta<12;vuelta++){
      const filas=[];
      function fila(tipo,a,z,b,J,extra){
        const n=new Float64Array(I.length);
        for(const [id,j] of J)if(grupo[id])n[indice[id]]+=j/raiz[indice[id]];
        filas.push({tipo,a,z,b,J,n,impulso:0,...extra});
      }
      for(const {a,b,lo,hi} of estrias){
        const d=q[a]-q[b];
        fila("estría",a,b,(d-lo)/h,[[a,1],[b,-1]]);
        fila("estría",a,b,(hi-d)/h,[[a,-1],[b,1]]);
      }
      for(const {pareja,c} of dentados){
        const g=pareja.central,p=pareja.satelite,u=q[g]-q[c],v=q[p]-q[c];
        const du=h*(siguiente[g]-siguiente[c]),dv=h*(siguiente[p]-siguiente[c]);
        const limites=perfil(pareja,u+du,v+dv);
        for(let l=0;l<2;l++){
          const {angulo,pendiente,punto,cerca}=limites[l];
          const jp=l?-1:1,jg=-pendiente*jp;
          fila("diente",g,p,jp*(v-angulo+pendiente*du)/h,[[g,jg],[p,jp],[c,-jp-jg]],
            {c,du,cerca,punto,lado:l});
        }
      }
      const {x,activas}=proyectar(filas,x0);
      for(const i of ids)if(grupo[i])siguiente[i]=x[indice[i]]/raiz[indice[i]];
      // Repetir en la nueva pose. Una cara interpolada jamás aplica par.
      if(activas.every(f=>!f.c||(f.cerca&&Math.abs(f.du-h*(siguiente[f.a]-siguiente[f.c]))<=1e-12))){
        contactos=activas;
        break;
      }
    }
    if(!contactos)throw Error("El contacto no convergió en el paso "+(estado.pasos+1));
    let reaccion=grupo[entrada]?0:-par,momento=0,energia=0;
    for(const f of contactos)for(const [i,j] of f.J)if(!grupo[i])reaccion-=j*f.impulso/h;
    for(const i of ids){
      momento+=inercia[i]*(siguiente[i]-w[i]);
      w[i]=siguiente[i];
      q[i]+=h*w[i];
      energia+=inercia[i]*w[i]**2/2;
    }
    estado.pasos++;
    estado.reaccion=reaccion;
    estado.contactos=contactos;
    estado.energia=energia;
    estado.trabajo+=h*(par*w[entrada]-carga*w[salida]**2);
    estado.error=Math.max(estado.error,Math.abs(momento/h-(par+reaccion-carga*w[salida])));
  }
  return Object.assign(estado,{avanzar(n=1){for(let i=0;i<n;i++)paso();return estado;}});
}
