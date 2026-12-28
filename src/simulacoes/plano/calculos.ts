/** Bloco em plano inclinado, com atrito e uma força opcional puxando para cima ao longo da rampa. */
export const G = 9.8;
/** O atrito cinético é menor que o estático; aqui, 75% dele. */
export const CINETICO = 0.75;
export const RAMPA = 5; // metros
export interface Caso { m: number; ang: number; mu: number; f: number }
export function forcas({ m, ang, mu, f }: Caso) {
  const a = (ang * Math.PI) / 180;
  const peso = m * G;
  const px = peso * Math.sin(a);
  const py = peso * Math.cos(a);
  const motriz = f - px; // positivo: para cima da rampa
  const maximo = mu * py;
  const parado = Math.abs(motriz) <= maximo + 1e-9;
  const atrito = parado ? -motriz : -Math.sign(motriz) * maximo * CINETICO;
  return { peso, px, normal: py, maximo, atrito, parado, resultante: parado ? 0 : motriz + atrito, aceleracao: parado ? 0 : (motriz + atrito) / m };
}
/** Ângulo a partir do qual o bloco solto escorrega. */
export const anguloCritico = (mu: number) => (Math.atan(mu) * 180) / Math.PI;
/** Tempo até a ponta da rampa, saindo do repouso a `d` metros dela. */
export const tempoAte = (d: number, a: number) => (a ? Math.sqrt((2 * d) / Math.abs(a)) : Infinity);
