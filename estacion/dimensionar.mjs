import {readFileSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {punto,dimensionar,levas} from "./demanda.js";
import {banco} from "../trenes/mecanica.js";
const datos=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const mu=.10, ruedas=datos.mandos.ruedas;
const elementos=banco(datos,{par:0,mu}).periferia.elementos;
const r=dimensionar(datos);
const tabla=[];
for(const s of [0,.5,.6,.7,.8,.87,.92,.94,.96,.97]){
  const p=punto(s);
  if(!p){tabla.push({s,estado:"Sin raíz en la curva disponible"});continue;}
  for(const [montaje,k] of Object.entries(r)){
    const cargas=Object.entries(ruedas).map(([id,g])=>
      levas(g,elementos[id].pos,p.Tt*k["rueda"+g.i],mu));
    tabla.push({...p,montaje,cargas});
  }
}
console.log(JSON.stringify({r,tabla},null,2));
