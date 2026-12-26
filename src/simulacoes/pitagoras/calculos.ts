export interface Ponto { x: number; y: number }
export const MAXIMO = 8;
export const limitarCateto = (n: number) => Math.min(MAXIMO, Math.max(1, Math.round(n)));
export const hipotenusa = (a: number, b: number) => Math.hypot(a, b);
export const decimal = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
export const escreverHipotenusa = (a: number, b: number) => `${Number.isInteger(hipotenusa(a, b)) ? '=' : '≈'} ${decimal(hipotenusa(a, b))}`;

/**
 * Demonstração por rearranjo: quatro triângulos de catetos a e b num quadrado de lado a+b.
 * Com t = 0 sobra um quadrado c²; com t = 1 sobram os quadrados a² e b². Só há translações.
 */
export function triangulos(a: number, b: number, t: number): Ponto[][] {
  const s = a + b;
  const inicio = [
    [[0, 0], [a, 0], [0, b]],
    [[a, 0], [s, 0], [s, a]],
    [[s, a], [s, s], [b, s]],
    [[b, s], [0, s], [0, b]],
  ];
  const desloca = [[0, a], [0, 0], [-b, 0], [a, -b]];
  return inicio.map((tri, i) => tri.map(([x, y]) => ({ x: x + desloca[i][0] * t, y: y + desloca[i][1] * t })));
}

/** Área de um polígono (fórmula do cadarço). */
export const area = (p: Ponto[]) => Math.abs(p.reduce((s, v, i) => s + v.x * p[(i + 1) % p.length].y - p[(i + 1) % p.length].x * v.y, 0)) / 2;
