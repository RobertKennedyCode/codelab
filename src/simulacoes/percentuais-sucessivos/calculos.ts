/** Percentuais sucessivos: cada taxa age sobre o valor que sobrou da anterior. */
export const fator = (taxa: number) => 1 + taxa / 100;
/** Valor inicial e o valor depois de cada etapa, em reais. */
export const etapas = (inicial: number, taxas: number[]) => taxas.reduce((l, t) => [...l, Math.round(l[l.length - 1] * fator(t) * 100) / 100], [inicial]);
export const fatorTotal = (taxas: number[]) => taxas.reduce((f, t) => f * fator(t), 1);
/** Uma taxa só, equivalente a todas em sequência, em %. */
export const variacaoTotal = (taxas: number[]) => Math.round((fatorTotal(taxas) - 1) * 1e6) / 1e4;
export const somaDasTaxas = (taxas: number[]) => taxas.reduce((s, t) => s + t, 0);

export const composto = (capital: number, taxa: number, meses: number) => Math.round(capital * fator(taxa) ** meses * 100) / 100;
export const simples = (capital: number, taxa: number, meses: number) => Math.round(capital * (1 + (taxa / 100) * meses) * 100) / 100;
/** Primeiro mês em que o valor a juros compostos chega ao dobro. */
export const mesesParaDobrar = (taxa: number) => Math.ceil(Math.log(2) / Math.log(fator(taxa)) - 1e-9);

export const TAXA = { min: -50, max: 50, passo: 5 };
export const MAXIMO_DE_ETAPAS = 4;
export const sinal = (t: number) => `${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
