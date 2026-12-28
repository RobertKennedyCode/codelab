/** Acréscimos e descontos com fator multiplicativo. Dinheiro em centavos inteiros. */
export const fator = (p: number) => (100 + p) / 100;
export const aplicar = (centavos: number, p: number) => Math.round((centavos * (100 + p)) / 100);
export const reais = (centavos: number) => `R$ ${(centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const numero = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
export const sinal = (p: number) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${numero(Math.abs(p))}%`;
export const nomeDaMudanca = (p: number) => (p > 0 ? 'acréscimo' : p < 0 ? 'desconto' : 'sem mudança');
/** Variação total, em %, de duas mudanças seguidas. */
export const total = (p: number, q: number) => Math.round((fator(p) * fator(q) - 1) * 10000) / 100;
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const arredondar = (v: number, passo: number) => Math.round(v / passo) * passo;
