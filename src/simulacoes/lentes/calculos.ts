/** Lentes e espelhos esféricos, na convenção usual: distâncias reais positivas, virtuais negativas. */
export type Tipo = 'convergente' | 'divergente' | 'concavo' | 'convexo' | 'plano';
export const ehEspelho = (t: Tipo) => t === 'concavo' || t === 'convexo' || t === 'plano';
export const foco = (t: Tipo, f: number) => (t === 'plano' ? Infinity : t === 'divergente' || t === 'convexo' ? -f : f);
/** Distância da imagem (1/f = 1/p + 1/p') e aumento (A = −p'/p). */
export function imagem(t: Tipo, f: number, p: number) {
  const F = foco(t, f);
  const inverso = 1 / F - 1 / p;
  const d = Math.abs(inverso) < 1e-12 ? Infinity : 1 / inverso;
  const aumento = Number.isFinite(d) ? -d / p : Infinity;
  return { d, aumento, real: d > 0 && Number.isFinite(d), direita: aumento > 0 && Number.isFinite(d) };
}
/** Vergência em dioptrias (graus), com f em centímetros. */
export const vergencia = (f: number) => 100 / f;
