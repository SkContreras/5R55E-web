// Sólo postproceso. Etiquetas a posteriori de las seis series de señales.
// La referencia suministrada aquí nunca llega al integrador.
export const pruebas = [
  ["D","1000","D1",2.47], ["D","1010","D2",1.86], ["D","1100","D3",1.47],
  ["D","0000","D4",1], ["D","0010","D5",.75], ["R","1000","R",-2.10]
];
export const juegos=[.8,1,1.2];
// Paso implícito del tren. Ecin + calor de las caras no puede exceder
// el trabajo externo neto de carga desde reposo. El trabajo perdido en
// choques y la disipación del integrador deben restar energía.
export function exceso(r) {
  const q=r.detalle.reduce((a,x)=>a+x.calor,0);
  return r.energia.cineticaJ+q-r.energia.entradaNetaJ;
}
export function comparar(r) {
  const {palanca,solenoides:b}=r.mando;
  const bits=[b.SSA,b.SSB,b.SSC,b.SSD].join("");
  const [, ,ensayo,referencia]=pruebas.find(([p,s])=>p===palanca && s===bits);
  const excesoJ=exceso(r);
  const estable = excesoJ<=0 && r.relacion!==null && r.evento==="Estable";
  const desv=estable ? 100*(r.relacion/referencia-1) : null;
  const calor=Object.entries(r.ventana?.elementos??{})
     .filter(([,e])=>e.patina>0).sort((a,b)=>b[1].calor-a[1].calor);
  const disipacion=calor.map(([id,e])=>({id,porcentaje:100*e.patina,julios:e.calor}));
  return {ensayo,referencia,desv,disipacion,estable,excesoJ};
}
