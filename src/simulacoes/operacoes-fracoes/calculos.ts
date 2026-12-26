/** Soma, subtração e fração de uma quantidade, sempre com inteiros. */
export interface Fracao { n: number; d: number }

export const DENOMINADORES = [2, 3, 4, 5, 6, 8, 10, 12];
export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));
export const mmc = (a: number, b: number) => (a * b) / mdc(a, b);

export function simplificar({ n, d }: Fracao): Fracao {
  const m = mdc(n, d) || 1;
  return { n: n / m, d: d / m };
}
/** As duas frações escritas com pedaços do mesmo tamanho. */
export function igualar(a: Fracao, b: Fracao): [Fracao, Fracao] {
  const d = mmc(a.d, b.d);
  return [{ n: a.n * (d / a.d), d }, { n: b.n * (d / b.d), d }];
}
export function somar(a: Fracao, b: Fracao): Fracao {
  const [x, y] = igualar(a, b);
  return { n: x.n + y.n, d: x.d };
}
export function subtrair(a: Fracao, b: Fracao): Fracao {
  const [x, y] = igualar(a, b);
  return { n: x.n - y.n, d: x.d };
}
export const maiorOuIgual = (a: Fracao, b: Fracao) => a.n * b.d >= b.n * a.d;
/** n/d de um total que pode ser dividido em d grupos iguais. */
export const deQuantidade = (f: Fracao, total: number) => (total / f.d) * f.n;
export const texto = ({ n, d }: Fracao) => `${n}/${d}`;
