// Lectura pasiva. Estas evaluaciones nunca se usan como par motor o condición de cambio.
import {readFileSync,readdirSync,createReadStream,writeFileSync,mkdirSync} from "node:fs";
import {createGunzip} from "node:zlib";
import {createInterface} from "node:readline";
import assert from "node:assert/strict";
import {leerBanco} from "../trenes/archivo.mjs";
import {ordenes} from "../hertz/banco.js";
import {calcularRuedas} from "../hertz/contacto.js";
import {variante} from "../diagnostico/servo.js";
import {maxMedia} from "../diagnostico/ventana.js";
import {observarRelacion} from "../estacion/ventana.js";
import {proyeccion} from "./contacto.js";
const d=leerBanco(readFileSync(new URL("../trenes.html",import.meta.url),"utf8"));
const patron=calcularRuedas(d,variante()).ofree;
const raiz=(process.argv[2]??"datos")+"/",out=raiz+"tablas/";
mkdirSync(out,{recursive:true});
const leer=r=>JSON.parse(readFileSync(raiz+r+".json","utf8"));
const tabla=(n,filas)=>writeFileSync(out+"5R55E_"+n+"_etapa_8.csv",filas.map(r=>r.join(",")).join("\n")+"\n");
const pref=["traza","senal","ensayo","modelo","carga_pct"];
const campos=["Ni_N","Ne_N","pi_MPa","pe_MPa","ancho_i_mm","ancho_e_mm","local_i_um","local_e_um","leva_i_um","leva_e_um"];
const huellas=[[...pref,"alfa_i_grados","mu","Mmax_media100_Nm","inicio_s","fin_s",...campos,"ms_pi_mayor_4200","ms_pi_mayor_4600","pico_segmento_Nm",...campos.map(k=>"pico_"+k),"origen"]];
const resultados=[[...pref,"estado","valida_ms","turbina_salida","Ford_magnitud","desvio_pct","variacion_pct","ms_273_patina","J_273","ms_INT_patina","ms_LR_patina","Tt_max_Nm","segmentos","error_caja_J","error_total_J","procedencia"]];
const pulsos=[[...pref,"demanda_inicial","demanda_pulso","EPC_antes_psi","EPC_pulso_psi","linea_antes_psi","linea_pulso_psi","valida_original_ms","valida_pulso_ms","delta_ms","ms_273_original","ms_273_pulso","J_273_original","J_273_pulso","J_INT_original","J_INT_pulso","J_LR_original","J_LR_pulso","origen"]];
const datos=({i,e})=>[i.N,e.N,i.p,e.p,i.ancho,e.ancho,i.local,e.local,i.leva,e.leva];
const cerca=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,a+" vs "+b);
const nombres=["D1","D2","D3","D4","D5","R"],ford=[2.47,1.86,1.47,1,.75,2.10];
async function revisar(f){
  const r=leer(f),{A,orden,origen,cargaMotor,primera,modo,eventos}=r;
  const g=r.ruedas?.ofree??patron,k=ordenes.indexOf(orden),enc=[f,orden,nombres[k],origen,cargaMotor*100];
  assert.ok(k>=0);
  const serie=[];
  let alto=0,maximo=0,pico=0,t0=0,error=0,total=0,choques=0,carga=false,bajo=Infinity,sup=-Infinity,secs=0;
  const control=!!eventos,ventana=observarRelacion(r.h);
  const paso=t=>Math.round(t/r.h)*r.h===t?Math.round(t/r.h):t/r.h;
  let detectada=null;
  if(control){
    assert.equal(eventos.length,3);assert.deepEqual(eventos.map(e=>e.t),[0,.1,.2]);
    assert.deepEqual(eventos[0].caps,eventos[2].caps);
    assert.notEqual(eventos[1].presiones.LINEA,eventos[0].presiones.LINEA);
    assert.deepEqual(eventos[0].caps.ofree,eventos[1].caps.ofree);
    assert.deepEqual(eventos[0].caps.bfree,eventos[1].caps.bfree);
  }
  for await(const l of createInterface({input:createReadStream(raiz+f+".csv.gz").pipe(createGunzip()),crlfDelay:Infinity})){
    if(l.startsWith("modelo,"))continue;
    const v=l.split(","),t=+v[6],h=+v[7],M=Math.abs(+v[16]);
    assert.ok(t>t0&&h>0&&Number.isFinite(M));cerca(t-t0,h);
    serie.push({t,M});pico=Math.max(pico,M);
    const {i,e}=proyeccion(g,M);
    if(i.p>4200+1e-7)alto+=h;
    if(i.p>4600+1e-7)maximo+=h;
    if(v[19]==="libre"){assert.equal(M,0);assert.equal(i.local+e.local,0);}
    error=Math.max(error,Math.abs(+v[35]));total=Math.max(total,Math.abs(+v[36]));
    if(control){
      const a=eventos[t0>=.2?2:t0>=.1?1:0];
      const patina=!!v[14],transmite=+v[15]===1;
      if(+v[34]!==choques)ventana(paso(t0),+v[8],+v[9],patina,transmite,true);
      detectada=ventana(paso(t),+v[10],+v[11],patina,transmite).primera;
      assert.equal(v.length,43);assert.equal(v[0],origen);
      cerca(+v[37],a.demanda);cerca(+v[38],a.presiones.EPC);cerca(+v[39],a.presiones.LINEA);
      for(const [id,col] of [["ofree",16],["bfree",20],["int",24],["od",27],["fwd",28],["direct",29],["low",30]]){
        const c=a.caps[id],m=+v[col];
        if(c.pos!=null)assert.ok(m<=c.pos+1e-7&&m>=-c.neg-1e-7);
      }
      cerca(+v[31]+(+v[32])+(+v[34])-(+v[33]),+v[35],1e-8);
      if(primera&&t0>=A.t-.1-1e-12){
        assert.equal(v[14],"");carga||=+v[15]===1;secs+=h;
        const x=+v[8]/+v[9],y=+v[10]/+v[11];
        bajo=Math.min(bajo,x,y);sup=Math.max(sup,x,y);
      }
    }
    choques=+v[34];t0=t;
  }
  assert.equal(serie.length,A.pasos);cerca(t0,A.t);cerca(choques,A.choques);
  cerca(error,A.peorBalance,1e-12);cerca(total,A.peorTotal,1e-12);
  assert.ok(error<1e-6&&total<1e-6);
  if(control){
    assert.ok(primera&&detectada&&A.t>.2&&carga&&sup*bajo>0);
    cerca(primera.ms,detectada.ms);cerca(primera.relacion,detectada.relacion);
    cerca(primera.ms,A.t*1000);cerca(secs,.1);
    assert.ok((sup-bajo)/Math.min(Math.abs(sup),Math.abs(bajo))<.001);
    const base=leer("lote/"+orden+"_"+modo+"_100_base_"+(modo==="ideal"?"libre_NA":"1.5_0.10")+"_1");
    const [x,y]=eventos,z=base.resumen,w=r.resumen;
    assert.deepEqual(base.caps,x.caps);
    pulsos.push([...enc,x.demanda,y.demanda,x.presiones.EPC,y.presiones.EPC,x.presiones.LINEA,y.presiones.LINEA,base.primera.ms,primera.ms,primera.ms-base.primera.ms,1000*z.ofree.patina,1000*w.ofree.patina,z.ofree.Q,w.ofree.Q,z.int.Q,w.int.Q,z.low.Q,w.low.Q,"pulso estimado de 100 a 200 ms"]);
  }
  const a=maxMedia(serie);
  if(a)huellas.push([...enc,g.alfa,g.mu,a.media,a.inicio,a.fin,...datos(proyeccion(g,a.media)),alto*1000,maximo*1000,pico,...datos(proyeccion(g,pico)),"proyección elástica estimada con carga repartida"]);
  const z=r.resumen;
  resultados.push([...enc,r.motivo,primera?.ms,primera?.relacion,ford[k],primera?(Math.abs(primera.relacion)/ford[k]-1)*100:null,primera?.variacion*100|| (primera?0:null),1000*z.ofree.patina,z.ofree.Q,1000*z.int.patina,1000*z.low.patina,A.maxTt,A.pasos,error,total,
    "motor estimado | convertidor genérico | EPC estimado | "+(control?"pulso":"fijo")+" | "+(r.invertirINT?"INT invertida":"montaje 6")+" | servo "+(control?"7":r.version)]);
}
for(const [dir,n] of Object.entries({lote:42,barrido:60,"7a/lote":6,"7r/lote":6,"mixto/lote":3,pulsos:12})){
 const files=readdirSync(raiz+dir).filter(f=>f.endsWith(".json")).sort();
 assert.equal(files.length,n);
 for(const nombre of files)await revisar(dir+"/"+nombre.slice(0,-5));
 console.log("Verificados",dir,n);
}
assert.equal(huellas.length,130);
tabla("resultados",resultados);tabla("contacto273",huellas);tabla("EPC",pulsos);
