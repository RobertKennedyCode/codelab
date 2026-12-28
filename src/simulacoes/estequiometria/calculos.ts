/** Reagente limitante, em moléculas e em massa. */
export type Especie = 'H2' | 'O2' | 'H2O' | 'N2' | 'NH3' | 'CH4' | 'CO2';
export const MASSA: Record<Especie, number> = { H2: 2, O2: 32, H2O: 18, N2: 28, NH3: 17, CH4: 16, CO2: 44 };
export const FORMULA: Record<Especie, string> = { H2: 'H₂', O2: 'O₂', H2O: 'H₂O', N2: 'N₂', NH3: 'NH₃', CH4: 'CH₄', CO2: 'CO₂' };
export const ATOMOS: Record<Especie, Partial<Record<'H' | 'O' | 'N' | 'C', number>>> = { H2: { H: 2 }, O2: { O: 2 }, H2O: { H: 2, O: 1 }, N2: { N: 2 }, NH3: { N: 1, H: 3 }, CH4: { C: 1, H: 4 }, CO2: { C: 1, O: 2 } };
type Termo = [coeficiente: number, especie: Especie];
export interface Reacao { id: string; nome: string; reagentes: [Termo, Termo]; produtos: Termo[] }
export const REACOES: Reacao[] = [
  { id: 'agua', nome: 'Formação da água', reagentes: [[2, 'H2'], [1, 'O2']], produtos: [[2, 'H2O']] },
  { id: 'amonia', nome: 'Síntese da amônia', reagentes: [[1, 'N2'], [3, 'H2']], produtos: [[2, 'NH3']] },
  { id: 'metano', nome: 'Queima do metano', reagentes: [[1, 'CH4'], [2, 'O2']], produtos: [[1, 'CO2'], [2, 'H2O']] },
];
export const equacao = (r: Reacao) => [r.reagentes, r.produtos].map((l) => l.map(([c, e]) => `${c > 1 ? `${c} ` : ''}${FORMULA[e]}`).join(' + ')).join(' → ');
export interface Resultado { vezes: number; sobras: [number, number]; produtos: number[]; /** Índice do limitante, ou -1 se nada sobra. */ limitante: number }
/** `inteiro`: conta moléculas, sem frações de reação. */
export function reagir(r: Reacao, q: [number, number], inteiro: boolean): Resultado {
  const razoes = r.reagentes.map(([c], i) => q[i] / c);
  const vezes = inteiro ? Math.floor(Math.min(...razoes)) : Math.min(...razoes);
  const sobras = r.reagentes.map(([c], i) => Math.max(0, q[i] - c * vezes)) as [number, number];
  const limitante = Math.abs(razoes[0] - razoes[1]) < 1e-9 ? -1 : razoes[0] < razoes[1] ? 0 : 1;
  return { vezes, sobras, produtos: r.produtos.map(([c]) => c * vezes), limitante };
}
/** O mesmo em gramas: converte para mols, reage e volta. */
export function reagirMassas(r: Reacao, g: [number, number]): Resultado {
  const mols = r.reagentes.map(([, e], i) => g[i] / MASSA[e]) as [number, number];
  const x = reagir(r, mols, false);
  return { ...x, sobras: r.reagentes.map(([, e], i) => x.sobras[i] * MASSA[e]) as [number, number], produtos: r.produtos.map(([, e], i) => x.produtos[i] * MASSA[e]) };
}
