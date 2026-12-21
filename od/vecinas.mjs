import { execFileSync } from "node:child_process";
import { mmPerUnit } from "../src/datos.js";
export function localizar(dir, pares, ejecutable=dir+"/vecinas") {
  let input="";
  for(const {central:g,satelite:p,z,muestras:m} of pares) {
    const du=2*Math.PI/z/(m.length-1);
    for(let i=1;i<m.length;i++) {
      const a=m[i-1],b=m[i];
      input += [g,p,du*(i-.5),du,(a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],b[1]-a[1]].join(" ")+"\n";
    }
  }
  const lista=execFileSync(ejecutable,[dir+"/od.bin",String(mmPerUnit)],{input,encoding:"utf8",maxBuffer:32*1024*1024}).trim().split("\n").map(x=>JSON.parse(x));
  let i=0;
  for (const a of pares) a.caras=Array.from({length:a.muestras.length-1},()=>[lista[i++],lista[i++]]);
  if(i!==lista.length||lista.some(x=>!x.length))throw Error("Faltan caras candidatas");
}
