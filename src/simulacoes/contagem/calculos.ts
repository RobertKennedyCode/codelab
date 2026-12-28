/** Princípio multiplicativo, árvore de possibilidades e probabilidade no espaço amostral. */

export const total = (opcoes: number[]) => opcoes.reduce((a, b) => a * b, 1);

/** Caminho na árvore (índice escolhido em cada nível) da folha de número `folha`. */
export function caminho(opcoes: number[], folha: number) {
  const r: number[] = [];
  let resto = folha;
  for (let i = opcoes.length - 1; i >= 0; i--) {
    r[i] = resto % opcoes[i];
    resto = Math.floor(resto / opcoes[i]);
  }
  return r;
}

export type Experimento = 'moedas' | 'dados';
/** Valor de cada face: moeda conta caras (cara = 1), dado vale o número. */
export const FACES: Record<Experimento, number[]> = { moedas: [1, 0], dados: [1, 2, 3, 4, 5, 6] };

export function somas(e: Experimento) {
  const mapa = new Map<number, number>();
  for (const a of FACES[e]) for (const b of FACES[e]) mapa.set(a + b, (mapa.get(a + b) ?? 0) + 1);
  return new Map([...mapa].sort((x, y) => x[0] - y[0]));
}
export const casos = (e: Experimento) => FACES[e].length ** 2;

export function lancar(e: Experimento, vezes: number, sorteio: () => number = Math.random) {
  const faces = FACES[e];
  const face = () => faces[Math.floor(sorteio() * faces.length)];
  return Array.from({ length: vezes }, () => face() + face());
}

const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export const irredutivel = (n: number, d: number): [number, number] => [n / mdc(n, d), d / mdc(n, d)];
