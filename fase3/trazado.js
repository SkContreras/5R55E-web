// X y Z del dibujo de la réplica. La tercera coordenada es la elevación sobre
// la cara de canales. Esquema por capas, sin atribuir profundidades a la fundición.
import { componentes } from "../replica/modelo.js";
export const puertos = {
  CARTER: [25, 491, 10],
  ESC: [827, 546, 12],
  ASP: [38, 370, 30],
  BOMBA: [38, 257, 48],
  LINEA: [129, 257, 65],
  ...Object.fromEntries(componentes.filter(([k]) => k !== "TCC").map(([k, x, z]) => [k, [x, z, 33]])),
  REF: [394, 440, 39],
  EPCB: [475, 440, 39],
  SOL2: [171, 346, 58],
  SOL1: [94, 385, 58],
  P_TCC: [460, 388, 56],
  R: [282, 216, 28],
  "D/2/1": [270, 133, 66],
  "2/1": [238, 192, 41],
  MAN1: [279, 292, 29],
  "CF/2/1": [344, 133, 66],
  CF_OR: [344, 48, 66],
  "CF/D/2/1": [416, 48, 66],
  FWD: [485, 48, 66],
  D_SERVO: [288, 42, 38],
  EXT: [262, 381, 17],
  "2/1/R": [314, 218, 39],
  "SSA/2/1/R": [468, 202, 36],
  "CR/R": [336, 239, 33],
  CR_OR: [392, 239, 33],
  D3: [447, 237, 34],
  CF_34: [414, 146, 66],
  CF_3_4: [409, 95, 42],
  HC_APPL_REL: [517, 236, 31],
  ISA: [489, 99, 66],
  CF_23: [493, 146, 66],
  "R/1": [357, 287, 29],
  "CR/R/1": [473, 282, 26],
  MAN1_KD: [260, 330, 25],
  MAN1_T: [339, 331, 25],
  HC_T: [470, 329, 22],
  ISR: [545, 219, 68],
  HC_REL: [526, 335, 23],
  OSR_SEL: [381, 366, 24],
  OSR: [65, 53, 65],
  "M/CCLEX": [95, 166, 64],
  "2/1/CCLEX": [202, 144, 32],
  CCL_OR: [41, 163, 56],
  CCL: [39, 111, 56],
  CC_PRE: [417, 306, 60],
  CC: [558, 306, 60],
  "CC/BP": [635, 196, 59],
  "CDC/MOD": [775, 196, 59],
  COOLER: [795, 321, 54],
  "CC/ACC": [588, 367, 39],
  BYPASS: [579, 423, 38],
  OSA_OR: [571, 146, 66],
  OSA: [604, 75, 66],
  FRIO: [796, 415, 55],
  LUBE: [688, 415, 55],
  DELANTERA: [600, 489, 38],
  CENTRAL: [664, 489, 38],
  TRASERA: [724, 489, 38],
  BUJE: [787, 489, 38],
  DIR: [558, 260, 31],
};
// Puntos intermedios de codos y puentes. Se indexan por nombres de puertos,
// no por posición en el JSON. En los demás pasos se usa un codo automático.
const codos = {
  "ESC>CARTER": [
    [827, 577, 10],
    [25, 577, 10],
  ],
  "CARTER>ASP": [[38, 491, 12]],
  "BOMBA>ASP": [
    [0, 257, 32],
    [0, 370, 32],
  ],
  "LINEA>EPC": [
    [129, 298, 49],
    [316, 298, 49],
    [316, 494, 33],
  ],
  "EPC>REF": [[394, 494, 36]],
  "LINEA>SOL2": [[171, 257, 65]],
  "SOL2>SSA": [
    [209, 346, 48],
    [209, 179, 47],
    [531, 179, 47],
  ],
  "SOL2>SSC": [
    [194, 346, 63],
    [194, 69, 33],
  ],
  "SOL2>SSB": [[244, 346, 56]],
  "SOL2>SOL1": [[94, 346, 58]],
  "LINEA>R": [[129, 217, 32]],
  "LINEA>D/2/1": [[129, 133, 66]],
  "LINEA>2/1": [[129, 192, 41]],
  "LINEA>MAN1": [[129, 292, 30]],
  "D/2/1>D_SERVO": [[270, 42, 38]],
  "D/2/1>EXT": [
    [261, 134, 17],
    [261, 378, 17],
  ],
  "D/2/1>D3": [
    [271, 218, 22],
    [447, 218, 22],
  ],
  "CF/2/1>CF_34": [
    [373, 133, 66],
    [373, 146, 66],
  ],
  "CF_34>ISA": [
    [453, 146, 58],
    [453, 99, 58],
  ],
  "CF_3_4>ISA": [
    [455, 95, 43],
    [455, 99, 49],
  ],
  "SSA>SSA/2/1/R": [
    [506, 68, 37],
    [506, 202, 36],
  ],
  "SSA>OSR_SEL": [
    [518, 68, 24],
    [518, 365, 24],
  ],
  "SSD>OSR_SEL": [[167, 363, 23]],
  "LINEA>OSR": [
    [107, 257, 65],
    [107, 53, 65],
  ],
  "LINEA>M/CCLEX": [[95, 257, 58]],
  "M/CCLEX>CCL_OR": [[67, 166, 60]],
  "LINEA>CC_PRE": [
    [147, 257, 68],
    [147, 315, 65],
    [389, 315, 65],
    [389, 306, 60],
  ],
  "SOL1>P_TCC": [
    [93, 503, 33],
    [120, 503, 36],
    [120, 402, 58],
    [460, 402, 58],
  ],
  "CC>CC/BP": [
    [604, 306, 64],
    [604, 196, 59],
  ],
  "CDC/MOD>COOLER": [[795, 196, 59]],
  "CC>CDC/MOD": [
    [720, 306, 60],
    [720, 196, 59],
  ],
  "CC/BP>COOLER": [
    [635, 264, 49],
    [795, 264, 49],
  ],
  "CC>CC/ACC": [[558, 367, 39]],
  "CC/ACC>BYPASS": [[579, 367, 39]],
  "OSA_OR>OSA": [[571, 75, 66]],
  "LUBE>DELANTERA": [
    [688, 449, 45],
    [600, 449, 45],
  ],
  "LUBE>CENTRAL": [[664, 415, 46]],
  "LUBE>TRASERA": [[724, 415, 47]],
  "LUBE>BUJE": [
    [688, 449, 45],
    [787, 449, 45],
  ],
  "EXT>ESC": [
    [262, 525, 11],
    [827, 525, 11],
  ],
};

