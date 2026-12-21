// Registro temporal adicional de los montajes con apoyo trasero, sin modificar ni
// reemplazar las ventanas de comparación de trenes-ensayos.csv.
import {banco,dt} from "../trenes/mecanica.js";
import {writeFileSync} from "node:fs";
export function traza(datos,archivo="transitorio",fijar){

  const puentes=datos.enlaces.filter(e=>e.tipo==="sin bloqueo").map(e=>e.a+"-"+e.b);
  const s=banco(datos,{puentes,fijar});
  const tomas=new Map(),filas=["paso,ms,rad_267,rad_228,rad_s_267,rad_s_228,contactos,trabajo_J,energia_J"];
  const q=[];
  for(let j=0;j<=4000;j++){
    if(j)s.avanzar();
    let nuevo=false;
    const activos=[];
    for(const f of s.contactos)if(f.impulso>0){
      activos.push(f.a+"-"+f.z);
      if(f.tipo==="estría"&&!tomas.has(f.a)){
        tomas.set(f.a,j*dt*1000);
        nuevo=true;
      }
    }
    if(j%20===0||nuevo)filas.push([j,j*(dt*1000),s.q[267],s.q[228],s.w[267],s.w[228],activos.join(" "),s.trabajo,s.energia].join(","));
    if(j%1000===0)q.push([s.q[267],s.q[228]]);
  }
  writeFileSync("docs/trenes-"+archivo+".csv",filas.join("\n")+"\n");
  console.log("Primer impulso de cada estría (ms)",tomas);
  console.log("Intervalos de 50 ms",q.slice(1).map(([x,y],i)=>y===q[i][1]?null:(x-q[i][0])/(y-q[i][1])));
}
