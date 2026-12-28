/** Mitose e meiose de uma célula com 2n = 4: dois pares de cromossomos. */
export interface Cromatide { par: 0 | 1; origem: 'm' | 'p'; copia: 0 | 1 }
export const CROMATIDES: Cromatide[] = ([0, 1] as const).flatMap((par) => (['m', 'p'] as const).flatMap((origem) => ([0, 1] as const).map((copia) => ({ par, origem, copia }))));
export interface Lugar { x: number; y: number }
export interface Fase { nome: string; texto: string; celulas: number; /** Cromossomos por célula. */ cromossomos: number; lugar: (c: Cromatide, trocado: boolean) => Lugar }
const j = (c: Cromatide) => (c.copia ? 1 : -1) * 9; // irmãs lado a lado
const mae = (c: Cromatide) => (c.origem === 'm' ? -1 : 1);
const solta = (c: Cromatide, dx = 0): Lugar => ({ x: 500 + dx + [[-95, 45], [75, -80]][c.par][c.origem === 'm' ? 0 : 1] + j(c), y: 270 + [[-45, 60], [55, -40]][c.par][c.origem === 'm' ? 0 : 1] });
const linha = (c: Cromatide) => c.par * 2 + (c.origem === 'm' ? 0 : 1);
export const MITOSE: Fase[] = [
  { nome: 'Interfase', texto: 'O DNA já foi duplicado: cada cromossomo tem duas cromátides-irmãs.', celulas: 1, cromossomos: 4, lugar: (c) => solta(c) },
  { nome: 'Prófase', texto: 'Os cromossomos se condensam e o envoltório do núcleo se desfaz.', celulas: 1, cromossomos: 4, lugar: (c) => solta(c) },
  { nome: 'Metáfase', texto: 'Os cromossomos se alinham, um a um, no meio da célula.', celulas: 1, cromossomos: 4, lugar: (c) => ({ x: 500 + j(c), y: 130 + linha(c) * 92 }) },
  { nome: 'Anáfase', texto: 'As cromátides-irmãs se separam e vão para lados opostos.', celulas: 1, cromossomos: 8, lugar: (c) => ({ x: 500 + (c.copia ? 125 : -125), y: 145 + linha(c) * 82 }) },
  { nome: 'Telófase', texto: 'Dois núcleos se formam e o citoplasma se divide.', celulas: 2, cromossomos: 4, lugar: (c) => ({ x: 500 + (c.copia ? 1 : -1) * 185 + (linha(c) % 2 ? 32 : -32), y: 225 + (linha(c) > 1 ? 80 : 0) }) },
];
/** Lado (−1 ou 1) para onde vai cada homólogo; trocar a orientação do 2º par muda a combinação. */
const lado = (c: Cromatide, trocado: boolean) => mae(c) * (c.par === 1 && trocado ? -1 : 1);
const naCelula = (c: Cromatide, t: boolean): Lugar => ({ x: 500 + lado(c, t) * 185 + j(c), y: 215 + c.par * 105 });
export const MEIOSE: Fase[] = [
  { nome: 'Interfase', texto: 'O DNA já foi duplicado, como antes da mitose.', celulas: 1, cromossomos: 4, lugar: (c) => solta(c) },
  { nome: 'Prófase I', texto: 'Os homólogos se emparelham e podem trocar pedaços: é a permuta.', celulas: 1, cromossomos: 4, lugar: (c) => ({ x: 500 + (c.par ? 85 : -85) + mae(c) * 20 + j(c), y: 270 + (c.par ? 25 : -25) }) },
  { nome: 'Metáfase I', texto: 'Os pares de homólogos se alinham no meio, em orientação ao acaso.', celulas: 1, cromossomos: 4, lugar: (c, t) => ({ x: 500 + lado(c, t) * 24 + j(c), y: 195 + c.par * 150 }) },
  { nome: 'Anáfase I', texto: 'Os homólogos se separam. As cromátides-irmãs continuam juntas.', celulas: 1, cromossomos: 4, lugar: (c, t) => ({ x: 500 + lado(c, t) * 130 + j(c), y: 195 + c.par * 150 }) },
  { nome: 'Fim da meiose I', texto: 'Duas células, cada uma com um cromossomo de cada par.', celulas: 2, cromossomos: 2, lugar: naCelula },
  { nome: 'Metáfase II', texto: 'Em cada célula, os cromossomos se alinham. O DNA não foi duplicado de novo.', celulas: 2, cromossomos: 2, lugar: (c, t) => ({ x: 500 + lado(c, t) * 185 + (c.par ? 42 : -42), y: 270 + (c.copia ? 9 : -9) }) },
  { nome: 'Anáfase II', texto: 'Agora as cromátides-irmãs se separam.', celulas: 2, cromossomos: 4, lugar: (c, t) => ({ x: 500 + lado(c, t) * 185 + (c.par ? 38 : -38), y: 270 + (c.copia ? 85 : -85) }) },
  { nome: 'Fim da meiose II', texto: 'Quatro células com metade dos cromossomos: são os gametas.', celulas: 4, cromossomos: 2, lugar: (c, t) => ({ x: 500 + lado(c, t) * 185 + (c.par ? 30 : -30), y: 270 + (c.copia ? 125 : -125) }) },
];
/** Combinações de cromossomos possíveis nos gametas, sem contar a permuta. */
export const combinacoes = (pares: number) => 2 ** pares;
/** Agrupa as cromátides por célula na última fase. */
export function celulasFinais(fases: Fase[], trocado: boolean) {
  const grupos = new Map<string, Cromatide[]>();
  const f = fases.at(-1)!;
  for (const c of CROMATIDES) {
    const { x, y } = f.lugar(c, trocado);
    const k = `${x < 500}|${f.celulas > 2 ? y < 270 : ''}`;
    grupos.set(k, [...(grupos.get(k) ?? []), c]);
  }
  return [...grupos.values()];
}
