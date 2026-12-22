// Las posiciones iniciales con el freno ya pisado también se comprueban
// con las mallas completas, independientemente del mapa de contactos.
import {execFileSync} from "node:child_process";
import {mkdtempSync,rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {banco,prepararBanco} from "../trenes/mecanica.js";
import {inspector} from "../trenes/medicion.mjs";
import {comprobarGiro,muestrear} from "../trenes/validacion.mjs";
import {inerciaRanger} from "../trenes/vehiculo.js";
import {leerBanco} from "../trenes/archivo.mjs";
import {ensayo} from "../src/ordenes.js";
import assert from "node:assert/strict";
const dir=mkdtempSync(join(tmpdir(),"arranque-"));
try{
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const d=prepararBanco(leerBanco(readFileSync("trenes.html","utf8")));
  const m=inspector(dir,{o:d.o,f:d.f,b:d.b,ejes:d.ejes});
  const medidas=[];
  for(const id of ["D1","D2","D3","D4","D5","R"]){
    const s=banco(d,{mando:ensayo(id),precarga:true,inerciaCarga:inerciaRanger});
    assert.ok(s.apoyoInicial,id);
    for(const paso of [0,1,1000]){
      s.avanzar(paso-s.pasos);
      medidas.push(...muestrear(d,s,id));
    }
  }
  const resultados=m.consultar(medidas.map(f=>f.orden));
  console.log("Pares en posición inicial, primer paso y 50 ms",medidas.length);
  const filas=medidas.map(({ensayo,paso,a,b,tipo,impulso},i)=>{
    const [cruce,distancia]=resultados[i];
    if(+cruce)console.error("Cruce",ensayo,paso,a,b);
    return [ensayo,paso,paso*.05,a,b,tipo,impulso,cruce,distancia==="-"?"":distancia].join(",");
  });
  comprobarGiro(filas,d.mandos.ruedas);
}finally{rmSync(dir,{recursive:true,force:true});}
