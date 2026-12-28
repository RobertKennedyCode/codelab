/** Transformações no plano cartesiano: translação, reflexão, rotação e multiplicação das coordenadas. */
export type P = [number, number];
export type Eixo = 'x' | 'y' | 'origem';
export type Giro = 90 | 180 | 270;

export const LIMITE = { x: 8, y: 6 };
export const FIGURAS: Array<{ nome: string; pontos: P[] }> = [
  { nome: 'Triângulo', pontos: [[1, 1], [4, 1], [1, 3]] },
  { nome: 'Degrau', pontos: [[1, 1], [2, 1], [2, 2], [4, 2], [4, 3], [1, 3]] },
  { nome: 'Trapézio', pontos: [[1, 1], [4, 1], [2, 3], [1, 3]] },
  { nome: 'Barco', pontos: [[1, 2], [2, 1], [3, 1], [4, 2], [3, 2], [2, 3], [2, 2]] },
];
export const LETRAS = 'ABCDEFG';

const z = (n: number) => (Math.abs(n) < 1e-9 ? 0 : n);
export const transladar = (ps: P[], dx: number, dy: number): P[] => ps.map(([x, y]) => [x + dx, y + dy]);
export const refletir = (ps: P[], eixo: Eixo): P[] => ps.map(([x, y]) => [z(eixo === 'x' ? x : -x), z(eixo === 'y' ? y : -y)]);
/** Gira em torno da origem, no sentido anti-horário. */
export const girar = (ps: P[], graus: number): P[] => {
  const a = (graus * Math.PI) / 180;
  const limpo = (n: number) => z(Math.round(n * 1e6) / 1e6);
  return ps.map(([x, y]) => [limpo(x * Math.cos(a) - y * Math.sin(a)), limpo(x * Math.sin(a) + y * Math.cos(a))]);
};
export const multiplicar = (ps: P[], a: number, b: number): P[] => ps.map(([x, y]) => [z(a * x), z(b * y)]);
/** Posição intermediária entre a figura e a imagem (só para a animação). */
export const entre = (de: P[], ate: P[], t: number): P[] => de.map(([x, y], i) => [x + (ate[i][0] - x) * t, y + (ate[i][1] - y) * t]);

export const dentro = (ps: P[]) => ps.every(([x, y]) => Math.abs(x) <= LIMITE.x && Math.abs(y) <= LIMITE.y);
export const iguais = (a: P[], b: P[]) => a.length === b.length && a.every(([x, y], i) => x === b[i][0] && y === b[i][1]);

/** Deslocamento ajustado para a figura não sair da malha. */
export function limitarDeslocamento(ps: P[], dx: number, dy: number): P {
  const faixa = (vs: number[], limite: number, d: number) => Math.min(limite - Math.max(...vs), Math.max(-limite - Math.min(...vs), d));
  return [faixa(ps.map((p) => p[0]), LIMITE.x, dx), faixa(ps.map((p) => p[1]), LIMITE.y, dy)];
}

export const num = (n: number) => String(Math.round(n * 10) / 10).replace('-', '−').replace('.', ',');
export const par = ([x, y]: P) => `(${num(x)}; ${num(y)})`;

/** Comandos do desafio. */
export type Comando = 'esq' | 'dir' | 'cima' | 'baixo' | 'espX' | 'espY' | 'girar' | 'dobrar';
export function aplicar(ps: P[], c: Comando): P[] {
  const nova: P[] =
    c === 'esq' ? transladar(ps, -1, 0)
    : c === 'dir' ? transladar(ps, 1, 0)
    : c === 'cima' ? transladar(ps, 0, 1)
    : c === 'baixo' ? transladar(ps, 0, -1)
    : c === 'espX' ? refletir(ps, 'x')
    : c === 'espY' ? refletir(ps, 'y')
    : c === 'girar' ? girar(ps, 90)
    : multiplicar(ps, 2, 2);
  // Se a imagem sair da malha, o comando não vale.
  return dentro(nova) ? nova : ps;
}

const T = FIGURAS[0].pontos;
export const METAS = {
  mover: transladar(T, -6, -5),
  espelhar: refletir(T, 'y'),
  meiaVolta: girar(T, 180),
  ampliar: multiplicar(T, 2, 2),
  combinar: transladar(refletir(T, 'x'), -5, 0),
};

/** Frisos: como cada cópia do carimbo sai da anterior. */
export type Friso = 'transladar' | 'espelhar' | 'girar' | 'deslizar';
/** Orientação da cópia `i`: vira na horizontal e/ou na vertical. */
export function copiaDoFriso(f: Friso, i: number): { h: 1 | -1; v: 1 | -1 } {
  const impar = i % 2 === 1;
  if (f === 'espelhar') return { h: impar ? -1 : 1, v: 1 };
  if (f === 'girar') return { h: impar ? -1 : 1, v: impar ? -1 : 1 };
  if (f === 'deslizar') return { h: 1, v: impar ? -1 : 1 };
  return { h: 1, v: 1 };
}
