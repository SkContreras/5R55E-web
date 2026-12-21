// Vectores de ensayo de fase 1.1. El grafo recibe señales y palanca, nunca la marcha.
export const ordenes = Object.freeze({
  P: "1000",
  R: "1000",
  N: "1000",
  D1: "1000",
  D2: "1010",
  D3: "1100",
  D4: "0000",
  D5: "0010",
  C1: "1000",
  C2: "1010",
  C3: "1101",
  C4: "0001",
  M2: "1101",
  M1: "1001",
});

export function ensayo(caso, bits = ordenes[caso]) {
  if (!Object.hasOwn(ordenes, caso) || !/^[01]{4}$/.test(bits)) throw Error("Orden desconocida");
  const palanca = /^[CD]/.test(caso) ? "D" : caso;
  const [SSA, SSB, SSC, SSD] = Array.from(bits, Number);
  const EPC = palanca === "R" ? 0.52 : palanca === "N" ? 0.22 : 0.32;
  return { palanca, bombaPsi: 350, temperaturaC: 90, solenoides: { SSA, SSB, SSC, SSD, EPC, TCC: 0 } };
}
