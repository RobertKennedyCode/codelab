/** Produtos notáveis, fatoração e equações do 2º grau por fatoração. */
const sinalizado = (v: number, termo: string) => (v ? ` ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 && termo ? '' : Math.abs(v)}${termo}` : '');
/** x² + bx + c escrito como se escreve no caderno. */
export const trinomio = (b: number, c: number) => `x²${sinalizado(b, 'x')}${sinalizado(c, '')}`;
export const fatorLinear = (p: number) => (p === 0 ? 'x' : `(x ${p < 0 ? '+' : '−'} ${Math.abs(p)})`);
/** (x + m)(x + n) = x² + (m + n)x + mn */
export const expandir = (m: number, n: number) => ({ b: m + n, c: m * n });
/** (x − p)(x − q) = 0 */
export const deRaizes = (p: number, q: number) => ({ b: -(p + q) || 0, c: p * q || 0 });
export const avaliar = (b: number, c: number, x: number) => x * x + b * x + c;

export const EQUACOES: Array<[number, number]> = [[2, 3], [1, -4], [-2, -5], [5, -1], [4, 4], [0, 6], [-3, 3], [2, -5]];
export const acertouRaizes = ([p, q]: [number, number], r: number, s: number) => (r === p && s === q) || (r === q && s === p);
