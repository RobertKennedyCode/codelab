/** Colisões em linha reta: conservação da quantidade de movimento e coeficiente de restituição. */
export function depois(m1: number, v1: number, m2: number, v2: number, e: number): [number, number] {
  const cm = (m1 * v1 + m2 * v2) / (m1 + m2);
  return [cm + (m2 * e * (v2 - v1)) / (m1 + m2), cm - (m1 * e * (v2 - v1)) / (m1 + m2)];
}
export const cinetica = (m: number, v: number) => (m * v * v) / 2;
/** Dois carrinhos parados com uma mola que solta a energia E entre eles. */
export function explosao(m1: number, m2: number, energia: number): [number, number] {
  const p = Math.sqrt((2 * energia * m1 * m2) / (m1 + m2));
  return [-p / m1, p / m2];
}
/** Largura de um carrinho, em metros: cresce com a massa. */
export const largura = (m: number) => 0.6 + 0.12 * m;
export interface Batida { t: number; antes: [number, number]; depois: [number, number]; x1: number; x2: number }
/** Hora do choque; `null` quando não se encontram. */
export function choque(x1: number, x2: number, m1: number, v1: number, m2: number, v2: number) {
  const vao = x2 - x1 - (largura(m1) + largura(m2)) / 2;
  return v1 - v2 > 1e-9 ? vao / (v1 - v2) : null;
}
export const NOME = (e: number) => (e >= 0.999 ? 'elástica' : e <= 0.001 ? 'perfeitamente inelástica' : 'parcialmente elástica');
