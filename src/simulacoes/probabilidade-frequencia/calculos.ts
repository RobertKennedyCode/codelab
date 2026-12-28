/** Probabilidade estimada pela frequência: experimentos repetidos com sorteio reproduzível. */
export const MAXIMO = 500;
/** Modelo da tampinha: chance de cair com a boca para cima. Não há como deduzir: só medindo. */
export const P_TAMPINHA = 0.62;

/** Gerador com semente: a mesma semente repete os mesmos resultados. */
export function sorteioDe(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` tentativas de um experimento em que o sucesso tem chance `p`. */
export function serie(p: number, n: number, semente: number): boolean[] {
  const sorteio = sorteioDe(semente);
  return Array.from({ length: n }, () => sorteio() < p);
}
export const contar = (s: boolean[], ate = s.length) => s.slice(0, ate).filter(Boolean).length;
export const frequencia = (s: boolean[], ate = s.length) => (ate ? contar(s, ate) / ate : 0);
/** Frequência depois de cada tentativa. */
export function historico(s: boolean[], ate: number): number[] {
  let sucessos = 0;
  return s.slice(0, ate).map((v, i) => (sucessos += v ? 1 : 0) / (i + 1));
}
/** Frequência obtida por cada um de dez grupos. */
export const grupos = (p: number, n: number, semente: number) => Array.from({ length: 10 }, (_, i) => frequencia(serie(p, n, semente * 100 + i)));
export const pct = (f: number) => `${(f * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
/** Composições possíveis da sacola misteriosa (bolas vermelhas, de 10). */
export const sacola = (semente: number) => 1 + Math.floor(sorteioDe(semente + 41)() * 9);
