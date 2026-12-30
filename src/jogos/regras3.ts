/** Regras dos jogos da quarta leva: farol, separação, feira, Lua, senha e titulação. */
import { inteiro, num, type Nivel, type Sorteio } from './regras';

const um = <T>(r: Sorteio, lista: readonly T[]) => lista[Math.floor(r() * lista.length)];
/** Nota cheia até `livre`; depois cai em linha reta até zero em `max`. */
export const porErro = (erro: number, livre: number, max: number) => (erro <= livre ? 1 : Math.max(0, Math.round((1 - (erro - livre) / (max - livre)) * 90) / 100));

/* ---------- Farol ---------- */
export interface Giro { texto: string; angulo: number; porque: string }
export const tipoDeAngulo = (a: number) => (a < 90 ? 'agudo' : a === 90 ? 'reto' : a < 180 ? 'obtuso' : 'raso');
export function giro(nivel: Nivel, r: Sorteio): Giro {
  if (nivel < 2) {
    const angulo = nivel === 0 ? inteiro(r, 1, 17) * 10 : inteiro(r, 3, 33) * 5;
    return { texto: `Gire o farol até ${angulo}°`, angulo, porque: `${angulo}° é um ângulo ${tipoDeAngulo(angulo)}${angulo === 90 ? '' : `: ${Math.abs(90 - angulo)}° a ${angulo < 90 ? 'menos' : 'mais'} que o reto`}.` };
  }
  const a = inteiro(r, 3, 16) * 5;
  const b = inteiro(r, 4, 16) * 5;
  const volta = inteiro(r, 38, 68) * 5;
  return um(r, [
    { texto: `Complemento de ${a}°`, angulo: 90 - a, porque: `Dois ângulos complementares somam 90°: 90 − ${a} = ${90 - a}.` },
    { texto: `Suplemento de ${a + 40}°`, angulo: 140 - a, porque: `Dois ângulos suplementares somam 180°: 180 − ${a + 40} = ${140 - a}.` },
    { texto: `Terceiro ângulo do triângulo com ${a}° e ${b}°`, angulo: 180 - a - b, porque: `Os três ângulos do triângulo somam 180°: 180 − ${a} − ${b} = ${180 - a - b}.` },
    { texto: `O que falta a ${volta}° para completar uma volta`, angulo: 360 - volta, porque: `A volta inteira tem 360°: 360 − ${volta} = ${360 - volta}.` },
    { texto: `Metade de um ângulo de ${2 * a}°`, angulo: a, porque: `A bissetriz divide o ângulo em dois iguais: ${2 * a} ÷ 2 = ${a}.` },
  ]);
}

/* ---------- Separação de misturas ---------- */
export type Material = 'agua' | 'oleo' | 'sal' | 'areia' | 'ferro' | 'pedras' | 'folhas';
export type Metodo = 'ima' | 'peneira' | 'vento' | 'agua' | 'filtro' | 'funil' | 'evapora';
export const MATERIAIS: Record<Material, string> = { agua: 'água', oleo: 'óleo', sal: 'sal', areia: 'areia', ferro: 'limalha de ferro', pedras: 'pedras', folhas: 'folhas secas' };
export const METODOS: Record<Metodo, string> = { peneira: 'Peneirar', ima: 'Usar o ímã', vento: 'Ventilar', agua: 'Juntar água', filtro: 'Filtrar', funil: 'Funil de decantação', evapora: 'Evaporar a água' };
/** Cada porção é o que está em um recipiente. */
export type Porcoes = Material[][];
const INSOLUVEIS: Material[] = ['areia', 'ferro', 'pedras', 'folhas'];
const LIQUIDOS: Material[] = ['agua', 'oleo'];
const tem = (p: Material[], ...m: Material[]) => m.every((x) => p.includes(x));
function dividir(p: Material[], sai: Material[]) { return [p.filter((m) => !sai.includes(m)), p.filter((m) => sai.includes(m))]; }
/** Resultado do método em uma porção; null quando ele não separa nada. */
export function aplicar(m: Metodo, p: Material[]): Porcoes | null {
  const liquida = p.some((x) => LIQUIDOS.includes(x));
  if (m === 'agua') return !liquida && tem(p, 'sal') && p.length > 1 ? [[...p, 'agua']] : null;
  if (m === 'evapora') return tem(p, 'agua') && !tem(p, 'oleo') && p.length > 1 ? [p.filter((x) => x !== 'agua')] : null;
  const sai: Record<string, Material[]> = { ima: ['ferro'], peneira: ['pedras'], vento: liquida ? [] : ['folhas'], filtro: liquida ? INSOLUVEIS : [], funil: tem(p, 'agua', 'oleo') && !p.some((x) => INSOLUVEIS.includes(x)) ? ['oleo'] : [] };
  const [fica, tirou] = dividir(p, sai[m]);
  return fica.length && tirou.length ? [fica, tirou] : null;
}
export const separado = (s: Porcoes) => s.every((p) => p.length === 1);
/** Usa o método na primeira porção em que ele funciona. */
export function usar(m: Metodo, s: Porcoes): Porcoes | null {
  const i = s.findIndex((p) => p.length > 1 && aplicar(m, p));
  return i < 0 ? null : [...s.slice(0, i), ...aplicar(m, s[i])!, ...s.slice(i + 1)];
}
export function caminho(inicio: Porcoes): Metodo[] {
  const fila: Array<[Porcoes, Metodo[]]> = [[inicio, []]];
  const vistos = new Set<string>();
  while (fila.length) {
    const [s, feito] = fila.shift()!;
    if (separado(s)) return feito;
    const chave = s.map((p) => [...p].sort().join('+')).sort().join('|');
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    for (const m of Object.keys(METODOS) as Metodo[]) { const n = usar(m, s); if (n) fila.push([n, [...feito, m]]); }
  }
  return [];
}
export const MISTURAS: Material[][][] = [
  [['areia', 'agua'], ['oleo', 'agua'], ['ferro', 'areia'], ['sal', 'agua'], ['pedras', 'areia'], ['folhas', 'areia'], ['pedras', 'agua'], ['ferro', 'sal']],
  [['areia', 'ferro', 'pedras'], ['areia', 'sal', 'agua'], ['oleo', 'agua', 'areia'], ['areia', 'sal'], ['folhas', 'ferro', 'areia'], ['pedras', 'sal', 'agua'], ['oleo', 'agua', 'sal']],
  [['areia', 'sal', 'ferro'], ['pedras', 'areia', 'sal'], ['oleo', 'agua', 'areia', 'sal'], ['folhas', 'areia', 'sal'], ['oleo', 'agua', 'ferro', 'pedras'], ['ferro', 'pedras', 'areia', 'sal']],
];
export const PORQUE: Record<Metodo, string> = { ima: 'o ímã só atrai o ferro', peneira: 'a peneira segura as pedras, que são grandes', vento: 'o vento leva as folhas secas, que são leves', agua: 'o sal se dissolve na água, e o resto não', filtro: 'o filtro segura o sólido que não se dissolveu', funil: 'água e óleo não se misturam, e o óleo fica em cima', evapora: 'a água vira vapor, e o que estava dissolvido fica' };

