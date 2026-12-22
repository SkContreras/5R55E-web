import {dt,perfil} from "../od/contacto.js";
import {preparar} from "../od/superficies.js";
import {proyectar} from "./proyeccion.js";

import {mecanismos,mandoInicial,desmontables} from "./friccion.js";

export {dt};
export function prepararBanco(datos){
  // Continuar la bisección hasta agotar la precisión del número de coma flotante.
  for(const k of ["o","f","b"])preparar(datos[k],Infinity);
  return datos;
}

export const montajes={
  conjunto:[267,228],o:[267,266,271],f:[359,360,367],b:[381,373,374]
};

export function banco(datos,{modo="conjunto",ausentes=[],mando=mandoInicial,par=1,carga=.02,
    perfiles=true,mu=.10,invertidas=[],frenoAuxiliar=1,inerciaCarga=0,precarga=false}={}){
  const [entrada,salida,apoyo]=montajes[modo], todos=modo==="conjunto";
  const ids=[],masas={},dentados=[],orbita={},inercia={};
  for(const k of todos?["o","f","b","ejes"]:[modo]){
    const t=datos[k],c=t.partes[1].id;
    for(const {id} of t.partes)if(!ausentes.includes(id)){
      ids.push(id);
      masas[id]=todos&&!perfiles&&id===271?datos.mandos.base.masas[id]:t.masas[id];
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
  const candidatos=[...datos.o.pares,...datos.f.pares,...datos.b.pares].map(p=>p.satelite);
  if(todos)candidatos.push(...desmontables(datos.mandos));
  if(ausentes.some(i=>!candidatos.includes(i)))throw Error("Pieza no desmontable");
  if(![par,carga,frenoAuxiliar].every(Number.isFinite)||carga<0||frenoAuxiliar<0)throw Error("Carga no válida");
  if(!Number.isFinite(inerciaCarga)||inerciaCarga<0||(!todos&&inerciaCarga))
    throw Error("Inercia de salida no válida");
  // La masa trasladada acelera con la flecha, antes de construir la matriz
  // de masas. Su energía y su momento entran en el mismo balance de impulsos.
  inercia[salida]+=inerciaCarga;
  const estrias=[];
  const periferia=todos?mecanismos(datos.mandos,{ausentes,invertidas,perfiles,mu,mando},inercia,estrias,dt):null;
  const rotores=Object.keys(inercia).map(Number);
  const grupo=Object.fromEntries([0,...rotores].map(i=>[i,i]));
  function unir(a,b){
    const ra=grupo[a], rb=grupo[b];
    for(const i of rotores)if(grupo[i]===ra||grupo[i]===rb)grupo[i]=Math.min(ra,rb);
  }
  if(todos){
    for(const e of datos.enlaces){
      if(e.tipo==="flancos")estrias.push(e);
      // Tres zonas identificables del mismo solar. Nunca fusionar ejes
      // por proximidad, por mera coincidencia de caras o por una marcha.
      else if(e.tipo==="sección"&&e.cuerpo&&e.nodos)unir(e.a,e.b);
    }
  }
  const libres=[...new Set(rotores.map(i=>grupo[i]))].filter(Boolean);
  const indice={},I=new Float64Array(libres.length);
  for(const i of rotores){
    indice[i]=libres.indexOf(grupo[i]);
    if(grupo[i])I[indice[i]]+=inercia[i];
  }
  const h=dt,raiz=I.map((m,j)=>Math.sqrt(m+(j===indice[salida]?h*carga:0)));
  const q=new Float64Array(Math.max(...rotores)+1),w=q.slice();
  const estado={inerciaCarga,ids,rotores,periferia,entrada,salida,grupo,orbita,inercia,dentados,estrias,q,w,pasos:0,
    contactos:[],energia:0,trabajo:0,reaccion:0,error:0};
  // La misma geometría rige el equilibrio previo y la integración.
  // h convierte la incógnita en desplazamiento. escala convierte los
  // límites de par en cotas de la variable dual del problema.
  function resolver(q,x0,siguiente,pesos,h,escala,apoyoEstatico){
    let contactos;
    for(let vuelta=0;vuelta<12;vuelta++){
      const filas=[];
      function fila(tipo,a,z,b,J,extra){
        const n=new Float64Array(I.length);
        // Una cara toca como máximo tres rotores. Conservar el mismo
        // orden de suma que en la fila completa sin recorrer los ceros.
        const indices=[];
        for(const [id,j] of J)if(grupo[id]){
          const k=indice[id];
          if(!indices.includes(k))indices.push(k);
          n[k]+=j/pesos[k];
        }
        indices.sort((a,b)=>a-b);
        filas.push({tipo,a,z,b,J,n,indices,impulso:0,...extra});
      }
      if(apoyoEstatico)fila("soporte",salida,0,q[salida],[[salida,1]],{min:-Infinity,max:Infinity});
      if(periferia){
        for(const cara of periferia.caras){
          const {a,b,min,max,hueco=0}=cara;
          if(min||max)fila("fricción",a,b,hueco,[[a,1],[b,-1]],{min:min*escala,max:max*escala,cara});
        }
      }else if(frenoAuxiliar){
        fila("freno auxiliar",apoyo,0,0,[[apoyo,1],[0,-1]],{min:-h*frenoAuxiliar,max:h*frenoAuxiliar});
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
      for(const i of rotores)if(grupo[i])siguiente[i]=x[indice[i]]/pesos[indice[i]];
      // Repetir en la nueva pose. Una cara interpolada jamás aplica par.
      if(activas.every(f=>!f.c||(f.cerca&&Math.abs(f.du-h*(siguiente[f.a]-siguiente[f.c]))<=1e-12))){
        contactos=activas;
        break;
      }
    }
    if(!contactos&&apoyoEstatico)return null;
    if(!contactos)throw Error("El contacto no convergió en el paso "+(estado.pasos+1));
    return contactos;
  }
  // Equilibrar el par con la flecha apoyada antes de soltar el freno.
  // Las incógnitas son desplazamientos de los flancos en radianes.
  // No se integra tiempo ni se escribe en w. El soporte deja de existir
  // al primer paso dinámico. Si falta reacción, conservar el origen.
  function asentar(){
    if(!periferia||!par||!dentados.length||!periferia.caras.some(c=>c.id!=="ofree"&&c.id!=="bfree"&&(c.min||c.max)))return null;
    const puntos=q.slice(),pesos=I.map(Math.sqrt);
    const d=q.slice(),f=new Float64Array(I.length);
    const indiceE=indice[entrada];
    // Proyección de los desplazamientos admisibles en la métrica de
    // las inercias. Inicialmente se explora como máximo un paso de diente.
    // El tamaño del paso se cancela en el balance estático de las fuerzas.
    const pasoMin=Math.min(...dentados.map(({pareja:p})=>2*Math.PI/p.z));
    const escala=I[indiceE]*pasoMin/Math.abs(par);
    let alfa=escala;
    for(let iter=0;iter<128;iter++){
      f[indiceE]=alfa*par/pesos[indiceE];
      const activas=resolver(puntos,f,d,pesos,1,alfa,true);
      if(!activas){
        // Si el paso cruzó varias facetas, subdividir la búsqueda de
        // posición. El par y las capacidades se escalan juntos.
        alfa/=2;
        d.fill(0);
        continue;
      }
      let error=0;
      for(const i of rotores){
        puntos[i]+=d[i];
        error=Math.max(error,Math.abs(d[i]));
      }
      if(error*escala<1e-10*alfa){
        const reaccion=activas.find(a=>a.tipo==="soporte")?.impulso;
        if(!reaccion)return null;
        // Verificar el balance en cada rotor unido antes de aceptar
        // sus ángulos. En particular, no basta con que el soporte reaccione.
        const balance=new Float64Array(I.length);
        balance[indiceE]=par;
        for(const a of activas)for(const [id,j] of a.J)
          if(grupo[id])balance[indice[id]]+=j*a.impulso/alfa;
        const residuo=Math.max(...balance.map(Math.abs));
        if(residuo>Math.abs(par)*1e-8)return null;
        q.set(puntos);
        return {iter:iter+1,error,residuo,reaccion:reaccion/alfa};
      }
      alfa=Math.min(escala,alfa*2);
    }
    return null;
  }
  estado.apoyoInicial=null;
  if(precarga){
    try{estado.apoyoInicial=asentar();}
    catch(err){estado.errorAsiento=err.message;}
  }
  function paso(){
    periferia?.preparar();
    const x0=I.map((m,j)=>(m*w[libres[j]]+(j===indice[entrada]?h*par:0))/raiz[j]);
    const siguiente=w.slice();
    for(const i of rotores)if(grupo[i])siguiente[i]=x0[indice[i]]/raiz[indice[i]];
    const contactos=resolver(q,x0,siguiente,raiz,h,h,false);
    let reaccion=grupo[entrada]?0:-par,momento=0,energia=0;
    for(const f of contactos)for(const [i,j] of f.J)if(!grupo[i])reaccion-=j*f.impulso/h;
    for(const i of rotores){
      momento+=inercia[i]*(siguiente[i]-w[i]);
      w[i]=siguiente[i];
      q[i]+=h*w[i];
      energia+=inercia[i]*w[i]**2/2;
    }
    periferia?.registrar(w,contactos);
    estado.pasos++;
    estado.reaccion=reaccion;
    estado.contactos=contactos;
    estado.energia=energia;
    estado.trabajo+=h*(par*w[entrada]-carga*w[salida]**2);
    estado.error=Math.max(estado.error,Math.abs(momento/h-(par+reaccion-carga*w[salida])));
  }
  return Object.assign(estado,{avanzar(n=1){for(let i=0;i<n;i++)paso();return estado;}});
}
