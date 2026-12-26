export type Operacao = '+' | '-';
export const LIMITE = 8;

export const limitar = (n: number, limite = LIMITE) => Math.min(limite, Math.max(-limite, Math.round(n)));
export const calcular = (a: number, op: Operacao, b: number) => (op === '+' ? a + b : a - b);
/** Deslocamento na reta: positivo sobe, negativo desce. */
export const deslocamento = (op: Operacao, b: number) => calcular(0, op, b);

/** Número inteiro com sinal, usando o sinal de menos tipográfico. */
export const comSinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
export const conta = (a: number, op: Operacao, b: number) => `(${comSinal(a)}) ${op === '+' ? '+' : '−'} (${comSinal(b)})`;

/** Três respostas diferentes para a previsão: a certa e os enganos comuns. */
export function alternativas(a: number, op: Operacao, b: number): number[] {
  const certa = calcular(a, op, b);
  const todas = [certa, calcular(a, op === '+' ? '-' : '+', b), -certa, Math.abs(a) + Math.abs(b), certa + 2, certa - 2];
  return [...new Set(todas)].slice(0, 3).sort((x, y) => x - y);
}

export function explicar(a: number, op: Operacao, b: number): string {
  const d = deslocamento(op, b);
  const caminho = d === 0 ? 'ficamos no mesmo lugar' : `${d > 0 ? 'subimos' : 'descemos'} ${Math.abs(d)}`;
  const troca = op === '-' ? `Subtrair (${comSinal(b)}) é o mesmo que somar o oposto, (${comSinal(-b)}). ` : '';
  return `${troca}Partindo de ${comSinal(a)}, ${caminho} e chegamos a ${comSinal(calcular(a, op, b))}.`;
}

/** Fichas: cada par (+1 e −1) vale zero. */
export function anularPares(positivas: number, negativas: number) {
  const pares = Math.min(positivas, negativas);
  return { pares, positivas: positivas - pares, negativas: negativas - pares, valor: positivas - negativas };
}
