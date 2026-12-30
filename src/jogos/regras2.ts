/** Regras dos jogos da terceira leva: pouso, batalha no plano, genética e cidade da energia. */
import { inteiro, num, type Nivel, type Ponto, type Sorteio } from './regras';

const um = <T>(r: Sorteio, lista: readonly T[]) => lista[Math.floor(r() * lista.length)];

/* ---------- Pouso na Lua ---------- */
export interface Nave { x: number; y: number; vx: number; vy: number; combustivel: number }
export interface Comando { cima: boolean; esquerda: boolean; direita: boolean }
export interface Missao { lugar: string; g: number; motor: number; lateral: number; alvo: number; meia: number; inicio: Nave }
/** Mapa de 160 m por 90 m. Velocidades em m/s e combustível em segundos de motor. */
export const AREA = { largura: 160, altura: 90 };
export const SUAVE = { vertical: 3, lateral: 2 };
export function missao(nivel: Nivel, r: Sorteio): Missao {
  const alvo = nivel === 0 ? 80 : inteiro(r, 30, 130);
  const lado = alvo > 80 ? -1 : 1;
  const base = nivel === 2 ? { lugar: 'Marte', g: 3.7, motor: 8, lateral: 3 } : { lugar: 'Lua', g: 1.6, motor: 4.5, lateral: 2 };
  return { ...base, alvo, meia: [16, 13, 10][nivel], inicio: { x: nivel === 0 ? alvo : alvo + lado * inteiro(r, 25, 45), y: inteiro(r, 72, 80), vx: 0, vy: -inteiro(r, 0, 4), combustivel: [14, 16, 18][nivel] } };
}
export function andarNave(n: Nave, c: Comando, m: Missao, dt: number): Nave {
  const pode = n.combustivel > 0;
  const lado = pode ? Number(c.direita) - Number(c.esquerda) : 0;
  const ay = (pode && c.cima ? m.motor : 0) - m.g;
  const ax = lado * m.lateral;
  const gasto = (pode && c.cima ? dt : 0) + Math.abs(lado) * dt * 0.4;
  const x = Math.min(AREA.largura - 4, Math.max(4, n.x + n.vx * dt + (ax * dt * dt) / 2));
  return { x, y: Math.max(0, n.y + n.vy * dt + (ay * dt * dt) / 2), vx: x <= 4 || x >= AREA.largura - 4 ? 0 : n.vx + ax * dt, vy: n.y >= AREA.altura && n.vy + ay * dt > 0 ? 0 : n.vy + ay * dt, combustivel: Math.max(0, n.combustivel - gasto) };
}
/** Pouso suave na base vale tudo; suave fora dela, metade; forte demais, nada. */
export function avaliarPouso(n: Nave, m: Missao) {
  const suave = Math.abs(n.vy) <= SUAVE.vertical && Math.abs(n.vx) <= SUAVE.lateral;
  const naBase = Math.abs(n.x - m.alvo) <= m.meia;
  return { suave, naBase, acerto: suave ? (naBase ? 1 : 0.5) : 0 };
}

