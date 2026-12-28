/** Calor e temperatura: modelos simplificados, sem perdas salvo quando indicado. */
export type Material = 'agua' | 'areia' | 'oleo' | 'ferro';
/** Calor específico em J/(g·°C), valores usuais arredondados. */
export const MATERIAIS: Record<Material, { nome: string; c: number; cor: string }> = {
  agua: { nome: 'Água', c: 4.18, cor: '#4dabf7' },
  areia: { nome: 'Areia', c: 0.8, cor: '#e0b566' },
  oleo: { nome: 'Óleo', c: 2.0, cor: '#f2c037' },
  ferro: { nome: 'Ferro', c: 0.45, cor: '#868e96' },
};
export const AMBIENTE = 20;
export const POTENCIA = 500; // W entregues a cada amostra

/** Temperatura após `segundos` de chama. A água não passa de 100 °C (ferve). */
export function aquecer(material: Material, massaG: number, segundos: number) {
  const t = AMBIENTE + (POTENCIA * segundos) / (massaG * MATERIAIS[material].c);
  return material === 'agua' ? Math.min(100, t) : t;
}
export const calorRecebido = (segundos: number) => POTENCIA * segundos;

/** Temperatura de equilíbrio de dois corpos isolados: quem cede = quem recebe. */
export function equilibrio(m1: number, c1: number, t1: number, m2: number, c2: number, t2: number) {
  return (m1 * c1 * t1 + m2 * c2 * t2) / (m1 * c1 + m2 * c2);
}
/** Aproximação gradual (exponencial) até o equilíbrio. */
export function aproximar(inicial: number, final: number, tempo: number, constante = 6) {
  return final + (inicial - final) * Math.exp(-tempo / constante);
}

export type Barra = 'cobre' | 'aluminio' | 'vidro' | 'madeira';
/** Condutividade térmica aproximada, em W/(m·K). */
export const CONDUTORES: Record<Barra, { nome: string; k: number; cor: string }> = {
  cobre: { nome: 'Cobre', k: 400, cor: '#d9773a' },
  aluminio: { nome: 'Alumínio', k: 235, cor: '#ced4da' },
  vidro: { nome: 'Vidro', k: 1, cor: '#a5e3f0' },
  madeira: { nome: 'Madeira', k: 0.15, cor: '#a9713d' },
};
/**
 * Instante em que o pingo de cera na posição `p` (0 a 1) cai. Escala de tempo
 * comprimida: a raiz de k evita que madeira leve horas, mas mantém a ordem.
 */
export const quedaDaCera = (barra: Barra, p: number) => (p * p * 40) / Math.sqrt(CONDUTORES[barra].k / 4);

export interface Garrafa {
  vacuo: boolean;
  espelhada: boolean;
  tampa: boolean;
}
/** Fração da diferença de temperatura perdida por hora, somando os três caminhos. */
export function perdaPorHora({ vacuo, espelhada, tampa }: Garrafa) {
  const conducaoConveccao = vacuo ? 0.015 : 0.2;
  const irradiacao = espelhada ? 0.01 : 0.1;
  const pelaBoca = tampa ? 0.015 : 0.45;
  return conducaoConveccao + irradiacao + pelaBoca;
}
export const temperaturaNaGarrafa = (g: Garrafa, horas: number, inicial = 90) =>
  AMBIENTE + (inicial - AMBIENTE) * Math.exp(-perdaPorHora(g) * horas);