export function puntos(p) {
  const { desde, hasta, modo } = p;
  const a = puertos[desde],
    b = puertos[hasta];
  if (!a || !b) throw Error("Falta posición de " + desde + " → " + hasta);
  if (modo === "circulacion") {
    const arco = Array.from({ length: 33 }, (_, i) => {
      const angle = Math.PI + (i * Math.PI) / 32;
      return [705 + 70 * Math.cos(angle), 130 + 70 * Math.sin(angle), 59];
    });
    return [a, ...(desde === "CC/BP" ? arco : arco.reverse()), b];
  }
  let via = codos[desde + ">" + hasta];
  if (!via) {
    if (hasta === "ESC") {
      const lane =
        desde === "BUJE"
          ? 805
          : desde === "TRASERA"
            ? 749
            : desde === "CENTRAL"
              ? 695
              : desde === "DELANTERA"
                ? 640
                : a[0];
      via = [
        [lane, 534, 15],
        [827, 534, 15],
      ];
    } else if (Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) > 16) {
      via = [[a[0], b[1], (a[2] + b[2]) / 2]];
    } else via = [];
  }
  return [a, ...via, b];
}

// Ejes de los carretes en la superposición funcional. El último dato es el
// ángulo en planta. Las bobinas se anclan a los seis conectores de la réplica.
export const ejes = {
  principal: [83, 257, 66, 0],
  manual: [173, 133, 72, 0],
  v12_45: [107, 110, 73, 90],
  regSol: [171, 301, 74, 90],
  modAvance: [307, 133, 73, 0],
  v34: [382, 146, 76, 0],
  v23: [454, 146, 76, 0],
  modTCC: [604, 257, 73, 90],
  termostato: [743, 415, 62, 0],
  refuerzo: [394, 470, 53, 90],
  limiteEPC: [434, 440, 51, 0],
  acople: [382, 48, 77, 0],
  modReversa: [306, 239, 49, 0],
  kd43: [482, 218, 63, 0],
  temporizadora: [299, 331, 46, 0],
  td43: [507, 329, 47, 0],
  retencion: [70, 165, 71, 0],
  regTCC: [352, 315, 75, 0],
  alivioCC: [489, 306, 70, 0],
  limiteCooler: [541, 146, 78, 0],
  ...Object.fromEntries(componentes.map(([k, x, z, n]) => [k, [x, z, 51, n * 90]])),
};
