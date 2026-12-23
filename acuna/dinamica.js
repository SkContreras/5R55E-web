import {resolver} from "./fuerzas.js";
// Coordenadas por rotor. Proyección de fuerzas compatible con las restricciones
// activas y proyección de impulsos sólo en el evento de cierre. Unidades SI.
import {banco} from "../trenes/mecanica.js";
import {proyectar} from "../trenes/proyeccion.js";
import {motor,aRPM,motorFord} from "../regimen/motor.js";
import {geometria,leva,familia,limiteLineal} from "./geometria.js";
import {validar} from "../estacion/medir.js";
import {carretera} from "../estacion/carga.js";
const epsV=1e-9,epsG=1e-12;
const dot=(f,x)=>{let u=0;for(const j of f.indices)u+=f.n[j]*x[j];return u;};
const energia=x=>{let e=0;for(const a of x)e+=.5*a*a;return e;};
export function cierre(g,u,a){
  // Raíz de g+u t+a t²/2 con velocidad de aproximación estricta.
  if(a>=0&&u>=0)return Infinity;
  const d=u*u-2*a*g;
  if(d<=0)return Infinity;
  const r=Math.sqrt(d);
  const t=u<0?2*g/(r-u):(-u-r)/a;
  return t>0?t:Infinity;
}
export function crear(datos,mando,{entorno=carretera(),holgura=1,modo="control",angulo=null,ausentes=[],invertidas=[],mu=.10,estudio=null}={}){
  function validarSenal(mando){
    if(!["ideal","hertz","mixto"].includes(modo))throw Error("Especificar modelo de rueda");
    const {SSA,SSB,SSC,SSD,TCC,EPC}=mando.solenoides;
    const bits=mando.palanca+[SSA,SSB,SSC,SSD].join("");
    const adicional=estudio.visor&&["P1000","N1000","M11001","M21101","D0001"].includes(bits);
    if((!adicional&&!["D1000","D1010","D1100","D0000","D0010","R1000"].includes(bits))||
       ![SSA,SSB,SSC,SSD].every(x=>x===0||x===1)||EPC<0||EPC>1||
       TCC!==0||!Number.isFinite(EPC)||"marcha" in mando)throw Error("Mando no válido");
  }
  if(estudio)validarSenal(mando);else validar(mando);
  if(!estudio&&!["control","ancho","condicional","acotada"].includes(modo))throw Error("Modo desconocido");
  if(entorno.fija!=null)throw Error("Esta prueba es de avance libre");
  // Control para distinguir el efecto de la 273 del de la rueda de baja.
  const esIdeal=id=>modo==="ideal"||(modo==="mixto"&&id==="ofree");
  const limitesRuedas=estudio?Object.fromEntries(Object.entries(estudio.ruedas).map(
    ([id,g])=>[id,esIdeal(id)?0:g.capacidad])):null;
  const s=banco(datos,{mando,limitesRuedas,geometriaBanda:estudio?.geometriaBanda,adaptadores:estudio?.adaptadores,par:0,carga:.02,mu,holgura,inerciaTurbina:.1,inerciaCarga:entorno.inercia,entorno,ausentes,invertidas});
  const fuerzas=resolver(),m=motor({cargaMotor:estudio?.cargaMotor}),Em0=m.energia;
  const {grupo,rotores,entrada,salida}=s;
  const ids=[...new Set(rotores.map(k=>grupo[k]))].filter(Boolean);
  const ind=Object.fromEntries(rotores.map(i=>[i,ids.indexOf(grupo[i])]));
  const vec=()=>new Float64Array(ids.length);
  const I=vec();for(const r of rotores)I[ind[r]]+=s.inercia[r];
  const peso=I.map(Math.sqrt);
  let x=vec(); // sqrt(I) ω
  const e=ind[entrada],z=ind[salida];
  const flancos=geometria(datos,s);
  const topes=[],roces=[],elementos=s.periferia.elementos,ruedas={};
  const crearFila=(J,otro)=>{
    const n=vec();
    for(const [i,v] of J)if(grupo[i])n[ind[i]]+=v/peso[ind[i]];
    const indices=Array.from(n.keys()).filter(i=>n[i]!==0);
    return {J,n,indices,impulso:0,b:0,...otro};
  };
  function tope(J,g,tipo,extra={}){
    topes.push(crearFila(J,{g,inicio:g,tipo,...extra}));
  }
  for(const f of flancos){
    // Desplazamiento normal entre dos contactos conjugados. Dividir por el
    // radio base del satélite da espacio angular sin alterar la proyección.
    const k=f.lado*f.b/f.bp;
    for(const j of [1,-1])tope([[f.central,k*j],[f.satelite,j],[f.c,-(1+k)*j]],
      f.holgura/f.bp,"diente");
  }
  for(const {a,b,lo,hi} of s.estrias){
    tope([[a,1],[b,-1]],-lo,"estría");
    tope([[a,-1],[b,1]],hi,"estría");
  }
  // El enclavamiento de P se monta sólo en un ensayo desde reposo.
  if(mando.palanca==="P")for(const signo of [-1,1])tope([[salida,signo]],0,"park");
  const hidraulicas=[];
  for(const c of s.periferia.caras){
    const {id,a,b}=c,E=elementos[id];
    const J=[[a,1],[b,-1]];
    let {min,max}=c;
    // Hipótesis aislada de intercambio de anclaje y aplicación en INT.
    if(estudio?.invertirINT&&id==="int")[min,max]=[-max,-min];
    if(E.tipo==="rueda"&&estudio){
      const g=estudio.ruedas[id],instalada=!ausentes.includes(g.i);
      ruedas[id]={...g,instalada,sentido:E.sentido,capacidad:esIdeal(id)?null:g.capacidad};
      if(!instalada)continue;
      if(esIdeal(id)){
        tope([[a,E.sentido],[b,-E.sentido]],0,"cuña",{id,signo:E.sentido});
        continue;
      }
    }else if(E.tipo==="rueda"){
      const g=leva(datos.mandos.ruedas[id]),perfil=familia(g,mu);
      const instalada=!ausentes.includes(g.i);
      ruedas[id]={...g,...perfil,instalada,sentido:E.sentido};
      if(!instalada)continue;
      if(modo==="condicional"){
        if(perfil.estado==="indeterminado")throw Error("Geometría no identificable");
        // Límite de cuerpo rígido: la reacción de compresión se obtiene en el
        // cono de bloqueo compartido por todos los ángulos. No predice rotura.
        if(perfil.estado==="acuña")
          tope([[a,E.sentido],[b,-E.sentido]],0,"cuña",{id,signo:E.sentido});
        continue;
      }
      if(modo==="acotada"){
        const l=perfil.extremos.find(r=>r.alfaInterior===angulo);
        if(!l)throw Error("Falta el ángulo del escenario");
        const C=limiteLineal(l,50);
        min=E.sentido<0?-C:0;max=E.sentido>0?C:0;
      }
      if(modo==="ancho"){
        const C=g.n*g.ri/1000*mu*50*g.L;
        min=E.sentido<0?-C:0;max=E.sentido>0?C:0;
      }
      ruedas[id].capacidad=Math.max(max,-min);
    }
    if(E.tipo!=="rueda"){
      const fila=crearFila(J,{min,max,id,tipo:"fricción"});
      hidraulicas.push({c,fila});
      if(min||max)roces.push(fila);
    }else if(min||max)roces.push(crearFila(J,{min,max,id,tipo:"fricción"}));
  }
  if(entorno.rodadura)roces.push(crearFila([[salida,1]],{min:-entorno.rodadura,max:entorno.rodadura,id:"rodadura",tipo:"externa"}));
  // Los paquetes y las bandas preceden a las ruedas y a la rodadura.
  // Reutilizar las filas incluso si un disco perdió y recuperó la presión.
  const independientes=roces.filter(f=>f.tipo==="externa"||elementos[f.id].tipo==="rueda");
  function aplicarEPC(demanda){
    s.periferia.aplicarEPC(demanda);
    actualizarRoces();
  }
  function conmutar(nuevo,fraccion){
    if(!estudio?.visor)throw Error("El ensayo fijo no admite conmutaciones");
    validarSenal(nuevo);
    if((mando.palanca==="P")!==(nuevo.palanca==="P"))throw Error("Inicia P desde reposo");
    if(!(fraccion>0&&fraccion<=1))throw Error("Par inválido");
    s.periferia.aplicarMando(nuevo);
    m.solicitar(fraccion);
    actualizarRoces();
  }
  function actualizarRoces(){
    roces.length=0;
    for(const {c,fila} of hidraulicas){
      let {min,max}=c;
      if(estudio?.invertirINT&&c.id==="int")[min,max]=[-max,-min];
      fila.min=min;fila.max=max;
      if(min||max)roces.push(fila);
    }
    roces.push(...independientes);
  }
  const A={t:0,pasos:0,impactos:0,W:0,calor:0,choques:0,peorBalance:0,peorTotal:0,micro:0,trabajoNormal:0,normalAbsoluto:0,peorImpacto:0,
    maxImpacto:0,disipacionFluido:0,motorJ:0,externo:0,turbinaJ:0,maxTt:0,
    porTipo:{diente:0,"estría":0,"cuña":0},minGap:0};
  let giroMotor=0;
  if(mando.palanca==="P")A.porTipo.park=0;
  function choque(){
    const cerrados=topes.filter(f=>f.tipo==="cuña"||f.g<=epsG);
    if(!cerrados.some(f=>dot(f,x)<-epsV))return;
    const x0=x;
    for(const f of cerrados){f.impulso=0;f.b=0;}
    const r=proyectar(cerrados,x0);
    x=r.x;
    const perdido=energia(x0)-energia(x);
    if(perdido < -1e-8)throw Error("Impacto activo");
    A.impactos++;A.choques+=perdido;A.maxImpacto=Math.max(A.maxImpacto,perdido);
    let porImpulso=0;
    for(const f of r.activas){
      porImpulso-=f.impulso*(dot(f,x0)+dot(f,x))/2;
      A.porTipo[f.tipo]-=f.impulso*(dot(f,x0)+dot(f,x))/2;
      if(f.id){
        const l=ruedas[f.id];
        l.maxImpulso=Math.max(l.maxImpulso??0,Math.abs(f.impulso));
      }
    }
    A.peorImpacto=Math.max(A.peorImpacto,Math.abs(porImpulso-perdido));
    if(A.peorImpacto>1e-6)throw Error("Balance local de choque inválido");
  }
  function segmento(limite,micro=false){
    if(m.rpm>motorFord.nominalRPM)throw Error("fin de curva");
    choque();
    const ws=x[z]/peso[z],wt=x[e]/peso[e];
    const p=m.predecir(wt,limite);
    const aprox=micro?Math.max(epsV,epsG/limite):epsV;
    const exterior=-.02*ws-entorno.rampa-entorno.aerodinamica*Math.abs(ws)*ws;
    const F=vec(),activas=[];
    F[e]=p.turbina/peso[e];F[z]=exterior/peso[z];
    for(const f of topes){
      const u=f.u=dot(f,x);
      f.impulso=0;
      f.toca=(f.tipo==="cuña"||f.g<=epsG)&&u<=aprox;
      if(f.toca){f.b=u/limite;activas.push(f);}
    }
    for(const f of roces){
      const u=f.u=dot(f,x);f.impulso=0;
      if(Math.abs(u)<=aprox){f.b=u/limite;activas.push(f);}
      else{
        f.impulso=u<0?f.max:f.min;
        for(const j of f.indices)F[j]+=f.impulso*f.n[j];
      }
    }
    const a=fuerzas(activas,F,limite);
    let h=limite;
    for(const f of topes){
      const acc=f.acc=dot(f,a);
      if(f.toca)continue;
      if(f.tipo==="cuña"){
        if(acc<0&&f.u>epsV)h=Math.min(h,-f.u/acc);
      }else h=Math.min(h,cierre(Math.max(f.g,0),f.u,acc));
    }
    for(const f of roces){
      const acc=f.acc=dot(f,a);
      if(Math.abs(f.u)>aprox&&f.u*acc<0)h=Math.min(h,-f.u/acc);
    }
    // Colapso inelástico de choques sucesivos. Cuando el desplazamiento
    // por aceleración no alcanza la resolución de hueco, resolver el grupo
    // por impulso simultáneo en ese intervalo. Contabilizar su trabajo sin
    // sumarlo a calor ni descontarlo del error.
    if(!micro&&h<limite){
      let acc=0;
      for(const f of topes)acc=Math.max(acc,Math.abs(f.acc));
      for(const f of roces)acc=Math.max(acc,Math.abs(f.acc));
      const resolucion=Math.min(limite,Math.sqrt(2*epsG/acc));
      if(h<resolucion)return segmento(resolucion,true);
    }
    if(micro)A.micro++;
    if(!(h>0&&A.t+h>A.t))throw Error("Evento sin avance a "+A.t+" h="+h);
    const wm=m.rpm/aRPM;
    const paso=m.predecir(wt,h);
    m.aceptar(paso);
    const wsMed=ws+.5*h*a[z]/peso[z],wtMed=wt+.5*h*a[e]/peso[e];
    for(let j=0;j<x.length;j++)x[j]+=h*a[j];
    const velocidades={},ruedasPaso={},patinan=new Set(),par={},calor={};
    let alcanza=false,rod=0;
    for(const f of topes){
      const trabajo=h*(f.u+.5*h*f.acc)*f.impulso;
      A.trabajoNormal+=trabajo;A.normalAbsoluto+=Math.abs(trabajo);
      if(f.tipo==="cuña"){
        par[f.id]=f.signo*f.impulso;
      }else{
        f.g+=h*(f.u+.5*h*f.acc);
        A.minGap=Math.min(A.minGap,f.g);
      }
    }
    for(const f of roces){
      const u=f.u+.5*h*f.acc;
      if(f.id==="rodadura"){rod=f.impulso;continue;}
      if(Math.abs(u)>Math.abs(velocidades[f.id]??0))velocidades[f.id]=u;
      par[f.id]=(par[f.id]??0)+f.impulso;
      const Q=-h*u*f.impulso;
      if(Q< -1e-8)throw Error("Fricción activa "+f.id+" "+Q);
      calor[f.id]=(calor[f.id]??0)+Q;
      A.calor+=Q;
      if(f.impulso!==0&&Math.abs(u)>epsV&&Q>0)patinan.add(f.id);
      if((f.id==="fwd"||(estudio&&f.id==="direct"))&&f.impulso!==0)alcanza=true;
    }
    for(const r of rotores){s.w[r]=x[ind[r]]/peso[ind[r]];s.q[r]+=h*(s.w[r]-.5*h*a[ind[r]]/peso[ind[r]]);}
    for(const [id,g] of Object.entries(ruedas)){
      const c=elementos[id].caras[0];
      const dw=s.w[c.a]-s.w[c.b],M=par[id]??0;
      const estado=!g.instalada?"ausente":patinan.has(id)?"patina":M!==0?"sostiene":
        g.sentido*dw>epsV?"libre":"sinPar";
      if(estudio&&g.capacidad===0&&g.sentido*dw< -epsV){
        ruedasPaso[id]={estado:"sin cuña",dw,M,Q:0};
      }else ruedasPaso[id]={estado,dw,M,Q:calor[id]??0};
    }
    A.t+=h;A.pasos++;A.maxTt=Math.max(A.maxTt,p.turbina);
    A.turbinaJ+=h*p.turbina*wtMed;
    A.externo+=h*(exterior+rod)*wsMed;
    A.W=A.turbinaJ+A.externo;
    A.energia=energia(x);
    A.residuo=A.energia+A.calor+A.choques-A.W;
    A.saldo=A.energia+A.calor-A.W;
    A.peorBalance=Math.max(A.peorBalance,Math.abs(A.residuo));
    const wmMed=.5*(wm+m.rpm/aRPM);
    giroMotor+=wmMed*h;
    A.motorJ+=h*p.motor*wmMed;
    const perdida=h*(p.bomba*wmMed-p.turbina*wtMed);
    if(perdida < -1e-8)throw Error("Convertidor activo");
    A.disipacionFluido+=perdida;
    A.total=A.energia+(m.energia-Em0)+A.calor+A.choques+A.disipacionFluido-A.motorJ-A.externo;
    A.peorTotal=Math.max(A.peorTotal,Math.abs(A.total));
    if(A.minGap< -1e-9||A.peorTotal>1e-6||A.peorBalance>1e-6)
      throw Error("Fuera de tolerancia "+JSON.stringify(A));
    return {h,t:A.t,wt0:wt,ws0:ws,rpm:m.rpm,wt:s.w[entrada],ws:s.w[salida],Tt:p.turbina,par,calor,velocidades,Tm:p.motor,Tp:p.bomba,s:p.s,ruedas:ruedasPaso,
      patinan:[...patinan],alcanza};
  }
  return {s,A,segmento,flancos,ruedas,topes,roces,aplicarEPC,conmutar,get motorRad(){return giroMotor;},get rpm(){return m.rpm;}};
}
