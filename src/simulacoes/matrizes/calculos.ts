/** Matrizes 2×2 como transformações do plano. [a, b, c, d] = primeira linha (a b), segunda linha (c d). */
export type M = [number, number, number, number];
export type V = [number, number];
export const aplicar = ([a, b, c, d]: M, [x, y]: V): V => [a * x + b * y, c * x + d * y];
/** Produto P·Q: primeiro age Q, depois P. */
export const multiplicar = ([a, b, c, d]: M, [e, f, g, h]: M): M => [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h].map((v) => v + 0) as M;
export const det = ([a, b, c, d]: M) => a * d - b * c;
export const iguais = (p: M, q: M) => p.every((v, i) => Math.abs(v - q[i]) < 1e-9);
export const area = (pts: V[]) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;
/** Letra F: sem simetria, para se notar giro e reflexão. */
export const FIGURA: V[] = [[0, 0], [0.5, 0], [0.5, 0.75], [1.1, 0.75], [1.1, 1.2], [0.5, 1.2], [0.5, 1.55], [1.5, 1.55], [1.5, 2], [0, 2]];
export const PRONTAS = {
  identidade: ['Identidade', [1, 0, 0, 1]], giro: ['Girar 90°', [0, -1, 1, 0]], reflexoX: ['Refletir no eixo x', [1, 0, 0, -1]], reflexoY: ['Refletir no eixo y', [-1, 0, 0, 1]],
  dobro: ['Ampliar 2 vezes', [2, 0, 0, 2]], inclina: ['Inclinar', [1, 1, 0, 1]], achata: ['Projetar no eixo x', [1, 0, 0, 0]],
} as const satisfies Record<string, readonly [string, readonly [number, number, number, number]]>;
export type Pronta = keyof typeof PRONTAS;
export const pronta = (p: Pronta) => [...PRONTAS[p][1]] as M;
