// Reconstrucción complementaria para el banco. No altera las mallas de
// index.html ni las superficies planetarias de trabajo.
import {LatheGeometry,Vector2} from "three";
import {abrir} from "../od/superficies.js";
import {masaEInercia} from "../od/inercia.mjs";
import {extraerGrupo} from "../od/extraer.mjs";
import {pistas} from "../src/pistas.js";
import {mkdirSync} from "node:fs";

const serie=(i,j)=>Array.from({length:j-i+1},(_,n)=>i+n);
const ids=[51,...serie(167,188),...serie(232,264),273,...serie(280,317),...serie(319,354),385,390,402];
export function extraerMandos(dir,inv){
  const ruta=dir+"/mandos";mkdirSync(ruta);
  // La carcasa entra al banco sólo por su asiento, la brida y el collar.
  // Se usan las mismas superficies ya mecanizadas del visor general.
  const lista=inv.filter(p=>ids.includes(+p.number)).map(p=>+p.number!==402?p:
    {...p,r:{children:p.r.children.filter(m=>m.userData.pista)}});
  const g=extraerGrupo(ruta,lista);
  for(const [i,p] of g.partes.entries()){
    const v=lista[i];
    for(const [j,m] of v.r.children.entries())if(m.userData.pista)
      p.mallas[j].pista=m.userData.pista;
    p.centro=v.b.toArray().map(x=>x*g.mmPerUnit);
    if(v.apoyoAxial!==undefined){
      // La coordenada se declara una vez en el diseño. Sólo se recupera
      // si el extremo exportado es la misma coordenada local en Float32.
      const lado=v.travel==="clutch"&&v.ref==="7A262"?"x1":"x0";
      const extremo=(lado==="x1"?Math.max:Math.min)(...p.mallas.map(m=>limites(m)[lado]));
      const plano=v.apoyoAxial*g.mmPerUnit;
      // El vértice se almacena en Float32 antes y después de la
      // traslación local del labio. Reproducir ambas operaciones.
      const offset=v.r.children[lado==="x1"?1:0].position.x;
      const local=Math.fround(v.apoyoAxial-v.b.x-offset);
      if(extremo!==Math.fround(local+offset))throw Error("Cara desplazada en "+p.id);
      p.apoyo={lado,extremo,plano,original:p.centro[0]+extremo*g.mmPerUnit};
    }
    Object.assign(p,{nombre:v.n,rot:v.rot,role:v.role,viaje:v.travel,esc:v.appliedScale,stroke:v.stroke});
  }
  return g;
}

