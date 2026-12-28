/** Geometria analítica: retas e circunferências. */
export interface P { x: number; y: number }
/** Reta ax + by + c = 0, com a, b, c inteiros reduzidos e o primeiro coeficiente positivo. */
export interface Reta { a: number; b: number; c: number }
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));
export function retaPor(A: P, B: P): Reta {
  let [a, b] = [A.y - B.y, B.x - A.x];
  let c = -(a * A.x + b * A.y);
  const g = (mdc(mdc(a, b), c) || 1) * (a < 0 || (a === 0 && b < 0) ? -1 : 1);
  [a, b, c] = [a / g + 0, b / g + 0, c / g + 0];
  return { a, b, c };
}
export const inclinacao = (r: Reta) => (r.b === 0 ? Infinity : -r.a / r.b + 0);
export const intercepto = (r: Reta) => -r.c / r.b + 0;
export const angulo = (r: Reta) => { const t = r.b === 0 ? 90 : (Math.atan(-r.a / r.b) * 180) / Math.PI; return t < 0 ? t + 180 : t + 0; };
export const distancia = (r: Reta, p: P) => Math.abs(r.a * p.x + r.b * p.y + r.c) / Math.hypot(r.a, r.b);
export type Posicao = 'secante' | 'tangente' | 'exterior';
export function posicao(r: Reta, centro: P, raio: number): Posicao {
  // Compara os quadrados, com números inteiros, para reconhecer a tangência exata.
  const e = (r.a * centro.x + r.b * centro.y + r.c) ** 2 - raio ** 2 * (r.a ** 2 + r.b ** 2);
  return Math.abs(e) < 1e-9 ? 'tangente' : e < 0 ? 'secante' : 'exterior';
}
export function encontros(r: Reta, o: P, raio: number): P[] {
  const n = r.a ** 2 + r.b ** 2;
  const k = (r.a * o.x + r.b * o.y + r.c) / n;
  const pe = { x: o.x - r.a * k, y: o.y - r.b * k };
  const tipo = posicao(r, o, raio);
  if (tipo === 'exterior') return [];
  if (tipo === 'tangente') return [pe];
  const h = Math.sqrt(raio ** 2 / n - k ** 2);
  return [{ x: pe.x - r.b * h, y: pe.y + r.a * h }, { x: pe.x + r.b * h, y: pe.y - r.a * h }];
}
/** x² + y² + Dx + Ey + F = 0. */
export const geral = (o: P, raio: number) => ({ D: -2 * o.x + 0, E: -2 * o.y + 0, F: o.x ** 2 + o.y ** 2 - raio ** 2 });
