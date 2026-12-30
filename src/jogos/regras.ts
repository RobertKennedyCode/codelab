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

/* ---------- Caça aos primos ---------- */
export const ehPrimo = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const divisoresDe = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export interface Caca { pedido: string; serve(n: number): boolean; numeros: number[]; porque(n: number): string }
const fatorar = (n: number) => { const d = divisoresDe(n).slice(1, -1); return d.length ? `${n} = ${d[0]} × ${n / d[0]}` : `${n} só se divide por 1 e por ele mesmo`; };
/** Doze balões; de quatro a seis servem. */
export function caca(nivel: Nivel, r: Sorteio): Caca {
  let pedido: string;
  let serve: (n: number) => boolean;
  let porque: (n: number) => string;
  let ate = 60;
  if (nivel === 0) {
    const m = inteiro(r, 3, 9);
    [pedido, serve, ate] = [`múltiplos de ${m}`, (n) => n % m === 0, m * 12];
    porque = (n) => (n % m === 0 ? `${n} = ${m} × ${n / m}` : `${n} ÷ ${m} dá ${Math.floor(n / m)} e resto ${n % m}`);
  } else if (nivel === 1) {
    [pedido, serve, ate] = ['números primos', ehPrimo, 60];
    porque = (n) => (n === 1 ? '1 não é primo: tem um divisor só' : fatorar(n));
  } else if (r() < 0.5) {
    const m = um(r, [24, 36, 40, 48, 60]);
    [pedido, serve, ate] = [`divisores de ${m}`, (n) => m % n === 0, m];
    porque = (n) => (m % n === 0 ? `${m} ÷ ${n} = ${m / n}` : `${m} ÷ ${n} dá resto ${m % n}`);
  } else {
    const [a, b] = um(r, [[4, 6], [3, 5], [6, 9], [2, 7], [4, 10]]);
    [pedido, serve, ate] = [`múltiplos de ${a} e de ${b} ao mesmo tempo`, (n) => n % a === 0 && n % b === 0, 200];
    porque = (n) => (n % a === 0 && n % b === 0 ? `${n} = ${a} × ${n / a} = ${b} × ${n / b}` : `${n} não é múltiplo de ${n % a ? a : b}`);
  }
  const todos = embaralhar(Array.from({ length: ate }, (_, i) => i + 1), r);
  const bons = todos.filter(serve).slice(0, inteiro(r, 4, 6));
  const ruins = todos.filter((n) => !serve(n)).slice(0, 12 - bons.length);
  return { pedido, serve, porque, numeros: embaralhar([...bons, ...ruins], r) };
}
export const acertoDaCaca = (certos: number, errados: number, total: number) => Math.max(0, Math.round(((certos - errados) / total) * 100) / 100);

