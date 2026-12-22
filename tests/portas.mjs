import {leerBanco} from "../trenes/archivo.mjs";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inspector,uniones} from "../trenes/medicion.mjs";
import {secuencia,csvSecuencia} from "../trenes/secuencia.mjs";
import {banco,prepararBanco} from "../trenes/mecanica.js";
import {masaEInercia} from "../od/inercia.mjs";

const leer=r=>readFileSync(r,"utf8");
const datos=leerBanco(leer("trenes.html"));
const {o,f,b,ejes}=datos,geo={o,f,b,ejes};
const pieza=id=>Object.values(geo).flatMap(t=>t.partes).find(p=>p.id===id);
const dir=mkdtempSync(join(tmpdir(),"portas-"));
try{
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const m=inspector(dir,geo);
  assert.deepEqual(uniones(m),datos.enlaces);
  const plan=secuencia(m);
  assert.equal(JSON.stringify(plan.etapas),JSON.stringify(datos.etapas));
  assert.equal(csvSecuencia(plan),leer("docs/trenes-secuencia.csv"));
  assert.ok(plan.pruebas.every(p=>p.estado==="libre"));
  console.log("Secuencia reproducida sobre los triángulos del visor",plan.pruebas.length);
  // Separar temporalmente las mallas de cada respaldo y de su dentado.
  // El perfil exterior de los dos machos ya es una única pieza continua.
  const partes=[],ordenes=[];
  for(const [id,base,desde,n] of [[386,0,1,1],[274,1,2,1],[266,1,2,28],
    [373,1,2,1],[373,2,3,32],[368,45,50,1],[368,50,51,27],
    [371,0,1,1],[367,0,1,1],[381,0,1,1]]){
    const incluir=i=>partes.push({id:partes.length+1,centro:[0,0,0],mallas:[pieza(id).mallas[i]]});
    const cuerpo=incluir(base);
    for(let j=desde;j<desde+n;j++)ordenes.push("pose "+incluir(j)+" "+cuerpo+" 0 0 0 0 1");
  }
  const bases=inspector(dir,{ejes:{partes,mmPerUnit:ejes.mmPerUnit}}).consultar(ordenes);
  assert.ok(bases.every(([,d])=>+d<=1e-5),"Material sin apoyo en el respaldo");
  console.log("Apoyos de los perfiles y sus cuerpos",bases.length);
  // Separar físicamente una partición del solar invalida el cuerpo común.
  const cuello=pieza(371);
  const x=cuello.centro[0];
  cuello.centro[0]+=1;
  assert.throws(()=>uniones(inspector(dir,geo)),/Partición discontinua/);
  cuello.centro[0]=x;
  console.log("Se rechaza el cuerpo común si el cuello se separa de los solares.");
  // Retirar sólo el material de cada hembra. No tocar los enlaces del
  // integrador ni los mapas de engrane de los tres planetarios.
  for(const [id,inicio,z,otro] of [[266,2,28,274],[373,3,32,386],[368,-27,27,371]]){
    const a=pieza(id),original=a.mallas.slice();
    assert.equal(a.mallas.splice(inicio,z).length,z);
    const enlaces=uniones(inspector(dir,geo));
    const faltan=enlaces.filter(e=>e.tipo==="sin bloqueo");
    assert.equal(faltan.length,1);
    assert.deepEqual(new Set([faltan[0].a,faltan[0].b]),new Set([id,otro]));
    assert.deepEqual(enlaces.filter(e=>e!==faltan[0]),datos.enlaces.filter(e=>e.a!==faltan[0].a));
    console.log("Sin dientes en",id,"se pierde el contacto con",otro);
    if(id===266){
      const t={...o,masas:masaEInercia(o)};
      // El banco de fricción añadió una segunda vía de par hacia 274.
      // Comprobar primero esa vía y luego aislar la unión dentada en prueba.
      const prueba=prepararBanco(structuredClone({...geo,o:t,enlaces,mandos:datos.mandos}));
      const libre=banco(prueba).avanzar(1200);
      assert.ok(libre.w[274]>0);
      const s=banco(prueba,{ausentes:[273]}).avanzar(1200);
      assert.ok(s.w[266]>0);
      assert.equal(s.w[274],0);
      assert.equal(s.w[228],0);
      console.log("La corona OD gira y la salida permanece en reposo.");
    }
    a.mallas=original;
  }
}finally{rmSync(dir,{recursive:true,force:true});}
