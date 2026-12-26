/** Porcentagens sem regra de três: partes de 100 e composição de 10%, 5% e 1%. Dinheiro em centavos inteiros. */
export const limitar = (p: number, max = 100) => Math.min(max, Math.max(0, Math.round(p)));

const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
/** Fração irredutível de p%. */
export function fracao(p: number): [number, number] {
  const d = mdc(p, 100);
  return [p / d, 100 / d];
}
/** p% como decimal brasileiro: 35 → "0,35", 50 → "0,5". */
export const decimal = (p: number) => String(p / 100).replace('.', ',');

/** p% de um total. */
export const parte = (p: number, total: number) => (total * p) / 100;

export const numero = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const reais = (centavos: number) => `R$ ${(centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Quebra p% em pedaços fáceis de calcular de cabeça: 37 → [10, 10, 10, 5, 1, 1]. */
export function compor(p: number): number[] {
  const partes: number[] = [];
  for (const bloco of [50, 10, 5, 1])
    while (p >= bloco) {
      partes.push(bloco);
      p -= bloco;
    }
  return partes;
}

export type Tipo = 'desconto' | 'aumento';
/** Variação e preço final de um desconto ou aumento de p%, em centavos. */
export function preco(original: number, p: number, tipo: Tipo) {
  const variacao = Math.round((original * p) / 100);
  return { variacao, final: tipo === 'desconto' ? original - variacao : original + variacao };
}

/** Célula (0 a 99) da malha 10 × 10, preenchida coluna por coluna, de baixo para cima. */
export const celula = (coluna: number, linha: number) => coluna * 10 + linha;
export const preencher = (p: number) => Array.from({ length: 100 }, (_, i) => i < p);
export const contar = (malha: boolean[]) => malha.filter(Boolean).length;