/* ---------- Junta potências ---------- */
export type Grade = number[]; // 16 casas com o expoente; 0 = vazia
export type Direcao = 'esquerda' | 'direita' | 'cima' | 'baixo';
export interface Passo { de: number; para: number }
const linhasDe = (d: Direcao) => Array.from({ length: 4 }, (_, i) => {
  const linha = Array.from({ length: 4 }, (_, j) => (d === 'esquerda' || d === 'direita' ? i * 4 + j : j * 4 + i));
  return d === 'direita' || d === 'baixo' ? linha.reverse() : linha;
});
/** Empurra tudo: 2ⁿ + 2ⁿ = 2ⁿ⁺¹. Cada peça junta uma vez por jogada. */
export function empurrar(g: Grade, d: Direcao) {
  const nova: Grade = Array(16).fill(0);
  const passos: Passo[] = [];
  const juntas: number[] = [];
  for (const casas of linhasDe(d)) {
    let livre = 0;
    let podeJuntar = false;
    for (const casa of casas) {
      if (!g[casa]) continue;
      const anterior = casas[livre - 1];
      if (podeJuntar && nova[anterior] === g[casa]) {
        nova[anterior]++;
        juntas.push(anterior);
        passos.push({ de: casa, para: anterior });
        podeJuntar = false;
      } else {
        nova[casas[livre]] = g[casa];
        passos.push({ de: casa, para: casas[livre] });
        livre++;
        podeJuntar = true;
      }
    }
  }
  return { grade: nova, passos, juntas, mudou: passos.some((p) => p.de !== p.para) };
}
export function novaPeca(g: Grade, r: Sorteio): Grade {
  const vazias = g.flatMap((v, i) => (v ? [] : [i]));
  if (!vazias.length) return g;
  const onde = um(r, vazias);
  const valor = r() < 0.85 ? 1 : 2;
  return g.map((v, i) => (i === onde ? valor : v));
}
export const DIRECOES: Direcao[] = ['esquerda', 'direita', 'cima', 'baixo'];
export const temJogada = (g: Grade) => DIRECOES.some((d) => empurrar(g, d).mudou);
export const META = [5, 6, 7];
export const acertoDasPotencias = (maior: number, meta: number) => (maior >= meta ? 1 : Math.round(Math.max(0, (maior - 1) / meta) * 90) / 100);

/* ---------- Estrelas da função ---------- */
export type Parametros = [a: number, h: number, k: number];
export interface Ceu { certo: Parametros; estrelas: Ponto[] }
/** Fácil: y = ax + b. Médio: y = ax² + b. Difícil: y = a(x − h)² + k. */
export const avaliarFuncao = (nivel: Nivel, [a, h, k]: Parametros, x: number) => (nivel === 0 ? a * x + k : a * (x - h) ** 2 + k);
export const CEU = { x: 8, y: 6 };
export function ceu(nivel: Nivel, r: Sorteio): Ceu {
  for (;;) {
    const a = (nivel === 0 ? inteiro(r, 1, 6) : inteiro(r, 1, 4)) * 0.5 * (r() < 0.5 ? -1 : 1);
    const certo: Parametros = [a, nivel === 2 ? inteiro(r, -4, 4) : 0, inteiro(r, -4, 4)];
    const pontos = Array.from({ length: 15 }, (_, i) => ({ x: i - 7, y: avaliarFuncao(nivel, certo, i - 7) })).filter((p) => Math.abs(p.y) <= 5.5);
    const estrelas = embaralhar(pontos, r).slice(0, 3).sort((p, q) => p.x - q.x);
    // Longe uma da outra, para o gráfico aparecer bem.
    if (estrelas.length === 3 && estrelas[2].x - estrelas[0].x >= 3) return { certo, estrelas };
  }
}
export const pegas = (nivel: Nivel, p: Parametros, c: Ceu) => c.estrelas.map((e) => Math.abs(avaliarFuncao(nivel, p, e.x) - e.y) < 0.3);

