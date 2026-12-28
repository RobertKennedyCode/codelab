/** Divisão longa, dízimas periódicas, fração geratriz e porcentagem. */

export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export const irredutivel = (n: number, d: number): [number, number] => [n / mdc(n, d), d / mdc(n, d)];

export interface Decimal {
  inteiro: number;
  /** Algarismos depois da vírgula que não se repetem. */
  ante: string;
  /** Vazio quando o decimal é exato. */
  periodo: string;
}

/** Expande n/d; `restos[i]` é o resto que gera o algarismo i. */
export function expandir(n: number, d: number): Decimal & { restos: number[] } {
  const inteiro = Math.floor(n / d);
  const restos: number[] = [];
  let digitos = '';
  let r = n % d;
  while (r && !restos.includes(r)) {
    restos.push(r);
    digitos += Math.floor((r * 10) / d);
    r = (r * 10) % d;
  }
  const inicio = r ? restos.indexOf(r) : digitos.length;
  return { inteiro, ante: digitos.slice(0, inicio), periodo: digitos.slice(inicio), restos };
}

/** Os primeiros `casas` algarismos depois da vírgula. */
export function digitosDe({ ante, periodo }: Decimal, casas: number) {
  let s = ante;
  while (periodo && s.length < casas) s += periodo;
  return s.slice(0, casas);
}

export const escrever = (x: Decimal) =>
  x.inteiro + (x.ante || x.periodo ? ',' : '') + x.ante + (x.periodo ? x.periodo.repeat(Math.max(2, Math.ceil(4 / x.periodo.length))) + '…' : '');

/** Método de multiplicar por potências de 10 e subtrair: (grande − pequeno)·x = diferença. */
export function geratriz({ inteiro, ante, periodo }: Decimal) {
  const pequeno = 10 ** ante.length;
  const grande = pequeno * 10 ** periodo.length;
  const diferenca = Number(`${inteiro}${ante}${periodo}`) - Number(`${inteiro}${ante}`);
  return { pequeno, grande, diferenca, fator: grande - pequeno, fracao: irredutivel(diferenca, grande - pequeno) };
}

/** Valor em centavos depois de aplicar a taxa (em %, negativa para desconto). */
export const aplicar = (centavos: number, taxa: number) => Math.round((centavos * (100 + taxa)) / 100);
