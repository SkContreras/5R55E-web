// Postproceso. Las magnitudes de catálogo nunca entran a los ensayos.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {leerBanco} from "../trenes/archivo.mjs";
import {ordenes} from "./banco.js";
import {calcularRuedas,demanda,referencia,ideal,estimado} from "./contacto.js";
import {limites,equilibrio} from "./mapa.js";
import {parMotor} from "../regimen/motor.js";
const raiz=process.argv[2]??"datos";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const nombres=["D1","D2","D3","D4","D5","R"],ford=[2.47,1.86,1.47,1,.75,-2.10];
const elem={fwd:"avance",direct:"directa",coast:"retención",int:"banda INT",od:"banda OD",low:"banda baja/R",ofree:"273",bfree:"385"};
const leer=dir=>readdirSync(raiz+"/"+dir).filter(f=>f.endsWith(".json")).sort().map(f=>({
  ...JSON.parse(readFileSync(raiz+"/"+dir+"/"+f,"utf8")),archivo:dir+"/"+f.slice(0,-5)}));
const lote=leer("lote"),barrido=leer("barrido");
const etapa=lote[0]?.etapa??5;
const diametroOD=etapa>=6?(await import("../evidencia/bandas.js")).referencia6.diametroOD:null;
for(const r of [...lote,...barrido]){
  assert.equal(r.etapa??5,etapa,"Etapas mezcladas");
  if(etapa===7)assert.equal(r.version,"7");
  if(etapa>=6&&r.modo==="hertz"){
    assert.equal(r.diametroOD,diametroOD);
    assert.equal(2*r.ruedas.ofree.ri,diametroOD);
  }
}
const caso=(a,orden,modo,p,inv=false)=>a.find(r=>r.orden===orden&&r.modo===modo&&r.cargaMotor===p/100&&r.invertirINT===inv);
const dir=raiz+"/tablas";mkdirSync(dir,{recursive:true});
function csv(nombre,filas){
  const keys=Object.keys(filas[0]);
  const campo=x=>x==null?"":typeof x==="string"&&/[,"\n]/.test(x)?'"'+x.replaceAll('"','""')+'"':String(x);
  assert.ok(filas.every(f=>Object.keys(f).join()===keys.join()),nombre);
  writeFileSync(dir+"/5R55E_"+nombre+"_etapa_"+etapa+".csv",[keys.join(","),...filas.map(f=>keys.map(k=>campo(f[k])).join(","))].join("\n")+"\n");
  console.log(nombre,filas.length);
}
function titulo(r){
  return {modelo:r.origen,senal:r.orden,ensayo:nombres[ordenes.indexOf(r.orden)],
    carga_pct:100*r.cargaMotor,INT:etapa>=6?(r.invertirINT?"control anterior":"montaje 6"):(r.invertirINT?"hipótesis invertida":"base"),alfa_i_grados:r.alfa,mu_ruedas:r.mu};
}
const resultados=[],mapa=[],int=[],energia=[],curva=[],ruedas=[],grilla=[],angulos=[];
const bandas=[];
const validar=process.argv.includes("--parcial")===false;
for(const modo of ["hertz","ideal"])for(const p of [25,50,100])for(const inv of [false,true])for(const o of inv?["D1100"]:ordenes){
  const r=caso(lote,o,modo,p,inv);
  if(!r){if(validar)throw Error("Falta "+[modo,p,inv,o]);continue;}
  const {fin:f,primera:v,A}=r,t=titulo(r),m=limites(d,r.caps),b=ford[ordenes.indexOf(o)],stall=equilibrio(p/100,0);
  resultados.push({...t,estado:v?"válida":r.motivo,ms_valida:v?.ms,relacion_valida:v?.relacion,
    referencia_Ford:Math.abs(b),desvio_pct:v?100*(v.relacion/b-1):null,variacion_pct:v?100*v.variacion:null,
    fin_s:f.t,rpm_motor:f.rpm,wt_rad_s:f.wt,ws_rad_s:f.ws,cociente_final_sin_filtrar:f.cociente,
    Tt_pico_Nm:A.maxTt,Tt_fin_Nm:f.Tt,Tm_fin_Nm:f.Tm,razon_convertidor:f.s,
    patina_fin:f.patinan.map(k=>elem[k]).join("+"),antes_100ms_con_deslizamiento:Object.keys(r.cien).filter(k=>r.cien[k].patina>0).map(k=>elem[k]).join("+"),
    rueda273_fin:f.ruedas.ofree.estado,rueda385_fin:f.ruedas.bfree.estado,
    ms_273_patina:r.resumen.ofree.patina*1000,ms_385_patina:r.resumen.bfree.patina*1000,
    J_273:r.resumen.ofree.Q,J_385:r.resumen.bfree.Q,J_INT:r.resumen.int.Q,J_baja:r.resumen.low.Q,
    techo_entrada_Nm:m.primero.entradaMax,limitante_estatico:elem[m.primero.id],
    residuo_max_J:A.peorBalance,residuo_total_max_J:A.peorTotal,fuente:r.archivo});
  for(const x of m.filas){
    const z=r.resumen[x.id],F=Math.abs(x.factor);
    mapa.push({...t,elemento:elem[x.id],funcion:x.estado,par_por_Nm_turbina:x.factor,
      C_positiva_Nm:x.capPos,C_negativa_Nm:x.capNeg,C_sentido_Nm:x.C,Tt_max_Nm:x.entradaMax,
      Tt_max_conjunto_Nm:m.primero.entradaMax,cuello_estatico:elem[m.primero.id],
      demanda_estatica_con_Tt_pico_Nm:F*A.maxTt,reaccion_pico_medida_Nm:z.pico,patina_ms:z.patina*1000,
      calor_J:z.Q,Tt_pico_sim_Nm:A.maxTt,Tt_equilibrio_s0_Nm:stall.Tt,margen_Tt_pico_Nm:x.entradaMax==null?null:x.entradaMax-A.maxTt,
      margen_Tt_s0_Nm:x.entradaMax==null?null:x.entradaMax-stall.Tt,margen_Tt_fin_Nm:x.entradaMax==null?null:x.entradaMax-f.Tt});
    if(!inv&&x.entradaMax!=null)for(const s of [0,.1,.2,.3,.4,.5,.6,.7,.8,.87,.9,.92,.94,.96,.97,.98,.99]){
      const e=equilibrio(p/100,s);
      curva.push({...t,elemento:elem[x.id],s,estado:e?"equilibrio":"sobre 5250 rpm",rpm:eq(e,"rpm"),
        WOT_Nm:e?parMotor(e.rpm):null,Tm_Nm:eq(e,"Tm"),Tp_Nm:eq(e,"Tp"),multiplicacion:eq(e,"TR"),Tt_Nm:eq(e,"Tt"),
        Tt_max_Nm:x.entradaMax,Tmotor_equilibrio_max_Nm:e?x.entradaMax/e.TR:null,
        margen_turbina_Nm:e?x.entradaMax-e.Tt:null,margen_motor_Nm:e?x.entradaMax/e.TR-e.Tm:null});
    }
  }
  if(etapa>=6){
    for(const [id,g] of Object.entries(d.mandos.bandas)){
      if(id==="od")continue;
      const x=m.filas.find(z=>z.id===id);
      const c=r.caps[id],pasos=id==="low"?2:1,signo=id==="low"||inv?-1:1;
      const traccion=c.F*(id==="int"?117/58:1),radio=g.r/1000,mu=0.10;
      const previsto=traccion*radio*Math.expm1(mu*g.arco*pasos);
      const debil=-traccion*radio*Math.expm1(-mu*g.arco*pasos);
      assert.ok(Math.abs(c.pos-(signo>0?previsto:debil))<1e-9);
      assert.ok(Math.abs(c.neg-(signo>0?debil:previsto))<1e-9);
      if(!x.factor)continue;
      const k=Math.abs(x.factor);
      bandas.push({...t,elemento:elem[id],tambor:g.tambor,pasos_en_serie:pasos,signo_fuerte:signo,
        geometria:"estimado",origen_F:"medido en el banco",psi:c.psi,F_servo_N:c.F,F_aplicacion_N:traccion,
        radio_mm:g.r,mu,arco_por_tramo_rad:g.arco,arco_total_rad:g.arco*pasos,C_pos_Nm:c.pos,C_neg_Nm:c.neg,
        C_activa_Nm:x.C,Tt_max_Nm:x.entradaMax,factor_estatico:k,Tt_pico_Nm:A.maxTt,Tt_fin_Nm:f.Tt,
        requerida_pico_Nm:k*A.maxTt,requerida_fin_Nm:k*f.Tt,margen_fin_Nm:x.C-k*f.Tt,
        reaccion_fin_Nm:f.par[id]??0,w_rel_fin_rad_s:f.velocidades[id]??0,
        calor_J:r.resumen[id].Q,patinaje_ms:1000*r.resumen[id].patina,
        ms_valida:v?.ms,relacion_valida:v?.relacion,fuente:r.archivo});
    }
  }
  if(o==="D1100"){
    const base=caso(lote,o,modo,p,false),c0=base.caps.int.pos,c1=base.caps.int.neg,k=m.filas.find(x=>x.id==="int").factor;
    for(const [punto,y] of [["pico",r.maximo],["fin",f]]){
      int.push({...t,lectura:punto,t_fin_paso_s:y.t,Tt_Nm:y.Tt,factor:k,requerido_estatico_Nm:y.Tt*k,
        INT_efectivo_Nm:y.par.int,limite_base_Nm:c0,limite_invertido_Nm:c1,margen_base_Nm:c0-y.Tt*k,
        margen_invertido_Nm:c1-y.Tt*k,vel_tambor_rad_s:y.velocidades.int??0,psi:r.caps.int.psi,servo_N:r.caps.int.F,
        ms_patinaje_INT:r.resumen.int.patina*1000,calor_INT_J:r.resumen.int.Q,ms_patinaje_273:r.resumen.ofree.patina*1000,
        ms_valida:v?.ms,relacion_valida:v?.relacion});
    }
  }
}
if(bandas.length)csv("bandas",bandas);
function eq(e,k){return e?.[k]??null;}
for(const r of [...lote,...barrido]){
  const a=r.A;
  energia.push({...titulo(r),fuente:r.archivo,t_s:a.t,segmentos:a.pasos,impactos:a.impactos,
    Tt_pico_Nm:a.maxTt,cin_J:a.energia,calor_J:a.calor,choques_J:a.choques,Wneta_J:a.W,
    saldo_J:a.saldo,residuo_J:a.residuo,max_abs_J:a.peorBalance,motor_J:a.motorJ,fluido_J:a.disipacionFluido,
    exterior_J:a.externo,total_J:a.total,max_abs_total_J:a.peorTotal,umbral_J:1e-6});
  if(r.modo==="hertz")for(const id of ["ofree","bfree"]){
    const g=r.ruedas[id],z=r.resumen[id],u=demanda(g,z.pico);
    ruedas.push({...titulo(r),rueda:g.i,n:g.n,L_mm:g.L,Ri_mm:g.ri,Re_mm:g.re,curv_i_mm:g.radioI,curv_e_mm:g.radioE,
      alfa_e_grados:g.alfaE,mu_min_exclusivo:g.muMin,acuna:g.acuna,brazo_mm:g.brazo,Eeq_MPa:g.interna.E,
      Ri_eq_mm:g.interna.radio,Re_eq_mm:g.externa.radio,p_adm_MPa:g.interna.p,qi_N_mm:g.interna.q,qe_N_mm:g.externa.q,
      Ni_adm_N:g.interna.N,Ne_adm_N:g.externa.N,Ci_Nm:g.Ci,Ce_Nm:g.Ce,C_efectiva_Nm:g.capacidad,
      M_pico_Nm:z.pico,pi_pico_MPa:u.pi,pe_pico_MPa:u.pe,ms_patina:z.patina*1000,ms_sin_cuna:z.sinCuna*1000,ms_libre:z.libre*1000,
      calor_libre_J:z.Qlibre,calor_total_J:z.Q,fuente:r.archivo});
  }
}
function angMinimo(m,id){
  if(m===0)return 0;
  // Resolver la frontera de presión. La condición de fricción va por separado.
  let lo=0,hi=8;
  if(calcularRuedas(d,{alfa:hi,diametroOD})[id].limite<m)return null;
  for(let j=0;j<48;j++){
    const alfa=(lo+hi)/2;
    if(calcularRuedas(d,{alfa,diametroOD})[id].limite>=m)hi=alfa;else lo=alfa;
  }
  return hi;
}
for(const o of ["D1000","D1010"])for(const p of [25,50,100]){
  const a=caso(lote,o,"ideal",p),est=caso(lote,o,"hertz",p);
  if(!a||!est)continue;
  const k=limites(d,est.caps).filas;
  for(const [etiqueta,metodo,par] of [
    ["pico de reacción durante el arranque",ideal,id=>a.resumen[id].pico],
    ["reacción al validar",ideal,id=>Math.abs(a.fin.par[id]??0)],
    ["equilibrio del convertidor detenido en turbina","equilibrio analítico",id=>Math.abs(k.find(z=>z.id===id).factor)*equilibrio(p/100,0).Tt]
  ]){
    const m273=par("ofree"),m385=par("bfree"),x=angMinimo(m273,"ofree"),y=angMinimo(m385,"bfree");
    const fwd=k.find(a=>a.id==="fwd");
    angulos.push({modelo:estimado,demanda_de:metodo,senal:o,carga_pct:p,condicion:etiqueta,M273_Nm:m273,M385_Nm:m385,
      alfa273_min_grados:x,alfa385_min_grados:y,alfa_comun_min_grados:Math.max(x,y),
      verificacion_avance_s0:metodo==="equilibrio analítico"?equilibrio(p/100,0).Tt<=fwd.entradaMax:null});
  }
}
if(validar){
  assert.equal(lote.length,42);assert.equal(barrido.length,60);
  for(let i=4;i<=32;i++)for(let j=80;j<=120;j++){
    const alfa=i/4,mu=j/1000,g=calcularRuedas(d,{alfa,mu,diametroOD});
    const fila={modelo:estimado,carga_pct:100,alfa_grados:alfa,mu,mu_min_exclusivo:g.ofree.muMin,
      alfa_superior_exclusivo:Math.atan(mu)*180/Math.PI,C273_Nm:g.ofree.capacidad,C385_Nm:g.bfree.capacidad,acuna:g.ofree.acuna};
    for(const o of ["D1000","D1010"]){
      const r=representante(o,alfa,g.ofree.acuna);
      for(const id of ["ofree","bfree"])assert.equal(g[id].capacidad,r.ruedas[id].capacidad);
      const w=o==="D1000"?"D1":"D2";
      fila[w+"_valida_100ms"]=!!r.primera;fila[w+"_ms"]=r.primera?.ms;
      fila[w+"_relacion"]=r.primera?.relacion;fila[w+"_ms_patina273"]=r.resumen.ofree.patina*1000;
      fila[w+"_ms_patina385"]=r.resumen.bfree.patina*1000;fila[w+"_traza"]=r.archivo;
    }
    grilla.push(fila);
  }
  csv("barrido",grilla);
  csv("frontera",barrido.map(r=>({...titulo(r),acuna:r.ruedas.ofree.acuna,ms_valida:r.primera?.ms,
    relacion_valida:r.primera?.relacion,ms_patina273:r.resumen.ofree.patina*1000,ms_patina385:r.resumen.bfree.patina*1000,fin_s:r.fin.t,final:r.motivo,archivo:r.archivo})));
}
function representante(o,alfa,bloquea){
  if(bloquea&&alfa===referencia.alfa)return caso(lote,o,"hertz",100);
  return barrido.find(r=>r.orden===o&&r.alfa===(bloquea?alfa:7));
}
for(const [k,v] of Object.entries({resultados,mapa,INT:int,energia,convertidor:curva,ruedas,angulos}))csv(k,v);
