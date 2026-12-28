/**
 * Curva de aquecimento a 1 atm. Energia em joules por grama, contada a partir do
 * sólido na temperatura mínima. Valores aproximados de tabelas; o calor específico
 * de cada fase é tratado como constante.
 */
export interface Substancia {
  id: 'agua' | 'etanol' | 'ferro' | 'nitrogenio';
  nome: string;
  tf: number; tv: number;
  cs: number; cl: number; cg: number;
  lf: number; lv: number;
  tMin: number; tMax: number;
}
export const SUBSTANCIAS: Substancia[] = [
  { id: 'agua', nome: 'Água', tf: 0, tv: 100, cs: 2.1, cl: 4.18, cg: 2.0, lf: 334, lv: 2257, tMin: -40, tMax: 140 },
  { id: 'etanol', nome: 'Álcool (etanol)', tf: -114, tv: 78, cs: 1.2, cl: 2.44, cg: 1.43, lf: 108, lv: 841, tMin: -154, tMax: 118 },
  { id: 'ferro', nome: 'Ferro', tf: 1538, tv: 2862, cs: 0.45, cl: 0.82, cg: 0.45, lf: 247, lv: 6090, tMin: 1138, tMax: 3162 },
  { id: 'nitrogenio', nome: 'Nitrogênio', tf: -210, tv: -196, cs: 1.6, cl: 2.04, cg: 1.04, lf: 25.7, lv: 199, tMin: -240, tMax: -166 },
];
export const porId = (id: Substancia['id']) => SUBSTANCIAS.find((s) => s.id === id)!;

/** Energia em cada fronteira: início da fusão, fim da fusão, início e fim da ebulição, fim. */
export function marcos(s: Substancia) {
  const a = s.cs * (s.tf - s.tMin);
  const b = a + s.lf;
  const c = b + s.cl * (s.tv - s.tf);
  const d = c + s.lv;
  return { a, b, c, d, total: d + s.cg * (s.tMax - s.tv) };
}

export interface Estado {
  temperatura: number;
  solido: number; liquido: number; gas: number;
}
export function estado(s: Substancia, energia: number): Estado {
  const m = marcos(s);
  const e = Math.min(m.total, Math.max(0, energia));
  const r = (temperatura: number, solido: number, liquido: number, gas: number) => ({ temperatura, solido, liquido, gas });
  if (e < m.a) return r(s.tMin + e / s.cs, 1, 0, 0);
  if (e <= m.b) { const f = (e - m.a) / s.lf; return r(s.tf, 1 - f, f, 0); }
  if (e < m.c) return r(s.tf + (e - m.b) / s.cl, 0, 1, 0);
  if (e <= m.d) { const f = (e - m.c) / s.lv; return r(s.tv, 0, 1 - f, f); }
  return r(s.tv + (e - m.d) / s.cg, 0, 0, 1);
}

/** Energia que leva a substância a uma temperatura fora das mudanças de estado. */
export function energiaEm(s: Substancia, t: number) {
  const m = marcos(s);
  if (t < s.tf) return s.cs * (t - s.tMin);
  if (t < s.tv) return m.b + s.cl * (t - s.tf);
  return m.d + s.cg * (t - s.tv);
}

export function nomeDoEstado(e: Estado) {
  if (e.solido === 1) return 'Sólido';
  if (e.liquido === 1) return 'Líquido';
  if (e.gas === 1) return 'Gás';
  return e.solido > 0 ? 'Sólido e líquido juntos' : 'Líquido e gás juntos';
}

/** Mudança que está acontecendo, conforme o sentido do calor. */
export function mudanca(e: Estado, sentido: number) {
  if (!sentido) return '';
  if (e.solido > 0 && e.liquido > 0) return sentido > 0 ? 'Fusão' : 'Solidificação';
  if (e.liquido > 0 && e.gas > 0) return sentido > 0 ? 'Vaporização' : 'Condensação';
  return '';
}
