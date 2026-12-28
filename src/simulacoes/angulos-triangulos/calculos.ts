/** Paralelas e transversal, condição de existência e soma dos ângulos do triângulo. */
export type P = { x: number; y: number };

/** Os oito ângulos: 1 a 4 na reta r, 5 a 8 na reta s (cima-esquerda, cima-direita, baixo-esquerda, baixo-direita).
 *  `t` é a inclinação da transversal; `giro` é quanto a reta s foi girada em relação a r. */
export function oitoAngulos(t: number, giro = 0): number[] {
  const u = t - giro;
  return [180 - t, t, t, 180 - t, 180 - u, u, u, 180 - u];
}
export type Par = 'correspondentes' | 'alternos' | 'colaterais' | 'opostos';
export const PARES: Record<Par, [number, number]> = { correspondentes: [2, 6], alternos: [3, 6], colaterais: [3, 5], opostos: [2, 3] };

export type Situacao = 'triangulo' | 'deitado' | 'nao-fecha';
export function situacao(a: number, b: number, c: number): Situacao {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return x + y > z ? 'triangulo' : x + y === z ? 'deitado' : 'nao-fecha';
}

/** Ângulo (graus) com que os palitos b (na ponta esquerda) e c (na direita) param sobre a base a. */
export function palitos(a: number, b: number, c: number): [number, number] {
  if (situacao(a, b, c) === 'triangulo') {
    const lei = (v: number, w: number, oposto: number) => (Math.acos((v * v + w * w - oposto * oposto) / (2 * v * w)) * 180) / Math.PI;
    return [lei(a, b, c), 180 - lei(a, c, b)];
  }
  if (b >= a + c) return [0, 0];
  if (c >= a + b) return [180, 180];
  return [0, 180];
}

export const angulo = (v: P, p: P, q: P) => {
  const d = Math.atan2(p.y - v.y, p.x - v.x) - Math.atan2(q.y - v.y, q.x - v.x);
  const g = Math.abs((d * 180) / Math.PI);
  return g > 180 ? 360 - g : g;
};
/** Ângulos internos inteiros que somam exatamente 180 (arredonda pelos maiores restos). */
export function angulosDe([a, b, c]: P[]): number[] {
  const exatos = [angulo(a, b, c), angulo(b, c, a), angulo(c, a, b)];
  const inteiros = exatos.map(Math.floor);
  let falta = 180 - inteiros.reduce((s, v) => s + v, 0);
  for (const i of [0, 1, 2].sort((i, j) => (exatos[j] % 1) - (exatos[i] % 1))) if (falta-- > 0) inteiros[i]++;
  return inteiros;
}
export const area2 = ([a, b, c]: P[]) => Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));

export const METAS = {
  angulo5: (t: number) => oitoAngulos(t)[4] === 130,
  equilatero: (a: number, b: number, c: number) => a === 6 && b === 6 && c === 6,
  deitado: (a: number, b: number, c: number) => a === 9 && situacao(a, b, c) === 'deitado',
  retangulo: (v: P[]) => angulosDe(v).includes(90),
  obtuso: (v: P[]) => Math.max(...angulosDe(v)) > 100,
};
