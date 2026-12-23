// Relectura íntegra, independiente de la búsqueda de ventanas del integrador.
import {createReadStream,readFileSync,readdirSync} from "node:fs";
import {createGunzip} from "node:zlib";
import {createInterface} from "node:readline";
import assert from "node:assert/strict";
const base=process.argv[2]??"datos",criterio=1e-6;
const cerca=(x,y,tol=criterio)=>assert.ok(Math.abs(x-y)<tol,x+" vs "+y);
const v7=process.argv.find(x=>x.startsWith("--control="))?.split("=")[1];
if(v7)assert.ok(["7a","7r"].includes(v7));
const mixto=process.argv.includes("--mixto");
const soloBandas=process.argv.includes("--solo-bandas");
const total=new Map(),nombres=new Set();
async function revisar(prefijo){
  const r=JSON.parse(readFileSync(prefijo+".json","utf8"));
  const {A,fin,primera,origen,orden,resumen,ruedas,caps}=r;
  const sc=r.mando.solenoides;
  if(soloBandas){
    assert.ok(["D1100","R1000"].includes(orden));assert.equal(r.etapa,6);
    assert.equal(r.diametroOD,undefined);
  }else if(r.etapa>=6){
    if(r.etapa===7){
      assert.equal(r.modo==="mixto",mixto);assert.equal(r.version,v7??"7");if(v7)assert.equal(orden,"R1000");
      const l=caps.low.fisica;
      assert.equal(l.version,r.version);
      const area=Math.PI*(3.066*25.4/2)**2;
      if(r.version!=="7r"){
        cerca(l.areaMm2,area);
        cerca(l.anularMm2,area-Math.PI*(1.370*25.4/2)**2);
      }
      const F=(l.aplicaPsi*l.areaMm2-l.liberaPsi*l.anularMm2)*0.006894757293168;
      cerca(F,l.aplicaN-l.oponeN);
      if(!l.retornoExterior)cerca(caps.low.F,Math.max(0,F));else assert.ok(caps.low.F<F);
      cerca(caps.low.F,l.fuerzaN);
    }
    if(ruedas){assert.equal(r.diametroOD,54.8);assert.equal(ruedas.ofree.ri,27.4);}
    else assert.equal(r.diametroOD,null);
  }
  assert.equal(orden,r.mando.palanca+[sc.SSA,sc.SSB,sc.SSC,sc.SSD].join(""));
  assert.equal(sc.TCC,0);
  assert.equal(origen,mixto?"273 acuñamiento ideal y 385 capacidad estimada":r.modo==="hertz"?"capacidad estimada":"acuñamiento ideal");
  assert.ok(A.peorBalance<criterio&&A.peorTotal<criterio&&A.peorImpacto<criterio&&A.minGap>=-1e-9);
  cerca(A.choques,Object.values(A.porTipo).reduce((a,b)=>a+b,0));
  cerca(A.calor,Object.values(resumen).reduce((a,b)=>a+b.Q,0));
  for(const [k,z] of Object.entries(resumen)){
    if(caps[k].pos!==null)assert.ok(z.max<=caps[k].pos+1e-7);
    assert.ok(-z.min<=caps[k].neg+1e-7);
    assert.equal(z.Qlibre,0);
  }
  for(const id of ["ofree","bfree"]){
    if(!ruedas||(mixto&&id==="ofree")){assert.equal(caps[id].pos,null);continue;}
    const g=ruedas[id];
    const c=g.mu>Math.max(Math.tan(g.alfa*Math.PI/180),Math.tan(g.alfaE*Math.PI/180));
    assert.equal(c,g.acuna);
    const C=Math.min(g.interna.N/g.NiPorNm,g.externa.N/g.NePorNm);
    cerca(caps[id].pos,c?C:0);
  }
  let n=0,ultimo=0,choques=0,peor=0,peorTotal=0,menor=Infinity,mayor=-Infinity,carga=false,tiempo=0;
  const traza=createInterface({input:createReadStream(prefijo+".csv.gz").pipe(createGunzip()),crlfDelay:Infinity});
  let cabecera=false;
  for await(const linea of traza){
    if(!cabecera){cabecera=true;assert.ok(linea.startsWith("modelo,orden"));continue;}
    n++;
    const a=linea.split(","),t=+a[6],h=+a[7];
    assert.equal(a.length,37);assert.equal(a[0],origen);assert.equal(a[1],orden);assert.equal(+a[2],r.cargaMotor*100);
    assert.equal(a[3],r.invertirINT?"inv":"base");
    if(ruedas){assert.equal(+a[4],r.alfa);assert.equal(+a[5],r.mu);}
    assert.ok(h>0&&h<=r.h+1e-12&&t>ultimo);cerca(t-ultimo,h,1e-12);
    const error=+a[35],global=+a[36],impacto=+a[34];
    assert.ok(impacto>=choques-1e-8);
    cerca((+a[31])+(+a[32])+impacto-(+a[33]),error,1e-10);
    assert.ok(Math.abs(error)<criterio&&Math.abs(global)<criterio);
    peor=Math.max(peor,Math.abs(error));peorTotal=Math.max(peorTotal,Math.abs(global));
    if(primera&&t>A.t-.1+1e-12){
      assert.equal(a[14],"");carga||=a[15]==="1";tiempo+=h;
      for(const x of [8,10]){
        assert.ok(Math.abs(+a[x+1])>1e-9&&Math.abs(+a[x])>1e-9);
        const y=a[x]/a[x+1];menor=Math.min(menor,y);mayor=Math.max(mayor,y);
      }
    }
    for(const [k,id] of [[16,"ofree"],[20,"bfree"]]){
      const M=+a[k],Q=+a[k+2],estado=a[k+3];
      if(estado==="libre"||estado==="sin cuña"){assert.equal(M,0);assert.equal(Q,0);}
      if(estado==="patina")assert.ok(Q>0);
      if(ruedas&&!(mixto&&id==="ofree"))assert.ok(Math.abs(M)<=ruedas[id].capacidad+1e-7);
    }
    ultimo=t;choques=impacto;
  }
  assert.equal(n,A.pasos);cerca(ultimo,A.t);cerca(choques,A.choques);
  cerca(peor,A.peorBalance,1e-12);cerca(peorTotal,A.peorTotal,1e-12);
  if(primera){
    cerca(tiempo,.1,1e-10);cerca(primera.ms,A.t*1000);cerca(primera.relacion,fin.wt/fin.ws);
    assert.ok(carga&&menor*mayor>0&&(mayor-menor)/Math.min(Math.abs(menor),Math.abs(mayor))<.001);
    assert.ok(Object.values(r.cien).every(e=>e.patina===0));
    assert.ok((r.mando.palanca==="R")=== (primera.relacion<0));
  }else assert.ok(fin.rpm>=5250&&r.motivo==="fin de curva");
  const z=total.get(origen)??{origen,corridas:0,segmentos:0,maxCaja:0,maxConMotor:0};
  z.corridas++;z.segmentos+=n;z.maxCaja=Math.max(z.maxCaja,peor);z.maxConMotor=Math.max(z.maxConMotor,peorTotal);
  total.set(origen,z);
  console.log(prefijo,origen,n,peor,peorTotal);
}
for(const dir of (mixto||v7||soloBandas||process.argv.includes("--lote")?["lote"]:["lote","barrido"])){
  const list=readdirSync(base+"/"+dir).filter(x=>x.endsWith(".json")).sort();
  assert.equal(list.length,mixto?3:v7?6:soloBandas?18:dir==="lote"?42:60);
  for(const f of list){
    assert.ok(!nombres.has(f));nombres.add(f);
    await revisar(base+"/"+dir+"/"+f.slice(0,-5));
  }
}
console.log(JSON.stringify([...total.values()]));
