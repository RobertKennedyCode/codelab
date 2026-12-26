/** Perímetro e área do quadrado. */
export const perimetro = (lado: number) => 4 * lado;
export const area = (lado: number) => lado * lado;

/** Por quanto ficam multiplicados o perímetro e a área quando o lado é multiplicado por `k`. */
export const efeito = (k: number) => ({ perimetro: perimetro(k) / perimetro(1), area: area(k) / area(1) });

/** Linhas da tabela, para lados de 1 até `maximo`. */
export const tabela = (maximo: number) =>
  Array.from({ length: maximo }, (_, i) => {
    const lado = i + 1;
    return { lado, perimetro: perimetro(lado), area: area(lado), perimetroPorLado: perimetro(lado) / lado, areaPorLado: area(lado) / lado };
  });

export const LADO_MAXIMO = 10;
export const limitarLado = (l: number) => Math.min(LADO_MAXIMO, Math.max(1, Math.round(l)));
