/** Grandezas diretamente proporcionais, inversamente proporcionais ou não proporcionais. */

export type Natureza = 'direta' | 'inversa' | 'nenhuma';

export interface Relacao {
  id: string;
  nome: string;
  x: string;
  y: string;
  lei: string;
  f: (x: number) => number;
  min: number;
  max: number;
  passo: number;
}

export const RELACOES: Relacao[] = [
  { id: 'feira', nome: 'Maçãs na feira', x: 'quilos', y: 'preço (R$)', lei: 'y = 6 · x', f: (x) => 6 * x, min: 1, max: 10, passo: 1 },
  { id: 'obra', nome: 'Pintando um muro', x: 'pintores', y: 'horas', lei: 'y = 24 ÷ x', f: (x) => 24 / x, min: 1, max: 12, passo: 1 },
  { id: 'taxi', nome: 'Corrida de táxi', x: 'quilômetros', y: 'preço (R$)', lei: 'y = 3 · x + 6', f: (x) => 3 * x + 6, min: 1, max: 10, passo: 1 },
  { id: 'viagem', nome: 'Viagem de 240 km', x: 'velocidade (km/h)', y: 'tempo (h)', lei: 'y = 240 ÷ x', f: (x) => 240 / x, min: 20, max: 120, passo: 10 },
  { id: 'quadrado', nome: 'Área de um quadrado', x: 'lado (m)', y: 'área (m²)', lei: 'y = x²', f: (x) => x * x, min: 1, max: 10, passo: 1 },
  { id: 'idade', nome: 'Idades de irmãos', x: 'idade de Caio', y: 'idade de Bia', lei: 'y = x + 4', f: (x) => x + 4, min: 1, max: 14, passo: 1 },
];

/** Decide pela tabela: razão constante (direta), produto constante (inversa) ou nenhum dos dois. */
export function natureza(pontos: Array<[number, number]>): Natureza {
  const constante = (v: number[]) => v.every((x) => Math.abs(x - v[0]) < 1e-9);
  if (constante(pontos.map(([x, y]) => y / x))) return 'direta';
  if (constante(pontos.map(([x, y]) => x * y))) return 'inversa';
  return 'nenhuma';
}

export const tabela = (r: Relacao) =>
  Array.from({ length: Math.round((r.max - r.min) / r.passo) + 1 }, (_, i) => {
    const x = r.min + i * r.passo;
    return [x, r.f(x)] as [number, number];
  });
