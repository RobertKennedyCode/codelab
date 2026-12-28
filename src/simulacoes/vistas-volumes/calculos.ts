/** Vistas ortogonais de pilhas de cubos e volume de prismas e cilindros. */
/** Alturas das pilhas numa grade 4 × 4; a linha 0 é a do fundo e a 3 é a da frente. */
export type Grade = number[][];
export const LADO = 4;
export const ALTURA_MAXIMA = 4;
export const gradeVazia = (): Grade => Array.from({ length: LADO }, () => Array(LADO).fill(0));
export const cubos = (g: Grade) => g.flat().reduce((s, h) => s + h, 0);

/** Vista de frente: o mais alto de cada coluna, da esquerda para a direita. */
export const frontal = (g: Grade) => Array.from({ length: LADO }, (_, x) => Math.max(...g.map((linha) => linha[x])));
/** Vista pela direita: quem olha desse lado tem a frente à esquerda. */
export const lateral = (g: Grade) => [...g].reverse().map((linha) => Math.max(...linha));
export const superior = (g: Grade) => g.map((linha) => linha.map((h) => h > 0));
export const mesmasVistas = (a: Grade, b: Grade) => JSON.stringify([frontal(a), lateral(a), superior(a)]) === JSON.stringify([frontal(b), lateral(b), superior(b)]);

export type Base = 'retangulo' | 'triangulo' | 'ele';
export const BASES: Record<Base, { nome: string; pontos: (c: number, l: number) => Array<[number, number]>; area: (c: number, l: number) => number; conta: (c: number, l: number) => string }> = {
  retangulo: { nome: 'Retângulo', pontos: (c, l) => [[0, 0], [c, 0], [c, l], [0, l]], area: (c, l) => c * l, conta: (c, l) => `${c} × ${l}` },
  triangulo: { nome: 'Triângulo retângulo', pontos: (c, l) => [[0, 0], [c, l], [0, l]], area: (c, l) => (c * l) / 2, conta: (c, l) => `${c} × ${l} ÷ 2` },
  // Um L: o retângulo c × l sem o canto de um quarto.
  ele: { nome: 'Em forma de L', pontos: (c, l) => [[0, 0], [c / 2, 0], [c / 2, l / 2], [c, l / 2], [c, l], [0, l]], area: (c, l) => (c * l * 3) / 4, conta: (c, l) => `${c} × ${l} − ${c / 2} × ${l / 2}`.replace(/\./g, ',') },
};
export const PI = 3.14;
export const volumeCilindro = (r: number, h: number) => PI * r * r * h;
