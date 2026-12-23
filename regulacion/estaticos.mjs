import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {leerBanco} from "../trenes/archivo.mjs";
import {montar,ordenes} from "../hertz/banco.js";
import {variante} from "../diagnostico/servo.js";
import {calado,punto,limite} from "./convertidor.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const dir=(process.argv[2]??"datos")+"/tablas/";
mkdirSync(dir,{recursive:true});
const tabla=(n,filas)=>writeFileSync(dir+"5R55E_"+n+"_etapa_8.csv",filas.map(r=>r.join(",")).join("\n")+"\n");
const t=[["ensayo","ruedas","carga_pct","rpm","motor_Nm","bomba_Nm","saldo_Nm","turbina_Nm","TR","K_SI","disipacion_W","rpm_tope_al_par_max","origen"]];
function guardar(etiqueta,r){
 t.push([etiqueta,"fuera de la caja",100*r.carga,r.rpm,r.Tm,r.Tp,r.saldo,r.Tt,r.TR,r.K,r.perdidaW,limite(),"mapa genérico y motor estimado"]);
}
for(const f of [.25,.5,1])guardar("equilibrio",calado(f));
for(const rpm of [2557,3032])guardar("contraste Ford a régimen de manual",punto(rpm));
tabla("calado",t);
const e=[["modelo","senal","demanda","EPC_psi","EPCB_psi","linea_psi","elemento","psi_neta_pilotos","F_N","Cpos_Nm","Cneg_Nm","origen"]];
for(const orden of ordenes){
  const a=montar(d,orden,{modo:"hertz",...variante()});
  for(const valor of [0,.32,.52,1]){
    a.aplicarEPC(valor);
    const p=a.s.periferia.presiones;
    for(const [id,c] of Object.entries(a.caps))
      e.push([a.origen,orden,valor,p.EPC,p.EPCB,p.LINEA,id,c.psi,c.F,c.pos,c.neg,"equilibrio estimado del grafo"]);
  }
}
tabla("presiones",e);
console.table(t.slice(1).map(r=>r.slice(2,-1)));
