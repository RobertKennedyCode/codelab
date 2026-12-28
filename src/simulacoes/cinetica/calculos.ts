/** Velocidade das reações: colisões com energia suficiente, Arrhenius e reação de 1ª ordem. */
export const R = 8.314; // J/(mol·K)
export const kelvin = (c: number) => c + 273.15;
/** Energia de ativação ilustrativa, sem e com catalisador (kJ/mol). */
export const EA = { sem: 50, com: 35 };
/** Quantas vezes a reação fica mais rápida do que a 25 °C sem catalisador. */
export const fator = (c: number, catalisador: boolean) => Math.exp((EA.sem * 1000) / (R * kelvin(25)) - ((catalisador ? EA.com : EA.sem) * 1000) / (R * kelvin(c)));
/** Distribuição de Maxwell-Boltzmann em x = E/(RT₀): densidade para a temperatura relativa `t`. */
export const densidade = (x: number, t: number) => (2 * Math.sqrt(x / Math.PI) * Math.exp(-x / t)) / t ** 1.5;
/** Fração de partículas com energia acima de `x`, somando a área à direita. */
export function acima(x: number, t: number) {
  const [n, fim] = [4000, x + 40 * t];
  const h = (fim - x) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += densidade(x + (i + 0.5) * h, t) * h;
  return s;
}
/** Comprimido efervescente: tempo aproximado para acabar (s), por temperatura e forma. */
export const tempoDoComprimido = (c: number, po: boolean) => (60 / fator(c, false) ** 0.6) / (po ? 3.5 : 1);
/** Fração do comprimido que resta. */
export const restante = (t: number, total: number) => Math.max(0, 1 - t / total) ** 2;
export const concentracao = (c0: number, k: number, t: number) => c0 * Math.exp(-k * t);
