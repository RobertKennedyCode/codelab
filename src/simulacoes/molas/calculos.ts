/** Lei de Hooke e sistema massa-mola. Unidades do SI. */
export const G = 9.8;
export type Montagem = 'uma' | 'serie' | 'paralelo';
/** Constante equivalente de duas molas iguais. */
export const equivalente = (k: number, m: Montagem) => (m === 'serie' ? k / 2 : m === 'paralelo' ? 2 * k : k);
export const alongamento = (m: number, k: number) => (m * G) / k;
export const periodo = (m: number, k: number) => 2 * Math.PI * Math.sqrt(m / k);
/** Solta do repouso, a uma distância `a` do equilíbrio, com atrito viscoso `b` (kg/s). */
export function oscilar(t: number, a: number, m: number, k: number, b: number) {
  const gama = b / (2 * m);
  const w0 = k / m;
  const w = Math.sqrt(Math.max(1e-6, w0 - gama * gama));
  const e = Math.exp(-gama * t);
  return { x: a * e * (Math.cos(w * t) + (gama / w) * Math.sin(w * t)), v: -a * e * (w0 / w) * Math.sin(w * t) };
}
export const energiaDaMola = (k: number, x: number) => (k * x * x) / 2;
