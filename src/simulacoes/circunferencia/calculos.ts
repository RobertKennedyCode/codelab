/** Circunferência: raio, diâmetro, comprimento e o número pi. */
export const comprimento = (d: number) => Math.PI * d;
export const num = (n: number, casas = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas });

/** Ponto da circunferência; o ângulo cresce no sentido anti-horário e o y aponta para baixo (tela). */
export const naCircunferencia = (cx: number, cy: number, r: number, graus: number) => {
  const a = (graus * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) };
};
export const distancia = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

/** Raio do compasso: de 1 a 5 cm, de meio em meio. */
export const limitarRaio = (r: number) => Math.min(5, Math.max(1, Math.round(r * 2) / 2));

export const OBJETOS = [
  { nome: 'Moeda', d: 2.7 },
  { nome: 'Tampa de pote', d: 8 },
  { nome: 'CD', d: 12 },
  { nome: 'Prato', d: 26 },
  { nome: 'Roda de bicicleta', d: 66 },
];

/** Medida como se faz com barbante e régua: arredondada ao milímetro. */
export const medir = (d: number) => {
  const c = Math.round(comprimento(d) * 10) / 10;
  return { d, c, razao: c / d };
};
export const media = (vs: number[]) => (vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : 0);
/** Quantos diâmetros inteiros cabem num trecho e quanto sobra, em diâmetros. */
export const diametrosEm = (trecho: number, d: number) => ({ inteiros: Math.floor(trecho / d + 1e-9), sobra: trecho / d - Math.floor(trecho / d + 1e-9) });

export const METAS = {
  diametro: (r: number) => 2 * r === 7,
  comprimento: (r: number) => Math.abs(comprimento(2 * r) - 25) < 1,
  ponto: (r: number) => r === 4.5,
};
