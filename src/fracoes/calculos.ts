/** Cálculos da simulação de Frações. Só números inteiros, sem tocar na tela. */
export interface Fracao {
  num: number;
  den: number;
}

export const DEN_MAXIMO = 24;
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

/* Partilha de pizzas: a fração como resultado de uma divisão. */
export const PIZZAS_MAXIMO = 6;
export const AMIGOS_MAXIMO = 8;

export interface Partilha {
  pizzas: number;
  amigos: number;
}

export function limitarPartilha({ pizzas, amigos }: Partilha): Partilha {
  const entre = (valor: number, maximo: number) => Math.min(maximo, Math.max(1, valor));
  return { pizzas: entre(pizzas, PIZZAS_MAXIMO), amigos: entre(amigos, AMIGOS_MAXIMO) };
}

/**
 * Quantos pedaços cada amigo tira de cada inteiro. O corte é sempre um múltiplo
 * do número de amigos, para a divisão ficar justa, até DEN_MAXIMO pedaços.
 */
export function limitarCortes(cortes: number, amigos: number): number {
  return Math.min(Math.floor(DEN_MAXIMO / amigos), Math.max(1, cortes));
}

/** Cada amigo recebe pizzas/amigos, seja qual for o número de cortes. */
export function partilhar({ pizzas, amigos }: Partilha) {
  const porAmigo: Fracao = { num: pizzas, den: amigos };
  return {
    porAmigo,
    inteiras: Math.floor(pizzas / amigos),
    resto: { num: pizzas % amigos, den: amigos },
  };
}

/* Desafio: o cliente pede uma fração de uma pizza já cortada. */
export interface Pedido extends Fracao {
  cliente: number;
  fatias: number;
}

export const PEDIDOS: Pedido[] = [
  { cliente: 0, num: 1, den: 2, fatias: 4 },
  { cliente: 2, num: 1, den: 4, fatias: 8 },
  { cliente: 4, num: 2, den: 3, fatias: 6 },
  { cliente: 3, num: 3, den: 4, fatias: 8 },
  { cliente: 6, num: 5, den: 6, fatias: 12 },
];

/** A entrega está certa quando entregues/fatias é equivalente à fração pedida. */
export function entregaCerta(entregues: number, { num, den, fatias }: Pedido): boolean {
  return comparar({ num: entregues, den: fatias }, { num, den }) === '=';
}

/** Cortes possíveis de uma pizza. */
export const FATIAS_PIZZA = [8, 10, 12, 24];

/** Divide os pedaços de todos os inteiros em partes iguais; o resto fica na bandeja. */
export function distribuir({ pizzas, amigos }: Partilha, pedacos: number) {
  const total = pizzas * pedacos;
  return { cada: Math.floor(total / amigos), sobra: total % amigos };
}

/** Três palpites para a turma: o certo e os enganos mais comuns, do menor ao maior. */
export function palpites({ pizzas, amigos }: Partilha): Fracao[] {
  const candidatos = [
    { num: pizzas, den: amigos },
    { num: 1, den: amigos },
    { num: amigos, den: pizzas },
    { num: pizzas, den: amigos + 1 },
    { num: pizzas + 1, den: amigos },
  ];
  const distintos = candidatos.filter((c, i) => candidatos.findIndex((o) => comparar(o, c) === '=') === i);
  return distintos.slice(0, 3).sort((a, b) => a.num / a.den - b.num / b.den);
}
