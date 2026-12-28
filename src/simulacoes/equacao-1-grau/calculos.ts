/** Equações do 1º grau: a balança (ax + b = cx + d) e a máquina de operações. */
export interface Lado {
  caixas: number;
  pesos: number;
}
export interface Equacao {
  esq: Lado;
  dir: Lado;
  /** Massa de cada caixa (o valor de x). */
  x: number;
}
export const MAX = { caixas: 6, pesos: 24 };

export const massa = (l: Lado, x: number) => l.caixas * x + l.pesos;
/** −1: desce o lado esquerdo; 0: equilíbrio; 1: desce o direito. */
export const inclinacao = (e: Equacao) => Math.sign(massa(e.dir, e.x) - massa(e.esq, e.x));
/** x está sozinho: uma caixa de um lado e só pesos do outro. */
export const resolvida = (e: Equacao) =>
  inclinacao(e) === 0 &&
  [[e.esq, e.dir], [e.dir, e.esq]].some(([a, b]) => a.caixas === 1 && a.pesos === 0 && b.caixas === 0);

export type Passo = 'peso' | 'caixa' | 'dividir2' | 'dividir3' | 'dividir4';
/** A mesma operação nos dois lados; null quando não dá para fazer com as peças. */
export function nosDois(e: Equacao, passo: Passo): Equacao | null {
  const um = (l: Lado): Lado | null => {
    if (passo === 'peso') return l.pesos ? { ...l, pesos: l.pesos - 1 } : null;
    if (passo === 'caixa') return l.caixas ? { ...l, caixas: l.caixas - 1 } : null;
    const k = Number(passo.slice(-1));
    return l.caixas % k || l.pesos % k ? null : { caixas: l.caixas / k, pesos: l.pesos / k };
  };
  const esq = um(e.esq);
  const dir = um(e.dir);
  return esq && dir ? { ...e, esq, dir } : null;
}
export const acrescentar = (l: Lado, o: keyof Lado): Lado => ({ ...l, [o]: Math.min(MAX[o], l[o] + 1) });

const menos = (n: number) => String(n).replace('-', '−');
export function expressao(a: number, b: number) {
  const termo = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '−x' : `${menos(a)}x`;
  if (!termo) return menos(b);
  return b ? `${termo} ${b > 0 ? '+' : '−'} ${Math.abs(b)}` : termo;
}
export const escrever = (e: Equacao) => `${expressao(e.esq.caixas, e.esq.pesos)} = ${expressao(e.dir.caixas, e.dir.pesos)}`;

export interface Maquina {
  a: number;
  b: number;
  c: number;
}
export const aplicar = (m: Maquina, x: number) => m.a * x + m.b;
/** Desfazendo: primeiro o contrário de somar b, depois o contrário de multiplicar por a. */
export const resolver = (m: Maquina) => (m.c - m.b) / m.a;
export const numero = (v: number) => menos(Math.round(v * 100) / 100).replace('.', ',');
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
