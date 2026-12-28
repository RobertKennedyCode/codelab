/** Semelhança: medidas de triângulos, casos que a garantem e sombras. */
export type P = [number, number];
export interface Medidas {
  /** Lados opostos a A, B e C. */
  lados: [number, number, number];
  angulos: [number, number, number];
}
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export function medidas([a, b, c]: [P, P, P]): Medidas {
  const lados: [number, number, number] = [dist(b, c), dist(a, c), dist(a, b)];
  const [x, y, z] = lados;
  const ang = (o: number, m: number, n: number) => (Math.acos(Math.min(1, Math.max(-1, (m * m + n * n - o * o) / (2 * m * n)))) * 180) / Math.PI;
  return { lados, angulos: [ang(x, y, z), ang(y, x, z), ang(z, x, y)] };
}
/** Compara as formas: os lados em ordem de tamanho têm a mesma razão. */
export function semelhantes(t: [P, P, P], u: [P, P, P], folga = 0.01) {
  const [a, b] = [medidas(t).lados, medidas(u).lados].map((l) => [...l].sort((x, y) => x - y));
  const razoes = a.map((v, i) => b[i] / v);
  return Math.max(...razoes) - Math.min(...razoes) < folga * razoes[0];
}

/** Triângulo de referência: AB = 7, AC = 8, BC = 5, com A na origem e B no eixo horizontal. */
export const REFERENCIA = { ab: 7, ac: 8, bc: 5 };
export const ANGULO_A = (Math.acos((8 * 8 + 7 * 7 - 5 * 5) / (2 * 8 * 7)) * 180) / Math.PI;
export function vertices(ab: number, ac: number, anguloA = ANGULO_A): [P, P, P] {
  const r = (anguloA * Math.PI) / 180;
  return [[0, 0], [ab, 0], [ac * Math.cos(r), ac * Math.sin(r)]];
}

export type Caso = 'aa' | 'lal' | 'lll' | 'lla' | 'um';
export const CASOS: Record<Caso, { nome: string; dado: string; garante: boolean }> = {
  aa: { nome: 'Dois ângulos', dado: 'Â e B̂ iguais aos da referência', garante: true },
  lal: { nome: 'Dois lados e o ângulo entre eles', dado: 'AB e AC na mesma razão, Â igual', garante: true },
  lll: { nome: 'Três lados', dado: 'os três lados na mesma razão', garante: true },
  lla: { nome: 'Dois lados e outro ângulo', dado: 'AB e BC na mesma razão, Â igual', garante: false },
  um: { nome: 'Só um ângulo', dado: 'apenas Â igual ao da referência', garante: false },
};

/** Um triângulo que cumpre os dados do caso; `livre` (0 a 1) mexe no que eles não fixam. */
export function candidato(caso: Caso, livre: number): [P, P, P] {
  const k = 0.55 + 0.55 * livre;
  if (caso === 'aa' || caso === 'lal' || caso === 'lll') return vertices(7 * k, 8 * k);
  // AB = 7 × 0,8 e BC = 5 × 0,8: com Â fixo há duas posições para C (AC = 8 × 0,8 ou 3 × 0,8).
  if (caso === 'lla') return vertices(5.6, livre < 0.5 ? 6.4 : 2.4);
  return vertices(5.6, 2.5 + 5.5 * livre);
}

/** Altura do objeto a partir das sombras medidas no mesmo instante. */
export const alturaPelaSombra = (alturaPessoa: number, sombraPessoa: number, sombra: number) => (alturaPessoa * sombra) / sombraPessoa;
export const sombraDe = (altura: number, anguloDoSol: number) => altura / Math.tan((anguloDoSol * Math.PI) / 180);
