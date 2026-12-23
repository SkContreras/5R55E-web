// Unidades SI. Rango de arrastre positivo, TCC abierto. La velocidad de
// turbina la determina el conjunto de rotores (porta 267 y carga en 228).
export const aRPM = 30 / Math.PI;
const pieLibra = 0.3048 * 0.45359237 * 9.80665;
const hp = 550 * pieLibra;
export const motorFord = Object.freeze({
  parMax: 238 * pieLibra, picoRPM: 3000, potencia: 207 * hp, nominalRPM: 5250
});

// Aproximación de plena carga por una parábola con vértice en el par
// máximo y que pasa por la potencia nominal del folleto Ranger 2001.
export function parMotor(rpm) {
  const m = motorFord;
  if (!(rpm >= 0 && rpm <= m.nominalRPM)) throw Error("Fuera de la curva de motor");
  const nominal = m.potencia * aRPM / m.nominalRPM;
  const u = (rpm - m.picoRPM) / (m.nominalRPM - m.picoRPM);
  return m.parMax - (m.parMax - nominal) * u * u;
}

// Mapa de referencia, no identificado con el convertidor de la Ranger.
// https://www.mathworks.com/help/autoblks/ref/torqueconverter.html
// velocidad turbina/impulsor, K en rad/s / sqrt(N·m), multiplicación.
const mapa = [
  [0,12.2938,2.2320], [.50,12.8588,1.5462], [.60,13.1452,1.4058],
  [.70,13.6285,1.2746], [.80,14.6163,1.1528], [.87,16.2675,1.0732],
  [.92,19.3503,1.0192], [.94,22.1046,.9983], [.96,29.9986,.9983], [.97,50,.9983]
];
export function convertidor(impulsor, turbina) {
  if (!(impulsor > 0 && Number.isFinite(impulsor) && Number.isFinite(turbina)))
    throw Error("Estado no válido del convertidor");
  const s = turbina / impulsor;
  if (s < 0 || s > 1) throw Error("Fuera del mapa de tracción del convertidor: "+s);
  let factor, tr;
  if (s > mapa.at(-1)[0]) {
    // Extensión estimada para acoplamiento fluido: capacidad 1/K²
    // continua hasta par nulo en sincronía. Nunca se bloquean los ejes.
    factor = (1-s)/(1-mapa.at(-1)[0])/mapa.at(-1)[1]**2;
    tr = mapa.at(-1)[2];
  } else {
    const i = mapa.findIndex((a,j)=>j>0 && s<=a[0]);
    const a = mapa[i-1], b = mapa[i], u = (s-a[0])/(b[0]-a[0]);
    factor = 1 / (a[1]+u*(b[1]-a[1]))**2;
    tr = a[2]+u*(b[2]-a[2]);
  }
  const bomba = impulsor**2*factor;
  const salida = tr*bomba;
  return {s,bomba,turbina:salida,estator:salida-bomba,perdida:bomba*impulsor-salida*turbina};
}

export function motor({rpmInicial=700,inercia=.3,cargaMotor=1}={}) {
  if (!(inercia>0 && Number.isFinite(inercia))) throw Error("Inercia de motor no válida");
  if(!(cargaMotor>0&&cargaMotor<=1))throw Error("Carga del motor no válida");
  let w = rpmInicial / aRPM;
  return {
    solicitar(fraccion){
      if(!(fraccion>0&&fraccion<=1))throw Error("Fracción de par inválida");
      cargaMotor=fraccion;
    },
    get rpm(){return w*aRPM;},
    get energia(){return inercia*w*w/2;},
    predecir(wT, h) {
      const c=convertidor(w,wT), motor=cargaMotor*parMotor(w*aRPM);
      const dw=h*(motor-c.bomba)/inercia;
      return {...c,motor,w,wT,dw};
    },
    aceptar(p){w+=p.dw;}
  };
}
