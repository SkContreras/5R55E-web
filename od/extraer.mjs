// Leer las piezas del mismo constructor que usa index.html. En Node solo
// se sustituye la escena WebGL y se desactiva la agrupación de materiales.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { mmPerUnit } from "../src/datos.js";
import { Vector3 } from "three";

export async function inventario() {
  const { outputFiles } = await build({
    entryPoints: ["src/modelo3d.js"], format: "esm", platform: "node", bundle: true, write: false,
    banner: { js: "const window = {rawShapes: []};" },
    plugins: [{
      name: "sin-webgl",
      setup(api) {
        api.onLoad({ filter: /[\\/]escena\.js$/ }, () => ({
          contents: `import {Group, MeshStandardMaterial, Vector3} from 'three';
          export const vec3=(...v)=>new Vector3(...v), modelRoot=new Group(),
            axes=[vec3(1,0,0),vec3(0,1,0),vec3(0,0,1)], [axisX,axisY]=axes,
            makeMaterial=(name)=>Object.assign(new MeshStandardMaterial(),{name});`,
        }));
      }
    }]
  });
  const { inventory } = await import("data:text/javascript;base64," + Buffer.from(outputFiles[0].contents).toString("base64"));
  return inventory;
}

export async function extraer(dir) {
  const inventory=await inventario();
  const od = inventory.filter(p => p.train?.key === "o");
  if (od.map(p=>p.number).join() !== "266,267,268,269,270,271") throw Error("Revisar el inventario OD");
  return extraerGrupo(dir,od);
}

export function extraerGrupo(dir,od) {
  const bloques = [], partes = [];
  const v = new Vector3();
  for (const p of od) {
    const id = Number(p.number);
    const centro = p.b.clone().sub(od[0].b).multiplyScalar(mmPerUnit).toArray();
    const ruta = Math.min(3.35, 0.891 + p.size.length() / 2) * mmPerUnit;
    const mallas = [];
    for (const mesh of p.r.children) {
      mesh.updateMatrix();
      const geo=mesh.geometry, pos=geo.attributes.position;
      const n=geo.index?.count ?? pos.count;
      const raw=new Float32Array(n*3);
      for (let k=0;k<n;k++) {
        v.fromBufferAttribute(pos,geo.index ? geo.index.getX(k) : k).applyMatrix4(mesh.matrix);
        v.toArray(raw,3*k);
      }
      const bytes=Buffer.from(raw.buffer);
      bloques.push(Buffer.from(new Float64Array([id,mallas.length,n/3,...centro,ruta,...p.dir.toArray()]).buffer),bytes);
      // Índices sin soldar por tolerancia. Se conservan las coordenadas Float32.
      const indices=[], puntos=[], tabla=new Map();
      for(let k=0;k<n;k++){
        const x=3*k, key=raw.subarray(x,x+3).join();
        if(!tabla.has(key)){tabla.set(key,puntos.length/3); puntos.push(raw[x],raw[x+1],raw[x+2]);}
        indices.push(tabla.get(key));
      }
      if (tabla.size>65535) throw Error("Índice de malla");
      mallas.push({ od:mesh.userData.od, porta:mesh.userData.porta, cuerpo:mesh.userData.cuerpo, material:mesh.material.name, vertices:Buffer.from(new Float32Array(puntos).buffer).toString("base64"),
        indices:Buffer.from(new Uint16Array(indices).buffer).toString("base64") });
    }
    partes.push({id,centro,mallas,helice:p.helice/mmPerUnit || 0});
  }
  const bin=Buffer.concat(bloques);
  writeFileSync(dir+"/od.bin",bin);
  return { partes, mmPerUnit, huella: createHash("sha256").update(bin).digest("hex") };
}
