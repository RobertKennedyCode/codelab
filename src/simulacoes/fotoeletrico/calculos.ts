/** Efeito fotoelétrico. Energias em eV e comprimentos de onda em nm. */
export const HC = 1239.84;
export const METAIS = [
  { id: 'cesio', nome: 'Césio', w: 2.1, cor: '#d8c27a' },
  { id: 'sodio', nome: 'Sódio', w: 2.3, cor: '#c9ced6' },
  { id: 'calcio', nome: 'Cálcio', w: 2.9, cor: '#b8b5ae' },
  { id: 'zinco', nome: 'Zinco', w: 4.3, cor: '#9fb0bf' },
  { id: 'cobre', nome: 'Cobre', w: 4.7, cor: '#c8743c' },
] as const;
export const foton = (nm: number) => HC / nm;
/** Em 10¹⁴ Hz. */
export const frequencia = (nm: number) => 2997.92 / nm;
export const limiar = (w: number) => HC / w;
export const cinetica = (nm: number, w: number) => Math.max(0, foton(nm) - w);
/** Corrente relativa: proporcional aos fótons; a tensão contrária barra os elétrons mais lentos. */
export function corrente(luz: number, nm: number, w: number, tensao: number) {
  const k = cinetica(nm, w);
  if (k <= 0 || luz <= 0) return 0;
  return luz * (tensao >= 0 ? 1 : Math.max(0, 1 + tensao / k));
}
/** Cor aproximada da luz; fora do visível, um tom de referência. */
export function corDaLuz(nm: number) {
  if (nm < 380) return '#7048e8';
  if (nm > 750) return '#8b1e1e';
  const p: Array<[number, [number, number, number]]> = [[380, [120, 40, 200]], [440, [40, 60, 255]], [490, [0, 200, 255]], [520, [0, 200, 60]], [580, [250, 220, 0]], [620, [255, 120, 0]], [680, [240, 20, 20]], [751, [150, 10, 10]]];
  const i = p.findIndex(([x]) => nm < x);
  const j = Math.max(1, i);
  const [[a, ca], [b, cb]] = [p[j - 1], p[j]];
  return `rgb(${ca.map((v, n) => Math.round(v + ((cb[n] - v) * (nm - a)) / (b - a))).join(',')})`;
}
export const faixa = (nm: number) => (nm < 380 ? 'ultravioleta' : nm > 750 ? 'infravermelho' : nm < 450 ? 'violeta' : nm < 495 ? 'azul' : nm < 570 ? 'verde' : nm < 590 ? 'amarela' : nm < 620 ? 'laranja' : 'vermelha');
