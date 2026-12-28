/** Resistores: lei de Ohm, associações e potência. */
export type Ligacao = 'serie' | 'paralelo' | 'mista';
export interface Ramo { r: number; u: number; i: number; p: number }
/** Mista: R1 em série com R2 e R3, que estão em paralelo entre si. */
export function equivalente(tipo: Ligacao, [a, b, c]: number[]) {
  if (tipo === 'serie') return a + b + c;
  if (tipo === 'paralelo') return 1 / (1 / a + 1 / b + 1 / c);
  return a + (b * c) / (b + c);
}
export function associar(tipo: Ligacao, rs: number[], fonte: number) {
  const req = equivalente(tipo, rs);
  const total = fonte / req;
  const us = tipo === 'serie' ? rs.map((r) => r * total) : tipo === 'paralelo' ? rs.map(() => fonte) : [rs[0] * total, fonte - rs[0] * total, fonte - rs[0] * total];
  return { req, total, potencia: fonte * total, ramos: rs.map((r, k): Ramo => ({ r, u: us[k], i: us[k] / r, p: us[k] ** 2 / r })) };
}
export type Material = 'resistor' | 'lampada';
/** Corrente (A). A lâmpada de filamento esquenta: a resistência cresce com a corrente. */
export const corrente = (m: Material, u: number, r = 10) => (m === 'resistor' ? u / r : 0.42 * Math.sqrt(u));
/** Chuveiro: potência e corrente a partir da tensão da rede e da resistência. */
export const chuveiro = (u: number, r: number) => ({ p: (u * u) / r, i: u / r });
