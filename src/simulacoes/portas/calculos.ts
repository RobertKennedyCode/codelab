/** Lógica de duas entradas, circuito de duas portas e meio somador. */
export type Porta = 'e' | 'ou' | 'nao' | 'xou' | 'nae' | 'nou';
export const PORTAS: Record<Porta, { nome: string; frase: string; regra: string }> = {
  e: { nome: 'E', frase: 'A e B', regra: 'Acende só quando as duas estão ligadas.' },
  ou: { nome: 'OU', frase: 'A ou B', regra: 'Acende quando pelo menos uma está ligada.' },
  nao: { nome: 'NÃO', frase: 'não A', regra: 'Inverte: acende quando a chave está desligada.' },
  xou: { nome: 'OU exclusivo', frase: 'ou A, ou B', regra: 'Acende quando só uma das duas está ligada.' },
  nae: { nome: 'NÃO-E', frase: 'não (A e B)', regra: 'É o contrário da porta E.' },
  nou: { nome: 'NÃO-OU', frase: 'não (A ou B)', regra: 'É o contrário da porta OU.' },
};
export function calcular(p: Porta, a: boolean, b: boolean): boolean {
  if (p === 'e') return a && b;
  if (p === 'ou') return a || b;
  if (p === 'nao') return !a;
  if (p === 'xou') return a !== b;
  return p === 'nae' ? !(a && b) : !(a || b);
}
export type DuasEntradas = Exclude<Porta, 'nao'>;
export interface Circuito { p1: DuasEntradas; p2: DuasEntradas; naoC: boolean }
/** (A p1 B) p2 C, com C podendo passar por um NÃO. */
export const saida = ({ p1, p2, naoC }: Circuito, a: boolean, b: boolean, c: boolean) => calcular(p2, calcular(p1, a, b), c !== naoC);
export const LINHAS3 = Array.from({ length: 8 }, (_, i) => [Boolean(i & 4), Boolean(i & 2), Boolean(i & 1)] as [boolean, boolean, boolean]);
export const LINHAS2 = LINHAS3.filter(([a]) => !a).map(([, a, b]) => [a, b] as [boolean, boolean]);
export const tabela = (c: Circuito) => LINHAS3.map((l) => saida(c, ...l));
/** Soma de dois bits: a soma é o OU exclusivo; o vai-um é o E. */
export const meioSomador = (a: boolean, b: boolean) => ({ soma: calcular('xou', a, b), vaiUm: calcular('e', a, b) });

export interface Situacao { id: string; titulo: string; entradas: [string, string, string]; pedido: string; deve(a: boolean, b: boolean, c: boolean): boolean; exemplo: Circuito }
export const SITUACOES: Situacao[] = [
  { id: 'alarme', titulo: 'Alarme da casa', entradas: ['porta aberta', 'janela aberta', 'alarme armado'], pedido: 'Toca se a porta ou a janela abrir, mas só com o alarme armado.', deve: (a, b, c) => (a || b) && c, exemplo: { p1: 'ou', p2: 'e', naoC: false } },
  { id: 'forno', titulo: 'Forno seguro', entradas: ['botão ligado', 'timer ligado', 'porta aberta'], pedido: 'Esquenta com o botão e o timer ligados e a porta fechada.', deve: (a, b, c) => a && b && !c, exemplo: { p1: 'e', p2: 'e', naoC: true } },
  { id: 'escada', titulo: 'Luz da escada', entradas: ['chave de baixo', 'chave de cima', 'luz de emergência'], pedido: 'Cada chave muda a lâmpada; a luz de emergência sempre acende.', deve: (a, b, c) => a !== b || c, exemplo: { p1: 'xou', p2: 'ou', naoC: false } },
  { id: 'irrigacao', titulo: 'Irrigação da horta', entradas: ['solo úmido', 'chovendo', 'caixa vazia'], pedido: 'Rega se o solo não está úmido, não chove e a caixa não está vazia.', deve: (a, b, c) => !a && !b && !c, exemplo: { p1: 'nou', p2: 'e', naoC: true } },
];
export const cumpre = (s: Situacao, c: Circuito) => LINHAS3.every((l) => saida(c, ...l) === s.deve(...l));
