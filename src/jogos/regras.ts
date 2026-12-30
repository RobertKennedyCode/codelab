/** Regras dos jogos: sorteio das rodadas e correção. Sem tela, para os testes cobrirem tudo. */
import { embaralhar } from '../base/sorteio';
import { ELEMENTOS, type Atomo } from '../simulacoes/atomos/calculos';
import { aminoacido } from '../simulacoes/dna/calculos';
import { distanciaPeloAtraso } from '../simulacoes/placas/terremoto';
import { alcance, em, LUGARES } from '../simulacoes/projeteis/calculos';

export type Nivel = 0 | 1 | 2;
export type Sorteio = () => number;
export const inteiro = (r: Sorteio, de: number, ate: number) => de + Math.floor(r() * (ate - de + 1));
const um = <T>(r: Sorteio, lista: readonly T[]) => lista[Math.floor(r() * lista.length)];
/** Número com o sinal de menos tipográfico. */
export const num = (n: number) => String(n).replace('-', '−').replace('.', ',');

/* ---------- Pontos ---------- */
/** De 0 a 100 pela resposta e até 50 pela rapidez, só com a resposta toda certa. */
export const pontuar = (acerto: number, sobra: number) => Math.round(100 * acerto) + (acerto === 1 ? Math.round(50 * sobra) : 0);

/* ---------- Chuva de meteoros ---------- */
export interface Conta { texto: string; valor: number }
const noParenteses = (n: number) => (n < 0 ? `(${num(n)})` : num(n));
export function conta(nivel: Nivel, r: Sorteio): Conta {
  if (nivel === 0) {
    const [a, b] = [inteiro(r, 2, 10), inteiro(r, 2, 10)];
    const tipo = inteiro(r, 0, 2);
    if (tipo === 0) return { texto: `${a} × ${b}`, valor: a * b };
    if (tipo === 1) return { texto: `${a * 3} + ${b * 2}`, valor: a * 3 + b * 2 };
    return { texto: `${a * b} ÷ ${a}`, valor: b };
  }
  const [a, b] = [inteiro(r, -12, 12), inteiro(r, 1, 12) * (r() < 0.5 ? -1 : 1)];
  if (nivel === 1) return r() < 0.5 ? { texto: `${num(a)} + ${noParenteses(b)}`, valor: a + b } : { texto: `${num(a)} − ${noParenteses(b)}`, valor: a - b };
  const tipo = inteiro(r, 0, 2);
  const [c, d] = [inteiro(r, 2, 9) * (r() < 0.5 ? -1 : 1), inteiro(r, 2, 9) * (r() < 0.5 ? -1 : 1)];
  if (tipo === 0) return { texto: `${num(c)} × ${noParenteses(d)}`, valor: c * d };
  if (tipo === 1) return { texto: `${num(c * d)} ÷ ${noParenteses(c)}`, valor: d };
  return { texto: `${num(b)} + ${noParenteses(c)} × 2`, valor: b + c * 2 };
}
/** Quatro contas com resultados diferentes; só uma dá o alvo. */
export function ondaDeMeteoros(nivel: Nivel, r: Sorteio) {
  const contas: Conta[] = [];
  while (contas.length < 4) {
    const c = conta(nivel, r);
    if (!contas.some((x) => x.valor === c.valor)) contas.push(c);
  }
  const certa = inteiro(r, 0, 3);
  return { contas, certa, alvo: contas[certa].valor };
}

