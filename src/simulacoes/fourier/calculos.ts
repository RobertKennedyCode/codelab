/** Soma de senos: séries de Fourier. */
export type Forma = 'quadrada' | 'triangular' | 'serra';
/** Amplitude do harmônico n na onda de altura 1. */
export function amplitude(f: Forma, n: number) {
  const impar = n % 2 === 1;
  if (f === 'quadrada') return impar ? 4 / (Math.PI * n) : 0;
  if (f === 'serra') return (2 / (Math.PI * n)) * (impar ? 1 : -1);
  return impar ? ((8 / (Math.PI * n) ** 2) * (n % 4 === 1 ? 1 : -1)) : 0;
}
export const somar = (a: number[], x: number) => a.reduce((s, v, i) => s + v * Math.sin((i + 1) * x), 0);
/** As primeiras `k` parcelas que não são zero, com o número do harmônico. */
export function parcelas(f: Forma, k: number) {
  const l: Array<{ n: number; a: number }> = [];
  for (let n = 1; l.length < k; n++) { const a = amplitude(f, n); if (a) l.push({ n, a }); }
  return l;
}
export function ideal(f: Forma, x: number) {
  const u = (((x / (2 * Math.PI)) % 1) + 1) % 1;
  if (f === 'quadrada') return u === 0 || u === 0.5 ? 0 : u < 0.5 ? 1 : -1;
  if (f === 'serra') return u < 0.5 ? 2 * u : u === 0.5 ? 0 : 2 * u - 2;
  return u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4;
}