/* ---------- Labirinto de luz ---------- */
export const SALA = { colunas: 8, linhas: 5 };
export type Espelho = '/' | '\\';
export interface Labirinto { entrada: number; alvo: Ponto; espelhos: Array<Ponto & { tipo: Espelho }>; solucao: Espelho[] }
/** Percurso da luz, que entra pela esquerda. Espelho a 45°: ângulo de incidência igual ao de reflexão. */
export function raioDeLuz(entrada: number, espelhos: Labirinto['espelhos'], alvo: Ponto) {
  let [x, y, dx, dy] = [-1, entrada, 1, 0];
  const pontos: Ponto[] = [{ x, y }];
  for (let i = 0; i < 200; i++) {
    x += dx;
    y += dy;
    if (x === alvo.x && y === alvo.y) return { pontos: [...pontos, { x, y }], acertou: true };
    if (x < 0 || y < 0 || x >= SALA.colunas || y >= SALA.linhas) return { pontos: [...pontos, { x, y }], acertou: false };
    const e = espelhos.find((m) => m.x === x && m.y === y);
    if (!e) continue;
    pontos.push({ x, y });
    [dx, dy] = e.tipo === '/' ? [-dy, -dx] : [dy, dx];
  }
  return { pontos, acertou: false };
}
export function labirinto(nivel: Nivel, r: Sorteio): Labirinto {
  const quantos = [2, 4, 5][nivel];
  const extras = [0, 1, 4][nivel];
  for (;;) {
    let [x, y, dx, dy] = [-1, inteiro(r, 0, SALA.linhas - 1), 1, 0];
    const entrada = y;
    const usados = new Set<string>();
    const espelhos: Labirinto['espelhos'] = [];
    let valido = true;
    for (let i = 0; i <= quantos && valido; i++) {
      const sobra = dx > 0 ? SALA.colunas - 1 - x : dx < 0 ? x : dy > 0 ? SALA.linhas - 1 - y : y;
      if (sobra < 1) { valido = false; break; }
      const anda = inteiro(r, 1, sobra);
      for (let k = 0; k < anda; k++) {
        x += dx;
        y += dy;
        // Um trecho não passa por espelho já posto nem cai em lugar já percorrido.
        if (espelhos.some((e) => e.x === x && e.y === y) || (k === anda - 1 && usados.has(`${x},${y}`))) valido = false;
        usados.add(`${x},${y}`);
      }
      if (i === quantos) break;
      const tipo: Espelho = r() < 0.5 ? '/' : '\\';
      espelhos.push({ x, y, tipo });
      [dx, dy] = tipo === '/' ? [-dy, -dx] : [dy, dx];
    }
    if (!valido) continue;
    const alvo = { x, y };
    const livres = embaralhar(Array.from({ length: SALA.colunas * SALA.linhas }, (_, i) => ({ x: i % SALA.colunas, y: Math.floor(i / SALA.colunas) })), r).filter((p) => !usados.has(`${p.x},${p.y}`));
    const todos = [...espelhos, ...livres.slice(0, extras).map((p) => ({ ...p, tipo: '/' as Espelho }))];
    const solucao = todos.map((e) => e.tipo);
    const mexidos = todos.map((e) => ({ ...e, tipo: (r() < 0.5 ? '/' : '\\') as Espelho }));
    if (raioDeLuz(entrada, mexidos, alvo).acertou || !raioDeLuz(entrada, todos, alvo).acertou) continue;
    return { entrada, alvo, espelhos: mexidos, solucao };
  }
}

/* ---------- Defesa do corpo ---------- */
export const FORMAS = ['triângulo', 'quadrado', 'círculo', 'estrela'] as const;
export type Forma = (typeof FORMAS)[number];
export interface Invasor { forma: Forma; nasce: number; faixa: number }
/** Resposta do corpo, em segundos do jogo: na primeira vez, demora; com memória, é rápida. */
export const PREPARO = { primeira: 4, memoria: 0.25 };
export const TRAVESSIA = [15, 12, 10];
export function onda(nivel: Nivel, r: Sorteio) {
  const formas = embaralhar(FORMAS, r).slice(0, [2, 3, 4][nivel]);
  const quantos = [8, 10, 12][nivel];
  // A primeira forma é a mais comum, e a previsão mostra isso.
  const lista = Array.from({ length: quantos }, (_, i) => (i < quantos / 2 ? formas[0] : formas[1 + (i % (formas.length - 1))]));
  const invasores: Invasor[] = embaralhar(lista, r).map((forma, i) => ({ forma, nasce: i * [2.2, 1.8, 1.4][nivel], faixa: inteiro(r, 0, 3) }));
  return { invasores, contagem: FORMAS.map((f) => invasores.filter((i) => i.forma === f).length) };
}

