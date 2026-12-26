/** Geometria e classificação de polígonos numa malha quadriculada (1 quadradinho = 1 cm). */
export interface Ponto { x: number; y: number }
export const PARALELO = 0.5; // tolerância em graus

const sub = (a: Ponto, b: Ponto) => ({ x: a.x - b.x, y: a.y - b.y });
const cruz = (a: Ponto, b: Ponto) => a.x * b.y - a.y * b.x;
export const distancia = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.y - b.y);
const viz = <T>(v: T[], i: number) => v[((i % v.length) + v.length) % v.length];

export const lados = (v: Ponto[]) => v.map((p, i) => distancia(p, viz(v, i + 1)));

/** Área com sinal (fórmula do cadarço). */
const areaSinal = (v: Ponto[]) => v.reduce((s, p, i) => s + cruz(p, viz(v, i + 1)), 0) / 2;

/** Ângulos internos em graus; pode passar de 180° num polígono não convexo. */
export function angulos(v: Ponto[]) {
  const sentido = Math.sign(areaSinal(v));
  return v.map((p, i) => {
    const a = sub(viz(v, i - 1), p);
    const b = sub(viz(v, i + 1), p);
    const g = (Math.atan2(cruz(b, a) * sentido, a.x * b.x + a.y * b.y) * 180) / Math.PI;
    return (g + 360) % 360;
  });
}

const dentro = (a: Ponto, b: Ponto, p: Ponto) =>
  Math.abs(cruz(sub(b, a), sub(p, a))) < 1e-9 && p.x >= Math.min(a.x, b.x) - 1e-9 && p.x <= Math.max(a.x, b.x) + 1e-9 && p.y >= Math.min(a.y, b.y) - 1e-9 && p.y <= Math.max(a.y, b.y) + 1e-9;

function cruzam(a: Ponto, b: Ponto, c: Ponto, d: Ponto) {
  const d1 = cruz(sub(b, a), sub(c, a));
  const d2 = cruz(sub(b, a), sub(d, a));
  const d3 = cruz(sub(d, c), sub(a, c));
  const d4 = cruz(sub(d, c), sub(b, c));
  return (d1 * d2 < 0 && d3 * d4 < 0) || dentro(a, b, c) || dentro(a, b, d) || dentro(c, d, a) || dentro(c, d, b);
}

/** Um polígono simples: lados não se cruzam e nenhum vértice fica "reto" (180°). */
export function valido(v: Ponto[]) {
  if (v.length < 3) return false;
  const n = v.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [viz(v, i - 1), v[i], viz(v, i + 1)];
    if (Math.abs(cruz(sub(a, b), sub(c, b))) < 1e-6) return false;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (cruzam(v[i], v[i + 1], v[j], viz(v, j + 1))) return false;
    }
  }
  return true;
}

export const convexo = (v: Ponto[]) => angulos(v).every((a) => a < 180);
const iguais = (a: number, b: number) => Math.abs(a - b) <= Math.max(a, b) * 0.005;
export const reto = (a: number) => Math.abs(a - 90) <= PARALELO;
export const regular = (v: Ponto[]) => {
  const l = lados(v);
  const g = angulos(v);
  return l.every((x) => iguais(x, l[0])) && g.every((x) => Math.abs(x - g[0]) <= PARALELO);
};

const direcaoDe = (a: Ponto, b: Ponto) => ((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 360) % 180;
const entre = (a: number, b: number) => Math.min(Math.abs(a - b), 180 - Math.abs(a - b));

/** Grupos de lados paralelos (índices dos lados com 2 ou mais na mesma direção). */
export function paralelos(v: Ponto[]) {
  const grupos: number[][] = [];
  const direcoes = v.map((p, i) => direcaoDe(p, viz(v, i + 1)));
  direcoes.forEach((d, i) => {
    const grupo = grupos.find((g) => entre(direcoes[g[0]], d) <= PARALELO);
    if (grupo) grupo.push(i);
    else grupos.push([i]);
  });
  return grupos.filter((g) => g.length > 1);
}

const NOMES = ['Triângulo', 'Quadrilátero', 'Pentágono', 'Hexágono', 'Heptágono', 'Octógono'];
export const nomePorLados = (n: number) => NOMES[n - 3] ?? `Polígono de ${n} lados`;

export function tipoPorLados(v: Ponto[]) {
  const [a, b, c] = lados(v);
  if (iguais(a, b) && iguais(b, c)) return 'equilátero';
  return iguais(a, b) || iguais(b, c) || iguais(a, c) ? 'isósceles' : 'escaleno';
}
export function tipoPorAngulos(v: Ponto[]) {
  const g = angulos(v);
  if (g.some(reto)) return 'retângulo';
  return g.some((a) => a > 90) ? 'obtusângulo' : 'acutângulo';
}

export type Quadrilatero = 'quadrado' | 'retângulo' | 'losango' | 'paralelogramo' | 'trapézio' | 'quadrilátero';
/** Todas as classes a que o quadrilátero pertence, da mais específica para a mais geral. */
export function classesDoQuadrilatero(v: Ponto[]): Quadrilatero[] {
  const l = lados(v);
  const pares = paralelos(v).length;
  const lg = pares === 2;
  const ret = lg && angulos(v).every(reto);
  const los = l.every((x) => iguais(x, l[0]));
  const classes: Quadrilatero[] = [];
  if (ret && los) classes.push('quadrado');
  if (ret) classes.push('retângulo');
  if (los) classes.push('losango');
  if (lg) classes.push('paralelogramo');
  // Nesta simulação, trapézio tem exatamente um par de lados paralelos.
  if (pares === 1) classes.push('trapézio');
  classes.push('quadrilátero');
  return classes;
}

export function descrever(v: Ponto[]) {
  const n = v.length;
  if (n === 3) return `Triângulo ${tipoPorLados(v)} e ${tipoPorAngulos(v)}`;
  const forma = regular(v) ? 'regular' : convexo(v) ? 'não regular' : 'não convexo';
  if (n === 4) {
    const c = classesDoQuadrilatero(v)[0];
    return c === 'quadrilátero' ? `Quadrilátero ${forma}` : c[0].toUpperCase() + c.slice(1);
  }
  return `${nomePorLados(n)} ${forma}`;
}

/** Polígono regular de `n` lados, com um lado embaixo (y cresce para baixo). */
export const regularDe = (n: number, cx: number, cy: number, r: number): Ponto[] =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

/** Pé da perpendicular de `p` à reta `ab`. */
export function pe(p: Ponto, a: Ponto, b: Ponto): Ponto {
  const d = sub(b, a);
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / (d.x * d.x + d.y * d.y);
  return { x: a.x + d.x * t, y: a.y + d.y * t };
}
