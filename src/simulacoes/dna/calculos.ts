/** Transcrição, tradução pelo código genético padrão e efeito de uma troca de base. */
export type Dna = 'A' | 'T' | 'C' | 'G';
export type Rna = 'A' | 'U' | 'C' | 'G';
/** Fita molde do DNA, lida de 3′ para 5′. */
export const MOLDE = [...'TACCGAAAGCTTACGTTTCCAATT'] as Dna[];
const PAR: Record<Dna, Rna> = { A: 'U', T: 'A', C: 'G', G: 'C' };
export const PAR_DNA: Record<Dna, Dna> = { A: 'T', T: 'A', C: 'G', G: 'C' };
export const PAR_RNA: Record<Rna, Rna> = { A: 'U', U: 'A', C: 'G', G: 'C' };
export const transcrever = (molde: Dna[]) => molde.map((b) => PAR[b]);

// Ordem U, C, A, G nas três posições; * é parada.
const CODIGO = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const ORDEM = 'UCAG';
const NOMES: Record<string, [sigla: string, nome: string]> = {
  A: ['Ala', 'alanina'], R: ['Arg', 'arginina'], N: ['Asn', 'asparagina'], D: ['Asp', 'ácido aspártico'], C: ['Cys', 'cisteína'], Q: ['Gln', 'glutamina'], E: ['Glu', 'ácido glutâmico'], G: ['Gly', 'glicina'], H: ['His', 'histidina'], I: ['Ile', 'isoleucina'],
  L: ['Leu', 'leucina'], K: ['Lys', 'lisina'], M: ['Met', 'metionina'], F: ['Phe', 'fenilalanina'], P: ['Pro', 'prolina'], S: ['Ser', 'serina'], T: ['Thr', 'treonina'], W: ['Trp', 'triptofano'], Y: ['Tyr', 'tirosina'], V: ['Val', 'valina'], '*': ['PARE', 'parada'],
};
export function aminoacido(codon: string) {
  const [a, b, c] = [...codon].map((x) => ORDEM.indexOf(x));
  const [sigla, nome] = NOMES[CODIGO[a * 16 + b * 4 + c]];
  return { sigla, nome };
}
export const codons = (rna: Rna[]) => Array.from({ length: Math.floor(rna.length / 3) }, (_, i) => rna.slice(i * 3, i * 3 + 3).join(''));
/** Do primeiro códon até a parada (sem incluí-la). Sem AUG no início, nada é produzido. */
export function traduzir(rna: Rna[]) {
  const lista = codons(rna).map((c) => aminoacido(c).sigla);
  if (lista[0] !== 'Met') return [];
  const fim = lista.indexOf('PARE');
  return fim < 0 ? lista : lista.slice(0, fim);
}
export const trocar = (molde: Dna[], i: number, b: Dna) => molde.map((x, j) => (j === i ? b : x));
export function efeito(molde: Dna[]) {
  const [antes, depois] = [MOLDE, molde].map((m) => traduzir(transcrever(m)));
  if (molde.join() === MOLDE.join()) return 'Nenhuma base trocada.';
  if (!depois.length) return 'Perda do início: sem o códon AUG, a tradução não começa ali.';
  if (depois.length < antes.length) return 'Sem sentido: surgiu uma parada antes da hora e a proteína ficou curta.';
  if (depois.length > antes.length) return 'Perda da parada: a leitura continua depois do fim.';
  return antes.join() === depois.join() ? 'Silenciosa: o códon mudou, mas o aminoácido é o mesmo.' : 'Troca de sentido: um aminoácido foi substituído por outro.';
}
