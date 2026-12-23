// Se omiten únicamente las mallas gráficas y las tablas de muestreo
// que el contacto por evolvente ya no utiliza.
import {leerBanco} from "../trenes/archivo.mjs";
import {readFileSync} from "node:fs";
export function datos(){
  const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
  for(const v of [d.o,d.f,d.b,d.ejes,d.mandos]){
    for(const p of v.partes)delete p.mallas;
    for(const p of v.pares??[]){delete p.muestras;delete p.caras;}
    delete v.armado;
  }
  delete d.rutas;delete d.etapas;
  return d;
}
