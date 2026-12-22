import {equilibrio} from "../trenes/equilibrio.js";
import {abrir} from "../od/superficies.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {comprobarGiro} from "../trenes/validacion.mjs";
import {perfiles} from "./perfiles-trenes.mjs";
import {continuidad} from "../trenes/medicion.mjs";
import {comprobarMejillas} from "./mejillas.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {prepararBanco,banco,dt} from "../trenes/mecanica.js";
import {ensayo} from "../src/ordenes.js";
import {proyectar} from "../trenes/proyeccion.js";

const leer=r=>readFileSync(r,"utf8");
const datos=prepararBanco(leerBanco(leer("trenes.html")));

test("Mismos 21 dentados, centros, hélices y contactos que en ddd87b4",()=>{
  const original=leer("docs/trenes-perfiles.csv");
  assert.equal(original.trim().split("\n").length,22);
  assert.equal(perfiles(leer("trenes.html")),original);
});
test("El solar requiere continuidad de ambos contornos en los tres ejes",()=>{
  const {o,f,b,ejes}=datos;
  const geo={o,f,b,ejes:structuredClone(ejes)};
  const cuello=geo.ejes.partes.find(p=>p.id===371);
  for(const id of [367,381]){
    const {a,b,tipo,...medida}=datos.enlaces.find(e=>e.a===id&&e.b===371);
    assert.deepEqual(continuidad(geo,a,b),medida);
    for(const j of [0,1,2]){
      const previo=cuello.centro[j];
      cuello.centro[j]+=1;
      assert.throws(()=>continuidad(geo,a,b),/Partición discontinua/);
      cuello.centro[j]=previo;
    }
  }
  delete cuello.mallas.find(m=>m.cuerpo).cuerpo;
  assert.equal(continuidad(geo,367,371),null);
  assert.equal(continuidad(geo,381,371),null);
});
test("Los seis nervios de cada jaula se apoyan en ambas mejillas",()=>{
  for(const k of ["f","b"])comprobarMejillas(datos[k].partes[1],6);
});
test("Los ensayos distinguen holgura en reposo, cautividad y bloqueos internos de armado",()=>{
  for(const k of ["f","b"]){
    const {armado,pares}=datos[k];
    assert.equal(armado.pares.length,36);
    assert.ok(armado.pares.every(e=>e.reposo===0));
    assert.equal(armado.enlaces.length,6);
    // La prueba anterior construía un ciclo de material por las
    // penetraciones perno-jaula. Si hay holgura, la red queda abierta.
    // Comprobar la retención de cada perno en ambas direcciones.
    for(const {id,ciclo} of armado.enlaces){
      assert.equal(ciclo.length,0);
      const r=datos.rutas.filter(e=>e.tipo==="extracción con topes"&&e.a==="E"+id);
      assert.deepEqual(r.map(e=>Math.sign(e.d[0])),[-1,1]);
      assert.ok(r.every(e=>e.estado==="cruce"&&e.punto));
      assert.ok(datos.rutas.some(e=>e.a===id&&e.tipo==="radial con perno"&&e.punto));
    }
    assert.equal(pares.length,12);
    for(const e of pares){
      assert.equal(e.muestras.length,513);
      assert.ok(e.muestras.every(([a,b])=>a<b));
      assert.equal(e.caras.length,512);
    }
  }
  assert.equal(datos.rutas.length,256);
  assert.equal(datos.rutas.filter(r=>r.tipo==="radial"&&r.estado==="libre").length,72);
  assert.equal(datos.rutas.filter(r=>r.tipo==="perno en asiento"&&r.estado==="libre").length,12);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.punto).length,2);
  assert.equal(datos.rutas.filter(r=>r.tipo==="helicoidal"&&r.estado==="libre").length,54);
  assert.equal(datos.rutas.filter(r=>r.tipo==="extracción con topes"&&r.punto).length,24);
  assert.equal(datos.rutas.filter(r=>r.tipo==="radial con perno"&&r.punto).length,12);
  assert.equal(datos.rutas.filter(r=>r.tipo==="arandelas"&&r.punto).length,6);
});
test("Los dos portas se arman por etapas y después se unen los tres conjuntos",()=>{
  assert.equal(datos.etapas.length,73);
  assert.ok(datos.etapas.every((e,i)=>e.numero===i+1&&e.total>0&&!e.fallos.length));
  assert.equal(datos.etapas.reduce((s,e)=>s+e.total,0),1118);
  const csv=leer("docs/trenes-secuencia.csv").trim().split("\n").slice(1);
  assert.equal(csv.length,1118);
  assert.ok(csv.every(f=>f.split(",")[12]==="libre"));
  for(const k of ["f","b"])for(const {id} of datos[k].partes.slice(2,-1)){
    const etapas=datos.etapas.filter(e=>e.k===k&&e.moviles[0].toString().endsWith(String(id)));
    assert.deepEqual(etapas.map(e=>e.moviles[0]),[id,"A"+id,"A"+id,"V"+id,"T"+id]);
    assert.deepEqual(etapas[1].hasta,etapas[2].desde);
    assert.ok(etapas[3].fijas.includes("A"+id));
    assert.ok(!etapas[4].fijas.includes("V"+id));
  }
  const ultima=datos.etapas.at(-1);
  assert.deepEqual(new Set([...ultima.moviles,...ultima.fijas]),new Set(banco(datos).ids));
  assert.deepEqual(datos.etapas.find(e=>e.solidarias.length).solidarias,[382]);
});
test("El proyector suelta la primera cara si otra es más restrictiva",()=>{
  const filas=[{b:-2,n:[2],impulso:0},{b:-1.5,n:[1],impulso:0}];
  const {x,activas}=proyectar(filas,[0]);
  assert.equal(x[0],1.5);
  assert.deepEqual(activas,[filas[1]]);
  assert.equal(filas[0].impulso,0);
});
test("Sin par no aparece giro. Con la holgura inicial tampoco hay arrastre instantáneo",()=>{
  const s=banco(datos,{par:0}).avanzar(20);
  assert.ok(s.ids.every(i=>s.w[i]===0));
  assert.equal(s.contactos.length,0);
  const t=banco(datos).avanzar();
  assert.ok(t.w[267]>0);
  assert.equal(t.w[266],0);
  assert.equal(t.w[228],0);
});
for(const modo of ["f","b"])test("Contacto en ambos sentidos y pérdida de transmisión al quitar los satélites · "+modo,()=>{
  const todos=datos[modo].partes.slice(2,-1).map(p=>p.id);
  const s=banco(datos,{modo}),recibidos=new Set();
  for(let i=0;i<240;i++){
    s.avanzar();
    for(const f of s.contactos){
      if(f.tipo==="freno auxiliar"){
        assert.ok(Math.abs(f.impulso)<=dt);
        continue;
      }
      assert.ok(f.impulso>=0&&f.cerca&&f.punto);
      recibidos.add(f.a);
    }
  }
  assert.equal(recibidos.size,2);
  assert.ok(s.error<1e-8);
  assert.ok(s.energia>0&&s.trabajo>=s.energia);
  assert.ok(s.w[s.salida]*(modo==="f"?1:-1)>0);
  const otro=banco(datos,{modo,par:-1}).avanzar(240);
  assert.ok(s.w[s.salida]*otro.w[s.salida]<0);
  const menos=banco(datos,{modo,ausentes:todos.slice(0,1)}).avanzar(240);
  assert.equal(menos.dentados.length,10);
  assert.notEqual(menos.q[s.salida],s.q[s.salida]);
  const sin=banco(datos,{modo,ausentes:todos}).avanzar(240);
  assert.ok(sin.w[s.entrada]>0);
  assert.equal(sin.w[s.salida],0);
});
test("Un solo sistema de 31 piezas con juegos, apoyos y contactos de los tres trenes",()=>{
  const s=banco(datos);
  assert.equal(s.ids.length,31);
  assert.equal(s.dentados.length,30);
  assert.equal(s.estrias.length,7+33);
  const apoyos=new Set(),estrias=new Set();
  for(let i=0;i<2000;i++){
    s.avanzar();
    for(const f of s.contactos){
      if(f.cara){
        assert.ok(f.impulso>=f.min-1e-12&&f.impulso<=f.max+1e-12);
        assert.ok(f.impulso*(s.w[f.a]-s.w[f.z])<=1e-12);
        continue;
      }
      assert.ok(f.impulso>=0);
      if(f.c)apoyos.add(f.c);else estrias.add(f.a);
    }
    for(const {a,b,lo,hi} of s.estrias){
      const juego=s.q[a]-s.q[b];
      assert.ok(juego>=lo-1e-12&&juego<=hi+1e-12);
    }
  }
  assert.equal(apoyos.size,3);
  // Verificar cada contacto a lo largo de los ensayos completos. A los
  // 100 ms el porta trasero puede estar todavía dentro de su juego.
  const rear=s.estrias.find(e=>e.a===374);
  if(!estrias.has(374)){
    const angulo=s.q[rear.a]-s.q[rear.b];
    assert.ok(angulo>rear.lo&&angulo<rear.hi);
  }
  assert.ok(estrias.size>7);
  assert.ok(s.w[228]>0&&s.energia>0&&s.trabajo>=s.energia);
  assert.ok(s.error<1e-8);
  assert.equal(s.grupo[367],s.grupo[371]);
  assert.equal(s.grupo[381],s.grupo[371]);
  assert.ok(datos.enlaces.every(e=>e.tipo==="flancos"||
    e.tipo==="sección"&&e.cuerpo==="7D063-doble"&&e.nodos===44&&e.error_mm<1e-5));
  for(const {a,b} of s.estrias)assert.notEqual(s.grupo[a],s.grupo[b]);
  const abierto=banco(datos,{ausentes:[268,269,270]}).avanzar(s.pasos);
  assert.ok(abierto.w[267]>0);
  assert.ok(abierto.periferia.elementos.ofree.par>0);
  assert.ok(abierto.w[266]>0&&abierto.w[228]>0);
  // 273 sigue en su sitio. Si llega a acuñar, ofrece otro camino
  // de transmisión aunque falten todos los satélites de OD.
  assert.notEqual(abierto.w[228],s.w[228]);
  const aislado=banco(datos,{ausentes:[268,269,270,273]}).avanzar(s.pasos);
  assert.equal(aislado.w[266],0);
  assert.equal(aislado.w[228],0);
});
test("Tomas de las siete estrías centrales en el barrido de 200 ms",()=>{
  const trazas=["transitorio","reversa","retencion"].map(k=>leer("docs/trenes-"+k+".csv")).join("\n");
  for(const {a,b} of datos.enlaces.filter(e=>e.tipo==="flancos")){
    assert.ok(trazas.includes(a+"-"+b),"Sin impulso medido en "+a+"-"+b);
  }
});
test("Medición independiente de triángulos en las poses de control",()=>{
  const filas=leer("docs/trenes-giro.csv").trim().split("\n").slice(1);
  assert.equal(filas.length,43*465+6*378+40*36);
  comprobarGiro(filas,datos.mandos.ruedas);
  const tipos=new Set();
  for(const fila of filas){
    const [nombre,n,ms,a,b,tipo,impulso,cruce,d]=fila.split(",");
    assert.ok(Math.abs(+ms-n*dt*1000)<1e-10);
    assert.equal(cruce,"0");
    if(tipo==="fricción"){
      assert.deepEqual([a,b],["267","274"]);
      const e=leer("docs/friccion-ensayos.csv").split("\n").find(f=>f.startsWith(nombre+","+ms+",ofree,"));
      const campos=e.split(",");
      // Las levas están en contacto en el límite de precarga ideal.
      assert.ok(Math.abs(+campos[5])<=Number.EPSILON);
      assert.ok(Math.abs(+campos[9]*dt-impulso)<1e-12);
    }else if(+impulso>0){
      tipos.add(tipo);
      assert.ok(d!==""&&+d<=1e-4);
    }
  }
  assert.deepEqual(tipos,new Set(["diente","estría"]));
});
test("El proyector permite adherencia o saturación en ambos sentidos y liberación unilateral",()=>{
  for(const [v,min,max,par] of [[3,-2,1,-2],[-3,-2,1,1],[1,-2,1,-1],[2,0,1,0],[-1,-2,0,0]]){
    const f={b:0,n:[1],min,max,impulso:0};
    const {x}=proyectar([f],[v]);
    assert.equal(f.impulso,par);
    assert.equal(x[0],v+par);
    assert.ok(f.impulso*x[0]<=0);
  }
  // Un apoyo empuja un disco ya en adherencia hasta su límite.
  const caras=[{n:[1,0],b:0,min:-1,max:1,impulso:0},{n:[-1,1],b:0,impulso:0}];
  const {x}=proyectar(caras,[.5,-4]);
  assert.equal(caras[0].impulso,1);
  assert.ok(Math.abs(x[1]-x[0])<1e-10);
});
test("Cierre medido, pérdida de una pasta, resorte, bomba y dos acoples estimados",()=>{
  const {paquetes,inspeccion}=datos.mandos;
  const s=banco(datos);
  const e=s.periferia.elementos;
  assert.equal(inspeccion.poses,13095);
  assert.deepEqual(inspeccion.cruces,[]);
  const {revision,montadas,fallos}=inspeccion;
  assert.equal(inspeccion.rutas,1465);
  assert.equal(revision.length,22);
  assert.equal(revision.filter(r=>r.antes==="cruce"&&!r.estado).length,13);
  assert.equal(revision.filter(r=>r.antes==="indeterminado"&&!r.estado).length,3);
  assert.equal(fallos.length,6);
  for(const {a,b,dx,estado} of fallos){
    assert.equal(estado,1);
    const r=revision.find(r=>r.a===a&&r.b===b&&r.dx===dx);
    assert.equal(r.etapa,"pareja");
    assert.equal(r.alternativa.estado,0);
    assert.equal(r.alternativa.a,a);
    assert.equal(r.alternativa.b,b);
    assert.ok(r.alternativa.dx*dx<0);
  }
  assert.equal(montadas.length,4);
  assert.ok(montadas.every(r=>!r.estado));
  for(const [clave,n,fija,soporte] of [["ofree",24,267,274],["bfree",26,402,382]]){
    const r=datos.mandos.ruedas[clave];
    assert.equal(r.pista,fija);
    assert.equal(r.a,soporte);
    assert.equal(r.n,n);
    assert.ok(r.longitud>0&&r.longitud<=r.ancho);
    assert.equal(r.longitud,r.fin-r.inicio);
    const grupo=montadas.filter(m=>m.b===fija);
    assert.deepEqual(grupo.map(m=>m.a),[r.i,soporte]);
    assert.equal(grupo[0].dx,grupo[1].dx);
    assert.equal(datos.mandos.partes.find(p=>p.id===r.i).mallas.filter(m=>m.pista==="leva").length,n);
  }
  assert.equal(inspeccion.rutas,leer("docs/friccion-montaje.csv").trim().split("\n").length-1);
  assert.ok(inspeccion.enlaces.every(r=>!r.cruce&&r.lo<0&&r.hi>0&&r.hi<2*Math.PI));
  assert.equal(s.rotores.length,64);
  for(const [k,n] of [["fwd",12],["direct",10],["coast",4]]){
    assert.equal(e[k].caras.length,n);
    assert.ok(e[k].caras.every(c=>c.r>0));
    assert.ok(paquetes[k].juego>.018*datos.mandos.mmPerUnit);
  }
  assert.equal(e.fwd.holgura,0);
  assert.ok(e.fwd.fuerza>0);
  const roto=banco(datos,{ausentes:[331]});
  assert.ok(roto.periferia.elementos.fwd.holgura>0);
  assert.ok(!roto.rotores.includes(331));
  assert.equal(roto.periferia.elementos.fwd.pos,0);
  const menos=banco(datos,{ausentes:[336]}).periferia.elementos.fwd;
  assert.ok(menos.fuerza>e.fwd.fuerza);
  assert.equal(menos.resortes,e.fwd.resortes-1);
  assert.equal(banco(datos,{perfiles:false}).estrias.length,s.estrias.length-2);
  for(const opciones of [{mando:{...ensayo("D2"),bombaPsi:0}},{mu:0}]){
    for(const m of Object.values(banco(datos,opciones).periferia.elementos)){
      if(m.tipo!=="rueda"||opciones.mu===0)assert.ok(!m.pos&&!m.neg);
    }
  }
});
test("El relevo de presiones preserva el estado angular y descarga los elementos",()=>{
  const s=banco(datos).avanzar(2),q=s.q.slice(),w=s.w.slice(),p=s.periferia;
  const a=p.elementos.od;
  const previo=a.psi;
  p.actualizar(ensayo("D3"));
  let parcial=false;
  for(let j=0;j<2000;j++){
    p.preparar();
    if(a.psi<previo&&a.psi>0)parcial=true;
  }
  assert.ok(parcial);
  assert.equal(a.fuerza,0);
  assert.ok(p.elementos.int.fuerza>0);
  assert.deepEqual(s.q,q);
  assert.deepEqual(s.w,w);
});
test("Ruedas libres con precarga, sentido de acuñamiento y capacidad finita",()=>{
  // Ensayo de componente. Un impulso de prueba sobre una inercia unitaria
  // excita ambos sentidos. Sólo la proyección determina la reacción.
  for(const [id,r] of Object.entries(datos.mandos.ruedas))for(const signo of [-1,1]){
    const p=banco(datos,{invertidas:signo<0?[r.i]:[]}).periferia;
    const e=p.elementos[id],c=e.caras[0],w=new Float64Array(400);
    const probar=v=>{
      p.preparar();
      const f={n:[1],min:dt*c.min,max:dt*c.max,b:0,impulso:0,cara:c};
      const {x,activas}=proyectar([f],[v]);
      w[c.a]=x[0];
      p.registrar(w,activas);
    };
    probar(signo);
    assert.equal(e.par,0);
    assert.equal(w[c.a],signo);
    probar(-signo*(1+dt*e.limite));
    assert.ok(e.par*signo>0&&e.holgura===0);
    assert.ok(e.calor>0);
    probar(-signo*dt*e.limite/2);
    assert.ok(e.par*signo>0&&Math.abs(w[c.a])<1e-10);
    probar(signo);
    assert.equal(e.par,0);
    assert.equal(e.holgura,0);
  }
});
test("El calor procede del trabajo de deslizamiento con par de entrada y baja fricción",()=>{
  const s=banco(datos,{par:40,mu:.01});
  for(let j=0;j<400;j++){
    s.avanzar();
    for(const e of Object.values(s.periferia.elementos)){
      assert.ok(e.potencia>=-1e-7);
      assert.ok(e.par<=e.pos+1e-9&&-e.par<=e.neg+1e-9);
    }
  }
  const e=s.periferia.elementos;
  assert.ok(e.fwd.calor>0&&e.od.calor>0);
  const calor=Object.values(e).reduce((v,a)=>v+a.calor,0);
  assert.ok(s.trabajo>=s.energia+calor-1e-9);
});
test("Las pestañas tocan su seguro y las caras contiguas se alcanzan sin atravesarse",()=>{
  const filas=leer("docs/friccion-cierre.csv").trim().split("\n").slice(1);
  const contactos=new Set();
  for(const fila of filas){
    const [k,a,b,dx,cara,cruce,d,barrido]=fila.split(",");
    const p=datos.mandos.paquetes[k];
    assert.equal(cruce,"0",a+"–"+b);
    if(+cara){
      contactos.add(a+"-"+b);
      assert.ok(+d<1e-5,"Separación en "+a+"–"+b+" de "+d+" mm");
      if(+a===p.plato)assert.ok(Math.abs(+dx-p.apoyo)<1e-10);
    }else assert.equal(barrido,"libre",a+"–"+b);
  }
  for(const p of Object.values(datos.mandos.paquetes)){
    const ids=[p.piston,...(p.ondulado?[334]:[]),...p.discos.map(d=>d.i),p.plato,p.plato-1];
    for(let i=1;i<ids.length;i++)assert.ok(contactos.has(ids[i-1]+"-"+ids[i]));
  }
});

