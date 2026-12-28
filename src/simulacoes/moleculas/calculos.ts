/** Ligações químicas, geometria molecular (repulsão dos pares) e polaridade. */
export interface Elemento { nome: string; en: number; metal: boolean; cor: string; raio: number }
/** Eletronegatividades de Pauling. */
export const ELEMENTOS: Record<string, Elemento> = {
  H: { nome: 'Hidrogênio', en: 2.2, metal: false, cor: '#ffffff', raio: 20 }, C: { nome: 'Carbono', en: 2.55, metal: false, cor: '#495057', raio: 30 },
  N: { nome: 'Nitrogênio', en: 3.04, metal: false, cor: '#1c7ed6', raio: 30 }, O: { nome: 'Oxigênio', en: 3.44, metal: false, cor: '#e03131', raio: 29 },
  F: { nome: 'Flúor', en: 3.98, metal: false, cor: '#94d82d', raio: 26 }, Cl: { nome: 'Cloro', en: 3.16, metal: false, cor: '#37b24d', raio: 34 },
  S: { nome: 'Enxofre', en: 2.58, metal: false, cor: '#fcc419', raio: 34 }, B: { nome: 'Boro', en: 2.04, metal: false, cor: '#ffa8a8', raio: 28 },
  Na: { nome: 'Sódio', en: 0.93, metal: true, cor: '#b197fc', raio: 38 }, Mg: { nome: 'Magnésio', en: 1.31, metal: true, cor: '#8ce99a', raio: 36 }, K: { nome: 'Potássio', en: 0.82, metal: true, cor: '#9775fa', raio: 42 },
};
export const LIGAVEIS = ['H', 'C', 'N', 'O', 'F', 'Cl', 'Na', 'Mg', 'K'];
export type Ligacao = 'iônica' | 'covalente polar' | 'covalente apolar' | 'metálica';
export function ligacao(a: string, b: string): Ligacao {
  const [x, y] = [ELEMENTOS[a], ELEMENTOS[b]];
  if (x.metal && y.metal) return 'metálica';
  if (x.metal !== y.metal) return 'iônica';
  return Math.abs(x.en - y.en) < 0.5 ? 'covalente apolar' : 'covalente polar';
}
export type V3 = [number, number, number];
export interface Molecula { id: string; formula: string; nome: string; centro: string; pontas: Array<{ el: string; v: V3; dupla?: boolean }>; pares: V3[]; geometria: string; angulo?: number }
const g = Math.PI / 180;
/** Duas pontas no plano, com ângulo `a` entre elas, abertas para baixo. */
const v2 = (a: number): V3[] => [-1, 1].map((s) => [s * Math.sin((a / 2) * g), -Math.cos((a / 2) * g), 0]);
/** Três pontas em pirâmide, com ângulo `a` entre cada par. */
function piramide(a: number): V3[] {
  const s = Math.sqrt((2 * (1 - Math.cos(a * g))) / 3); // distância até o eixo
  return [0, 120, 240].map((k) => [s * Math.cos(k * g), -Math.sqrt(1 - s * s), s * Math.sin(k * g)]);
}
export const MOLECULAS: Molecula[] = [
  { id: 'co2', formula: 'CO₂', nome: 'gás carbônico', centro: 'C', pontas: ([[-1, 0, 0], [1, 0, 0]] as V3[]).map((v) => ({ el: 'O', v, dupla: true })), pares: [], geometria: 'linear', angulo: 180 },
  { id: 'h2o', formula: 'H₂O', nome: 'água', centro: 'O', pontas: v2(104.5).map((v) => ({ el: 'H', v })), pares: [[0, 0.58, 0.82], [0, 0.58, -0.82]], geometria: 'angular', angulo: 104.5 },
  { id: 'so2', formula: 'SO₂', nome: 'dióxido de enxofre', centro: 'S', pontas: v2(119).map((v) => ({ el: 'O', v, dupla: true })), pares: [[0, 1, 0]], geometria: 'angular', angulo: 119 },
  { id: 'bf3', formula: 'BF₃', nome: 'trifluoreto de boro', centro: 'B', pontas: [90, 210, 330].map((k) => ({ el: 'F', v: [Math.cos(k * g), Math.sin(k * g), 0] as V3 })), pares: [], geometria: 'trigonal plana', angulo: 120 },
  { id: 'nh3', formula: 'NH₃', nome: 'amônia', centro: 'N', pontas: piramide(107).map((v) => ({ el: 'H', v })), pares: [[0, 1, 0]], geometria: 'piramidal', angulo: 107 },
  { id: 'ch4', formula: 'CH₄', nome: 'metano', centro: 'C', pontas: [[0, 1, 0] as V3, ...piramide(109.47)].map((v) => ({ el: 'H', v })), pares: [], geometria: 'tetraédrica', angulo: 109.5 },
  { id: 'ch3cl', formula: 'CH₃Cl', nome: 'clorometano', centro: 'C', pontas: [[0, 1, 0] as V3, ...piramide(109.47)].map((v, i) => ({ el: i ? 'H' : 'Cl', v })), pares: [], geometria: 'tetraédrica' },
];
export const anguloEntre = (a: V3, b: V3) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b)))) / g;
/** Dipolo de cada ligação (aponta para o átomo mais eletronegativo) e a soma de todos. */
export function dipolos(m: Molecula) {
  const d = m.pontas.map(({ el, v }) => { const k = ELEMENTOS[el].en - ELEMENTOS[m.centro].en; return v.map((x) => x * k) as V3; });
  const soma = d.reduce<V3>((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
  return { ligacoes: d, soma, polar: Math.hypot(...soma) > 0.01 };
}
export function girar([x, y, z]: V3, yaw: number, pitch: number): V3 {
  const [a, b] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
  return [a, y * Math.cos(pitch) - b * Math.sin(pitch), y * Math.sin(pitch) + b * Math.cos(pitch)];
}
