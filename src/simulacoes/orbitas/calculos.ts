/** Órbitas em volta da Terra (canhão de Newton) e leis de Kepler em volta do Sol. */
export const MU = 398_600; // km³/s², Terra
export const RAIO = 6371; // km
export const R0 = RAIO + 600; // ponto de lançamento
export const circular = (r: number) => Math.sqrt(MU / r);
export const escape = (r: number) => Math.sqrt((2 * MU) / r);
export type Destino = 'cai' | 'orbita' | 'escapa';
/** Lançamento na horizontal, a `v` km/s, do ponto R0. */
export function trajetoria(v: number) {
  const inverso = 2 / R0 - (v * v) / MU; // 1/a
  const a = Math.abs(inverso) < 1e-12 ? Infinity : 1 / inverso;
  const outro = inverso > 0 ? 2 * a - R0 : Infinity;
  const destino: Destino = v >= escape(R0) ? 'escapa' : outro < RAIO ? 'cai' : 'orbita';
  return { a, outro, destino, periodo: inverso > 0 ? 2 * Math.PI * Math.sqrt(a ** 3 / MU) : Infinity };
}
export interface Ponto { t: number; x: number; y: number; v: number }
/** Caminho por integração (salto de rã): volta completa, queda ou fuga. */
export function simular(v: number, limite = 60_000): Ponto[] {
  const { destino, periodo } = trajetoria(v);
  const h = 10;
  const fim = destino === 'escapa' ? 40_000 : periodo;
  let [x, y, vx, vy] = [R0, 0, 0, v];
  const g = () => { const r3 = Math.hypot(x, y) ** 3; return [(-MU * x) / r3, (-MU * y) / r3]; };
  let [ax, ay] = g();
  const s: Ponto[] = [{ t: 0, x, y, v }];
  for (let t = h; t <= fim + h; t += h) {
    vx += (ax * h) / 2; vy += (ay * h) / 2;
    x += vx * h; y += vy * h;
    [ax, ay] = g();
    vx += (ax * h) / 2; vy += (ay * h) / 2;
    s.push({ t, x, y, v: Math.hypot(vx, vy) });
    const r = Math.hypot(x, y);
    if (r < RAIO || (destino === 'escapa' && r > limite)) break;
  }
  return s;
}
/** Terceira lei em unidades do Sistema Solar: a em UA, T em anos. */
export const periodo = (a: number) => a ** 1.5;
/** Posição na elipse, com o Sol na origem, pela equação de Kepler. `f` é a fração do período. */
export function naElipse(a: number, e: number, f: number) {
  const m = 2 * Math.PI * (((f % 1) + 1) % 1);
  let u = m + e * Math.sin(m);
  for (let i = 0; i < 12; i++) u -= (u - e * Math.sin(u) - m) / (1 - e * Math.cos(u));
  const x = a * (Math.cos(u) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(u);
  const r = Math.hypot(x, y);
  /** Velocidade em relação à média da órbita circular de raio a. */
  return { x, y, r, v: Math.sqrt((2 * a) / r - 1) };
}
