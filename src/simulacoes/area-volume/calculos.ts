/** Áreas por decomposição e volume de blocos retangulares. Medidas em cm. */
export type P = [number, number];

export const volume = (c: number, l: number, a: number) => c * l * a;
export const num = (n: number) => String(n).replace('.', ',');
export const litros = (cm3: number) => cm3 / 1000;

export type Forma = 'paralelogramo' | 'triangulo' | 'trapezio' | 'losango';
/** `b` é a base (ou diagonal maior), `h` a altura (ou diagonal menor), `t` a base menor do trapézio. */
export const areaDaForma = (f: Forma, b: number, h: number, t: number) =>
  f === 'paralelogramo' ? b * h : f === 'trapezio' ? ((b + t) * h) / 2 : (b * h) / 2;

export const areaPoligono = (f: P[]) => Math.abs(f.reduce((s, p, i) => s + p[0] * f[(i + 1) % f.length][1] - f[(i + 1) % f.length][0] * p[1], 0)) / 2;

/** Figuras compostas, com as partes em que se dividem (y para cima). */
export const FIGURAS: Array<{ nome: string; contorno: P[]; partes: Array<{ nome: string; pontos: P[] }> }> = [
  {
    nome: 'Casa',
    contorno: [[0, 0], [6, 0], [6, 4], [3, 7], [0, 4]],
    partes: [
      { nome: 'retângulo', pontos: [[0, 0], [6, 0], [6, 4], [0, 4]] },
      { nome: 'triângulo', pontos: [[0, 4], [6, 4], [3, 7]] },
    ],
  },
  {
    nome: 'Terreno em L',
    contorno: [[0, 0], [9, 0], [9, 3], [4, 3], [4, 7], [0, 7]],
    partes: [
      { nome: 'retângulo', pontos: [[0, 0], [9, 0], [9, 3], [0, 3]] },
      { nome: 'quadrado', pontos: [[0, 3], [4, 3], [4, 7], [0, 7]] },
    ],
  },
  {
    nome: 'Barco',
    contorno: [[2, 0], [8, 0], [10, 2], [5, 2], [5, 7], [1, 2], [0, 2]],
    partes: [
      { nome: 'trapézio', pontos: [[2, 0], [8, 0], [10, 2], [0, 2]] },
      { nome: 'triângulo', pontos: [[1, 2], [5, 2], [5, 7]] },
    ],
  },
];

export const METAS = {
  bloco24: (c: number, l: number, a: number) => a === 2 && volume(c, l, a) === 24,
  base: (c: number, l: number, a: number) => c === l && volume(c, l, a) === 36 && a > c,
  triangulo12: (f: Forma, b: number, h: number, t: number) => f === 'triangulo' && areaDaForma(f, b, h, t) === 12,
  trapezio18: (f: Forma, b: number, h: number, t: number) => f === 'trapezio' && areaDaForma(f, b, h, t) === 18,
};
