/** Áreas de figuras planas (m), circunferência e capacidade do bloco retangular (dm e litros). */

export type Figura = 'retangulo' | 'paralelogramo' | 'triangulo' | 'trapezio' | 'losango' | 'circulo';

/** base e altura; no losango são as diagonais; no círculo, `base` é o raio; `menor` é a base menor do trapézio. */
export interface Medidas {
  base: number;
  altura: number;
  menor: number;
}

export function area(f: Figura, { base, altura, menor }: Medidas) {
  if (f === 'circulo') return Math.PI * base * base;
  if (f === 'trapezio') return ((base + menor) * altura) / 2;
  return f === 'triangulo' || f === 'losango' ? (base * altura) / 2 : base * altura;
}
export const circunferencia = (raio: number) => 2 * Math.PI * raio;

/** Volume em dm³, que é o mesmo número de litros. */
export const litros = (c: number, l: number, a: number) => c * l * a;
export const metrosCubicos = (dm3: number) => dm3 / 1000;
/** Altura da água, em dm. */
export const nivel = (c: number, l: number, agua: number) => agua / (c * l);
