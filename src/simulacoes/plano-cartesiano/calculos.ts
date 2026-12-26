/** Plano cartesiano (1º quadrante) e figuras semelhantes. */
export type Par = readonly [x: number, y: number];

export const X_MAXIMO = 14;
export const Y_MAXIMO = 10;
export const limitar = ([x, y]: Par): Par => [Math.min(X_MAXIMO, Math.max(0, x)), Math.min(Y_MAXIMO, Math.max(0, y))];
/** Ponto de coordenadas inteiras mais próximo, dentro do plano. */
export const encaixar = ([x, y]: Par): Par => limitar([Math.round(x), Math.round(y)]);

const n = (v: number) => v.toLocaleString('pt-BR');
/** Escreve o par ordenado; com vírgula decimal, separa com ponto e vírgula. */
export const escreverPar = ([x, y]: Par) => `(${n(x)}${Number.isInteger(x) && Number.isInteger(y) ? ',' : ';'} ${n(y)})`;

export const mesmoPonto = (a: Par, b: Par) => a[0] === b[0] && a[1] === b[1];
/** Mesmos vértices, em qualquer ordem. */
export const mesmosVertices = (a: Par[], b: Par[]) => a.length === b.length && b.every((q) => a.some((p) => mesmoPonto(p, q)));

/** Multiplica a abscissa por `kx` e a ordenada por `ky`. */
export const transformar = (figura: Par[], kx: number, ky = kx): Par[] => figura.map(([x, y]) => [x * kx, y * ky]);

export const lados = (figura: Par[]) => figura.map(([x, y], i) => {
  const [a, b] = figura[(i + 1) % figura.length];
  return Math.hypot(a - x, b - y);
});
export const perimetro = (figura: Par[]) => lados(figura).reduce((s, l) => s + l, 0);

/** Área pela fórmula dos trapézios, com sinal positivo no sentido anti-horário. */
const areaComSinal = (figura: Par[]) => figura.reduce((s, [x, y], i) => {
  const [a, b] = figura[(i + 1) % figura.length];
  return s + (x * b - a * y) / 2;
}, 0);
export const area = (figura: Par[]) => Math.abs(areaComSinal(figura));

/** Ângulo interno de cada vértice, em graus, mesmo nos vértices "para dentro". */
export function angulos(figura: Par[]) {
  const sentido = Math.sign(areaComSinal(figura)) || 1;
  return figura.map(([x, y], i) => {
    const [ax, ay] = figura[(i + figura.length - 1) % figura.length];
    const [bx, by] = figura[(i + 1) % figura.length];
    const giro = Math.atan2((bx - x) * (ay - y) - (by - y) * (ax - x), (bx - x) * (ax - x) + (by - y) * (ay - y));
    return (((giro * sentido * 180) / Math.PI) + 360) % 360;
  });
}

const perto = (a: number, b: number) => Math.abs(a - b) < 1e-6;
/** Semelhantes, comparando os vértices na mesma ordem: ângulos iguais e lados proporcionais. */
export function semelhantes(a: Par[], b: Par[]) {
  if (a.length !== b.length) return false;
  const [la, lb] = [lados(a), lados(b)];
  const k = lb[0] / la[0];
  const ab = angulos(b);
  return la.every((l, i) => perto(lb[i], k * l)) && angulos(a).every((g, i) => perto(g, ab[i]));
}

export const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