function limites(m,escala=1){
  const v=abrir(m.vertices,Float32Array);
  let x0=Infinity,x1=-Infinity,ri=Infinity,re=0;
  for(let j=0;j<v.length;j+=3){
    const x=v[j]*escala,r=Math.hypot(v[j+1],v[j+2])*escala;
    x0=Math.min(x0,x);x1=Math.max(x1,x);ri=Math.min(ri,r);re=Math.max(re,r);
  }
  return {x0,x1,ri,re};
}
const bin=v=>Buffer.from(v.buffer).toString("base64");
function estriar(p,z,ri,re,x0,x1,desfase){
  // Mismo reparto angular 0,44 del cubo existente. Las caras de los
  // sectores comparten el radio de fondo con el material de su respaldo.
  for(let i=0;i<z;i++){
    const puntos=[],caras=[],a=(i+desfase)*2*Math.PI/z;
    for(let j=0;j<=3;j++){
      const t=a+(2*j/3-1)*Math.PI*.44/z;
      for(const x of [x0,x1])for(const r of [ri,re])puntos.push(x,r*Math.cos(t),r*Math.sin(t));
    }
    function quad(a,b,c,d){caras.push(a,b,c,a,c,d);}
    for(let j=0;j<12;j+=4){
      quad(j,j+4,j+5,j+1);quad(j+2,j+3,j+7,j+6);
      quad(j,j+2,j+6,j+4);quad(j+1,j+5,j+7,j+3);
    }
    quad(0,1,3,2);quad(12,14,15,13);
    p.mallas.push({material:"bright",estimada:true,vertices:bin(new Float32Array(puntos)),indices:bin(new Uint16Array(caras))});
  }
}
export function completarPerfiles(geo,mandos){
  const buscar=id=>[...geo.o.partes,...geo.ejes.partes,...mandos.partes].find(p=>p.id===id);
  const flecha=buscar(274),cil=buscar(354),tambor=buscar(263),sol=buscar(271);
  const mm=mandos.mmPerUnit;
  const eje=p=>(p.centro[0]+(p===sol?geo.o.x:0))/mm;
  const macho=limites(flecha.mallas[5]),asiento=limites(cil.mallas[2]);
  const alto=macho.re-limites(flecha.mallas[0]).re;
  const n=flecha.mallas.slice(5).length;
  // El cilindro 354 es liso en el original. Su cara recibe la plantilla
  // de las estrías exteriores 274 en el intervalo de solapamiento.
  estriar(cil,n,asiento.ri-alto,asiento.re,
    Math.max(asiento.x0,macho.x0+eje(flecha)-eje(cil)),Math.min(asiento.x1,macho.x1+eje(flecha)-eje(cil)),.5);
  // El extremo del solar OD y el taladro 263 eran ambos cilíndricos.
  // Hipótesis explícita: 24 posiciones del solar y profundidad de la
  // estría ya existente de la flecha central. Mantener los largos y ejes.
  const cuello=tambor.mallas[21],c=limites(cuello),s=limites(sol.mallas[1]);
  const fin=c.x1+eje(tambor)-eje(sol),z=geo.o.pares.find(e=>e.central===271).z;
  // Mismo bisel y mismos radios nominales. El facetado anterior de
  // 32 lados invadía la punta. Muestrear ambos lados de cada paso con
  // la misma resolución que los sectores (tres segmentos por cara).
  const perfil=[],v=abrir(cuello.vertices,Float32Array);
  for(let i=0;i<v.length;i+=3){
    if(Math.abs(v[i+1])>Number.EPSILON||v[i+2]<=0)continue;
    let r=Math.hypot(v[i+1],v[i+2]);
    if(r<(c.ri+c.re)/2)r+=alto;
    perfil.push(new Vector2(r,v[i]));
    if(perfil.length===8)break;
  }
  if(perfil.length!==8)throw Error("Perfil de cuello incompleto");
  perfil.push(perfil[0]);
  const cuerpo=new LatheGeometry(perfil,2*3*z).rotateZ(-Math.PI/2);
  cuello.vertices=bin(cuerpo.attributes.position.array);
  cuello.indices=bin(cuerpo.index.array);
  cuello.estimada=true;
  estriar(tambor,z,c.ri,c.re,s.x0+eje(sol)-eje(tambor),c.x1,.5);
  estriar(sol,z,(s.ri+s.re)/2,s.re+alto,s.x0,fin,0);
  // Las submallas que penetran un respaldo se tratan como en el resto del visor.
  geo.o.masas=masaEInercia(geo.o);
}
export function datosMecanismos(g,geo){
  const mm=g.mmPerUnit;
  const piezas=Object.fromEntries([...g.partes,...geo.ejes.partes].map(p=>[p.id,p]));
  const radio=(id,j=0)=>limites(piezas[id].mallas[j],mm);
  const x=id=>piezas[id].centro[0];
  const ext=id=>piezas[id].mallas.map(m=>limites(m,mm));
  const izq=id=>x(id)+Math.min(...ext(id).map(m=>m.x0));
  const der=id=>x(id)+Math.max(...ext(id).map(m=>m.x1));
  const paquetes={};
  for(const [id,tambor,cubo,piston,plato,ultimo,retenedor] of [
    ["coast",263,264,260,233,237,239],["direct",317,354,314,281,291,293],["fwd",354,357,351,320,332,335]]){
    const discos=serie(plato+1,ultimo).reverse().map(i=>{
      const forro=piezas[i].mallas.find(m=>m.material==="friction");
      const {ri,re}=limites(forro??piezas[i].mallas[0],mm);
      return {i,pasta:!!forro,ri,re,izq:izq(i),der:der(i)};
    });
    const inicio=piezas[piston].apoyo.plano,fin=izq(plato),ondulado=id==="fwd"?der(334)-izq(334):0;
    // El bisel del anillo no se solapa con la cara plana del seguro.
    // Las pestañas sí lo hacen. Comprobar después el contacto en 3D.
    const seguro=radio(plato-1);
    const pestañas=ext(plato).slice(1).filter(m=>m.ri<seguro.re&&m.re>seguro.ri);
    if(!pestañas.length)throw Error("Plato sin apoyo en el seguro "+plato);
    const apoyo=izq(plato-1)-(x(plato)+Math.max(...pestañas.map(m=>m.x1)));
    const juego=fin+apoyo-inicio-ondulado-discos.reduce((a,d)=>a+d.der-d.izq,0);
    const tope=izq(retenedor)-(x(piston)+radio(piston,2).x1);
    const resortes=g.partes.filter(p=>p.viaje==="spring"&&p.role===id).map(p=>p.id);
    const r=i=>(radio(i).ri+radio(i).re)/2;
    paquetes[id]={anillo:radio(plato),tambor,cubo,piston,plato,discos,resortes,inicio,fin,apoyo,ondulado,juego,tope,
      area:Math.PI*(r(piston+2)**2-r(piston+1)**2)};
  }
  const bandas={};
  for(const [id,i,tambor,piston] of [["od",177,263,170],["int",188,317,181],["low",390,382,51]]){
    const p=piezas[i],v=abrir(p.mallas[0].vertices,Float32Array);
    const ang=[];
    for(let k=0;k<v.length;k+=3)ang.push((Math.atan2(v[k+2],v[k+1])+Math.PI*2)%(2*Math.PI));
    ang.sort((a,b)=>a-b);
    const arco=2*Math.PI-Math.max(...ang.map((a,j)=>(ang[j+1]??ang[0]+2*Math.PI)-a));
    const r=radio(tambor).re,nominal=radio(i).ri;
    // La cara plana entre vértices está más cerca del eje que sus
    // extremos. Envolvente circular conservadora al girar el tambor.
    let ri=nominal;
    const ix=abrir(p.mallas[0].indices,Uint16Array);
    for(let j=0;j<ix.length;j++){
      const a=ix[j]*3,b=ix[j%3===2?j-2:j+1]*3;
      const y=v[a+1],z=v[a+2],dy=v[b+1]-y,dz=v[b+2]-z;
      const t=Math.max(0,Math.min(1,-(y*dy+z*dz)/(dy*dy+dz*dz||1)));
      ri=Math.min(ri,Math.hypot(y+t*dy,z+t*dz)*mm);
    }
    const u=abrir(piezas[piston].mallas[0].vertices,Float32Array);
    let rp=0;
    for(let k=0;k<u.length;k+=3)rp=Math.max(rp,Math.hypot(u[k],u[k+(id==="low"?2:1)])*mm);
    bandas[id]={i,tambor,piston,arco,r,ri,nominal,area:Math.PI*rp**2,juego:ri-r,restante:ri*p.esc-r};
  }
  const ruedas={};
  for(const [id,i] of [["ofree",273],["bfree",385]]){
    const {soporte:a,fija,elementos,codigo,de,di,ancho:anchoJaula}=pistas[id];
    const levas=piezas[i].mallas.filter(m=>m.pista==="leva");
    if(levas.length!==elementos)throw Error("Faltan levas "+i);
    const perfil=limites(levas[0],mm);
    // La pista interior es la banda cilíndrica del muñón del porta
    // o el apoyo fijo de la carcasa. Excluir chaflanes y zonas al aire.
    const host=i===273?geo.o.partes.find(p=>p.id===fija):piezas[fija];
    const cx=host.centro[0]+(i===273?geo.o.x:0);
    const desde=x(i)+perfil.x0,hasta=x(i)+perfil.x1;
    // Comparar radios tangentes con la precisión de los vértices Float32.
    const tolerancia=perfil.ri*2**-22;
    const bandas=host.mallas.map((m,j)=>({m,j,...limites(m,mm)}))
      .filter(m=>cx+m.x1>desde&&cx+m.x0<hasta&&Math.abs(m.re-perfil.ri)<=tolerancia).sort((a,b)=>b.re-a.re);
    if(bandas.length!==1)throw Error("Revisar contacto de la pista "+fija);
    const pista=bandas[0],v=abrir(pista.m.vertices,Float32Array);
    const secciones=new Map();
    for(let k=0;k<v.length;k+=3)
      secciones.set(v[k],Math.max(secciones.get(v[k])??0,Math.hypot(v[k+1],v[k+2])));
    const max=Math.max(...secciones.values());
    const caras=[...secciones].filter(([,r])=>r===max).map(([u])=>u*mm+cx);
    const inicio=Math.max(desde,Math.min(...caras)),fin=Math.min(hasta,Math.max(...caras));
    if(!(fin>inicio))throw Error("Sin tramo cilíndrico de apoyo en "+fija);
    ruedas[id]={i,a,b:fija===402?0:fija,pista:fija,malla:pista.j,n:elementos,codigo,de,di,anchoJaula,
      inicio,fin,longitud:fin-inicio,ancho:hasta-desde,radio:pista.re,radioPista:pista.re};
  }
  return {paquetes,bandas,ruedas};
}
