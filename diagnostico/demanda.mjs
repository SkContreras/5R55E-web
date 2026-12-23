// Sólo análisis posterior. Los pares de impacto están en N·m·s y se
// reportan por separado. El promedio filtra los picos de los segmentos.
import assert from "node:assert/strict";
import {readdirSync,readFileSync,createReadStream,writeFileSync,mkdirSync} from "node:fs";
import {createGunzip} from "node:zlib";
import {createInterface} from "node:readline";
import {demanda} from "../hertz/contacto.js";
import {maxMedia} from "./ventana.js";
const dir=process.argv[2]??"datos7";
const etiqueta={D1100:"D3",D0000:"D4",R1000:"R"};
const resumen=[],muestras=[];
for(const o of Object.keys(etiqueta)){
  const referencias=[];
  for(const ruta of ["lote","mixto/lote"]){
    for(const f of readdirSync(dir+"/"+ruta).sort()){
      if(f.startsWith(o+"_")&&f.endsWith(".json")&&f.includes("_100_base_"))referencias.push(ruta+"/"+f.slice(0,-5));
    }
  }
  assert.equal(referencias.length,3);
  const casos=referencias.map(f=>JSON.parse(readFileSync(dir+"/"+f+".json","utf8")));
  const ref=casos.find(x=>x.modo==="hertz"),g=ref.ruedas.ofree;
  for(const [j,r] of casos.entries()){
    assert.equal(r.version,"7");assert.equal(r.orden,o);assert.deepEqual(r.mando,ref.mando);
    for(const k of Object.keys(ref.caps))if(!["ofree","bfree"].includes(k))assert.deepEqual(r.caps[k],ref.caps[k]);
    if(r.modo==="mixto"){
      assert.equal(r.caps.ofree.pos,null);assert.deepEqual(r.caps.bfree,ref.caps.bfree);
    }
    const nombre=referencias[j],tramos=[];
    const lector=createInterface({input:createReadStream(dir+"/"+nombre+".csv.gz").pipe(createGunzip()),crlfDelay:Infinity});
    let ini=null,fin=null,exceso=0,Tmax=0,hMax=0,subTope=0,Qsub=0,libre=0,Q=0,ts=0,cuenta=0;
    for await(const linea of lector){
      if(!cuenta++){assert.ok(linea.startsWith("modelo,"));continue;}
      const a=linea.split(","),t=+a[6],h=+a[7],M=Math.abs(+a[16]);
      tramos.push({t,M});
      if(M>Tmax){Tmax=M;hMax=h;}
      if(M>g.capacidad+1e-7)exceso+=h;
      if(a[19]==="libre")libre+=+a[18];
      if(a[19]==="patina"){
        ini??=t-h;fin=t;Q+=+a[18];ts+=h;
        assert.equal(r.modo,"hertz");assert.ok(M<=g.capacidad+1e-7);
        // Durante el cierre simultáneo de huecos el contacto se puede
        // detener dentro de un micropaso con reacción inferior al límite.
        // Se contabiliza su trabajo, sin borrarlo de la ventana ni del balance.
        if(M<g.capacidad-1e-7){subTope+=h;Qsub+=+a[18];}
      }
      // Submuestreo sólo para ilustración. Detección y medias usan todos los segmentos.
      if(Math.abs(t*100-Math.round(t*100))<1e-10||t===r.A.t)
        muestras.push([r.origen,etiqueta[o],t,+a[12],+a[13],+a[16],+a[17],a[19],+a[24],+a[30],a[14]]);
    }
    assert.equal(tramos.length,r.A.pasos);assert.equal(libre,0);
    assert.ok(Math.abs(ts-r.resumen.ofree.patina)<1e-7&&Math.abs(Q-r.resumen.ofree.Q)<1e-6);
    assert.ok(Math.abs(Tmax-r.resumen.ofree.pico)<1e-7);
    const m=maxMedia(tramos),p=demanda(g,m.media),z=r.resumen;
    resumen.push({modelo:r.origen,ensayo:etiqueta[o],senal:o,carga_pct:r.cargaMotor*100,
      t_valida_ms:r.primera?.ms,relacion:r.primera?.relacion,capacidad_aplicada_273_Nm:r.caps.ofree.pos,
      referencia_estimada_273_Nm:g.capacidad,pico_segmento_Nm:Tmax,duracion_segmento_us:hMax*1e6,
      impulso_max_Nms:r.impulsos?.ofree,media_max_100ms_Nm:m.media,desde_s:m.inicio,hasta_s:m.fin,
      tiempo_sobre_referencia_ms:exceso*1000,proyeccion_estimada_p_interior_media_MPa:p.pi,
      proyeccion_estimada_p_exterior_media_MPa:p.pe,Tt_max_Nm:r.A.maxTt,Tt_fin_Nm:r.fin.Tt,
      primera_friccion_s:ini,ultima_friccion_s:fin,patina273_ms:ts*1000,Q273_J:Q,ms_273_patina_bajo_tope:subTope*1000,J_273_bajo_tope:Qsub,
      patinaINT_ms:z.int.patina*1000,QINT_J:z.int.Q,patinaLR_ms:z.low.patina*1000,QLR_J:z.low.Q,
      patina385_ms:z.bfree.patina*1000,Q385_J:z.bfree.Q,patina_avance_ms:z.fwd.patina*1000,
      patina_directa_ms:z.direct.patina*1000,residuo_J:r.A.peorBalance,residuo_total_J:r.A.peorTotal,traza:nombre});
    console.log(r.modo,etiqueta[o],Tmax,m.media,exceso,p.pi);
  }
}
mkdirSync(dir+"/tablas",{recursive:true});
const guardar=(tabla,filas)=>writeFileSync(dir+"/tablas/5R55E_"+tabla+"_etapa_7.csv",filas.map(a=>a.join(",")).join("\n")+"\n");
guardar("demanda",[Object.keys(resumen[0]),...resumen.map(r=>Object.values(r))]);
guardar("muestras",[["modelo","ensayo","s","rpm","Tt_Nm","M273_Nm","dw273_rad_s","estado273","INT_Nm","baja_Nm","patinan"],...muestras]);