/* ---------- Pizzaria ---------- */
export type Fracao = [number, number];
export interface Pedido { partes: Fracao[]; fatias: number; resposta: number }
/** A pizza da casa sai cortada em 8, 10, 12 ou 24 pedaços. */
export const CORTES = [8, 10, 12, 24];
const PEDIDOS: Array<Array<{ partes: Fracao[]; cortes: number[] }>> = [
  [
    { partes: [[1, 2]], cortes: [8, 10, 12] }, { partes: [[1, 4]], cortes: [8, 12] }, { partes: [[3, 4]], cortes: [8, 12] },
    { partes: [[1, 5]], cortes: [10] }, { partes: [[1, 3]], cortes: [12] }, { partes: [[3, 8]], cortes: [8] }, { partes: [[7, 10]], cortes: [10] },
  ],
  [
    { partes: [[2, 3]], cortes: [12, 24] }, { partes: [[3, 4]], cortes: [12, 24] }, { partes: [[5, 6]], cortes: [12, 24] },
    { partes: [[4, 5]], cortes: [10] }, { partes: [[3, 8]], cortes: [24] }, { partes: [[5, 12]], cortes: [24] }, { partes: [[6, 16]], cortes: [8] }, { partes: [[1, 6]], cortes: [24] },
  ],
  [
    { partes: [[1, 2], [1, 4]], cortes: [8, 12] }, { partes: [[1, 2], [1, 3]], cortes: [12, 24] }, { partes: [[1, 4], [1, 3]], cortes: [12, 24] },
    { partes: [[1, 2], [1, 5]], cortes: [10] }, { partes: [[3, 8], [1, 4]], cortes: [8, 24] }, { partes: [[1, 6], [3, 4]], cortes: [12, 24] }, { partes: [[1, 8], [2, 3]], cortes: [24] },
  ],
];
export const emFatias = (partes: Fracao[], fatias: number) => partes.reduce((s, [n, d]) => s + (n * fatias) / d, 0);
export function pedidos(nivel: Nivel, quantos: number, r: Sorteio): Pedido[] {
  const saco = embaralhar(PEDIDOS[nivel], r);
  return Array.from({ length: quantos }, (_, i) => {
    const { partes, cortes } = saco[i % saco.length];
    const fatias = um(r, cortes);
    return { partes, fatias, resposta: emFatias(partes, fatias) };
  });
}

/* ---------- Caça ao epicentro ---------- */
export interface Ponto { x: number; y: number }
/** Mapa de 500 km por 300 km. */
export const MAPA = { largura: 500, altura: 300 };
export const POSTOS: Array<Ponto & { nome: string; cor: string }> = [
  { nome: 'A', x: 90, y: 70, cor: '#1c7ed6' },
  { nome: 'B', x: 410, y: 90, cor: '#2b8a3e' },
  { nome: 'C', x: 230, y: 250, cor: '#ae3ec9' },
];
export const kmAte = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.y - b.y);
export function epicentro(r: Sorteio) {
  let foco: Ponto;
  // Longe das estações, para os três círculos aparecerem bem.
  do foco = { x: inteiro(r, 60, 440), y: inteiro(r, 40, 260) };
  while (POSTOS.some((p) => kmAte(p, foco) < 45));
  const km = POSTOS.map((p) => Math.round(kmAte(p, foco)));
  return { foco, km, atrasos: km.map((d) => Math.round((d / distanciaPeloAtraso(1)) * 10) / 10) };
}
/** Vale tudo até 15 km de erro e zera em 90 km. */
export const acertoDoMapa = (erroKm: number) => (erroKm <= 15 ? 1 : Math.max(0, Math.round((1 - (erroKm - 15) / 75) * 90) / 100));

/* ---------- Canhão no alvo ---------- */
export interface Tiro { lugar: (typeof LUGARES)[number]; alvo: number; folga: number; muro: { x: number; h: number } | null; exemplo: { v: number; ang: number }; vFixa: number | null }
export function alvoDoCanhao(nivel: Nivel, r: Sorteio): Tiro {
  const lugar = nivel === 2 ? um(r, LUGARES.slice(1)) : LUGARES[0];
  const exemplo = { v: inteiro(r, 15, 30), ang: inteiro(r, 32, 60) };
  const alvo = alcance(exemplo.v, exemplo.ang, lugar.g);
  let muro: Tiro['muro'] = null;
  if (nivel === 1) {
    const x = alvo * 0.5;
    const t = x / (exemplo.v * Math.cos((exemplo.ang * Math.PI) / 180));
    muro = { x, h: em(exemplo.v, exemplo.ang, lugar.g, t).y * 0.7 };
  }
  return { lugar, alvo, folga: Math.max(1.5, alvo * 0.05), muro, exemplo, vFixa: nivel === 0 ? exemplo.v : null };
}
export function atirar(t: Tiro, v: number, ang: number) {
  const vx = v * Math.cos((ang * Math.PI) / 180);
  if (t.muro) {
    const ate = t.muro.x / vx;
    if (alcance(v, ang, t.lugar.g) > t.muro.x && em(v, ang, t.lugar.g, ate).y < t.muro.h) return { onde: t.muro.x, fim: ate, resultado: 'muro' as const };
  }
  const onde = alcance(v, ang, t.lugar.g);
  const resultado = Math.abs(onde - t.alvo) <= t.folga ? 'acertou' : onde < t.alvo ? 'curto' : 'longo';
  return { onde, fim: onde / vx, resultado: resultado as 'acertou' | 'curto' | 'longo' };
}
export const VALOR_DO_TIRO = [1, 0.7, 0.4];

