import { preparar } from "../od/superficies.js";
import { execFileSync } from "node:child_process";
import { readFileSync,writeFileSync } from "node:fs";
import { banco } from "../od/contacto.js";
import { mmPerUnit } from "../src/datos.js";
import assert from "node:assert/strict";

// Comparación externa sobre los triángulos originales en las poses
// obtenidas, incluyendo arranque, cierre del juego y rotación con carga.
export function inspeccionar(dir, geometria) {
  const datos = preparar({...JSON.parse(readFileSync("od/mapa.json")), ...geometria});
  const casos = new Map();
  let input = "";
  for (const signo of [1, -1]) {
    const b = banco(datos);
    for (let k = 0; k <= 5000; k++) {
      if (k) b.paso(signo, 0.4);
      if (k % 250 && ![60, 100, 120].includes(k)) continue;
      const a = b.medir();
      casos.set(signo + "/" + k, a);
      input += [signo, k, ...Object.values(a.q)].join(" ") + "\n";
    }
  }
  const resultado=execFileSync(dir+"/control",[dir+"/od.bin",String(mmPerUnit)],{input,encoding:"utf8"});
  let cargados=0,max=0,cruces=0;
  const filas=["sentido,paso,tiempo_s,id_a,id_b,cruces,separacion_mm,par_satelite_Nm,origen"];
  for (const linea of resultado.trim().split("\n")) {
    const [signo,k,i,j,n,d]=linea.split(" ");
    const a=casos.get(signo+"/"+k);
    const contacto=a.enlaces.find(e=>(e.g==i&&e.p==j)||(e.p==i&&e.g==j));
    if (+n) cruces++;
    if (contacto?.par) {
      max=Math.max(max,Number(d));
      cargados++;
    }
    filas.push([signo,k,a.tiempo,i,j,n,d==="-"?"":d,contacto?.par??"","medido en modelo"].join(","));
  }
  writeFileSync(dir+"/inspeccion.csv",filas.join("\n")+"\n");
  console.log({poses:casos.size,pares:filas.length-1,cargados,cruces,separacionMaximaConCarga_mm:max});
  assert.equal(filas.length-1,casos.size*15);
  assert.ok(cargados>0);
  assert.equal(cruces,0,"Existen penetraciones transversales según el criterio original de cruces.hpp");
  assert.ok(max<=0.0001,"Separación con carga mayor que el margen geométrico de la auditoría");
}
