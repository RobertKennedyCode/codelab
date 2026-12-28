/** Resposta imune: modelo simples de invasor, linfócitos, memória e anticorpos (unidades relativas, tempo em dias). */
export type Preparo = 'nada' | 'infeccao' | 'vacina' | 'soro';
export const DIA2 = 60; // dia do contato com o vírus
export const FIM = 90;
export const PASSO = 0.1;
/** Acima disto, a simulação considera que há sintomas. */
export const SINTOMAS = 20;
export interface Estado { virus: number; anticorpos: number; memoria: number }
export function serie(preparo: Preparo): Estado[] {
  let [v, antigeno, l, m, a] = [0, 0, 0.01, 0, 0];
  const s: Estado[] = [];
  /** Células de memória produzem mais anticorpos do que as do primeiro contato. */
  let reforco = 1;
  const sub = 10;
  const h = PASSO / sub;
  const n = Math.round(FIM / PASSO);
  for (let i = 0; i <= n; i++) {
    const dia = i * PASSO;
    if (i === 0 && preparo === 'infeccao') v = 0.1;
    if (i === 0 && preparo === 'vacina') antigeno = 30;
    if (i === Math.round((DIA2 - 2) / PASSO) && preparo === 'soro') a += 12; // soro dois dias antes do contato
    if (Math.abs(dia - DIA2) < PASSO / 2) { v += 0.1; reforco = m > 0.05 ? 4 : 1; }
    s.push({ virus: v, anticorpos: a, memoria: m });
    for (let j = 0; j < sub; j++) {
      const est = (v + antigeno) / (v + antigeno + 0.05);
      const [dv, dl, da] = [v * (1.1 - 0.9 * a), 1.1 * est * l * (1 - l / 6) - 0.25 * (l - Math.max(0.01, m)), 0.9 * reforco * Math.max(0, l - Math.max(0.01, m)) - 0.2 * a];
      v = Math.max(0, v + dv * h);
      l += dl * h;
      a += da * h;
      antigeno = antigeno * (1 - 0.35 * h) + 0.3 * v * a * h; // restos do vírus ainda estimulam a defesa
      m = Math.max(m, 0.12 * (l - 0.05));
      if (v < 0.005) v = 0;
    }
  }
  return s;
}
export const maximo = (s: Estado[], de: number, ate: number) => Math.max(...s.slice(Math.round(de / PASSO), Math.round(ate / PASSO) + 1).map((e) => e.virus));
/** Formas dos antígenos e dos anticorpos que se encaixam. */
export const FORMAS = ['triangulo', 'quadrado', 'circulo'] as const;
export type Forma = (typeof FORMAS)[number];
