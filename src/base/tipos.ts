/** Habilidade da BNCC, com o texto copiado do documento oficial. */
export interface Habilidade {
  codigo: string;
  texto: string;
}

/** Ligação obrigatória de cada simulação com a BNCC. */
export interface FichaBncc {
  etapa: string;
  ano: string;
  componente: string;
  unidadeTematica: string;
  objeto: string;
  habilidades: Habilidade[];
}

/** Roteiro curto para o professor. */
export interface Roteiro {
  objetivo: string;
  perguntas: string[];
  atividade: string;
}
