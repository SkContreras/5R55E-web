// Verificación independiente de la carrera de cada paquete. Usa las
// mallas publicadas en el banco, sin sustituir el dentado por cilindros.
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {inspector} from "./medicion.mjs";
import {banco} from "./mecanica.js";
import {ensayo} from "../src/ordenes.js";
const d=JSON.parse(readFileSync("trenes.html","utf8").split('id="modelo">')[1].split("</script>")[0]);
const dir=mkdtempSync(join(tmpdir(),"cierre-"));
try{
  execFileSync("g++",["-O3","-std=c++17","trenes/inspector.cpp","-o",dir+"/inspector"]);
  const {o,f,b,ejes,mandos:g}=d;
  const m=inspector(dir,{o,f,b,ejes:{...ejes,partes:[...ejes.partes,...g.partes]}});
  const pares=[];
  for(const [id,p] of Object.entries(g.paquetes)){
    const vector={coast:"M1",direct:"D4",fwd:"D2"}[id];
    const {poses,elementos}=banco(d,{mando:ensayo(vector)}).periferia;
    if(!elementos[id].fuerza)throw Error("El paquete no está aplicado "+id);
    const i=p.piston,l=p.plato;
    const accion=[i,...p.ondulado?[334]:[],...p.discos.map(d=>d.i),l,l-1];
    const ids=[...accion,i+1,i+2,p.cubo,p.tambor,p.resortes[0]-1,l+p.discos.length+1];
    for(const [j,a] of ids.entries())for(const b of ids.slice(j+1)){
      const dx=(poses[a]?.dx??0)-(poses[b]?.dx??0);
      const cara=accion.includes(a)&&accion.indexOf(b)===accion.indexOf(a)+1;
      if(!dx&&!cara)continue;
      pares.push({id,a,b,dx,cara});
    }
  }
  // Las posiciones axiales relativas son monótonas durante el cierre:
  // un tramo sin movimiento, un tramo lineal y otro a distancia fija.
  // La distancia entre caras en contacto se informa aun si es submicrométrica.
  const fotos=m.consultar(pares.map(({a,b,dx})=>"pose "+[a,b,0,dx,0,0,1].join(" ")));
  const independientes=pares.filter(r=>!r.cara&&r.dx!==0);
  const rutas=m.consultar(independientes.map(({a,b,dx})=>"ruta "+[a,b,0,0,0,dx,0,0,0].join(" ")));
  independientes.forEach((r,i)=>r.barrido=["libre","cruce","indeterminado"][+rutas[i][0]]);
  const filas=["grupo,a,b,cambio_relativo_mm,cara_axial,cruce_al_cierre,distancia_al_cierre_mm,barrido"];
  for(const [j,{id,a,b,dx,cara,barrido}] of pares.entries()){
    filas.push([id,a,b,dx,+cara,...fotos[j],barrido??"contacto previsto"].join(","));
  }
  writeFileSync("docs/friccion-cierre.csv",filas.join("\n")+"\n");
  console.log("Pares",pares.length,"Cruces en el extremo",fotos.filter(r=>+r[0]).length,
    "Barridos sin certificar",rutas.filter(r=>+r[0]).length);
}finally{rmSync(dir,{recursive:true,force:true});}
