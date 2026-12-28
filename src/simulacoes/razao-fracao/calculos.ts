/** Razão e fração: parte e parte, parte e todo, fração como divisão. */
export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export function simplificar(n: number, d: number): [number, number] {
  const m = mdc(n, d) || 1;
  return [n / m, d / m];
}
/** Fração do todo que é suco, numa mistura de `suco` para `agua`. */
export const doTodo = (suco: number, agua: number) => simplificar(suco, suco + agua);
/** Positivo se a mistura A tem mais suco que a B; zero se têm o mesmo sabor. Compara sem decimais. */
export const comparar = (s1: number, a1: number, s2: number, a2: number) => Math.sign(s1 * (s2 + a2) - s2 * (s1 + a1));
export const decimal = (n: number, d: number) => (n / d).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
/** O decimal de n/d é aproximado quando precisa de mais de três casas. */
export const aproximado = (n: number, d: number) => (n * 1000) % d !== 0;
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
