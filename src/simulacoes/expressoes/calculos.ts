/** Valor numérico de expressões e equações do tipo ax² = b. */

export interface Expressao {
  id: string;
  texto: string;
  usaY: boolean;
  /** Escreve a expressão com os valores no lugar das letras. */
  substituir: (x: string, y: string) => string;
  valor: (x: number, y: number) => number;
}

export const EXPRESSOES: Expressao[] = [
  { id: 'linear', texto: '2x + 3', usaY: false, substituir: (x) => `2 · ${x} + 3`, valor: (x) => 2 * x + 3 },
  { id: 'quadratica', texto: 'x² − 4x', usaY: false, substituir: (x) => `${x}² − 4 · ${x}`, valor: (x) => x * x - 4 * x },
  { id: 'duas', texto: '3x − 2y', usaY: true, substituir: (x, y) => `3 · ${x} − 2 · ${y}`, valor: (x, y) => 3 * x - 2 * y },
  { id: 'soma2', texto: '(x + y)²', usaY: true, substituir: (x, y) => `(${x} + ${y})²`, valor: (x, y) => (x + y) ** 2 },
  { id: 'quadrados', texto: 'x² + y²', usaY: true, substituir: (x, y) => `${x}² + ${y}²`, valor: (x, y) => x * x + y * y },
  { id: 'distribui', texto: '5(x − 1) + x', usaY: false, substituir: (x) => `5 · (${x} − 1) + ${x}`, valor: (x) => 5 * (x - 1) + x },
];

/** Número como entra na expressão: negativos vão entre parênteses. */
export const entre = (v: number) => (v < 0 ? `(−${-v})` : `${v}`);

/** Soluções reais de ax² = b, com a > 0. */
export function solucoes(a: number, b: number): number[] {
  const q = b / a;
  if (q < 0) return [];
  if (q === 0) return [0];
  const r = Math.sqrt(q);
  return [-r, r];
}