/* ---------- Feira das equações ---------- */
export interface Conta2 { a: [number, number, number]; b: [number, number, number]; x: number; y: number }
export function feira(nivel: Nivel, r: Sorteio): Conta2 {
  for (;;) {
    const [x, y] = [inteiro(r, 1, [6, 9, 12][nivel]), inteiro(r, 1, [6, 9, 12][nivel])];
    const c = () => inteiro(r, 1, [2, 4, 5][nivel]);
    const sinal = nivel === 2 && r() < 0.7 ? -1 : 1;
    const [a1, b1, a2, b2] = [c(), c(), c(), c() * sinal];
    const t2 = a2 * x + b2 * y;
    if (x === y || a1 * b2 === a2 * b1 || t2 <= 0) continue;
    return { a: [a1, b1, a1 * x + b1 * y], b: [a2, b2, t2], x, y };
  }
}
export const vale = ([a, b, t]: [number, number, number], x: number, y: number) => a * x + b * y === t;
export const acertoDaFeira = (q: Conta2, x: number, y: number) => (x === q.x && y === q.y ? 1 : vale(q.a, x, y) || vale(q.b, x, y) ? 0.4 : 0);

/* ---------- Fases da Lua ---------- */
export const MES = 29.5;
export const FASES = ['Lua nova', 'Lua crescente (fina)', 'Quarto crescente', 'Lua crescente (quase cheia)', 'Lua cheia', 'Lua minguante (quase cheia)', 'Quarto minguante', 'Lua minguante (fina)'];
export const faseDe = (angulo: number) => FASES[Math.round((((angulo % 360) + 360) % 360) / 45) % 8];
export const diferenca = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
export const iluminada = (angulo: number) => (1 - Math.cos((angulo * Math.PI) / 180)) / 2;
export interface Noite { texto: string; angulo: number; desenho: boolean; porque: string }
export function noite(nivel: Nivel, r: Sorteio, anterior = -1): Noite {
  for (;;) {
    if (nivel < 2) {
      const i = nivel === 0 ? inteiro(r, 0, 3) * 2 : inteiro(r, 0, 7);
      if (i * 45 === anterior) continue;
      const onde = ['entre a Terra e o Sol: o lado claro fica virado para o Sol', 'um pouco depois da nova', 'a um quarto de volta: vemos metade do lado claro', 'entre o quarto crescente e a cheia', 'do lado oposto ao Sol: vemos todo o lado claro', 'um pouco depois da cheia', 'a três quartos de volta: vemos a outra metade', 'quase de volta à nova'][i];
      return { texto: nivel === 0 ? FASES[i] : 'Vista daqui, a Lua está assim:', angulo: i * 45, desenho: nivel === 1, porque: `${FASES[i]}: ela está ${onde}.` };
    }
    const cheia = r() < 0.4;
    const dias = um(r, [4, 7, 11, 15, 18, 22, 26]);
    const angulo = Math.round(((cheia ? 180 : 0) + (dias * 360) / MES) % 360);
    if (diferenca(angulo, anterior) < 20) continue;
    return { texto: `Hoje é Lua ${cheia ? 'cheia' : 'nova'}. Onde ela estará daqui a ${dias} dias?`, angulo, desenho: false, porque: `A volta de uma nova à outra leva 29,5 dias. Em ${dias} dias, ela anda ${dias} ÷ 29,5 · 360° ≈ ${Math.round((dias * 360) / MES)}°: ${faseDe(angulo).toLowerCase()}.` };
  }
}

