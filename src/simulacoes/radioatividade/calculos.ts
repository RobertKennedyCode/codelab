/** Decaimento radioativo, datação e tipos de emissão. */
export const ISOTOPOS = [
  { id: 'iodo', nome: 'Iodo-131', meia: 8, unidade: 'dias', uso: 'exames e tratamento da tireoide' },
  { id: 'cobalto', nome: 'Cobalto-60', meia: 5.3, unidade: 'anos', uso: 'radioterapia' },
  { id: 'cesio', nome: 'Césio-137', meia: 30, unidade: 'anos', uso: 'acidente de Goiânia, em 1987' },
  { id: 'carbono', nome: 'Carbono-14', meia: 5730, unidade: 'anos', uso: 'datação de fósseis' },
] as const;
export const restante = (t: number, meia: number) => 2 ** (-t / meia);
export const idade = (fracao: number, meia: number) => -meia * Math.log2(fracao);
/** Limite de cada núcleo: ele já decaiu quando a chance acumulada passa do seu número sorteado. */
export function sortear(n: number, semente: number) {
  let s = semente * 7919 + 17;
  return Array.from({ length: n }, () => { s = (s * 16807) % 2147483647; return s / 2147483647; });
}
export const intactos = (sorte: number[], t: number, meia: number) => sorte.map((u) => u >= 1 - restante(t, meia));
export type Emissao = 'alfa' | 'beta' | 'gama';
export interface Nucleo { simbolo: string; z: number; a: number }
export const EMISSOES: Record<Emissao, { pai: Nucleo; filho: Nucleo; saida: Nucleo; nome: string; barreira: number }> = {
  alfa: { nome: 'Alfa (α)', pai: { simbolo: 'Ra', z: 88, a: 226 }, filho: { simbolo: 'Rn', z: 86, a: 222 }, saida: { simbolo: 'He', z: 2, a: 4 }, barreira: 0 },
  beta: { nome: 'Beta (β⁻)', pai: { simbolo: 'C', z: 6, a: 14 }, filho: { simbolo: 'N', z: 7, a: 14 }, saida: { simbolo: 'e⁻', z: -1, a: 0 }, barreira: 1 },
  gama: { nome: 'Gama (γ)', pai: { simbolo: 'Tc*', z: 43, a: 99 }, filho: { simbolo: 'Tc', z: 43, a: 99 }, saida: { simbolo: 'γ', z: 0, a: 0 }, barreira: 2 },
};
export const BARREIRAS = ['Papel', 'Alumínio', 'Chumbo'];
/** Fração que atravessa a barreira de número `b`; o chumbo só enfraquece o gama. */
export const passa = (e: Emissao, b: number) => (b < EMISSOES[e].barreira ? 1 : e === 'gama' ? 0.2 : 0);
