/** Cada prato guarda caixas iguais (de massa desconhecida) e pesos de 1 kg. */
export interface Prato { caixas: number; pesos: number }
export interface Balanca { esq: Prato; dir: Prato; x: number }
export const LIMITE = 20;

export const massa = (p: Prato, x: number) => p.caixas * x + p.pesos;
export const diferenca = (b: Balanca) => massa(b.dir, b.x) - massa(b.esq, b.x);
export const equilibrada = (b: Balanca) => diferenca(b) === 0;

export type Operacao = 'tirar-peso' | 'por-peso' | 'tirar-caixa' | 'dobrar' | 'dividir2' | 'dividir3' | 'dividir4';

/** Aplica a operação a um prato; null quando não é possível. */
export function operar(p: Prato, op: Operacao): Prato | null {
  let { caixas, pesos } = p;
  if (op === 'tirar-peso') pesos -= 1;
  else if (op === 'por-peso') pesos += 1;
  else if (op === 'tirar-caixa') caixas -= 1;
  else if (op === 'dobrar') [caixas, pesos] = [caixas * 2, pesos * 2];
  else {
    const k = Number(op.slice(-1));
    if (caixas % k || pesos % k || (!caixas && !pesos)) return null;
    [caixas, pesos] = [caixas / k, pesos / k];
  }
  return caixas < 0 || pesos < 0 || caixas > LIMITE || pesos > LIMITE * 2 ? null : { caixas, pesos };
}
export function nosDois(b: Balanca, op: Operacao): Balanca | null {
  const esq = operar(b.esq, op);
  const dir = operar(b.dir, op);
  return esq && dir ? { esq, dir, x: b.x } : null;
}
/** Resolvida: uma caixa sozinha num prato e só pesos no outro, em equilíbrio. */
export const resolvida = (b: Balanca) =>
  equilibrada(b) && [[b.esq, b.dir], [b.dir, b.esq]].some(([c, p]) => c.caixas === 1 && c.pesos === 0 && p.caixas === 0);

export function escreverPrato({ caixas, pesos }: Prato) {
  const c = caixas === 0 ? '' : caixas === 1 ? 'x' : `${caixas}x`;
  return c && pesos ? `${c} + ${pesos}` : c || String(pesos);
}
export const equacao = (b: Balanca) => {
  const d = diferenca(b);
  return `${escreverPrato(b.esq)} ${d === 0 ? '=' : '≠'} ${escreverPrato(b.dir)}`;
};