/* ---------- Batalha no plano ---------- */
export const MAR = { x: 7, y: 5 };
export interface Ordem { texto: string; de: Ponto | null; alvo: Ponto; porque: string }
export const par = (p: Ponto) => `(${num(p.x)}; ${num(p.y)})`;
export function ordem(nivel: Nivel, r: Sorteio): Ordem {
  const valor = (m: number) => inteiro(r, 1, m) * (r() < 0.5 ? -1 : 1);
  if (nivel === 0) {
    const alvo = { x: valor(MAR.x), y: valor(MAR.y) };
    return { texto: `O navio está em ${par(alvo)}`, de: null, alvo, porque: `Primeiro o x: ${num(Math.abs(alvo.x))} para a ${alvo.x > 0 ? 'direita' : 'esquerda'}. Depois o y: ${num(Math.abs(alvo.y))} para ${alvo.y > 0 ? 'cima' : 'baixo'}.` };
  }
  const de = { x: valor(nivel === 2 ? 3 : MAR.x), y: valor(nivel === 2 ? 2 : MAR.y) };
  const casos = nivel === 1
    ? [
      { texto: `Simétrico de ${par(de)} em relação ao eixo x`, alvo: { x: de.x, y: -de.y }, porque: 'No espelho do eixo x, o x fica igual e o y troca de sinal.' },
      { texto: `Simétrico de ${par(de)} em relação ao eixo y`, alvo: { x: -de.x, y: de.y }, porque: 'No espelho do eixo y, o y fica igual e o x troca de sinal.' },
    ]
    : [
      { texto: `Simétrico de ${par(de)} em relação à origem`, alvo: { x: -de.x, y: -de.y }, porque: 'Em relação à origem, os dois trocam de sinal.' },
      { texto: `Multiplique as coordenadas de ${par(de)} por 2`, alvo: { x: 2 * de.x, y: 2 * de.y }, porque: 'As duas coordenadas dobram: o ponto fica duas vezes mais longe da origem.' },
      { texto: `Multiplique as coordenadas de ${par(de)} por −2`, alvo: { x: -2 * de.x, y: -2 * de.y }, porque: 'As duas dobram e trocam de sinal: o ponto vai para o lado oposto.' },
      { texto: `Espelhe ${par(de)} no eixo x e depois no eixo y`, alvo: { x: -de.x, y: -de.y }, porque: 'Dois espelhos seguidos trocam os dois sinais: é o mesmo que a simetria pela origem.' },
    ];
  return { ...um(r, casos), de };
}

/* ---------- Monstrinhos ---------- */
/** Quantos alelos dominantes há em cada característica: 0, 1 ou 2. */
export interface Monstro { cor: number; chifre: number }
export const genes = (m: Monstro, comChifre: boolean) => ['vv', 'Vv', 'VV'][m.cor] + (comChifre ? ` ${['cc', 'Cc', 'CC'][m.chifre]}` : '');
const recessivo = (a: number, b: number) => ((2 - a) / 2) * ((2 - b) / 2);
export type Desejo = { cor: 'verde' | 'roxo'; chifre: 'com' | 'sem' | null };
export function chance(a: Monstro, b: Monstro, p: Desejo) {
  const roxo = recessivo(a.cor, b.cor);
  const sem = recessivo(a.chifre, b.chifre);
  return (p.cor === 'roxo' ? roxo : 1 - roxo) * (p.chifre === null ? 1 : p.chifre === 'sem' ? sem : 1 - sem);
}
export interface Cruzamento { monstros: Monstro[]; pedido: Desejo; meta: number }
export function cruzamento(nivel: Nivel, r: Sorteio): Cruzamento {
  const quantos = [4, 5, 5][nivel];
  for (;;) {
    const monstros = Array.from({ length: quantos }, () => ({ cor: inteiro(r, 0, 2), chifre: nivel === 2 ? inteiro(r, 0, 2) : 1 }));
    const pedido: Desejo = { cor: nivel === 0 || r() < 0.5 ? 'roxo' : 'verde', chifre: nivel === 2 ? (r() < 0.5 ? 'sem' : 'com') : null };
    const pares = monstros.flatMap((a, i) => monstros.slice(i + 1).map((b) => chance(a, b, pedido)));
    const metas = [...new Set(pares)].filter((v) => v > 0 && v < 1 && pares.filter((q) => q === v).length <= pares.length / 2);
    if (new Set(monstros.map((m) => m.cor)).size < 3 || !metas.length) continue;
    return { monstros, pedido, meta: um(r, metas) };
  }
}
/** Fração com denominador 1, 2, 4, 8 ou 16. */
export function fracaoDe(v: number) { let [n, d] = [Math.round(v * 16), 16]; while (n % 2 === 0 && d > 1) { n /= 2; d /= 2; } return `${n}/${d}`; }

