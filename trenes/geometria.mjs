import { inventario,extraerGrupo } from "../od/extraer.mjs";
import { mkdirSync,writeFileSync,readFileSync } from "node:fs";
import { masaEInercia } from "../od/inercia.mjs";
import { trains } from "../src/datos.js";
import { execFileSync } from "node:child_process";
import { localizar } from "../od/vecinas.mjs";
export const claves=["o","f","b"];
export async function conjuntos(dir,captura){
  const inv=await inventario();
  if(captura)captura.inv=inv;
  const datos={};
  for(const k of [...claves,"ejes"]){
    const lista=inv.filter(p=>k==="ejes"?[228,274,357,368,371,382,386].includes(+p.number):p.train?.key===k);
    const ruta=dir+"/"+k;
    mkdirSync(ruta,{recursive:true});
    const geo=extraerGrupo(ruta,lista);
    geo.x=lista[0].b.x*geo.mmPerUnit;
    geo.masas=masaEInercia(geo);
    if(k==="ejes"){
      for(const p of geo.partes){
        p.centro[0]+=geo.x;
        geo.masas[p.id].orbital=0;
      }
    }else{
      const {count}=trains[k];
      if(geo.partes.length!==count+3)throw Error("Tren incompleto "+k);
    }
    datos[k]=geo;
  }
  return datos;
}
export function medir(dir,datos){
  const cargar=ruta=>JSON.parse(readFileSync(ruta));
  for(const n of ["armado","flancos","vecinas"])
    execFileSync("g++",["-O3","-std=c++17","od/"+n+".cpp","-o",dir+"/"+n]);
  for(const k of ["f","b"]){
    const ruta=dir+"/"+k;
    const {huella,mmPerUnit}=datos[k];
    for(const n of ["armado","flancos"]){
      console.log(k,n);
      const a=execFileSync(dir+"/"+n,[ruta+"/od.bin",String(mmPerUnit),...(n==="flancos"?["512"]:[])],{maxBuffer:16*1024*1024});
      writeFileSync(ruta+"/"+n+".json",a);
    }
    const pares=cargar(ruta+"/flancos.json");
    console.log(k,"vecinas");
    localizar(ruta,pares,dir+"/vecinas");
    writeFileSync("trenes/"+k+".json",JSON.stringify({huella,pares,armado:cargar(ruta+"/armado.json")})+"\n");
  }
}
