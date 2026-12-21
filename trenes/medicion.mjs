import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { abrir } from "../od/superficies.js";

export function inspector(dir,datos) {
  const bloques=[], cab=[], grupos={};
  function agregar(id,mallas) {
    grupos[id]=mallas;
    cab.push([id,mallas.reduce((n,m)=>n+m.length/9,0)].join(" "));
    for(const m of mallas)bloques.push(Buffer.from(m.buffer));
  }
  for(const [tren,{mmPerUnit,x,partes}] of Object.entries(datos)){
    for(const {id,centro,mallas} of partes){
      const piezas=mallas.map(m=>{
        const pos=abrir(m.vertices,Float32Array),ix=abrir(m.indices,Uint16Array);
        const t=new Float64Array(ix.length*3);
        for(let i=0;i<ix.length;i++)for(let j=0;j<3;j++)
          t[3*i+j]=pos[3*ix[i]+j]*mmPerUnit+centro[j]+(!j&&tren!=="ejes"?x:0);
        return t;
      });
      agregar(id,piezas);
      if(id===360||id===374){
        // Constructor original. Siete submallas por eje (vástago, dos
        // arandelas y cuatro detalles de los extremos). Sin rectificado.
        const n=partes.length-3, inicio=piezas.length-7*n;
        agregar("J"+id,piezas.slice(0,inicio));
        for(let i=0;i<n;i++){
          const indice=inicio+7*i;
          const p=partes[i+2].id;
          if(mallas[indice].material!=="steel"||mallas[indice+1].material!=="brass")
            throw Error("Cambió el despiece de "+id);
          agregar("P"+p,[piezas[indice]]);
          agregar("A"+p,[piezas[indice+1],piezas[indice+4]]);
        }
      }
    }
  }
  writeFileSync(dir+"/inspector.bin",Buffer.concat(bloques));
  const consultar=filas=>{
    const input=cab.join("\n")+"\n-\n"+filas.join("\n")+"\n";
    const res=execFileSync(dir+"/inspector",[dir+"/inspector.bin"],{input,encoding:"utf8",maxBuffer:32*1024*1024}).trim().split("\n");
    if(res.length!==filas.length)throw Error("Informe incompleto");
    return res.map(l=>l.split(" "));
  };
  return {consultar,grupos};
}

// Un intervalo axial o radial sin material impide todo contacto incluso
// al girar. Usar extremos de X y distancia de la proyección al eje.
function cotas(m) {
  let x0=Infinity,x1=-Infinity,r0=Infinity,r1=0;
  for(let i=0;i<m.length;i+=9){
    let pos=true,neg=true;
    for(let j=i;j<i+9;j+=3){
      const k=j===i+6?i:j+3;
      const x=m[j],y=m[j+1],z=m[j+2],a=m[k+1]-y,b=m[k+2]-z;
      const f=Math.max(0,Math.min(1,-(y*a+z*b)/(a*a+b*b||1)));
      pos&&=y*b-z*a>0;neg&&=y*b-z*a<0;
      x0=Math.min(x0,x);x1=Math.max(x1,x);
      r0=Math.min(r0,Math.hypot(y+f*a,z+f*b));r1=Math.max(r1,Math.hypot(y,z));
    }
    if(pos||neg)r0=0;
  }
  return {x0,x1,r0,r1};
}
export function uniones({consultar,grupos}){
  const enlaces=[[266,274],[357,359],[360,228],[228,386],[386,373],[374,382],[367,371],[381,371],[368,371]];
  return enlaces.map(([a,b])=>{
    const ma=grupos[a].map(cotas),mb=grupos[b].map(cotas);
    let barrera=-Infinity;
    for(const u of ma)for(const v of mb)
      barrera=Math.max(barrera,Math.min(u.x1-v.x0,v.x1-u.x0,u.r1-v.r0,v.r1-u.r0));
    // Si no hay solape posible basta la distancia al origen.
    const [d,cruce,lo,hi]=consultar([(barrera>0?"unir":"separar")+" "+a+" "+b])[0].map(Number);
    const tipo=cruce?"interferencia":lo<0&&hi>0&&hi<2*Math.PI&&lo> -2*Math.PI?"flancos":"sin bloqueo";
    return {a,b,d,barrera,tipo,lo:tipo==="flancos"?lo:null,hi:tipo==="flancos"?hi:null};
  });
}

export function montaje({consultar},datos){
  const rutas=[];
  const cero=[0,0,0];
  function agregar(tipo,a,b,d,pendiente=0){
    rutas.push({tipo,a,b,d,pendiente});
  }
  for(const t of [datos.f,datos.b]){
    const [r,c,...otros]=t.partes;
    const s=otros.pop();
    // Desde fuera de todas las envolventes. Se conservan las fases de
    // origen. Cada desplazamiento se expresa respecto del asiento.
    const viaje=2*Math.max(...t.partes.map(p=>Math.hypot(...p.centro)))+t.mmPerUnit;
    for(const p of otros){
      const salida=p.centro.map(x=>x*viaje/Math.hypot(...p.centro));
      agregar("radial",p.id,"J"+c.id,salida);
      for(const otro of otros)if(p!==otro)agregar("radial",p.id,otro.id,salida);
      agregar("radial con perno",p.id,c.id,salida);
      agregar("arandelas","A"+p.id,"J"+c.id,salida);
      agregar("perno en asiento","P"+p.id,"J"+c.id,cero);
      agregar("perno en casquillo","P"+p.id,p.id,[viaje,0,0]);
    }
    for(const g of [s,r])for(const signo of [1,-1]){
      const d=[signo*viaje,0,0];
      for(const p of [...otros,c]){
        agregar("recta",g.id,p.id,d);
        agregar("helicoidal",g.id,p.id,d,g.helice);
      }
    }
  }
  const resultado=consultar(rutas.map(({a,b,d,pendiente})=>["ruta",a,b,...d,...cero,pendiente].join(" ")));
  return rutas.map((e,i)=>{
    const [r,t,p]=resultado[i];
    return {...e,estado:["libre","cruce","indeterminado"][+r],t:+r?+t:null,punto:+r===1?JSON.parse(p):null};
  });
}
export function csvMontaje(rutas){
  return ["maniobra,movil,fija,dx_mm,dy_mm,dz_mm,rad_por_mm,resultado,fraccion_testigo,x_mm,y_mm,z_mm,origen",
    ...rutas.map(e=>[e.tipo,e.a,e.b,...e.d,e.pendiente,e.estado,e.t,...(e.punto??["","",""]),"medido en modelo"].join(","))].join("\n")+"\n";
}
