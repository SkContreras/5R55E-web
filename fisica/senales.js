// Los rótulos pertenecen al panel. Sólo cruzan al integrador señales eléctricas,
// posición de la válvula manual y fracción de par del motor.
export const panel=[
  ["P","P","1000"],["R","R","1000"],["N","N","1000"],
  ["1","D","1000"],["2","D","1010"],["3","D","1100"],["4","D","0000"],["5","D","0010"]
];
export function senal(tecla,selector="D"){
  let [,palanca,bits]=panel.find(([k])=>k===tecla);
  if(palanca==="D"){
    if(selector==="M1"){palanca="M1";bits="1001";}
    if(selector==="M2"){palanca="M2";bits="1101";}
    if(selector==="OFF"&&tecla==="4")bits="0001";
    if(selector==="OFF"&&tecla==="5")throw Error("OD cancelada");
  }
  return {palanca,bits};
}
export function entrada(solicitud){
  const {palanca,bits,epc}=solicitud;
  if(Object.keys(solicitud).some(k=>!["palanca","bits","epc","carga","modo"].includes(k)))
    throw Error("Entrada ajena al mando físico");
  if(!/^[01]{4}$/.test(bits)||!Number.isFinite(epc)||epc<0||epc>1)throw Error("Mando eléctrico inválido");
  const [SSA,SSB,SSC,SSD]=Array.from(bits,Number);
  return {palanca,bombaPsi:350,temperaturaC:90,solenoides:{SSA,SSB,SSC,SSD,EPC:epc,TCC:0}};
}
// Clasificación observacional. El criterio de ventana se comprueba aparte.
// Sin velocidades de catálogo. Solar OD libre con el porta o frenado,
// solar común frenado, bloqueo directo del tren, o porta trasero inmóvil.
export function detectar(w){
  const t=w[267],s=w[228],sol=w[367],od=w[271],baja=w[374];
  const cerca=(a,b)=>Math.abs(a-b)<.001*Math.max(Math.abs(t),Math.abs(s));
  if(Math.abs(s)<1e-9||Math.abs(t)<1e-9)return null;
  if(s*t<0)return cerca(baja,0)&&cerca(od,t)?"R":null;
  const extra=cerca(od,0);
  if(!extra&&!cerca(od,t))return null;
  if(cerca(baja,0))return extra?"D2":"D1";
  if(cerca(sol,0)&&!extra)return "D3";
  if(cerca(sol,s))return extra?"D5":"D4";
  return null;
}