/* ---------- Balanceia ---------- */
export type Formula = Array<[elemento: string, quantos: number]>;
export interface Reacao { nome: string; reagentes: Formula[]; produtos: Formula[]; certos: number[] }
const f = (t: string): Formula => [...t.matchAll(/([A-Z][a-z]?)(\d*)/g)].map((m) => [m[1], Number(m[2] || 1)]);
const reacao = (nome: string, antes: string, depois: string, certos: number[]): Reacao => ({ nome, reagentes: antes.split(' ').map(f), produtos: depois.split(' ').map(f), certos });
export const REACOES: Reacao[][] = [
  [
    reacao('formação da água', 'H2 O2', 'H2O', [2, 1, 2]), reacao('síntese da amônia', 'N2 H2', 'NH3', [1, 3, 2]), reacao('queima do magnésio', 'Mg O2', 'MgO', [2, 1, 2]),
    reacao('formação do cloreto de hidrogênio', 'H2 Cl2', 'HCl', [1, 1, 2]), reacao('formação do sal de cozinha', 'Na Cl2', 'NaCl', [2, 1, 2]), reacao('decomposição da água oxigenada', 'H2O2', 'H2O O2', [2, 2, 1]),
  ],
  [
    reacao('queima do metano', 'CH4 O2', 'CO2 H2O', [1, 2, 1, 2]), reacao('oxidação do ferro', 'Fe O2', 'Fe2O3', [4, 3, 2]), reacao('oxidação do alumínio', 'Al O2', 'Al2O3', [4, 3, 2]),
    reacao('mármore com ácido clorídrico', 'CaCO3 HCl', 'CaCl2 CO2 H2O', [1, 2, 1, 1, 1]), reacao('zinco com ácido clorídrico', 'Zn HCl', 'ZnCl2 H2', [1, 2, 1, 1]), reacao('queima do enxofre até SO₃', 'S O2', 'SO3', [2, 3, 2]),
  ],
  [
    reacao('queima do propano', 'C3H8 O2', 'CO2 H2O', [1, 5, 3, 4]), reacao('queima do etanol', 'C2H6O O2', 'CO2 H2O', [1, 3, 2, 3]), reacao('respiração celular', 'C6H12O6 O2', 'CO2 H2O', [1, 6, 6, 6]),
    reacao('ferro no alto-forno', 'Fe2O3 CO', 'Fe CO2', [1, 3, 2, 3]), reacao('alumínio com ácido clorídrico', 'Al HCl', 'AlCl3 H2', [2, 6, 2, 3]), reacao('oxidação da amônia', 'NH3 O2', 'NO H2O', [4, 5, 4, 6]),
  ],
];
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const escreverFormula = (x: Formula) => x.map(([e, n]) => e + (n > 1 ? [...String(n)].map((d) => SUB[Number(d)]).join('') : '')).join('');
export function contarAtomos(re: Reacao, coef: number[]) {
  const soma = (lado: Formula[], c: number[]) => { const t: Record<string, number> = {}; lado.forEach((x, i) => x.forEach(([e, n]) => { t[e] = (t[e] ?? 0) + n * c[i]; })); return t; };
  const [antes, depois] = [soma(re.reagentes, coef), soma(re.produtos, coef.slice(re.reagentes.length))];
  return Object.keys(antes).map((e) => ({ elemento: e, antes: antes[e], depois: depois[e] ?? 0 }));
}
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
/** Balanceada com os menores números vale tudo; com múltiplos deles, 80%. */
export function acertoDaReacao(re: Reacao, coef: number[]) {
  if (contarAtomos(re, coef).some((x) => x.antes !== x.depois)) return 0;
  return coef.reduce(mdc) === 1 ? 1 : 0.8;
}
export const escreverReacao = (re: Reacao, coef: number[]) => {
  const lado = (l: Formula[], c: number[]) => l.map((x, i) => `${c[i] > 1 ? `${c[i]} ` : ''}${escreverFormula(x)}`).join(' + ');
  return `${lado(re.reagentes, coef)} → ${lado(re.produtos, coef.slice(re.reagentes.length))}`;
};
