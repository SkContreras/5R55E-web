// Comparación exclusivamente posterior a la integración.
import {readFileSync,writeFileSync,readdirSync} from "node:fs";
const base=process.argv[2]??"datos";
const ref={"1000":["D1",2.47],"1010":["D2",1.86],"1100":["D3",1.47]};
const leer=p=>JSON.parse(readFileSync(p,"utf8"));
const corridas=d=>readdirSync(base+"/"+d).filter(f=>f.endsWith(".json")).map(f=>leer(base+"/"+d+"/"+f));
function guardar(nombre,objetos){
  const titulos=Object.keys(objetos[0]),tabla=[titulos,...objetos.map(o=>titulos.map(k=>o[k]))];
  writeFileSync(base+"/"+nombre+".csv",tabla.map(f=>f.map(x=>x==null?"":String(x)).join(",")).join("\n")+"\n");
}
const id={ofree:"273",bfree:"385",int:"banda INT",od:"banda OD",fwd:"avance"};
const orden=["control","ancho","acotada","condicional"];
const casos=corridas("ensayos").sort((a,b)=>orden.indexOf(a.modo)-orden.indexOf(b.modo)||
  a.angulo-b.angulo||a.holgura-b.holgura||a.bits-b.bits);
const etiquetas={control:"base 3 + contacto 4",ancho:"ancho 273 + pista 385",acotada:"dos apoyos + 50 N/mm",condicional:"dos apoyos sin tope estructural"};
const tabla=[],esfuerzos=[];
for(const r of casos){
  const [ensayo,ford]=ref[r.bits],{fin,primera,A}=r;
  const inicio={ensayo,SSA_SSB_SSC_SSD:r.bits,escenario:r.modo,angulo_i_grados:r.angulo,juego:r.holgura};
  const dato={...inicio,Ford:ford,estado:primera?"valida en escenario":"sin relacion valida",
    valida_ms:primera?.ms,relacion_valida:primera?.relacion,desvio_pct:primera?100*(primera.relacion/ford-1):null,
    variacion_pct:primera?100*primera.variacion:null,causa_fin:r.motivo,fin_ms:A.t*1000,motor_rpm:fin.rpm,
    turbina_rad_s:fin.wt,salida_rad_s:fin.ws,cociente_final:fin.cociente,patinan_fin:fin.patinan.map(k=>id[k]??k).join(" + "),
    par_turbina_Nm:fin.Tt,INT_Nm:fin.par.int??0,INT_calor_100ms_J:r.cien.int.calor,INT_calor_total_J:r.resumen.int.calor,
    saldo_J:A.saldo,residuo_J:A.residuo,dependencias:etiquetas[r.modo]+" + motor + mapa + carretera + hidráulica + geometría"};
  for(const k of ["ofree","bfree"]){
    const g=r.ruedas[k],z=fin.ruedas[k],a=r.resumen[k],c=r.cien[k];
    for(const [j,x] of Object.entries({estado:z.estado,C_Nm:a.positivo,fin_Nm:z.M,pico_Nm:a.pico,
      libre_ms_100ms:1000*c.libre,sostiene_ms_100ms:1000*c.sostiene,patina_ms_100ms:1000*c.patina,
      libre_J_100ms:c.libreJ,calor_J_100ms:c.calor,calor_total_J:a.calor}))dato["r"+id[k]+"_"+j]=x;
    if(["condicional","acotada"].includes(r.modo))for(const l of g.extremos){
      if(r.angulo&&r.angulo!==l.alfaInterior)continue;
      const e=a.reparto.find(y=>y.grados===l.alfaInterior);
      esfuerzos.push({...inicio,rueda:g.i,levas:g.n,radio_i_mm:g.ri,radio_e_estimado_mm:g.re,ancho_mm:g.L,
        hipotesis_i_grados:l.alfaInterior,hipotesis_e_grados:l.alfaExterior,brazo_mm:l.brazo,mu_min:l.muMin,
        C_Nm:a.positivo,par_pico_Nm:a.pico,instante_pico_ms:a.picoMs,impulso_max_Nms:g.maxImpulso??0,
        normal_int_pico_N:e.Ni,normal_ext_pico_N:e.Ne,q_pico_N_mm:e.qMayor,par_final_Nm:z.M,
        q_final_N_mm:a.pico?e.qMayor*Math.abs(z.M)/a.pico:0,q_min_friccion_final_N_mm:Math.abs(z.M)*1000/(.10*g.n*g.ri*g.L),
        origen:"medido en modelo con hipotesis de apoyo uniforme y angulo estimado"});
    }
  }
  tabla.push(dato);
}
guardar("5R55E_relaciones_etapa_4",tabla);guardar("5R55E_levas_etapa_4",esfuerzos);
const ant=leer(new URL("./referencia.json",import.meta.url));
const energia=corridas("energia").sort((a,b)=>orden.indexOf(a.modo)-orden.indexOf(b.modo)||b.h-a.h).map(r=>{
  const a=r.A,b=r.modo==="control"?ant.find(z=>z.h_ms===r.h*1000):null;
  return {ensayo:"D2",escenario:r.modo,carretera:r.entorno.rodadura?"si":"no",h_ms:r.h*1000,t_s:a.t,
    saldo_etapa3_J:b?.extra,discreta_etapa3_J:b?.discreta,trabajo_neto_J:a.W,cinetica_J:a.energia,calor_friccion_J:a.calor,
    saldo_etapa4_J:a.saldo,choques_J:a.choques,dientes_J:a.porTipo.diente,estrias_J:a.porTipo["estría"],cunas_J:a.porTipo["cuña"],
    residuo_J:a.residuo,residuo_abs_max_J:a.peorBalance,residuo_con_motor_J:a.total,residuo_con_motor_abs_max_J:a.peorTotal,
    perdida_fluido_J:a.disipacionFluido,trabajo_motor_J:a.motorJ,trabajo_resistencia_J:a.externo,trabajo_turbina_J:a.turbinaJ,
    penetracion_min_rad:a.minGap,trabajo_normal_abs_J:a.normalAbsoluto,choques:a.impactos,segmentos:a.pasos,
    dependencias:etiquetas[r.modo]+" + motor + mapa + carga + hidro + paso"};
});
guardar("5R55E_energia_etapa_4",energia);
