/** Osmose em células e em um tubo com membrana. Concentrações em % de NaCl (massa por volume). */
export const ISO = 0.9;
/** Parte da hemácia que não troca água (hemoglobina e membrana). */
const FIXO = 0.4;
export const RUPTURA = 1.6;
/** Volume final da hemácia; acima de RUPTURA ela estoura. */
export const hemacia = (c: number) => (c <= 0 ? 3 : Math.min(3, FIXO + ((1 - FIXO) * ISO) / c));
/** Volume do vacúolo da célula vegetal: a parede não deixa passar de 10%. */
export const vegetal = (c: number) => (c < ISO ? 1 + 0.1 * (1 - c / ISO) : FIXO + ((1 - FIXO) * ISO) / c);
export const meio = (c: number) => (Math.abs(c - ISO) < 0.051 ? 'isotônico' : c < ISO ? 'hipotônico' : 'hipertônico');
export const estadoHemacia = (c: number) => (hemacia(c) > RUPTURA ? 'incha e estoura (hemólise)' : meio(c) === 'isotônico' ? 'não muda' : c < ISO ? 'incha' : 'murcha');
export const estadoVegetal = (c: number) => (meio(c) === 'isotônico' ? 'flácida' : c < ISO ? 'túrgida: a parede segura' : 'plasmolisada: encolhe dentro da parede');
/** Tubo em U com 1 L de cada lado; a água passa até as concentrações se igualarem. */
export function tubo(c1: number, c2: number, t: number) {
  const soma = c1 + c2;
  const alvo = soma ? (2 * c1) / soma : 1;
  const v1 = 1 + (alvo - 1) * (1 - Math.exp(-t / 2.5));
  return { v1, v2: 2 - v1, c1: c1 / v1, c2: c2 / (2 - v1) };
}
