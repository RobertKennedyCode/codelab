/** Lançamento sem resistência do ar: velocidade horizontal constante e queda com aceleração g. */
export const LUGARES = [
  { id: 'terra', nome: 'Terra', g: 9.8, escala: 7.4 },
  { id: 'marte', nome: 'Marte', g: 3.7, escala: 2.8 },
  { id: 'lua', nome: 'Lua', g: 1.6, escala: 1.22 },
] as const;
export type Lugar = (typeof LUGARES)[number];
const rad = (graus: number) => (graus * Math.PI) / 180;
export const componentes = (v: number, ang: number) => ({ vx: v * Math.cos(rad(ang)), vy: v * Math.sin(rad(ang)) });
export const tempoDeVoo = (v: number, ang: number, g: number) => (2 * componentes(v, ang).vy) / g;
export const alcance = (v: number, ang: number, g: number) => (v * v * Math.sin(2 * rad(ang))) / g;
export const alturaMaxima = (v: number, ang: number, g: number) => componentes(v, ang).vy ** 2 / (2 * g);
export function em(v: number, ang: number, g: number, t: number) {
  const { vx, vy } = componentes(v, ang);
  return { x: vx * t, y: vy * t - (g * t * t) / 2, vx, vy: vy - g * t };
}
export const TORRE = 45;
export const tempoDeQueda = (h: number, g: number) => Math.sqrt((2 * h) / g);
