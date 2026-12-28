/** Divisores, múltiplos, MDC e MMC em funções puras. */
export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export const mmc = (a: number, b: number) => (a / mdc(a, b)) * b;
export const divisores = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export const comuns = (a: number, b: number) => divisores(a).filter((d) => b % d === 0);
export const multiplos = (n: number, ate: number) => Array.from({ length: Math.floor(ate / n) }, (_, i) => (i + 1) * n);

/** Piso de `a` por `b` coberto com quadrados de lado `s`: quantos cabem e quanto sobra. */
export function piso(a: number, b: number, s: number) {
  return { colunas: Math.floor(a / s), linhas: Math.floor(b / s), sobraA: a % s, sobraB: b % s };
}
export const encaixa = (a: number, b: number, s: number) => a % s === 0 && b % s === 0;