/* ---------- Senha secreta ---------- */
export const REGRA_SENHA = [{ casas: 3, simbolos: 5, repete: false, chances: 6, otimo: 4 }, { casas: 4, simbolos: 6, repete: false, chances: 7, otimo: 5 }, { casas: 4, simbolos: 6, repete: true, chances: 8, otimo: 5 }] as const;
export type Senha = number[];
export function todas(nivel: Nivel): Senha[] {
  const { casas, simbolos, repete } = REGRA_SENHA[nivel];
  let l: Senha[] = [[]];
  for (let i = 0; i < casas; i++) l = l.flatMap((s) => Array.from({ length: simbolos }, (_, k) => k).filter((k) => repete || !s.includes(k)).map((k) => [...s, k]));
  return l;
}
/** Quantos estão no lugar certo e quantos existem na senha, mas em outro lugar. */
export function dica(senha: Senha, chute: Senha) {
  const certos = senha.filter((v, i) => v === chute[i]).length;
  let comuns = 0;
  for (let k = 0; k < 10; k++) comuns += Math.min(senha.filter((v) => v === k).length, chute.filter((v) => v === k).length);
  return { certos, fora: comuns - certos };
}
export const cabem = (lista: Senha[], chute: Senha, d: { certos: number; fora: number }) => lista.filter((s) => { const e = dica(s, chute); return e.certos === d.certos && e.fora === d.fora; });
export const acertoDaSenha = (nivel: Nivel, tentativas: number) => Math.max(0.4, Math.round((1 - Math.max(0, tentativas - REGRA_SENHA[nivel].otimo) * 0.2) * 10) / 10);
export const contaDaSenha = (nivel: Nivel) => { const { casas, simbolos, repete } = REGRA_SENHA[nivel]; return Array.from({ length: casas }, (_, i) => (repete ? simbolos : simbolos - i)).join(' · '); };

/* ---------- Titulação ---------- */
export interface Titulacao { acido: string; h: number; va: number; cb: number; ca: number; ponto: number; opcoes: number[] }
export const GOTA = 0.1;
export function titulacao(nivel: Nivel, r: Sorteio): Titulacao {
  for (;;) {
    const h = nivel === 2 && r() < 0.6 ? 2 : 1;
    const va = um(r, [10, 20, 25]);
    const cb = nivel === 0 ? 0.1 : um(r, [0.1, 0.2]);
    const ca = inteiro(r, 4, 40) / 100;
    const ponto = (ca * va * h) / cb;
    if (ponto < 12 || ponto > 40 || Math.abs(ponto * 10 - Math.round(ponto * 10)) > 1e-6) continue;
    // Erros comuns: trocar os volumes, esquecer a proporção e usar a concentração da base.
    const erradas = [(cb * va) / ponto, h === 2 ? ca * 2 : ca / 2, cb, ca * 1.5, ca + 0.05].map((v) => Math.round(v * 1000) / 1000).filter((v, i, l) => Math.abs(v - ca) > 0.004 && l.indexOf(v) === i).slice(0, 3);
    if (erradas.length < 3) continue;
    const opcoes = [ca, ...erradas].sort((a, b) => a - b);
    return { acido: h === 2 ? 'H₂SO₄' : 'HCl', h, va, cb, ca, ponto: Math.round(ponto * 10) / 10, opcoes };
  }
}
/** Cor do indicador: 0 é incolor; 1 é rosa forte. O rosa passageiro cresce perto do ponto. */
export const rosa = (v: number, ponto: number) => (v >= ponto - 1e-9 ? Math.min(1, 0.28 + (v - ponto) * 0.35) : 0);
export const passageiro = (v: number, ponto: number) => (v >= ponto - 1e-9 ? 0 : Math.max(0, 1 - (ponto - v) / 5) * 0.6);
export const acertoDoVolume = (v: number, ponto: number) => (v < ponto - 1e-9 ? porErro(ponto - v, 0.15, 3) : porErro(v - ponto, 0.35, 4));
export const contaDaTitulacao = (t: Titulacao) => `n(NaOH) = ${num(t.cb)} · ${num(t.ponto)} = ${num(Math.round(t.cb * t.ponto * 100) / 100)} mmol. ${t.h === 2 ? 'Cada H₂SO₄ gasta 2 NaOH, então divide por 2. ' : ''}Concentração = ${num(Math.round((t.cb * t.ponto * 100) / t.h) / 100)} ÷ ${t.va} = ${num(t.ca)} mol/L.`;
