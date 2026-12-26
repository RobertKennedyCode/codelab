/** Partilha de uma quantidade em duas partes desiguais. */
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);

/** Razão a : b na forma mais simples; 0 : 0 fica como está. */
export function razao(a: number, b: number): [number, number] {
  const d = mdc(a, b) || 1;
  return [a / d, b / d];
}
/** Divide o total na razão a : b; o total precisa caber em grupos de a + b. */
export function porRazao(total: number, a: number, b: number): [number, number] {
  const grupo = total / (a + b);
  return [a * grupo, b * grupo];
}
/** Uma parte tem `diferenca` a mais que a outra; null quando não dá inteiro. */
export function porDiferenca(total: number, diferenca: number): [number, number] | null {
  const menor = (total - diferenca) / 2;
  return Number.isInteger(menor) && menor >= 0 ? [menor + diferenca, menor] : null;
}
