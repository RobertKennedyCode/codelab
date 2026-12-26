/** Cálculos da simulação de Frações. Só números inteiros, sem tocar na tela. */
export interface Fracao {
  num: number;
  den: number;
}

export const DEN_MAXIMO = 12;
/** A fração pode passar de um inteiro, até o limite de dois. */
export const INTEIROS_MAXIMO = 2;

/** Mantém a fração dentro dos limites da simulação. */
export function limitar({ num, den }: Fracao): Fracao {
  const d = Math.min(DEN_MAXIMO, Math.max(1, den));
  return { num: Math.min(INTEIROS_MAXIMO * d, Math.max(0, num)), den: d };
}

export function mdc(a: number, b: number): number {
  return b === 0 ? a : mdc(b, a % b);
}

export function simplificar({ num, den }: Fracao): Fracao {
  const divisor = mdc(num, den);
  return { num: num / divisor, den: den / divisor };
}

/** Compara por produto cruzado, sem erro de arredondamento. */
export function comparar(a: Fracao, b: Fracao): '<' | '=' | '>' {
  const diferenca = a.num * b.den - b.num * a.den;
  return diferenca < 0 ? '<' : diferenca > 0 ? '>' : '=';
}

/** Reescreve as duas frações com o menor denominador comum. */
export function denominadorComum(a: Fracao, b: Fracao): [Fracao, Fracao] {
  const den = (a.den / mdc(a.den, b.den)) * b.den;
  return [
    { num: a.num * (den / a.den), den },
    { num: b.num * (den / b.den), den },
  ];
}

/** Resultado da divisão, com "≈" quando a representação decimal não termina em 3 casas. */
export function divisao({ num, den }: Fracao): string {
  const exata = (num * 1000) % den === 0;
  const valor = (num / den).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  return `${num} ÷ ${den} ${exata ? '=' : '≈'} ${valor}`;
}
