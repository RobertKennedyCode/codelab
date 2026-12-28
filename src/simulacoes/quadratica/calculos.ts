/** Função quadrática y = ax² + bx + c. */
export interface Quad { a: number; b: number; c: number }
export const y = ({ a, b, c }: Quad, x: number) => a * x * x + b * x + c;
export const delta = ({ a, b, c }: Quad) => b * b - 4 * a * c;
export const vertice = (q: Quad) => ({ x: -q.b / (2 * q.a), y: -delta(q) / (4 * q.a) });
export function raizes(q: Quad): number[] {
  const d = delta(q);
  if (d < -1e-9) return [];
  const r = Math.sqrt(Math.max(0, d));
  return r < 1e-6 ? [-q.b / (2 * q.a)] : [(-q.b - r) / (2 * q.a), (-q.b + r) / (2 * q.a)].sort((m, n) => m - n);
}
/** Da forma canônica a(x − h)² + k para a, b e c. */
export const deCanonica = (a: number, h: number, k: number): Quad => ({ a, b: -2 * a * h, c: a * h * h + k });
/** Área de um cercado retangular com `cerca` metros e um lado x. */
export const area = (cerca: number, x: number) => x * (cerca / 2 - x);
