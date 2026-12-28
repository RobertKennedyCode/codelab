/** Crescimento exponencial e logístico, e o modelo de Lotka-Volterra para predador e presa. */
export const exponencial = (n0: number, r: number, t: number) => n0 * Math.exp(r * t);
export const logistico = (n0: number, r: number, k: number, t: number) => k / (1 + ((k - n0) / n0) * Math.exp(-r * t));
/** Taxas por ano: nascimento das presas, predação, morte dos predadores e conversão em filhotes. */
export const TAXAS = { a: 0.6, b: 0.03, c: 0.5, d: 0.01 };
export const EQUILIBRIO = { presas: TAXAS.c / TAXAS.d, predadores: TAXAS.a / TAXAS.b };
export type Par = [presas: number, predadores: number];
/** `retirada`: fração extra de predadores retirada por ano (caça, por exemplo). */
const derivada = ([x, y]: Par, retirada: number): Par => [TAXAS.a * x - TAXAS.b * x * y, -(TAXAS.c + retirada) * y + TAXAS.d * x * y];
export const PASSO = 0.05;
/** Série no tempo, por Runge-Kutta de 4ª ordem. */
export function serie(inicio: Par, anos: number, retirada = 0): Par[] {
  const s: Par[] = [inicio];
  const h = PASSO;
  for (let i = 0; i < Math.round(anos / h); i++) {
    const p = s[i];
    const soma = (k: Par, f: number): Par => [p[0] + k[0] * f, p[1] + k[1] * f];
    const k1 = derivada(p, retirada);
    const k2 = derivada(soma(k1, h / 2), retirada);
    const k3 = derivada(soma(k2, h / 2), retirada);
    const k4 = derivada(soma(k3, h), retirada);
    s.push([0, 1].map((j) => p[j] + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as Par);
  }
  return s;
}
