/** Epidemia: um grupo de pessoas em movimento e o modelo SIR. O tempo é em dias. */
import { dobrar } from '../gases/calculos';
export interface Regra { contagio: number; doente: number; vacina: number; casa: number; semente: number }
export interface Pessoa { x: number; y: number; vx: number; vy: number; vacinada: boolean; pegou: number; sarou: number }
export const DIAS = 90;
export const TOTAL = 150;
const RAIO = 0.035;
const PASSO = 0.1;
export const onde = (p: Pessoa, t: number) => ({ x: dobrar(p.x + p.vx * t), y: dobrar(p.y + p.vy * t) });
function sorteio(semente: number) { let s = semente * 7919 + 11; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/** Guarda, para cada pessoa, o dia em que pegou e o dia em que sarou. */
export function simular({ contagio, doente, vacina, casa, semente }: Regra): Pessoa[] {
  const r = sorteio(semente);
  const g: Pessoa[] = Array.from({ length: TOTAL }, (_, i) => {
    const a = r() * 2 * Math.PI;
    const parada = i >= 3 && r() < casa;
    const v = parada ? 0 : 0.03 + r() * 0.03;
    return { x: r(), y: r(), vx: v * Math.cos(a), vy: v * Math.sin(a), vacinada: i >= 3 && r() < vacina, pegou: i < 3 ? 0 : Infinity, sarou: i < 3 ? doente : Infinity };
  });
  const chance = 1 - Math.exp(-contagio * PASSO * 1.6);
  for (let k = 1; k <= DIAS / PASSO; k++) {
    const t = k * PASSO;
    const lugar = g.map((p) => onde(p, t));
    const doentes = g.flatMap((p, i) => (p.pegou < t && p.sarou > t ? [i] : []));
    if (!doentes.length) break;
    g.forEach((p, i) => {
      if (p.vacinada || p.pegou < Infinity) return;
      for (const d of doentes) if (Math.hypot(lugar[d].x - lugar[i].x, lugar[d].y - lugar[i].y) < RAIO && r() < chance) { p.pegou = t; p.sarou = t + doente * (0.7 + 0.6 * r()); return; }
    });
  }
  return g;
}
export const estado = (p: Pessoa, t: number): 'saudavel' | 'doente' | 'curada' | 'vacinada' => (p.vacinada ? 'vacinada' : t < p.pegou ? 'saudavel' : t < p.sarou ? 'doente' : 'curada');
export const contar = (g: Pessoa[], t: number) => { const n = { saudavel: 0, doente: 0, curada: 0, vacinada: 0 }; for (const p of g) n[estado(p, t)]++; return n; };
/** Fração que precisa estar imune para os casos só caírem. */
export const protecao = (r0: number) => (r0 > 1 ? 1 - 1 / r0 : 0);
/** Modelo SIR: frações da população a cada dia. */
export function sir(r0: number, dura: number, vacinados: number, dias = 180) {
  const h = 0.05;
  let [s, i, c] = [1 - vacinados - 0.001, 0.001, vacinados];
  const lista = [{ s, i, r: c }];
  for (let d = 0; d < dias; d++) {
    for (let k = 0; k < 1 / h; k++) { const novos = (r0 / dura) * s * i * h; const saem = (i / dura) * h; s -= novos; i += novos - saem; c += saem; }
    lista.push({ s, i, r: c });
  }
  return lista;
}
