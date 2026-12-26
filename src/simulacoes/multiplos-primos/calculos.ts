export const divisores = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export const ehPrimo = (n: number) => divisores(n).length === 2;
export const classificar = (n: number) => (n === 1 ? 'nem primo nem composto' : ehPrimo(n) ? 'primo' : 'composto');
/** Arruma n peças em linhas completas de `colunas`; o que não completa é a sobra. */
export const arrumar = (n: number, colunas: number) => ({ linhas: Math.floor(n / colunas), sobra: n % colunas });
/** Retângulos diferentes com n peças; 3 × 4 e 4 × 3 contam uma vez. */
export const retangulos = (n: number): Array<[number, number]> => divisores(n).filter((d) => d * d <= n).map((d) => [d, n / d]);
export const multiplos = (k: number, ate: number) => Array.from({ length: Math.floor(ate / k) }, (_, i) => k * (i + 1));
