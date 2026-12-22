// Todos los desplazamientos son relativos a la pose asentada. El
// ensamblador usa las mismas mallas, sin cortes de presentación.
const cero=[0,0,0];
export function secuencia({grupos,consultar,datos}){
  const etapas=[],pruebas=[];
  function paso(k,nombre,moviles,fijas,desde=cero,hasta=cero,helice=0,solidarias=[]){
    const giro=desde[0]*helice;
    const numero=etapas.length+1;
    const etapa={numero,k,nombre,moviles,fijas,desde,hasta,helice,solidarias};
    etapas.push(etapa);
    for(const a of moviles)for(const b of fijas){
      // Durante la entrada del 374, el tambor gira con el porta
      // para alinear las almenas. Frente al tambor sólo hay traslación.
      const h=solidarias.includes(b)?0:helice;
      pruebas.push({numero,a,b,desde,hasta,h,giro:0});
    }
    for(const a of solidarias)for(const b of fijas)if(!solidarias.includes(b))
      pruebas.push({numero,a,b,desde:cero,hasta:cero,h:0,giro});
  }
  const ejes={};
  function limites(id){
    if(!ejes[id]){
      let a=Infinity,b=-Infinity;
      for(const m of grupos[id])for(let j=0;j<m.length;j+=3){
        a=Math.min(a,m[j]);b=Math.max(b,m[j]);
      }
      ejes[id]=[a,b];
    }
    return ejes[id];
  }
  // El origen del barrido deja las dos envolventes axiales separadas.
  function unir(nombre,m,f,signo,h=0,solidarias=[]){
    const min=g=>Math.min(...g.map(i=>limites(i)[0]));
    const max=g=>Math.max(...g.map(i=>limites(i)[1]));
    const dx=signo>0?max(f)-min(m)+datos.f.mmPerUnit:min(f)-max(m)-datos.f.mmPerUnit;
    paso("linea",nombre,m,f,[dx,0,0],cero,h,solidarias);
  }
  for(const k of ["f","b"]){
    const t=datos[k],c=t.partes[1].id;
    const sat=t.partes.slice(2,-1);
    const fijas=["J"+c],viaje=2*t.mmPerUnit;
    for(const {id,centro:[,y,z]} of sat){
      const d=viaje/Math.hypot(y,z);
      paso(k,"Introducir satélite "+id,[id],[...fijas],[0,d*y,d*z]);
      fijas.push(id);
    }
    for(const {id,centro:[,y,z]} of sat){
      const centro=[0,-y,-z],anillo="A"+id;
      paso(k,"Introducir las arandelas por el centro · "+id,[anillo],[...fijas],[viaje,-y,-z],centro);
      paso(k,"Centrar arandelas · "+id,[anillo],[...fijas],centro);
      fijas.push(anillo);
    }
    for(const {id} of sat){
      paso(k,"Insertar perno sin formar · "+id,["V"+id],[...fijas],[viaje,0,0]);
      fijas.push("V"+id);
    }
    for(const {id} of sat){
      // Sustituir solo el material del propio perno por la envolvente
      // conservadora de sus extremos. El vástago permanece en su eje.
      fijas.splice(fijas.indexOf("V"+id),1);
      paso(k,"Conformar topes · "+id,["T"+id],[...fijas]);
      fijas.push("P"+id,"E"+id);
    }
  }
  const pf=datos.f.partes.slice(1,-1).map(p=>p.id),pb=datos.b.partes.slice(1,-1).map(p=>p.id);
  const sol=[367,371,381],camisa=[...sol,368];
  const avance=[357,359,...pf],baja=[373,386,382,...pb];
  const h=id=>Object.values(datos).flatMap(t=>t.partes).find(p=>p.id===id).helice;
  unir("Cubo de salida en corona trasera",[386],[373],1);
  unir("Corona trasera en tambor",[373,386],[382],-1);
  unir("Porta de baja en corona y tambor",pb,[373,386,382],-1,h(373),[382]);
  unir("Cubo de avance en corona",[357],[359],-1);
  unir("Porta de avance en corona",pf,[357,359],1,h(359));
  unir("Camisa sobre el solar doble",[368],sol,1,h(381));
  unir("Solar y camisa en avance",camisa,avance,1,h(367));
  unir("Avance completo en baja",[...avance,...camisa],baja,-1,h(381));
  const caja=[...baja,...avance,...camisa];
  unir("Flecha de salida por los dos trenes",[228],caja,1);
  unir("Flecha central en corona OD",[274],[266],1);
  // El banco OD valida por separado la jaula, los satélites y el solar.
  // Repetir aquí el paso 19 con la flecha ya unida a la corona.
  const po=datos.o.partes.slice(1,-1).map(p=>p.id);
  unir("Corona OD con flecha sobre el porta",[266,274],po,1,h(266));
  unir("Solar OD en el conjunto",[271],[266,274,...po],-1,h(271));
  unir("Presentar el OD ante los dos trenes",[266,274,...po,271],[...caja,228],-1);
  const res=consultar(pruebas.map(({a,b,desde,hasta,h,giro})=>["giro",a,b,...desde,...hasta,h,giro].join(" ")));
  for(const [i,f] of pruebas.entries()){
    const [r,t,p]=res[i];
    f.estado=["libre","cruce","indeterminado"][+r];
    if(+r)f.t=+t;
    if(+r===1)f.punto=JSON.parse(p);
  }
  for(const e of etapas){
    const pares=pruebas.filter(p=>p.numero===e.numero);
    e.total=pares.length;
    e.fallos=pares.filter(p=>p.estado!=="libre");
  }
  return {etapas,pruebas};
}
export function csvSecuencia({etapas,pruebas}){
  return ["paso,maniobra,movil,fija,dx0,dy0,dz0,dx1,dy1,dz1,rad_por_mm,giro_adicional_rad,resultado,t,x_mm,y_mm,z_mm",
    ...pruebas.map(p=>[p.numero,etapas[p.numero-1].nombre,p.a,p.b,...p.desde,...p.hasta,p.h,p.giro,p.estado,p.t,...(p.punto??["","",""])].join(","))].join("\n")+"\n";
}
