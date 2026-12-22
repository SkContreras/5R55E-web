import {leerBanco} from "../trenes/archivo.mjs";
// Medir por separado los elementos de las ruedas libres en la malla publicada.
// Los barridos de los rodillos son controles geométricos, no pasos de taller.
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
import {inspector} from "../trenes/medicion.mjs";
const d=leerBanco(readFileSync("trenes.html","utf8"));
const dir=mkdtempSync(join(tmpdir(),"pistas-"));
try{
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const partes=[...d.ejes.partes,...d.mandos.partes];
  for(const {i,n} of Object.values(d.mandos.ruedas)){
    const p=partes.find(p=>p.id===i);
    for(const [tipo,prefijo,cantidad] of [["rodillo","R",n],["tapa","T",2],["exterior","E",1]]){
      const mallas=p.mallas.filter(m=>m.pista===tipo);
      assert.equal(mallas.length,cantidad);
      partes.push({...p,id:prefijo+i,mallas});
    }
  }
  const {grupos,consultar}=inspector(dir,{o:d.o,ejes:{...d.ejes,partes}});
  function extremo(i,s){
    let v=-Infinity;
    for(const m of grupos[i])for(let j=0;j<m.length;j+=3)v=Math.max(v,s*m[j]);
    return v;
  }
  const pruebas=[];
  for(const [id,b,s] of [[273,267,1],[273,274,-1],[385,402,-1],[385,382,-1]]){
    for(const parte of ["R","T","E"]){
      const a=parte+id;
      const dx=s*(1+Math.max(0,extremo(b,s)+extremo(a,-s)));
      pruebas.push(["ruta",a,b,dx,0,0,0,0,0,0].join(" "),["pose",a,b,0,0,0,0,0].join(" "));
    }
  }
  const resultados=consultar(pruebas);
  for(const [i,r] of resultados.entries()){
    console.log(pruebas[i].split(" ").slice(0,3).join(" "),+r[0]);
    assert.equal(+r[0],0,pruebas[i]);
  }
}finally{rmSync(dir,{recursive:true,force:true});}
