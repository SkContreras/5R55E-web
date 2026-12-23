// Contraste de pasos en el mismo instante físico. También incluye el último
// punto de cada corrida, cuya duración sí depende del paso y método.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {motorFord} from "../regimen/motor.js";
import {toleranciaEnergia} from "./ventana.js";
const dir=process.argv[2];
if(!dir)throw Error("Indicar directorio con base y rep");
const series=[];
for(const [carpeta,metodo] of [["base","original"],["rep","secante"]]){
  for(const n of [1,2,4]){
    const seq=readFileSync(join(dir,carpeta,n+".jsonl"),"utf8").trim().split("\n").map(l=>JSON.parse(l));
    for(const x of seq){
      assert.equal(x.metodo,metodo);assert.equal(x.h_ms,.05/n);
      assert.ok([x.W,x.E,x.Q,x.extra,x.pico,x.maxPaso,x.discreta,x.total,x.extrema,x.rpm].every(Number.isFinite));
      assert.ok(Math.abs(x.extra-(x.E+x.Q-x.W))<toleranciaEnergia);
      assert.ok(Math.abs(x.trabajo["fricción"]+x.Q)<toleranciaEnergia);
      assert.ok(Math.abs(x.trabajo.diente+x.trabajo["estría"]-x.discreta+x.total-x.extra)<toleranciaEnergia);
      assert.ok(Math.abs(x.total)<toleranciaEnergia&&x.extrema<toleranciaEnergia);
      if(metodo==="secante"){
        assert.ok(x.pico<=toleranciaEnergia,"Exceso transitorio de energía");
        assert.ok(x.maxPaso<=toleranciaEnergia,"Impulso dental no pasivo");
      }
    }
    assert.ok(seq.at(-1).rpm>motorFord.nominalRPM,"Falta completar el ensayo "+metodo+" / "+n);
    series.push(seq);
  }
}
const ms=Math.max(...series[0].map(x=>x.tiempo_ms).filter(t=>series.every(s=>s.some(p=>p.tiempo_ms===t))));
assert.ok(Number.isFinite(ms)&&ms>0);
const comunes=series.map(seq=>seq.find(x=>x.tiempo_ms===ms));
const finales=series.map(seq=>seq.at(-1));
const cabecera=["punto","metodo","h_ms","tiempo_ms","pasos","subdivisiones","rpm_motor","trabajo_externo_J","cinetica_J","calor_J",
  "trabajo_dientes_J","trabajo_estrias_J","perdida_discreta_J","saldo_J","saldo_pct","pico_saldo_J","pico_dental_paso_J","residuo_J","primer_exceso_ms"];
const tabla=[cabecera];
for(const [punto,filas] of [["comun",comunes],["fin",finales]])for(const x of filas)
  tabla.push([punto,x.metodo,x.h_ms,x.tiempo_ms,x.pasos,x.divisiones,x.rpm,x.W,x.E,x.Q,
    x.trabajo.diente,x.trabajo["estría"],x.discreta,x.extra,100*x.extra/x.W,x.pico,x.maxPaso,x.total,x.primero]);
writeFileSync(join(dir,"energia.csv"),tabla.map(r=>r.join(",")).join("\n")+"\n");
console.table(comunes.map(({metodo,h_ms,tiempo_ms,extra,trabajo,maxPaso})=>({metodo,h_ms,tiempo_ms,extra,dientes:trabajo.diente,maxPaso})));
