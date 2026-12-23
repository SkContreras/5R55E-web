// Posproceso. Media temporal exacta para los pares ordinarios, constantes
// por segmento, sin convertir los impulsos de los impactos en pares.
// Una ventana óptima comienza o termina en una frontera de segmento.
export function maxMedia(tramos,ancho=.1){
  if(!Number.isFinite(ancho)||ancho<=0)throw Error("Ventana inválida");
  const n=tramos.length,T=tramos.at(-1)?.t;
  if(!T||T<ancho)return null;
  const ts=new Float64Array(n+1),integral=new Float64Array(n+1);
  for(const [k,{t,M}] of tramos.entries()){
    if(!(Number.isFinite(t)&&t>ts[k]&&Number.isFinite(M)))throw Error("Historial inválido");
    ts[k+1]=t;integral[k+1]=integral[k]+(t-ts[k])*M;
  }
  let mejor={media:-Infinity};
  for(const delta of [0,ancho]){
    let i=0,j=0;
    for(const t of ts){
      const inicio=Math.max(0,Math.min(T-ancho,t-delta)),fin=Math.min(inicio+ancho,T);
      while(i+1<n&&ts[i+1]<=inicio)i++;
      while(j+1<n&&ts[j+1]<=fin)j++;
      const media=(integral[j]+(fin-ts[j])*tramos[j].M-integral[i]-(inicio-ts[i])*tramos[i].M)/ancho;
      if(media>mejor.media)mejor={inicio,fin,media};
    }
  }
  return mejor;
}
