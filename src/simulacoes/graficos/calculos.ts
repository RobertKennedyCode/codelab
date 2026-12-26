/** Tabela de frequências e medidas do gráfico. */
export const MAXIMO = 50;
export const inteiro = (v: number) => Math.min(MAXIMO, Math.max(0, Math.round(Number.isFinite(v) ? v : 0)));
export const total = (valores: number[]) => valores.reduce((s, v) => s + v, 0);
export const maiores = (valores: number[]) => valores.flatMap((v, i) => (v === Math.max(...valores) ? [i] : []));

/** Topo do eixo: o próximo "número redondo" acima do maior valor. */
export function topoDoEixo(maximo: number) {
  const passo = maximo <= 10 ? 2 : maximo <= 25 ? 5 : 10;
  return { topo: Math.max(passo, Math.ceil(maximo / passo) * passo), passo };
}

/** Quantas vezes a coluna de `a` parece maior que a de `b` quando o eixo começa em `inicio`. */
export const razaoAparente = (a: number, b: number, inicio: number) => (a - inicio) / (b - inicio);
