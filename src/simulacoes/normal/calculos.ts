/** Distribuição binomial (tábua de Galton) e distribuição normal. */
export { sorteio } from '../genes/calculos';
export const FILEIRAS = 10;
export const binomial = (n: number, k: number, p = 0.5) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c * p ** k * (1 - p) ** (n - k); };
export const densidade = (x: number, media = 0, dp = 1) => Math.exp(-(((x - media) / dp) ** 2) / 2) / (dp * Math.sqrt(2 * Math.PI));
/** Área à esquerda de z, por Simpson. */
export function acumulada(z: number) {
  if (z < -8) return 0;
  if (z > 8) return 1;
  const n = 400;
  const h = z / n;
  let s = densidade(0) + densidade(z);
  for (let i = 1; i < n; i++) s += densidade(i * h) * (i % 2 ? 4 : 2);
  return 0.5 + (s * h) / 3;
}
export const escoreZ = (x: number, media: number, dp: number) => (x - media) / dp;
export const entre = (a: number, b: number, media: number, dp: number) => acumulada(escoreZ(b, media, dp)) - acumulada(escoreZ(a, media, dp));
/** Caminho da bolinha: em cada pino, 1 para a direita, 0 para a esquerda. */
export const caminho = (r: () => number, p = 0.5) => Array.from({ length: FILEIRAS }, () => (r() < p ? 1 : 0));
export function resumo(l: number[]) {
  const media = l.reduce((a, b) => a + b, 0) / l.length;
  return { media, dp: Math.sqrt(l.reduce((s, x) => s + (x - media) ** 2, 0) / l.length) };
}
