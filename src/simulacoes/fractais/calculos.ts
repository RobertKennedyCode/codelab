/** Fractais: curvas e figuras construídas por repetição. */
export interface P { x: number; y: number }
export const TIPOS = {
  koch: { nome: 'Floco de Koch', pecas: 4, reduz: 3, inicio: 3, peca: 'lados', medida: 'perímetro' },
  sierpinski: { nome: 'Triângulo de Sierpinski', pecas: 3, reduz: 2, inicio: 1, peca: 'triângulos', medida: 'área' },
  tapete: { nome: 'Tapete de Sierpinski', pecas: 8, reduz: 3, inicio: 1, peca: 'quadrados', medida: 'área' },
  cantor: { nome: 'Conjunto de Cantor', pecas: 2, reduz: 3, inicio: 1, peca: 'segmentos', medida: 'comprimento' },
} as const;
export type Tipo = keyof typeof TIPOS;
export const quantos = (t: Tipo, n: number) => TIPOS[t].inicio * TIPOS[t].pecas ** n;
/** Razão da progressão geométrica da medida a cada etapa. */
export const razao = (t: Tipo) => { const { pecas, reduz } = TIPOS[t]; return t === 'koch' || t === 'cantor' ? pecas / reduz : pecas / reduz ** 2; };
export const dimensao = (t: Tipo) => Math.log(TIPOS[t].pecas) / Math.log(TIPOS[t].reduz);
export function koch(n: number, a: P, b: P): P[] {
  if (n === 0) return [a];
  const [dx, dy] = [(b.x - a.x) / 3, (b.y - a.y) / 3];
  const p = { x: a.x + dx, y: a.y + dy };
  const q = { x: a.x + 2 * dx, y: a.y + 2 * dy };
  const c = Math.sqrt(3) / 2;
  const bico = { x: p.x + dx / 2 + dy * c, y: p.y + dy / 2 - dx * c };
  return [...koch(n - 1, a, p), ...koch(n - 1, p, bico), ...koch(n - 1, bico, q), ...koch(n - 1, q, b)];
}
/** Vértices de cima, da esquerda e da direita de cada triângulo que sobra. */
export function sierpinski(n: number, x: number, y: number, l: number): Array<[number, number, number]> {
  if (n === 0) return [[x, y, l]];
  const h = (l * Math.sqrt(3)) / 4;
  return [...sierpinski(n - 1, x, y, l / 2), ...sierpinski(n - 1, x - l / 4, y + h, l / 2), ...sierpinski(n - 1, x + l / 4, y + h, l / 2)];
}
export function tapete(n: number, x: number, y: number, l: number): Array<[number, number, number]> {
  if (n === 0) return [[x, y, l]];
  const k = l / 3;
  return [0, 1, 2].flatMap((i) => [0, 1, 2].flatMap((j) => (i === 1 && j === 1 ? [] : tapete(n - 1, x + i * k, y + j * k, k))));
}
export const cantor = (n: number, x: number, l: number): Array<[number, number]> => (n === 0 ? [[x, l]] : [...cantor(n - 1, x, l / 3), ...cantor(n - 1, x + (2 * l) / 3, l / 3)]);
export interface Galho { a: P; b: P; nivel: number }
export function arvore(nivel: number, angulo: number, razaoDoGalho: number, a: P, tamanho: number, dir = 90, n = 0): Galho[] {
  const g = (dir * Math.PI) / 180;
  const b = { x: a.x + tamanho * Math.cos(g), y: a.y - tamanho * Math.sin(g) };
  const eu = { a, b, nivel: n };
  return n >= nivel ? [eu] : [eu, ...arvore(nivel, angulo, razaoDoGalho, b, tamanho * razaoDoGalho, dir + angulo, n + 1), ...arvore(nivel, angulo, razaoDoGalho, b, tamanho * razaoDoGalho, dir - angulo, n + 1)];
}
/** Jogo do caos: anda uma fração do caminho até um vértice sorteado. */
export const PULO: Record<number, number> = { 3: 1 / 2, 5: 0.618, 6: 2 / 3 };
export function caos(vertices: P[], pulo: number, n: number, semente: number) {
  let s = semente * 7919 + 23;
  let p = { ...vertices[0] };
  return Array.from({ length: n }, () => { s = (s * 16807) % 2147483647; const v = vertices[Math.floor((s / 2147483647) * vertices.length)]; p = { x: p.x + (v.x - p.x) * pulo, y: p.y + (v.y - p.y) * pulo }; return p; });
}
