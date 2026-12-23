import {crearCircuito} from "../src/circuito.js";
import {resolverCircuito} from "../src/equilibrio.js";
import {planificar,muestrear,empuje} from "../src/actuadores.js";

export const mandoInicial={palanca:"D",bombaPsi:350,temperaturaC:90,
  solenoides:{SSA:1,SSB:0,SSC:1,SSD:0,EPC:.32,TCC:0}};
const limitar=(v,max)=>Math.max(0,Math.min(max,v));
const media=(a,b)=>{
  const ri=Math.max(a.ri,b.ri),re=Math.min(a.re,b.re);
  return re>ri?2*(re**3-ri**3)/(3*(re**2-ri**2))/1000:0;
};
export function desmontables(g){
  return [...Object.values(g.paquetes).flatMap(p=>[...p.discos.map(d=>d.i),...p.resortes]),
    171,182,...Object.values(g.ruedas).map(r=>r.i)];
}

// Cada disco tiene inercia, coordenada y dos flancos propios. Una cara
// de fricción conecta sólo los discos que son vecinos después del armado.
export function mecanismos(g,{ausentes,invertidas,perfiles,mu,mando,limitesRuedas,geometriaBanda,adaptadores},inercia,estrias,dt){
  if(!Number.isFinite(mu)||mu<0)throw Error("Coeficiente de fricción inválido");
  const red=crearCircuito(),presion=m=>resolverCircuito(red,m).presiones;
  let presiones=presion(mando),plan,t=0;
  const presente=i=>!ausentes.includes(i);
  const poses={},elementos={},caras=[];
  const giro={os:263,oc:264,h:354,fs:317,fr:357};
  for(const p of g.partes)if(presente(p.id)){
    poses[p.id]={giro:giro[p.rot]??0,dx:0,x:0};
  }
  for(const {a,b,lo,hi,cruce} of g.inspeccion.enlaces){
    if(!presente(a))continue;
    if(cruce||lo<=-2*Math.PI||hi>=2*Math.PI)continue;
    if(!perfiles&&(a===263||a===354))continue;
    estrias.push({a,b,lo,hi});
    poses[a].giro=a;
  }
  for(const p of Object.values(g.paquetes)){
    for(const i of [p.tambor,p.cubo,p.plato,...p.discos.map(d=>d.i)])
      if(poses[i])poses[i].giro=i;
  }
  if(poses[273])poses[273].giro=274;
  if(poses[385])poses[385].giro=382;
  for(const [i,{giro}] of Object.entries(poses))if(giro){
    const m=(!perfiles&&g.base.masas[i])||g.masas[i];
    inercia[giro]=(inercia[giro]??0)+m.momento+m.orbital;
  }
  function nuevo(id,tipo){
    return elementos[id]={id,tipo,caras:[],fuerza:0,carrera:0,psi:null,calor:0};
  }
  function cara(e,a,b,r){
    const c={id:e.id,a,b,r,min:0,max:0,par:0};
    e.caras.push(c);caras.push(c);
    return c;
  }
  for(const [id,p] of Object.entries(g.paquetes)){
    const e=nuevo(id,"embrague");
    const activos=p.discos.filter(d=>presente(d.i));
    e.resortes=p.resortes.filter(presente).length;
    e.fraccion=e.resortes/p.resortes.length;
    e.juego=p.juego+p.discos.filter(d=>!presente(d.i)).reduce((l,d)=>l+d.der-d.izq,0);
    e.discos=activos;
    const cadena=[...activos,{i:p.plato,pasta:false,...p.anillo}];
    for(let j=1;j<cadena.length;j++){
      const a=cadena[j-1],b=cadena[j];
      if(a.pasta!==b.pasta)cara(e,a.pasta?b.i:a.i,a.pasta?a.i:b.i,media(a,b));
    }
  }
  for(const [id,p] of Object.entries(g.bandas)){
    const e=nuevo(id,"banda");
    e.fraccion=id==="low"||presente(p.piston+1)?1:0;
    e.juego=p.juego;
    cara(e,p.tambor,0,p.r/1000);
  }
  for(const [id,p] of Object.entries(g.ruedas)){
    const e=nuevo(id,"rueda");
    const c=cara(e,p.a,p.b,p.radio/1000);
    // Levas polarizadas por resorte. El juego entre las piezas de
    // montaje no es una carrera radial libre de cada leva. En este
    // límite ideal se mantienen en contacto, sin imponer velocidades.
    e.sentido=invertidas.includes(p.i)?-1:1;
    e.juego=e.holgura=0;
    // Compatibilidad con etapas históricas. La etapa 5 siempre entrega
    // sus dos límites explícitos, incluso cuando el contacto está abierto.
    const C=limitesRuedas==null?mu*50*p.n*p.longitud*c.r:limitesRuedas[id];
    if(!Number.isFinite(C)||C<0)throw Error("Falta la capacidad de una rueda");
    e.limite=presente(p.i)?C:0;
  }

  function aplicar(){
    for(const e of Object.values(elementos)){
      const {id}=e;
      if(e.tipo==="rueda")continue;
      const p=g.paquetes[id]??g.bandas[id];
      // Mantener la rigidez referida al recorrido anterior aunque se
      // quite un disco o se descubra una holgura mayor.
      const ref=e.tipo==="embrague"?.018*g.mmPerUnit:p.juego-p.restante;
      const geom={juego:e.juego,referencia:ref,area:p.area,tope:p.tope,anterior:e.carrera};
      const ajuste=adaptadores?.[id]?.(red.componentes[id],presiones,geom);
      const a=ajuste??{pieza:red.componentes[id],g:geom,fraccion:e.fraccion};
      Object.assign(e,empuje(a.pieza,presiones,a.g,a.fraccion));
      if(ajuste){
        e.fraccion=ajuste.fraccion;
        e.fisica={...ajuste.fisica,carreraMm:e.carrera,holguraMm:e.holgura,fuerzaN:e.fuerza};
      }
      if(e.tipo==="embrague"){
        for(const c of e.caras)c.min=-(c.max=mu*e.fuerza*c.r);
        for(const i of [p.piston,p.piston+1,p.piston+2])poses[i].dx=e.carrera;
        for(const i of p.resortes)if(poses[i])poses[i].dx=e.carrera/2;
        if(p.ondulado)poses[334].dx=e.carrera;
        let frente=p.inicio+p.ondulado+e.carrera;
        for(const d of e.discos){
          const dx=poses[d.i].dx=Math.max(0,frente-d.izq);
          frente=d.der+dx;
        }
        poses[p.plato].dx=limitar(frente-p.fin,p.apoyo);
      }else{
        const c=e.caras[0],traccion=e.fuerza*(id==="low"?1:117/58);
        const limites=geometriaBanda?.(id,traccion,c.r,mu,p.arco);
        if(limites){
          c.min=limites.min;c.max=limites.max;
        }else{
          c.min=-traccion*c.r*Math.expm1(mu*p.arco);
          c.max=-traccion*c.r*Math.expm1(-mu*p.arco);
        }
        for(const pieza of g.partes)if(pieza.role===id&&poses[pieza.id])poses[pieza.id].x=e.carrera/e.juego;
        poses[p.i].esc=1-e.carrera/p.ri;
      }
    }
  }
  aplicar();
  // Muestras de demanda de presión. Cada muestra resuelve el circuito
  // completo, sin interpolar una constante de tiempo desconocida.
  function aplicarEPC(EPC){
    if(!Number.isFinite(EPC)||EPC<0||EPC>1)throw Error("Demanda EPC fuera de [0,1]");
    if(plan)throw Error("Transición de palanca pendiente");
    if(EPC===mando.solenoides.EPC)return;
    const siguiente={...mando,solenoides:{...mando.solenoides,EPC}};
    presiones=presion(siguiente);
    mando=siguiente;
    aplicar();
  }
  function aplicarMando(nuevo){
    if(plan)throw Error("Transición de palanca pendiente");
    presiones=presion(nuevo);
    mando=nuevo;
    aplicar();
  }
  function actualizar(nuevo){
    const destino=presion(nuevo);
    plan=planificar(red,presiones,destino,{inversion:(mando.palanca==="R")!==(nuevo.palanca==="R")});
    mando=nuevo;t=0;
  }
  function preparar(){
    if(plan){
      // Duración de ensayo estimada. El integrador nunca se reinicia.
      t++;
      presiones=muestrear(plan,t*dt/.1).presiones;
      if(t*dt>=.1)plan=null;
      aplicar();
    }
    for(const e of Object.values(elementos))if(e.tipo==="rueda"){
      const c=e.caras[0];
      c.min=e.sentido<0?-e.limite:0;
      c.max=e.sentido>0?e.limite:0;

    }
  }
  function registrar(w,contactos,intervalo=dt){
    for(const c of caras)c.par=0;
    for(const f of contactos)if(f.cara)f.cara.par=f.impulso/intervalo;
    for(const e of Object.values(elementos)){
      e.par=e.potencia=e.neg=e.pos=e.deslizamiento=0;
      for(const c of e.caras){
        const v=w[c.a]-w[c.b];
        e.neg-=c.min;e.pos+=c.max;
        if(Math.abs(v)>Math.abs(e.deslizamiento))e.deslizamiento=v;
        e.par+=c.par;
        e.potencia-=c.par*v;
      }
      e.calor+=intervalo*e.potencia;
      e.estado=!(e.neg||e.pos)?"libre":e.tipo==="rueda"&&!e.par?"libre":
        e.potencia>1e-8?"patina":"adherencia";
    }
  }
  preparar();
  registrar(new Float64Array(1+Math.max(...Object.keys(inercia).map(Number))),[]);
  return {elementos,caras,poses,perfiles,preparar,registrar,actualizar,aplicarEPC,aplicarMando,get presiones(){return {...presiones};}};
}
