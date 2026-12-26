/** Contas dos instrumentos de medida. */
export interface Ponto { x: number; y: number }

/**
 * Quantas unidades reais vale uma unidade do desenho em cada eixo.
 * `y: null` indica que a vertical está fora de escala: mede-se só na horizontal.
 */
export interface Escala { x: number; y: number | null; unidade: string }

export const distancia = (a: Ponto, b: Ponto, { x, y }: Escala) => Math.hypot((b.x - a.x) * x, y === null ? 0 : (b.y - a.y) * y);

export const numero = (n: number, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

/** Cronômetro que conta o tempo da simulação, não o do relógio de parede. */
export function criarCronometro() {
  let total = 0;
  let ligado = false;
  return {
    get total() { return total; },
    get ligado() { return ligado; },
    alternar() { ligado = !ligado; },
    zerar() { total = 0; ligado = false; },
    avancar(andou: number) { if (ligado && andou > 0) total += andou; },
  };
}
