/** Soluções: concentração, diluição e solubilidade. */
export interface Soluto { id: string; nome: string; formula: string; massa: number; /** g por 100 mL, a 20 °C. */ sol: number; cor: string; solido: string }
export const SOLUTOS: Soluto[] = [
  { id: 'sal', nome: 'Sal de cozinha', formula: 'NaCl', massa: 58.44, sol: 36, cor: '#dbe4ff', solido: '#ffffff' },
  { id: 'acucar', nome: 'Açúcar', formula: 'C₁₂H₂₂O₁₁', massa: 342.3, sol: 200, cor: '#fff3bf', solido: '#fffdf2' },
  { id: 'cobre', nome: 'Sulfato de cobre', formula: 'CuSO₄·5H₂O', massa: 249.7, sol: 32, cor: '#1c7ed6', solido: '#339af0' },
  { id: 'kmno4', nome: 'Permanganato de potássio', formula: 'KMnO₄', massa: 158.03, sol: 6.4, cor: '#862e9c', solido: '#5f1d6d' },
];
export const soluto = (id: string) => SOLUTOS.find((s) => s.id === id)!;
export function preparar(s: Soluto, gramas: number, ml: number) {
  const maximo = (s.sol * ml) / 100;
  const dissolvido = Math.min(gramas, maximo);
  return { maximo, dissolvido, fundo: gramas - dissolvido, comum: (dissolvido / ml) * 1000, molar: dissolvido / s.massa / (ml / 1000) };
}
/** C₁V₁ = C₂V₂. */
export const diluir = (c1: number, v1: number, v2: number) => (c1 * v1) / v2;
/** Gramas por 100 g de água, de 0 a 80 °C, de 10 em 10. */
export const CURVAS = {
  kno3: { nome: 'Nitrato de potássio', formula: 'KNO₃', valores: [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169] },
  nacl: { nome: 'Sal de cozinha', formula: 'NaCl', valores: [35.7, 35.8, 36, 36.3, 36.6, 37, 37.3, 37.8, 38.4] },
};
export type Curva = keyof typeof CURVAS;
export function solubilidade(c: Curva, t: number) {
  const v = CURVAS[c].valores;
  const i = Math.min(v.length - 2, Math.floor(t / 10));
  return v[i] + (v[i + 1] - v[i]) * (t / 10 - i);
}
