/**
 * Olho reduzido: um só dioptro, meio de índice 1,336 e lentes delgadas.
 * Vergências em dioptrias (1/m), distâncias internas em milímetros.
 * `erro` é o grau que o olho "pede": negativo na miopia, positivo na hipermetropia.
 */
export type Defeito = 'normal' | 'miopia' | 'hipermetropia' | 'presbiopia';

export const N_OLHO = 1.336;
export const POTENCIA_OLHO = 60;
export const LONGE = 6;
export const PERTO = 0.25;
/** Desfocagem que ainda passa por nítida. */
export const TOLERANCIA = 0.3;

export const OLHOS: Record<Defeito, { nome: string; erro: number; acomodacao: number; formato: string }> = {
  normal: { nome: 'Olho sem defeito', erro: 0, acomodacao: 10, formato: 'O tamanho do olho combina com a força da córnea e do cristalino.' },
  miopia: { nome: 'Miopia', erro: -3, acomodacao: 10, formato: 'Olho comprido demais (ou córnea muito curva): a imagem do que está longe se forma antes da retina.' },
  hipermetropia: { nome: 'Hipermetropia', erro: 4, acomodacao: 6, formato: 'Olho curto demais: sem esforço, a imagem se formaria atrás da retina.' },
  presbiopia: { nome: 'Presbiopia (vista cansada)', erro: 0, acomodacao: 1, formato: 'Com a idade o cristalino endurece e quase não muda de forma para ver de perto.' },
};

/** Comprimento do olho, em mm: onde a retina fica. */
export const comprimentoDoOlho = (erro: number) => (N_OLHO / (POTENCIA_OLHO + erro)) * 1000;

/** Vergência com que a luz de um ponto a `d` metros chega ao olho (d ≥ 6 m conta como infinito). */
export const vergenciaDoObjeto = (d: number) => (d >= LONGE ? 0 : -1 / d);

export interface Foco {
  /** Quanto o cristalino precisou se esforçar (D). */
  acomodacao: number;
  /** Positivo: foco antes da retina. Negativo: depois. */
  desfocagem: number;
  /** Distância do foco à córnea, em mm. */
  focoMm: number;
  retinaMm: number;
  onde: 'na retina' | 'antes da retina' | 'depois da retina';
}

export function focalizar(defeito: Defeito, distancia: number, lente: number): Foco {
  const { erro, acomodacao: maxima } = OLHOS[defeito];
  const chegando = vergenciaDoObjeto(distancia) + lente;
  const acomodacao = Math.min(maxima, Math.max(0, erro - chegando));
  const v = chegando + POTENCIA_OLHO + acomodacao;
  const desfocagem = v - (POTENCIA_OLHO + erro);
  return {
    acomodacao,
    desfocagem,
    focoMm: (N_OLHO / v) * 1000,
    retinaMm: comprimentoDoOlho(erro),
    onde: Math.abs(desfocagem) <= TOLERANCIA ? 'na retina' : desfocagem > 0 ? 'antes da retina' : 'depois da retina',
  };
}

export const nitido = (defeito: Defeito, distancia: number, lente: number) => focalizar(defeito, distancia, lente).onde === 'na retina';

/**
 * Lente bem escolhida: imagem nítida sem o cristalino compensar o erro dela.
 * De longe ele deve ficar quase em repouso (senão a lente está forte demais);
 * de perto, sem esforço excessivo.
 */
export function corrigido(defeito: Defeito, distancia: number, lente: number) {
  const f = focalizar(defeito, distancia, lente);
  return f.onde === 'na retina' && f.acomodacao < (distancia >= LONGE ? 1 : 4.5);
}

export const tipoDeLente = (lente: number) => (lente === 0 ? 'sem lente' : lente > 0 ? 'convergente' : 'divergente');

/** Diâmetro aproximado da pupila (mm) conforme a luz, de 0 (escuro) a 100 (claro). */
export const pupilaMm = (luz: number) => 8 - 6 * Math.min(1, Math.max(0, luz / 100));
