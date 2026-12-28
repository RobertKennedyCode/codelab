/** Genética de populações: Hardy-Weinberg, seleção e deriva (modelo de Wright-Fisher). */
export const genotipos = (p: number) => ({ AA: p * p, Aa: 2 * p * (1 - p), aa: (1 - p) ** 2 });
/** Frequência de A depois da seleção contra aa, com desvantagem `s`. */
export const selecao = (p: number, s: number) => { const q = 1 - p; return p / (1 - s * q * q); };
/** Gerador pseudoaleatório com semente (mulberry32). */
export function sorteio(semente: number) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Frequência de A em cada geração, numa população de `n` indivíduos (2n alelos). */
export function historia(p0: number, n: number, s: number, geracoes: number, semente: number) {
  const r = sorteio(semente);
  const h = [p0];
  for (let g = 0; g < geracoes; g++) {
    const p = selecao(h[g], s);
    let k = 0;
    for (let i = 0; i < 2 * n; i++) if (r() < p) k++;
    h.push(k / (2 * n));
  }
  return h;
}
