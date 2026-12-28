/** pH a 25 °C para ácidos e bases fortes, com a autoionização da água. */
export const KW = 1e-14;
/** Concentração de H⁺ quando sobra `excesso` de ácido (positivo) ou de base (negativo), em mol/L. */
export function hidrogenio(excesso: number) {
  const raiz = Math.sqrt(excesso * excesso + 4 * KW);
  // Forma estável nos dois sinais: evita subtrair números quase iguais.
  return excesso >= 0 ? (excesso + raiz) / 2 : (2 * KW) / (raiz - excesso);
}
export const ph = (excesso: number) => -Math.log10(hidrogenio(excesso));
export const diluir = (c: number, vezes: number) => c / vezes;
/** Titulação: `va` mL de ácido `ca` recebendo `vb` mL de base `cb` (fortes, 1 para 1). */
export const titular = (ca: number, va: number, cb: number, vb: number) => ph((ca * va - cb * vb) / (va + vb));
export const classificar = (v: number) => (v < 6.95 ? 'ácida' : v > 7.05 ? 'básica' : 'neutra');

/** Valores típicos e aproximados: variam com a marca, a concentração e a temperatura. */
export const SUBSTANCIAS = [
  { id: 'limao', nome: 'Suco de limão', ph: 2.3, cor: '#f4f1b8' }, { id: 'vinagre', nome: 'Vinagre', ph: 2.9, cor: '#f3e6c4' },
  { id: 'cafe', nome: 'Café', ph: 5, cor: '#5a3415' }, { id: 'leite', nome: 'Leite', ph: 6.6, cor: '#ffffff' },
  { id: 'agua', nome: 'Água pura', ph: 7, cor: '#d9efff' }, { id: 'mar', nome: 'Água do mar', ph: 8.1, cor: '#b9dff0' },
  { id: 'magnesia', nome: 'Leite de magnésia', ph: 10.5, cor: '#f8f9fa' }, { id: 'sanitaria', nome: 'Água sanitária', ph: 12.5, cor: '#eef6d8' },
];
const CORES: Array<[ph: number, r: number, g: number, b: number]> = [[0, 200, 20, 40], [3, 235, 90, 40], [5, 250, 180, 40], [7, 90, 180, 70], [9, 40, 140, 160], [11, 45, 75, 190], [14, 90, 30, 140]];
/** Cor do indicador universal, por interpolação. */
export function corDoIndicador(v: number) {
  const x = Math.min(14, Math.max(0, v));
  const i = Math.max(1, CORES.findIndex(([p]) => p >= x));
  const [a, b] = [CORES[i - 1], CORES[i]];
  const f = (x - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)).join(' ')})`;
}
