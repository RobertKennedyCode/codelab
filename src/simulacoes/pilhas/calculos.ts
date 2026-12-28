/** Pilhas e eletrólise. Potenciais-padrão de redução a 25 °C, em volts. */
export interface Metal { id: string; nome: string; ion: string; e0: number; n: number; massa: number; cor: string; solucao: string }
export const METAIS: Metal[] = [
  { id: 'Mg', nome: 'Magnésio', ion: 'Mg²⁺', e0: -2.37, n: 2, massa: 24.31, cor: '#dee2e6', solucao: '#e7f5ff' },
  { id: 'Zn', nome: 'Zinco', ion: 'Zn²⁺', e0: -0.76, n: 2, massa: 65.38, cor: '#adb5bd', solucao: '#e7f5ff' },
  { id: 'Fe', nome: 'Ferro', ion: 'Fe²⁺', e0: -0.44, n: 2, massa: 55.85, cor: '#868e96', solucao: '#d8f5c4' },
  { id: 'Ni', nome: 'Níquel', ion: 'Ni²⁺', e0: -0.26, n: 2, massa: 58.69, cor: '#c0c5b0', solucao: '#8ce99a' },
  { id: 'Cu', nome: 'Cobre', ion: 'Cu²⁺', e0: 0.34, n: 2, massa: 63.55, cor: '#d9773b', solucao: '#74c0fc' },
  { id: 'Ag', nome: 'Prata', ion: 'Ag⁺', e0: 0.8, n: 1, massa: 107.87, cor: '#f1f3f5', solucao: '#f1f3f5' },
];
export const metal = (id: string) => METAIS.find((m) => m.id === id)!;
export interface Pilha { ddp: number; /** Perde elétrons. */ anodo: Metal; /** Recebe elétrons. */ catodo: Metal }
export function pilha(a: Metal, b: Metal): Pilha {
  const [anodo, catodo] = a.e0 <= b.e0 ? [a, b] : [b, a];
  return { ddp: catodo.e0 - anodo.e0, anodo, catodo };
}
export const FARADAY = 96_485; // C/mol
/** Massa depositada (g) por uma corrente `i` (A) em `min` minutos. */
export const deposito = (m: Metal, i: number, min: number) => (i * min * 60 * m.massa) / (m.n * FARADAY);
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
/** Equação global, com os elétrons balanceados. */
export function global({ anodo, catodo }: Pilha) {
  const g = mdc(anodo.n, catodo.n);
  const [x, y] = [catodo.n / g, anodo.n / g];
  const c = (v: number) => (v > 1 ? `${v} ` : '');
  return `${c(x)}${anodo.id} + ${c(y)}${catodo.ion} → ${c(x)}${anodo.ion} + ${c(y)}${catodo.id}`;
}
