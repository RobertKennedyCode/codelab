/** Campo e potencial de cargas pontuais. Distâncias em metros e cargas em nC. */
export const K = 8.99; // k = 8,99 × 10⁹; com cargas em nC, o campo sai em N/C
export interface Carga { x: number; y: number; q: number }
export function campo(cargas: Carga[], x: number, y: number) {
  let [ex, ey, v] = [0, 0, 0];
  for (const c of cargas) {
    const [dx, dy] = [x - c.x, y - c.y];
    const r = Math.max(0.05, Math.hypot(dx, dy));
    ex += (K * c.q * dx) / r ** 3;
    ey += (K * c.q * dy) / r ** 3;
    v += (K * c.q) / r;
  }
  return { ex, ey, e: Math.hypot(ex, ey), v };
}
/** Força entre duas cargas em µC, em newtons. */
export const coulomb = (q1: number, q2: number, r: number) => (8.99e9 * Math.abs(q1 * 1e-6 * q2 * 1e-6)) / r ** 2;
export interface Area { x0: number; x1: number; y0: number; y1: number }
/** Linha de campo que sai de (x, y); `sentido` −1 anda contra o campo. */
export function linha(cargas: Carga[], x: number, y: number, sentido: number, a: Area) {
  const pontos = [{ x, y }];
  for (let i = 0; i < 1500; i++) {
    const passo = 0.03;
    const c = campo(cargas, x, y);
    if (c.e < 1e-3) break;
    const meio = campo(cargas, x + (c.ex / c.e) * (passo / 2) * sentido, y + (c.ey / c.e) * (passo / 2) * sentido);
    if (meio.e < 1e-3) break;
    x += (meio.ex / meio.e) * passo * sentido;
    y += (meio.ey / meio.e) * passo * sentido;
    pontos.push({ x, y });
    if (x < a.x0 - 1 || x > a.x1 + 1 || y < a.y0 - 1 || y > a.y1 + 1) break;
    if (cargas.some((q) => q.q * sentido < 0 && Math.hypot(q.x - x, q.y - y) < 0.12)) break;
  }
  return pontos;
}
/** Oito linhas por nC, saindo das positivas; sem positivas, chegam às negativas. */
export function linhas(cargas: Carga[], a: Area) {
  const tem = cargas.some((c) => c.q > 0);
  return cargas.filter((c) => (tem ? c.q > 0 : c.q < 0)).flatMap((c) => {
    const n = Math.round(Math.abs(c.q) * 8);
    return Array.from({ length: n }, (_, i) => { const g = ((i + 0.5) / n) * 2 * Math.PI; return linha(cargas, c.x + 0.14 * Math.cos(g), c.y + 0.14 * Math.sin(g), tem ? 1 : -1, a); });
  });
}
