/** Contrato entre os dados (catálogo e BNCC) e as telas da plataforma. */
export type Ano = 6 | 7 | 8 | 9;
export type Componente = 'Matemática' | 'Ciências';

export interface HabilidadeBncc {
  codigo: string; // ex.: EF07MA01
  ano: Ano;
  componente: Componente;
  unidadeTematica: string;
  objeto: string;
  /** Texto copiado do documento oficial. */
  texto: string;
}

/** Divisão que as escolas usam nas Ciências do 9º ano. Na BNCC o componente continua sendo Ciências. */
export type Disciplina = 'Física' | 'Química' | 'Biologia';

export interface ItemCatalogo {
  disciplina?: Disciplina;
  id: string;
  ano: Ano;
  componente: Componente;
  titulo: string;
  resumo: string;
  /** Códigos da BNCC; cada um existe na lista de habilidades. */
  habilidades: string[];
  /** Página da simulação (ex.: "fracoes.html"). Sem página = ainda em construção. */
  pagina?: string;
}
