// El cociente se evalúa en cada paso. Las colas monótonas conservan los picos.
// t es el número de intervalos nominales, con fracciones binarias en subpasos.
export const toleranciaVelocidad=1e-9; // rad/s, umbral de la proyección de impulsos
export const toleranciaEnergia=1e-6; // J, tolerancia absoluta del balance acumulado
export const toleranciaRelacion=.001;
export function observarRelacion(h){
  const n=Math.round(.1/h);
  if(!(h>0&&Number.isFinite(h))||Math.abs(n*h-.1)>1e-14)throw Error("Ventana incompatible");
  let inicio=null,signo=0,primera=null,ultimo=-Infinity,ultimaCarga=-Infinity;
  const bajos=[],altos=[];
  function cola(q,t,y,d){
    while(q.length&&q[0].t<t-n)q.shift();
    while(q.length&&d*(q.at(-1).y-y)>=0)q.pop();
    q.push({t,y});
  }
  // Los choques con tiempo explícito tienen límite izquierdo y derecho.
  // Sólo la lectura después del impacto puede repetir la misma marca.
  return (t,wt,ws,patina,transmite=true,postImpacto=false)=>{
    if(![t,wt,ws].every(Number.isFinite)||t<ultimo||(t===ultimo&&!postImpacto))throw Error("Estado no válido para la ventana");
    ultimo=t;
    const instantanea=Math.abs(ws)>toleranciaVelocidad?wt/ws:null;
    if(patina||instantanea===null||Math.abs(wt)<=toleranciaVelocidad||
        signo!==Math.sign(instantanea)){
      inicio=null;ultimaCarga=-Infinity;bajos.length=altos.length=0;
    }
    let variacion=null;
    if(!patina&&instantanea!==null&&Math.abs(wt)>toleranciaVelocidad){
      inicio??=t;signo=Math.sign(instantanea);
      // Se excluye la ventana entera en vacío. Que el par pase por cero
      // durante un paso de rodadura no equivale a que un paquete patine.
      if(transmite)ultimaCarga=t;
      cola(bajos,t,instantanea,1);cola(altos,t,instantanea,-1);
      // La ventana termina en un paso completo para que sus dos extremos
      // estén muestreados, aunque haya pasos divididos entre los dos.
      if(t-inicio>=n&&ultimaCarga>=t-n&&Number.isInteger(t)&&!postImpacto){
        const a=bajos[0].y,b=altos[0].y;
        variacion=(b-a)/Math.min(Math.abs(a),Math.abs(b));
        if(variacion<toleranciaRelacion)primera??={ms:t*h*1000,relacion:instantanea,variacion};
      }
    }
    return {instantanea,variacion,primera};
  };
}
// Se evalúa cara por cara. En un paquete no se cancelan dos pares opuestos.
// Una rueda descargada y quieta tampoco equivale a giro libre.
export function clasificar(e,w){
  let carga=false,patina=false,calorW=0;
  for(const c of e.caras){
    const dw=w[c.a]-w[c.b];
    const potencia=-c.par*dw;
    calorW+=potencia;
    if(c.par!==0){
      carga=true;
      if(Math.abs(dw)>toleranciaVelocidad && potencia>0)patina=true;
    }
  }
  const libre=e.tipo==="rueda"&&!carga&&e.sentido*e.deslizamiento>toleranciaVelocidad;
  const estado=patina?"patina":carga?"sostiene":libre?"libre":"sinPar";
  return {estado,calorW};
}
