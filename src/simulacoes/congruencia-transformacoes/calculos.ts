/** Translação, reflexão e rotação na malha, e congruência nos quadriláteros. y cresce para cima. */

export type P = [number, number];
export type Passo = 'esquerda' | 'direita' | 'cima' | 'baixo' | 'refletirX' | 'refletirY' | 'girar';

export const NOMES: Record<Passo, string> = {
  esquerda: '← 1', direita: '→ 1', cima: '↑ 1', baixo: '↓ 1',
  refletirX: 'reflexão no eixo x', refletirY: 'reflexão no eixo y', girar: 'giro de 90° em O',
};

const limpo = (v: number) => v + 0; // evita −0
export function mover([x, y]: P, passo: Passo): P {
  const r: P =
    passo === 'esquerda' ? [x - 1, y] : passo === 'direita' ? [x + 1, y] : passo === 'cima' ? [x, y + 1] : passo === 'baixo' ? [x, y - 1]
    : passo === 'refletirX' ? [x, -y] : passo === 'refletirY' ? [-x, y] : [-y, x]; // girar: anti-horário
  return [limpo(r[0]), limpo(r[1])];
}
export const aplicar = (figura: P[], passos: Passo[]) => passos.reduce((f, p) => f.map((q) => mover(q, p)), figura);

/** Bandeira sem simetria, para que cada transformação apareça. */
export const FIGURA: P[] = [[1, 1], [2, 1], [2, 3], [4, 3], [4, 5], [1, 5]];

export const coincide = (a: P[], b: P[]) => a.length === b.length && a.every(([x, y], i) => x === b[i][0] && y === b[i][1]);

export const lado = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function angulo(a: P, v: P, b: P) {
  const u = [a[0] - v[0], a[1] - v[1]];
  const w = [b[0] - v[0], b[1] - v[1]];
  return (Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI;
}

/** Vértices ABCD de um paralelogramo a partir da base e do deslocamento (dx, h) do lado AD. */
export function quadrilatero(dx: number, h: number): [P, P, P, P] {
  const a: P = [-5, -3];
  const b: P = [0, -3];
  return [a, b, [b[0] + dx, b[1] + h], [a[0] + dx, a[1] + h]];
}

/** Giro de `graus` em torno de `c` (anti-horário). */
export function girarEm([x, y]: P, c: P, graus: number): P {
  const a = (graus * Math.PI) / 180;
  const [dx, dy] = [x - c[0], y - c[1]];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}
