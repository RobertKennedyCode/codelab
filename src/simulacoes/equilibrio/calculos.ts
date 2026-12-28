/** Equilíbrio N₂O₄ ⇌ 2 NO₂ (endotérmico no sentido direto). Concentrações em mol/L. */
export interface Mistura { a: number; b: number } // a = N₂O₄, b = NO₂
const [K25, DH, R] = [4.6e-3, 57_000, 8.314];
/** Kc na temperatura em °C (van 't Hoff). */
export const K = (c: number) => K25 * Math.exp((DH / R) * (1 / 298.15 - 1 / (c + 273.15)));
export const Q = ({ a, b }: Mistura) => (a > 0 ? (b * b) / a : Infinity);
/** Velocidade da reação inversa, escolhida para a cena durar poucos segundos. */
const KR = 8;
export const velocidades = ({ a, b }: Mistura, k: number) => ({ direta: KR * k * a, inversa: KR * b * b });
export const PASSO = 0.05;
export function evoluir(inicio: Mistura, k: number, duracao: number): Mistura[] {
  let { a, b } = inicio;
  const s = [{ a, b }];
  const h = PASSO / 10;
  for (let i = 0; i < Math.round(duracao / PASSO); i++) {
    for (let j = 0; j < 10; j++) { const v = velocidades({ a, b }, k); const d = (v.direta - v.inversa) * h; a -= d; b += 2 * d; }
    s.push({ a, b });
  }
  return s;
}
/** Solução exata: b² + (K/2)b − K·C = 0, com C = a + b/2. */
export function equilibrio({ a, b }: Mistura, k: number): Mistura {
  const c = a + b / 2;
  const x = (-k / 2 + Math.sqrt((k * k) / 4 + 4 * k * c)) / 2;
  return { a: c - x / 2, b: x };
}
export const MUDANCAS = {
  aquecer: 'Aquecer até 60 °C', esfriar: 'Esfriar até 0 °C', comprimir: 'Comprimir à metade', expandir: 'Dobrar o volume', por: 'Pôr mais NO₂', tirar: 'Retirar NO₂',
} as const;
export type Mudanca = keyof typeof MUDANCAS;
export const T0 = 25;
export const PARTIDA = equilibrio({ a: 0.05, b: 0 }, K(T0));
/** Estado logo depois da mudança, com a temperatura e o volume novos. */
export function perturbar(m: Mudanca) {
  const { a, b } = PARTIDA;
  const base = { mistura: { a, b }, t: T0, volume: 1 };
  if (m === 'aquecer') return { ...base, t: 60 };
  if (m === 'esfriar') return { ...base, t: 0 };
  if (m === 'comprimir') return { ...base, volume: 0.5, mistura: { a: a * 2, b: b * 2 } };
  if (m === 'expandir') return { ...base, volume: 2, mistura: { a: a / 2, b: b / 2 } };
  return { ...base, mistura: { a, b: m === 'por' ? b + 0.03 : b * 0.3 } };
}
/** Para onde a reação anda depois da mudança. */
export function sentido(m: Mudanca): 'direita' | 'esquerda' {
  const { mistura, t } = perturbar(m);
  return Q(mistura) < K(t) ? 'direita' : 'esquerda';
}
