/** Herança de um par de fatores (alelos) com dominância completa, como nos cruzamentos de Mendel. */
export interface Caracteristica {
  id: 'cor' | 'forma' | 'flor' | 'pelo';
  nome: string; letra: string;
  dominante: string; recessivo: string;
  organismo: 'ervilha' | 'cobaia';
}
export const CARACTERISTICAS: Caracteristica[] = [
  { id: 'cor', nome: 'Cor da semente', letra: 'V', dominante: 'amarela', recessivo: 'verde', organismo: 'ervilha' },
  { id: 'forma', nome: 'Textura da semente', letra: 'R', dominante: 'lisa', recessivo: 'rugosa', organismo: 'ervilha' },
  { id: 'flor', nome: 'Cor da flor', letra: 'B', dominante: 'roxa', recessivo: 'branca', organismo: 'ervilha' },
  { id: 'pelo', nome: 'Pelo da cobaia', letra: 'P', dominante: 'preto', recessivo: 'branco', organismo: 'cobaia' },
];
export const caracteristica = (id: Caracteristica['id']) => CARACTERISTICAS.find((c) => c.id === id)!;

/** Genótipo: quantos alelos dominantes (2 = AA, 1 = Aa, 0 = aa). */
export type Genotipo = 0 | 1 | 2;
export const alelos = (g: Genotipo): [boolean, boolean] => [g >= 1, g === 2];
export const letraDo = (c: Caracteristica, dominante: boolean) => (dominante ? c.letra : c.letra.toLowerCase());
export const escrever = (c: Caracteristica, g: Genotipo) => alelos(g).map((a) => letraDo(c, a)).join('');
export const fenotipo = (c: Caracteristica, g: Genotipo) => (g > 0 ? c.dominante : c.recessivo);

/** Quadro de Punnett: as quatro combinações igualmente prováveis. */
export function quadro(a: Genotipo, b: Genotipo): Genotipo[] {
  return alelos(a).flatMap((x) => alelos(b).map((y) => (Number(x) + Number(y)) as Genotipo));
}
export function proporcoes(a: Genotipo, b: Genotipo) {
  const q = quadro(a, b);
  const de = (g: Genotipo) => q.filter((x) => x === g).length / 4;
  return { AA: de(2), Aa: de(1), aa: de(0), dominante: de(2) + de(1), recessivo: de(0) };
}

/** Gerador com semente (mulberry32): o mesmo sorteio pode ser repetido e testado. */
export function gerador(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Sorteia os descendentes: um alelo ao acaso de cada genitor. */
export function sortear(a: Genotipo, b: Genotipo, n: number, semente: number): Genotipo[] {
  const s = gerador(semente);
  const gameta = (g: Genotipo) => Number(alelos(g)[s() < 0.5 ? 0 : 1]);
  return Array.from({ length: n }, () => (gameta(a) + gameta(b)) as Genotipo);
}
export const contarDominantes = (lista: Genotipo[]) => lista.filter((g) => g > 0).length;
