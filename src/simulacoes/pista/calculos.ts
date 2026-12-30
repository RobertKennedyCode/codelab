/** Pista de skate: curva suave por pontos de altura ajustável e movimento com ou sem atrito. */
export interface P { x: number; y: number }
/** Curva cúbica natural que passa por todos os pontos: altura, inclinação e curvatura. */
export function curva(pontos: P[]) {
  const n = pontos.length - 1;
  const h = Array.from({ length: n }, (_, i) => pontos[i + 1].x - pontos[i].x);
  // Sistema tridiagonal das segundas derivadas; nas pontas, zero.
  const m = Array<number>(n + 1).fill(0);
  const c = Array<number>(n + 1).fill(0);
  const d = Array<number>(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    const r = 6 * ((pontos[i + 1].y - pontos[i].y) / h[i] - (pontos[i].y - pontos[i - 1].y) / h[i - 1]);
    const w = 2 * (h[i - 1] + h[i]) - h[i - 1] * c[i - 1];
    c[i] = h[i] / w;
    d[i] = (r - h[i - 1] * d[i - 1]) / w;
  }
  for (let i = n - 1; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1];
  return (x: number) => {
    let i = 0;
    while (i < n - 1 && x > pontos[i + 1].x) i++;
    const [a, b] = [(pontos[i + 1].x - x) / h[i], (x - pontos[i].x) / h[i]];
    const [y0, y1] = [pontos[i].y, pontos[i + 1].y];
    return {
      y: a * y0 + b * y1 + (((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h[i] ** 2) / 6,
      inclinacao: (y1 - y0) / h[i] + ((-(3 * a * a - 1) * m[i] + (3 * b * b - 1) * m[i + 1]) * h[i]) / 6,
      segunda: a * m[i] + b * m[i + 1],
    };
  };
}
export type Curva = ReturnType<typeof curva>;
export interface Estado { x: number; y: number; v: number; /** energia por quilo que virou calor */ calor: number }
export const PASSO = 0.02;
/** Solta do repouso em x0. Para quando sai por uma ponta ou quando o atrito vence. */
export function descer(f: Curva, x0: number, x1: number, g: number, mu: number, duracao: number): Estado[] {
  let x = x0;
  let v = 0; // ao longo da pista, positivo para a direita
  let calor = 0;
  const inicio = f(x0).y;
  const lista: Estado[] = [{ x, y: inicio, v, calor }];
  const h = PASSO / 20;
  let parado = false;
  for (let k = 0; k < Math.round(duracao / PASSO); k++) {
    for (let j = 0; j < 20 && !parado; j++) {
      const c = f(x);
      const comp = Math.hypot(1, c.inclinacao);
      const [sen, cos] = [c.inclinacao / comp, 1 / comp];
      const normal = Math.max(0, g * cos + v * v * (c.segunda / comp ** 3));
      const queda = -g * sen;
      if (Math.abs(v) < 1e-3 && Math.abs(queda) <= mu * g * cos) { v = 0; parado = true; break; }
      const atrito = mu * normal * (v !== 0 ? -Math.sign(v) : -Math.sign(queda));
      const antes = v;
      v += (queda + atrito) * h;
      if (antes !== 0 && Math.sign(v) !== Math.sign(antes) && Math.abs(queda) <= mu * g * cos) v = 0;
      const ds = ((antes + v) / 2) * h;
      x += ds * cos;
      calor += mu * normal * Math.abs(ds);
      if (x <= 0 || x >= x1) { x = Math.min(x1, Math.max(0, x)); parado = true; }
    }
    const y = f(x).y;
    // A soma das energias é constante: a velocidade é corrigida por ela, para o erro da conta não se acumular.
    const cinetica = Math.max(0, g * (inicio - y) - calor);
    if (v !== 0 && cinetica > 1e-6) v = Math.sign(v) * Math.sqrt(2 * cinetica);
    lista.push({ x, y, v, calor });
  }
  return lista;
}
export const em = (l: Estado[], t: number) => l[Math.min(l.length - 1, Math.max(0, Math.round(t / PASSO)))];
export const energias = (m: number, g: number, e: Estado) => ({ cinetica: (m * e.v * e.v) / 2, potencial: m * g * e.y, termica: m * e.calor });