test("Las tapas conservan las cotas de catálogo y las levas alcanzan la pista de trabajo",()=>{
  const {mmPerUnit,ruedas,partes}=datos.mandos;
  for(const [k,de,di,ancho] of [["ofree",71,55,16.6],["bfree",84,69,23]]){
    const r=ruedas[k],p=partes.find(p=>p.id===r.i);
    let a=Infinity,b=-Infinity;
    for(const m of p.mallas){
      const v=abrir(m.vertices,Float32Array);
      let ri=Infinity,re=0;
      for(let j=0;j<v.length;j+=3){
        const radio=mmPerUnit*Math.hypot(v[j+1],v[j+2]);
        ri=Math.min(ri,radio);re=Math.max(re,radio);
        a=Math.min(a,v[j]*mmPerUnit);b=Math.max(b,v[j]*mmPerUnit);
      }
      assert.ok(Math.abs(re*2-de)<1e-4);
      assert.ok(Math.abs(ri*2-(m.pista==="tapa"?di:r.radioPista*2))<1e-4);
    }
    assert.ok(Math.abs(b-a-ancho)<1e-4);
    assert.ok(Math.abs(r.longitud-r.ancho)<1e-4);
  }
  assert.ok(Math.abs(ruedas.bfree.radioPista*2-2.70*25.4)<1e-4);
});

