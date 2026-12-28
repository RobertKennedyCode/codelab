/** Distância e ponto médio no plano cartesiano, a partir de catetos e médias. */
export type P = [number, number];
export const LIMITE = { x: 8, y: 6 };
export const prender = ([x, y]: P): P => [Math.min(LIMITE.x, Math.max(-LIMITE.x, Math.round(x))) || 0, Math.min(LIMITE.y, Math.max(-LIMITE.y, Math.round(y))) || 0];

export const catetos = (a: P, b: P) => ({ h: Math.abs(b[0] - a[0]), v: Math.abs(b[1] - a[1]) });
export const distancia = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const pontoMedio = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const mesmo = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];

/** Escreve a distância exata: inteiro ou raiz, com aproximação. */
export function escreverDistancia(a: P, b: P) {
  const { h, v } = catetos(a, b);
  const q = h * h + v * v;
  const r = Math.sqrt(q);
  return Number.isInteger(r) ? String(r) : `√${q} ≈ ${r.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`;
}

/** Classifica um triângulo pelos quadrados dos lados (inteiros, sem arredondamento). */
export function classificar(a: P, b: P, c: P) {
  const area2 = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  if (area2 === 0) return { triangulo: false, lados: '', retangulo: false };
  const q = [[a, b], [b, c], [c, a]].map(([p, r]) => (r[0] - p[0]) ** 2 + (r[1] - p[1]) ** 2).sort((x, y) => x - y);
  const iguais = new Set(q).size;
  // Com vértices em pontos inteiros não existe triângulo equilátero.
  return { triangulo: true, lados: iguais === 3 ? 'escaleno' : 'isósceles', retangulo: q[0] + q[1] === q[2] };
}
export const perimetro = (a: P, b: P, c: P) => distancia(a, b) + distancia(b, c) + distancia(c, a);
export const escreverPar = ([x, y]: P) => `(${String(x).replace('-', '−').replace('.', ',')}; ${String(y).replace('-', '−').replace('.', ',')})`;
