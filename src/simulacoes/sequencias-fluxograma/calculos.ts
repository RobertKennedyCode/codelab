/** Sequências figurais (termo geral) e numéricas recursivas, seguidas como um fluxograma. */

export interface Padrao {
  id: string;
  nome: string;
  /** Quadradinhos da figura n, em coordenadas [coluna, linha] com linha 0 embaixo. */
  celulas: (n: number) => Array<[number, number]>;
}

const faixa = (n: number) => Array.from({ length: n }, (_, i) => i);

export const PADROES: Padrao[] = [
  { id: 'ele', nome: 'Figura em L', celulas: (n) => [...faixa(n + 1).map((i) => [i, 0]), ...faixa(n).map((i) => [0, i + 1])] as Array<[number, number]> },
  { id: 'quadrado', nome: 'Quadrado com chapéu', celulas: (n) => [...faixa(n).flatMap((i) => faixa(n).map((j) => [i, j])), [0, n]] as Array<[number, number]> },
  { id: 'escada', nome: 'Escada', celulas: (n) => faixa(n).flatMap((i) => faixa(n - i).map((j) => [i, j])) as Array<[number, number]> },
  { id: 'moldura', nome: 'Moldura', celulas: (n) => faixa(n + 2).flatMap((i) => faixa(n + 2).map((j) => [i, j] as [number, number])).filter(([i, j]) => i === 0 || j === 0 || i === n + 1 || j === n + 1) },
];

export const FORMULAS: Array<{ id: string; texto: string; f: (n: number) => number }> = [
  { id: 'a', texto: '2n + 1', f: (n) => 2 * n + 1 },
  { id: 'b', texto: 'n² + 1', f: (n) => n * n + 1 },
  { id: 'c', texto: 'n(n + 1) ÷ 2', f: (n) => (n * (n + 1)) / 2 },
  { id: 'd', texto: '4n + 4', f: (n) => 4 * n + 4 },
  { id: 'e', texto: '3n', f: (n) => 3 * n },
  { id: 'f', texto: 'n² + 2n', f: (n) => n * n + 2 * n },
];

export const formulaServe = (p: Padrao, formula: string) => {
  const f = FORMULAS.find((x) => x.id === formula);
  return Boolean(f) && faixa(10).every((i) => f!.f(i + 1) === p.celulas(i + 1).length);
};

export type Operacao = 'nada' | '+' | '−' | '×';
export interface Regra {
  inicio: number;
  op1: Operacao;
  k1: number;
  op2: Operacao;
  k2: number;
}

const operar = (v: number, op: Operacao, k: number) => (op === '+' ? v + k : op === '−' ? v - k : op === '×' ? v * k : v);
export const proximo = (v: number, r: Regra) => operar(operar(v, r.op1, r.k1), r.op2, r.k2);

export function termos(r: Regra, quantos: number) {
  const t = [r.inicio];
  while (t.length < quantos) t.push(proximo(t[t.length - 1], r));
  return t;
}

export const ALVOS: Regra[] = [
  { inicio: 3, op1: '+', k1: 4, op2: 'nada', k2: 1 },
  { inicio: 2, op1: '×', k1: 2, op2: 'nada', k2: 1 },
  { inicio: 1, op1: '×', k1: 2, op2: '+', k2: 1 },
  { inicio: 50, op1: '−', k1: 6, op2: 'nada', k2: 1 },
  { inicio: 2, op1: '×', k1: 3, op2: '−', k2: 1 },
];
export const TERMOS = 6;
export const reproduz = (r: Regra, alvo: Regra) => termos(r, TERMOS).every((t, i) => t === termos(alvo, TERMOS)[i]);
