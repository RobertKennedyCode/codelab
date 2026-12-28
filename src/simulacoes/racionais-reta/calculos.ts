/** Números racionais como frações exatas [numerador, denominador], com denominador positivo. */
export type Racional = [number, number];
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export function racional(n: number, d = 1): Racional {
  const m = mdc(Math.abs(n), Math.abs(d)) || 1;
  const s = d < 0 ? -1 : 1;
  return [(s * n) / m + 0, (s * d) / m];
}
export const valor = ([n, d]: Racional) => n / d;
export const somar = (a: Racional, b: Racional) => racional(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const subtrair = (a: Racional, b: Racional) => somar(a, [-b[0], b[1]]);
export const multiplicar = (a: Racional, b: Racional) => racional(a[0] * b[0], a[1] * b[1]);
export const dividir = (a: Racional, b: Racional) => racional(a[0] * b[1], a[1] * b[0]);
export const comparar = (a: Racional, b: Racional) => Math.sign(a[0] * b[1] - b[0] * a[1]);

export type Operacao = 'soma' | 'subtracao' | 'vezes' | 'divisao';
export const SINAIS: Record<Operacao, string> = { soma: '+', subtracao: '−', vezes: '×', divisao: '÷' };
export const operar = (op: Operacao, a: Racional, b: Racional) => ({ soma: somar, subtracao: subtrair, vezes: multiplicar, divisao: dividir })[op](a, b);

const menos = (t: string) => t.replace('-', '−');
export const escrever = ([n, d]: Racional) => menos(d === 1 ? String(n) : `${n}/${d}`);
/** Número misto, só quando há parte inteira e parte fracionária. */
export function misto([n, d]: Racional) {
  const i = Math.floor(Math.abs(n) / d);
  const r = Math.abs(n) % d;
  return i && r ? `${n < 0 ? '−' : ''}${i} e ${r}/${d}` : '';
}
export const decimal = (a: Racional) => menos(valor(a).toLocaleString('pt-BR', { maximumFractionDigits: 3 }));
export const aproximado = ([n, d]: Racional) => (n * 1000) % d !== 0;

/** Saltos de uma operação: cada um vai de um ponto a outro da reta. */
export function saltos(op: Operacao, a: Racional, b: Racional): Array<[number, number]> {
  const x = valor(a);
  const y = valor(b);
  if (op === 'soma') return [[x, x + y]];
  if (op === 'subtracao') return [[x, x - y]];
  if (op === 'vezes') {
    // a é a quantidade (inteira) de saltos de tamanho b; quantidade negativa vira o sentido.
    const passo = Math.sign(x) * y;
    return Array.from({ length: Math.abs(x) }, (_, i) => [passo * i + 0, passo * (i + 1)]);
  }
  // Divisão: quantos saltos de tamanho b cabem até a (o último pode ser um pedaço).
  if (!y) return [];
  const q = x / y;
  const passo = Math.sign(q) * y;
  const n = Math.ceil(Math.abs(q) - 1e-9);
  return Array.from({ length: n }, (_, i) => [passo * i + 0, passo * Math.min(Math.abs(q), i + 1)]);
}
