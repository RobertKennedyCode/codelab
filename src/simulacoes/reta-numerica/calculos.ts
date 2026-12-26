/** Matemática da reta numérica. Os números são guardados em centésimos inteiros, sem erro de arredondamento. */
export const MAXIMO = 1000; // 10,00

export const limitar = (c: number) => Math.min(MAXIMO, Math.max(0, Math.round(c)));
/** Arredonda para o múltiplo de `passo` (em centésimos) mais próximo, dentro de [inicio, fim]. */
export const encaixar = (c: number, passo: number, inicio = 0, fim = MAXIMO) => Math.min(fim, Math.max(inicio, Math.round(c / passo) * passo));

/** Escrita decimal brasileira: 250 → "2,5", 305 → "3,05". */
export function decimal(c: number, casas?: number) {
  const fixas = casas ?? (c % 100 === 0 ? 0 : c % 10 === 0 ? 1 : 2);
  return (c / 100).toFixed(fixas).replace('.', ',');
}

export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
/** Fração irredutível do número. */
export function fracao(c: number): [number, number] {
  const d = mdc(c, 100);
  return [c / d, 100 / d];
}

export const casas = (c: number) => ({ unidades: Math.floor(c / 100), decimos: Math.floor((c % 100) / 10), centesimos: c % 10 });

const ATE_19 = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const extenso = (n: number) => (n < 20 ? ATE_19[n] : DEZENAS[Math.floor(n / 10)] + (n % 10 ? ` e ${ATE_19[n % 10]}` : ''));

/** Como se lê: 347 → "três inteiros e quarenta e sete centésimos". */
export function leitura(c: number) {
  const inteiros = Math.floor(c / 100);
  const resto = c % 100;
  const parteInteira = `${extenso(inteiros)} ${inteiros === 1 ? 'inteiro' : 'inteiros'}`;
  if (!resto) return extenso(inteiros);
  const [n, nome] = resto % 10 ? [resto, 'centésimo'] : [resto / 10, 'décimo'];
  const parte = `${extenso(n)} ${nome}${n === 1 ? '' : 's'}`;
  return inteiros ? `${parteInteira} e ${parte}` : parte;
}

/** Início do trecho ampliado de tamanho `tamanho` que contém o número. */
export const janela = (c: number, tamanho: number) => Math.min(Math.floor(c / tamanho) * tamanho, MAXIMO - tamanho);

export const xNaReta = (c: number, inicio: number, fim: number, x0: number, x1: number) => x0 + ((c - inicio) / (fim - inicio)) * (x1 - x0);
export const valorNoX = (x: number, inicio: number, fim: number, x0: number, x1: number) => inicio + ((x - x0) / (x1 - x0)) * (fim - inicio);

export interface Salto {
  de: number;
  ate: number;
  /** 100, 10 ou 1 centésimos. */
  tamanho: number;
}
/** Os saltos de 1, de 0,1 e de 0,01 que levam do zero ao número. */
export function saltos(c: number): Salto[] {
  const lista: Salto[] = [];
  let de = 0;
  for (const tamanho of [100, 10, 1])
    while (de + tamanho <= c) lista.push({ de, ate: (de += tamanho), tamanho });
  return lista;
}

/** Sinal que completa "a ? b". */
export const comparar = (a: number, b: number) => (a > b ? '>' : a < b ? '<' : '=');
/** Primeira casa em que os dois números diferem. */
export function primeiraCasaDiferente(a: number, b: number) {
  const x = casas(a);
  const y = casas(b);
  return (['unidades', 'decimos', 'centesimos'] as const).find((k) => x[k] !== y[k]) ?? null;
}
