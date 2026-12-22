import {leerBanco} from "../trenes/archivo.mjs";
import {createHash} from "node:crypto";

// Una fila por dentado de trabajo. La referencia se obtuvo del HTML de
// ddd87b4. No regenerar la referencia al reconstruir el banco.
export function perfiles(html){
  const datos=leerBanco(html);
  const huella=valor=>createHash("sha256").update(JSON.stringify(valor)).digest("hex");
  const filas=["tren,pieza,dientes,x_tren_mm,y_local_mm,z_local_mm,pendiente_montaje_rad_mm,sha256_perfil_ddd87b4,sha256_contactos_ddd87b4"];
  for(const k of ["o","f","b"]){
    const {partes,pares,x,mmPerUnit}=datos[k];
    for(const {id,centro,helice,mallas} of partes){
      const enlaces=pares.filter(e=>e.central===id||e.satelite===id);
      if(!enlaces.length)continue;
      const e=enlaces[0],z=e.central===id?e.z:e.zp;
      const {vertices,indices}=mallas[0];
      filas.push([k,id,z,x,centro[1],centro[2],helice,
        huella([mmPerUnit,x,centro,helice,vertices,indices]),huella(enlaces)].join(","));
    }
  }
  return filas.join("\n")+"\n";
}