/* ---------- Cidade da energia ---------- */
export type Fonte = 'hidro' | 'solar' | 'eolica' | 'termica';
export const FONTES: Record<Fonte, { nome: string; custo: number; co2: number; potencia: number; cor: string }> = {
  hidro: { nome: 'Hidrelétrica', custo: 5, co2: 0, potencia: 100, cor: '#1c7ed6' },
  solar: { nome: 'Solar', custo: 2, co2: 0, potencia: 90, cor: '#f59f00' },
  eolica: { nome: 'Eólica', custo: 3, co2: 0, potencia: 80, cor: '#12b886' },
  termica: { nome: 'Termelétrica a gás', custo: 3, co2: 4, potencia: 100, cor: '#868e96' },
};
export const NOMES_FONTES = Object.keys(FONTES) as Fonte[];
export type Usinas = Record<Fonte, number>;
export interface Dia { nome: string; hidro: number; sol: number; vento: number }
export const DIAS: Dia[] = [{ nome: 'Dia de sol, rio cheio', hidro: 1, sol: 1, vento: 0.7 }, { nome: 'Seca: pouca água no rio', hidro: 0.5, sol: 1, vento: 0.8 }, { nome: 'Dia nublado e com vento', hidro: 1, sol: 0.35, vento: 1.2 }, { nome: 'Noite sem vento', hidro: 0.9, sol: 0.9, vento: 0.35 }];
/** Fração da potência em cada hora: o sol só de dia; o vento, mais forte de noite. */
export const rende = (f: Fonte, h: number, d: Dia) => (f === 'hidro' ? d.hidro : f === 'termica' ? 1 : f === 'solar' ? d.sol * Math.max(0, Math.sin(((h - 5.5) / 13) * Math.PI)) * (h > 5 && h < 19 ? 1 : 0) : d.vento * (0.6 + 0.3 * Math.cos(((h - 1) / 24) * 2 * Math.PI)));
export const gera = (u: Usinas, h: number, d: Dia) => NOMES_FONTES.map((f) => u[f] * FONTES[f].potencia * rende(f, h, d));
const soma = (l: number[]) => l.reduce((a, b) => a + b, 0);
export const custo = (u: Usinas) => soma(NOMES_FONTES.map((f) => u[f] * FONTES[f].custo));
export const carbono = (u: Usinas) => soma(NOMES_FONTES.map((f) => u[f] * FONTES[f].co2));
/** Consumo típico: baixo de madrugada e com pico no começo da noite. */
export const FORMA = [0.5, 0.46, 0.44, 0.43, 0.45, 0.52, 0.62, 0.7, 0.76, 0.8, 0.83, 0.85, 0.85, 0.86, 0.87, 0.86, 0.85, 0.88, 0.96, 1, 0.98, 0.88, 0.72, 0.6];
export interface Cidade { dia: Dia; consumo: number[]; verba: number; limite: number | null; exemplo: Usinas }
export function cidade(nivel: Nivel, r: Sorteio): Cidade {
  for (;;) {
    const dia = nivel === 0 ? DIAS[0] : um(r, DIAS);
    const exemplo = { hidro: inteiro(r, 0, 3), solar: inteiro(r, 0, 3), eolica: inteiro(r, 0, 4), termica: nivel === 2 ? inteiro(r, 0, 1) : inteiro(r, 0, 2) };
    if (NOMES_FONTES.filter((f) => exemplo[f]).length < 2) continue;
    const pico = Math.floor(Math.min(...FORMA.map((f, h) => soma(gera(exemplo, h, dia)) / f)) / 10) * 10;
    if (pico < 160 || pico > 420) continue;
    return { dia, consumo: FORMA.map((f) => f * pico), verba: custo(exemplo) + [4, 2, 1][nivel], limite: nivel === 2 ? carbono(exemplo) : null, exemplo };
  }
}
export function avaliarCidade(c: Cidade, u: Usinas) {
  const atendidas = c.consumo.filter((q, h) => soma(gera(u, h, c.dia)) >= q - 1e-6).length;
  const naVerba = custo(u) <= c.verba;
  const limpa = c.limite === null || carbono(u) <= c.limite;
  return { atendidas, naVerba, limpa, acerto: !naVerba ? 0 : atendidas === 24 ? (limpa ? 1 : 0.6) : Math.round((atendidas / 24) * 50) / 100 };
}
