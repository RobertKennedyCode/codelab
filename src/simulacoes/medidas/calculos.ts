/** Massa, capacidade e volume. Massas em gramas, capacidade em mL, arestas em cm. */
export const PESOS = [1000, 500, 200, 100, 50] as const;
export type Peso = (typeof PESOS)[number];

export const somar = (pesos: number[]) => pesos.reduce((s, p) => s + p, 0);
/** Inclinação dos braços, de −1 (esquerda desce) a 1 (direita desce). */
export const inclinacao = (esquerda: number, direita: number) => (esquerda === direita ? 0 : Math.sign(direita - esquerda) * (0.35 + 0.65 * Math.min(1, Math.abs(direita - esquerda) / 1000)));

const n = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
export const emMassa = (g: number) => (g >= 1000 ? `${n(g / 1000)} kg` : `${n(g)} g`);
export const emCapacidade = (ml: number) => (ml >= 1000 ? `${n(ml / 1000)} L` : `${n(ml)} mL`);

/** Bloco retangular de cubinhos de 1 cm. 1 cm³ guarda 1 mL. */
export const cubinhos = (c: number, l: number, a: number) => c * l * a;
/** Copos inteiros necessários para juntar `total` mL. */
export const coposPara = (total: number, copo: number) => Math.ceil(total / copo);
