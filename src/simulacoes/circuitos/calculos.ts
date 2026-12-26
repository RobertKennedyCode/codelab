export type Ligacao = 'serie' | 'paralelo';
export const RESISTENCIA_LAMPADA = 10; // ohms, modelo ideal

export interface Circuito {
  tensao: number;
  ligacao: Ligacao;
  /** Uma entrada por lâmpada: true se está no soquete. */
  lampadas: boolean[];
  fechado: boolean;
}

/** Corrente e potência em cada lâmpada e corrente total (modelo ideal: resistência constante). */
export function analisar({ tensao, ligacao, lampadas, fechado }: Circuito) {
  const R = RESISTENCIA_LAMPADA;
  let correntes: number[];
  if (ligacao === 'serie') {
    const i = fechado && lampadas.every(Boolean) ? tensao / (R * lampadas.length) : 0;
    correntes = lampadas.map(() => i);
  } else correntes = lampadas.map((ligada) => (fechado && ligada ? tensao / R : 0));
  const total = ligacao === 'serie' ? (correntes[0] ?? 0) : correntes.reduce((s, i) => s + i, 0);
  return { correntes, potencias: correntes.map((i) => i * i * R), total };
}

export interface Objeto {
  id: string;
  nome: string;
  conduz: boolean;
  /** Resistência em ohms, para quem conduz (valores ilustrativos). */
  resistencia: number;
  porque: string;
}

export const OBJETOS: Objeto[] = [
  { id: 'moeda', nome: 'Moeda', conduz: true, resistencia: 0, porque: 'É de metal, que tem elétrons livres para se mover.' },
  { id: 'clipe', nome: 'Clipe de aço', conduz: true, resistencia: 0, porque: 'É de aço, um metal.' },
  { id: 'prego', nome: 'Prego de ferro', conduz: true, resistencia: 0, porque: 'É de ferro, um metal.' },
  { id: 'grafite', nome: 'Grafite de lápis', conduz: true, resistencia: 10, porque: 'O grafite não é metal, mas conduz. Como resiste mais, a lâmpada brilha menos.' },
  { id: 'borracha', nome: 'Borracha', conduz: false, resistencia: Infinity, porque: 'É isolante: seus elétrons não circulam livremente.' },
  { id: 'regua', nome: 'Régua de plástico', conduz: false, resistencia: Infinity, porque: 'O plástico é isolante, por isso reveste os fios.' },
  { id: 'palito', nome: 'Palito de madeira seca', conduz: false, resistencia: Infinity, porque: 'A madeira seca é isolante.' },
  { id: 'vidro', nome: 'Bastão de vidro', conduz: false, resistencia: Infinity, porque: 'O vidro, em temperatura ambiente, é isolante.' },
];

export const correnteNoTeste = (tensao: number, objeto: Objeto | undefined) =>
  objeto?.conduz ? tensao / (RESISTENCIA_LAMPADA + objeto.resistencia) : 0;

export const decimal = (n: number) => n.toFixed(2).replace('.', ',');
