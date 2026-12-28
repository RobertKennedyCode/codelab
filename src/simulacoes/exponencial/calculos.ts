/** Juros simples e compostos, função exponencial, logaritmo e meia-vida. */
export const simples = (c: number, i: number, n: number) => c * (1 + i * n);
export const compostos = (c: number, i: number, n: number) => c * (1 + i) ** n;
/** Períodos até o capital chegar a `vezes` o valor inicial, com juros compostos. */
export const tempoPara = (vezes: number, i: number) => Math.log(vezes) / Math.log(1 + i);
export const log = (base: number, x: number) => Math.log(x) / Math.log(base);
export const AMOSTRAS = [
  { id: 'c14', nome: 'Carbono-14', meia: 5730, unidade: 'anos', uso: 'datar fósseis e objetos antigos' },
  { id: 'i131', nome: 'Iodo-131', meia: 8, unidade: 'dias', uso: 'tratar doenças da tireoide' },
  { id: 'tc99', nome: 'Tecnécio-99m', meia: 6, unidade: 'horas', uso: 'fazer exames de imagem' },
  { id: 'cs137', nome: 'Césio-137', meia: 30, unidade: 'anos', uso: 'radioterapia (e o acidente de Goiânia)' },
];
/** Fração que resta depois de `n` meias-vidas. */
export const resta = (n: number) => 0.5 ** n;
export const meiasVidasAte = (fracao: number) => -Math.log2(fracao);
export const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