/* ---------- Fábrica de átomos ---------- */
export interface Encomenda { alvo: Atomo; titulo: string; pistas: string[] }
/** Íons mais comuns de cada elemento, com a carga. */
const IONS: Array<[z: number, carga: number]> = [[3, 1], [8, -2], [9, -1], [11, 1], [12, 2], [13, 3], [16, -2], [17, -1], [19, 1], [20, 2]];
const expoente = (c: number) => `${Math.abs(c) > 1 ? '²³'[Math.abs(c) - 2] : ''}${c > 0 ? '⁺' : '⁻'}`;
export function encomenda(nivel: Nivel, r: Sorteio): Encomenda {
  const [z, carga] = nivel === 2 ? um(r, IONS) : [inteiro(r, nivel === 0 ? 1 : 3, nivel === 0 ? 10 : 18), 0];
  const [simbolo, nome, estaveis] = ELEMENTOS[z - 1];
  const n = um(r, estaveis);
  const alvo = { p: z, n, e: z - carga };
  if (nivel === 0) return { alvo, titulo: `${nome} (${simbolo})`, pistas: [`${z} ${z === 1 ? 'próton' : 'prótons'}`, `${n} ${n === 1 ? 'nêutron' : 'nêutrons'}`, 'átomo neutro'] };
  return {
    alvo,
    titulo: carga ? `Íon ${simbolo}${expoente(carga)}` : `${nome} (${simbolo})`,
    pistas: [`nº atômico Z = ${z}`, `nº de massa A = ${z + n}`, carga ? `carga ${carga > 0 ? '+' : '−'}${Math.abs(carga)}` : 'átomo neutro'],
  };
}
export const explicarAtomo = ({ p, n, e }: Atomo) => `Z = ${p}, então ${p} ${p === 1 ? 'próton' : 'prótons'}. Nêutrons = A − Z = ${p + n} − ${p} = ${n}. Elétrons = prótons − carga = ${p} − ${p === e ? 0 : `(${p > e ? '+' : ''}${num(p - e)})`} = ${e}.`;

/* ---------- Corrida do DNA ---------- */
export type Base = 'A' | 'T' | 'U' | 'C' | 'G';
const LETRAS = ['U', 'C', 'A', 'G'];
const TRINCAS = LETRAS.flatMap((a) => LETRAS.flatMap((b) => LETRAS.map((c) => a + b + c)));
/** Todas as trincas de um aminoácido, pelo código genético padrão. */
export const trincasDe = (nome: string) => TRINCAS.filter((t) => aminoacido(t).nome === nome);
const AMINOACIDOS = [...new Set(TRINCAS.map((t) => aminoacido(t).nome))].filter((n) => n !== 'parada');
const PAR_DNA: Record<string, Base> = { A: 'T', T: 'A', C: 'G', G: 'C' };
export const parDe = (base: Base, rna: boolean): Base => (rna && base === 'A' ? 'U' : PAR_DNA[base]);
export interface Fita { molde: Base[]; resposta: Base[]; rna: boolean; aminoacidos: string[]; opcoes: string[] }
export function fita(nivel: Nivel, r: Sorteio): Fita {
  const rna = nivel > 0;
  const tamanho = nivel === 2 ? 6 : 8;
  let molde: Base[];
  let resposta: Base[];
  let aminoacidos: string[] = [];
  do {
    molde = Array.from({ length: tamanho }, () => um(r, ['A', 'T', 'C', 'G'] as const));
    resposta = molde.map((b) => parDe(b, rna));
    if (nivel === 2) aminoacidos = [0, 3].map((i) => aminoacido(resposta.slice(i, i + 3).join('')).nome);
    // Sem trinca de parada, e com dois aminoácidos diferentes.
  } while (new Set(molde).size < 3 || (nivel === 2 && (aminoacidos.includes('parada') || aminoacidos[0] === aminoacidos[1])));
  const outros = embaralhar(AMINOACIDOS.filter((a) => !aminoacidos.includes(a)), r).slice(0, 2);
  return { molde, resposta, rna, aminoacidos, opcoes: nivel === 2 ? embaralhar([...aminoacidos, ...outros], r) : [] };
}
/** Cada erro tira 20% da rodada. */
export const acertoDaFita = (erros: number) => Math.max(0, Math.round((1 - erros * 0.2) * 10) / 10);
