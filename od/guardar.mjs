import { readFileSync, writeFileSync } from "node:fs";
export function guardar(dir,{huella},masas,pares) {
  const json = nombre => JSON.parse(readFileSync(dir + "/" + nombre + ".json"));
  const datos = { huella, masas, armado: json("armado"), pares };
  writeFileSync("od/mapa.json",JSON.stringify(datos)+"\n");
}