const estacionario=(id,opciones={})=>{
  const {par=1,carga=.02}=opciones;
  const s=banco(datos,{mando:ensayo(id),...opciones});
  const q=s.q.slice(),w=s.w.slice(),e=equilibrio(s,par,carga);
  assert.deepEqual(s.q,q);assert.deepEqual(s.w,w);
  return e;
};
test("Willis con las dos coronas iguales reproduce el equilibrio sin recurrir a la tabla de Ford",()=>{
  const z=(g,id)=>g.pares.find(p=>p.central===id).z;
  const k=z(datos.f,367)/z(datos.f,359),od=1/(1+z(datos.o,271)/z(datos.o,266));
  assert.equal(k,z(datos.b,381)/z(datos.b,373));
  const teoricos={D1:2+k,D2:(2+k)*od,D3:1+k,D4:1,D5:od,R:-1/k};
  for(const [id,valor] of Object.entries(teoricos)){
    for(const [par,carga] of [[1,.02],[10,.05]]){
      const e=estacionario(id,{par,carga});
      assert.ok(Math.abs(e.relacion-valor)<1e-8,id);
      assert.ok(Math.abs(e.salida*carga/par-valor)<1e-8,id);
      assert.ok(e.residuo<=par*1e-10);
      assert.ok(Math.abs(e.errorPotencia)<Math.abs(e.entrada*par)*1e-8);
      assert.ok(Math.abs(e.calor)<1e-7);
    }
  }
});
test("Sin reacción, carga o camino de par no aparece una marcha prefijada",()=>{
  for(const id of ["N","P"])assert.equal(estacionario(id).relacion,null);
  for(const o of [{par:0},{mu:0},{carga:0},{ausentes:[268,269,270,273]}])
    assert.equal(estacionario("D2",o).relacion,null);
  for(const [i,dependen] of [[385,["D1","D2"]],[273,["D1","D3","D4","R"]]]){
    for(const id of ["D1","D2","D3","D4","D5","R"]){
      const e=estacionario(id,{ausentes:[i]});
      if(dependen.includes(id))assert.equal(e.relacion,null,id);
      else assert.ok(Math.abs(e.relacion-estacionario(id).relacion)<1e-8,id);
    }
  }
});

test("El informe conserva los 14 intervalos por marcha y el arranque original de 50 a 100 ms",()=>{
  const csv=nombre=>leer("docs/trenes-"+nombre+".csv").trim().split("\n").slice(1).map(f=>f.split(","));
  const extendido=csv("arranque"),original=csv("ensayos");
  assert.equal(extendido.length,6*14);
  for(const id of ["D1","D2","D3","D4","D5","R"]){
    const serie=extendido.filter(f=>f[0]===id);
    assert.equal(serie.length,14);
    const corto=original.find(f=>f[4]===id&&!f[5]);
    assert.deepEqual(serie[1].slice(3,6),corto.slice(6,9));
    for(const [j,[,a,b,x,y,r]] of serie.entries()){
      assert.equal(+a,50*j);assert.equal(+b,50*(j+1));
      assert.ok(Number.isFinite(+x)&&Number.isFinite(+y));
      assert.equal(r,+y?String(+x/+y):"");
    }
  }
});
