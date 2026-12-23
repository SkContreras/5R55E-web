import {iniciar,h} from "./banco.js";
// El empaquetador inyecta las masas, geometrías y holguras del mismo trenes.html.
const datos=__BANCO__;
let motor,activo=false,ritmo=1,reloj,origen,cola,pendiente=0,restan=0;
let inicio=0,base=0,tasa=0,ciclo=false;
// La cola de mensajes evita la espera mínima de temporizadores anidados
// cuando el reloj físico se queda por detrás del reloj de pantalla.
const canal=new MessageChannel();
let turno=0;
canal.port1.onmessage=e=>{if(e.data===turno)ejecutar();};
function enviar(extra={}){
  const muestra=motor.muestra();
  const ahora=performance.now();
  if(activo&&ahora-inicio>=500){
    tasa=1000*(muestra.t-base)/(ahora-inicio);
    inicio=ahora;base=muestra.t;
  }
  self.postMessage({muestra,tasa,...extra},[muestra.q.buffer,muestra.w.buffer]);
}
function detener(){
  clearTimeout(cola);activo=false;pendiente=0;restan=0;
}
function programar(){
  if(activo||restan)canal.port2.postMessage(++turno);
}
function ejecutar(){
  try{
    const ahora=performance.now();
    const cuota=(ahora-reloj)*ritmo/(1000*h);
    reloj=ahora;
    // El atraso de la pantalla no se convierte en un paso de mayor duración.
    if(activo)pendiente=Math.min(pendiente+cuota,.04/h);
    let n=0;
    while((activo?pendiente>=1:restan>0)&&!motor.fin){
      motor.avanzar();
      if(activo)pendiente--;else restan--;
      n++;
      if(activo&&ciclo&&motor.validada)break;
      if(n%4===0&&performance.now()-ahora>=12)break;
      if(motor.tiempo-origen>=.004)break;
    }
    // Esperar la siguiente orden antes de añadir otro paso a un ciclo.
    const umbral=activo&&ciclo&&!!motor.validada;
    if(motor.fin||umbral)detener();
    if(n){
      origen=motor.tiempo;
      enviar({pasoHecho:!activo&&!restan,umbral});
    }
    if(!n&&activo)cola=setTimeout(ejecutar,4);else programar();
  }catch(e){fallo(e);}
}
function fallo(e){detener();self.postMessage({error:e.message});}
self.onmessage=({data:m})=>{
  try{
    clearTimeout(cola);turno++;ciclo=m.ciclo;
    if(m.tipo==="iniciar"){
      detener();motor=iniciar(datos,m.solicitud);origen=0;
      enviar({config:motor.config()});
    }
    if(m.tipo==="cambiar"){
      motor.cambiar(m.solicitud);activo=m.activo;
      enviar({config:motor.config()});
    }
    if(m.tipo==="paso"){detener();restan=m.n;}
    if(m.tipo==="pausa"){detener();enviar({pausa:true});return;}
    if(m.tipo==="iniciar"||m.tipo==="ritmo"){
      activo=m.activo;ritmo=m.ritmo;pendiente=0;restan=0;
      inicio=performance.now();base=motor.tiempo;tasa=0;
    }
    reloj=performance.now();
    programar();
  }catch(e){fallo(e);}
};
