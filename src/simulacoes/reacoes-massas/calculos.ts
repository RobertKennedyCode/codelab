/** Conservação da massa (Lavoisier) e proporções definidas (Proust). Massas em gramas. */
export interface Ensaio {
  id: 'vinagre' | 'palha' | 'precipitado';
  nome: string;
  leva: string;
  /** Leitura antes: a balança foi zerada com o frasco vazio e a tampa. */
  antes: number;
  /** Gás que sai (negativo) ou entra (positivo) quando o frasco está aberto. */
  troca: number;
  observado: string;
  contas: string;
}
export const ENSAIOS: Ensaio[] = [
  { id: 'vinagre', nome: 'Vinagre + bicarbonato', leva: 'bicarbonato no vinagre', antes: 15.84, troca: -0.44, observado: 'Formou-se gás carbônico, com muitas bolhas.', contas: '0,84 g de bicarbonato + 15,00 g de vinagre' },
  { id: 'palha', nome: 'Queimar palha de aço', leva: 'chama na palha de aço', antes: 5.6, troca: 2.4, observado: 'O ferro se combinou com o oxigênio e formou óxido de ferro.', contas: '5,60 g de ferro + 2,40 g de oxigênio = 8,00 g de óxido de ferro' },
  { id: 'precipitado', nome: 'Duas soluções (azul)', leva: 'uma solução na outra', antes: 30, troca: 0, observado: 'Formou-se um sólido azul que afunda. Nenhum gás entrou nem saiu.', contas: '20,00 g de sulfato de cobre em água + 10,00 g de soda em água' },
];
export const ensaio = (id: Ensaio['id']) => ENSAIOS.find((e) => e.id === id)!;
export const DURACAO = 6;
export const leitura = (e: Ensaio, fechado: boolean, progresso: number) =>
  e.antes + (fechado ? 0 : e.troca * Math.min(1, Math.max(0, progresso)));

export interface Sintese {
  id: 'agua' | 'magnesio' | 'carbono';
  nome: string;
  a: { nome: string; molar: number; max: number; passo: number };
  b: { nome: string; molar: number; max: number; passo: number };
  produto: string;
  /** Coeficientes da equação: reagente A, reagente B, produto. */
  coef: [number, number, number];
  equacao: string;
  razao: string;
}
export const SINTESES: Sintese[] = [
  { id: 'agua', nome: 'Água', a: { nome: 'hidrogênio', molar: 2, max: 4, passo: 0.5 }, b: { nome: 'oxigênio', molar: 32, max: 32, passo: 4 }, produto: 'água', coef: [2, 1, 2], equacao: '2 H₂ + O₂ → 2 H₂O', razao: '1 : 8' },
  { id: 'magnesio', nome: 'Óxido de magnésio', a: { nome: 'magnésio', molar: 24, max: 48, passo: 3 }, b: { nome: 'oxigênio', molar: 32, max: 32, passo: 4 }, produto: 'óxido de magnésio', coef: [2, 1, 2], equacao: '2 Mg + O₂ → 2 MgO', razao: '3 : 2' },
  { id: 'carbono', nome: 'Gás carbônico', a: { nome: 'carbono', molar: 12, max: 12, passo: 1.5 }, b: { nome: 'oxigênio', molar: 32, max: 32, passo: 4 }, produto: 'gás carbônico', coef: [1, 1, 1], equacao: 'C + O₂ → CO₂', razao: '3 : 8' },
];
export const sintese = (id: Sintese['id']) => SINTESES.find((s) => s.id === id)!;

export function reagir(s: Sintese, ma: number, mb: number) {
  const [ca, cb] = s.coef;
  const vezes = Math.min(ma / s.a.molar / ca, mb / s.b.molar / cb);
  const usadoA = vezes * ca * s.a.molar;
  const usadoB = vezes * cb * s.b.molar;
  return { produto: usadoA + usadoB, usadoA, usadoB, sobraA: ma - usadoA, sobraB: mb - usadoB };
}
/** Cada figura do desenho representa 0,125 mol. */
export const figuras = (massa: number, molar: number) => Math.round(massa / molar / 0.125);
export const br = (v: number, casas = 2) => v.toFixed(casas).replace('.', ',');
