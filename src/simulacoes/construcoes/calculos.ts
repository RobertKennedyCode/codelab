/** Geometria das construções com régua e compasso. Coordenadas do desenho (y para baixo); 40 unidades = 1 cm. */

export interface P {
  x: number;
  y: number;
}
export const CM = 40;
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

/** Interseções de dois círculos de mesmo raio; vazio se o compasso estiver fechado demais. */
export function cruzamentos(a: P, b: P, r: number): P[] {
  const d = dist(a, b);
  if (d === 0 || r <= d / 2) return [];
  const h = Math.sqrt(r * r - (d / 2) ** 2);
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const u = { x: -(b.y - a.y) / d, y: (b.x - a.x) / d };
  return [{ x: m.x + h * u.x, y: m.y + h * u.y }, { x: m.x - h * u.x, y: m.y - h * u.y }];
}

/** Ponto a partir de `o`, com ângulo em graus no sentido anti-horário. */
export const polar = (o: P, r: number, graus: number): P => ({
  x: o.x + r * Math.cos((graus * Math.PI) / 180),
  y: o.y - r * Math.sin((graus * Math.PI) / 180),
});

/** Distância de um ponto à semirreta que sai de `o` no ângulo dado. */
export function distSemirreta(p: P, o: P, graus: number) {
  const u = polar({ x: 0, y: 0 }, 1, graus);
  const t = Math.max(0, (p.x - o.x) * u.x + (p.y - o.y) * u.y);
  return dist(p, { x: o.x + t * u.x, y: o.y + t * u.y });
}

export const anguloCentral = (n: number) => 360 / n;
export const vertices = (o: P, r: number, n: number) => Array.from({ length: n }, (_, i) => polar(o, r, i * anguloCentral(n)));

/** Ponto à mesma distância de três pontos (encontro das mediatrizes). */
export function equidistante(a: P, b: P, c: P): P {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const q = (p: P) => p.x * p.x + p.y * p.y;
  return {
    x: (q(a) * (b.y - c.y) + q(b) * (c.y - a.y) + q(c) * (a.y - b.y)) / d,
    y: (q(a) * (c.x - b.x) + q(b) * (a.x - c.x) + q(c) * (b.x - a.x)) / d,
  };
}
