/** Pêndulo simples (sem atrito, para qualquer amplitude) e pêndulo duplo, por Runge-Kutta de 4ª ordem. */
export const LUGARES = [{ id: 'terra', nome: 'Terra', g: 9.8 }, { id: 'marte', nome: 'Marte', g: 3.7 }, { id: 'lua', nome: 'Lua', g: 1.6 }, { id: 'jupiter', nome: 'Júpiter', g: 24.8 }] as const;
export type Lugar = (typeof LUGARES)[number];
const rad = (graus: number) => (graus * Math.PI) / 180;
/** Fórmula das pequenas oscilações. */
export const periodo = (l: number, g: number) => 2 * Math.PI * Math.sqrt(l / g);
/** Período para qualquer amplitude, pela média aritmético-geométrica. */
export function periodoReal(l: number, g: number, graus: number) {
  let [a, b] = [1, Math.cos(rad(graus) / 2)];
  for (let i = 0; i < 8; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return periodo(l, g) / a;
}

type Vetor = number[];
function rk4(s: Vetor, h: number, f: (s: Vetor) => Vetor): Vetor {
  const mais = (a: Vetor, b: Vetor, k: number) => a.map((v, i) => v + b[i] * k);
  const k1 = f(s);
  const k2 = f(mais(s, k1, h / 2));
  const k3 = f(mais(s, k2, h / 2));
  const k4 = f(mais(s, k3, h));
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}
/** Intervalo guardado entre duas posições. */
export const PASSO = 0.02;
function trajetoria(inicio: Vetor, duracao: number, f: (s: Vetor) => Vetor) {
  const lista = [inicio];
  let s = inicio;
  for (let i = 0; i < Math.round(duracao / PASSO); i++) {
    for (let k = 0; k < 4; k++) s = rk4(s, PASSO / 4, f);
    lista.push(s);
  }
  return lista;
}
/** Estado [ângulo, velocidade angular] em rad e rad/s, solto do repouso. */
export const simples = (l: number, g: number, graus: number, duracao: number) => trajetoria([rad(graus), 0], duracao, ([a, w]) => [w, (-g / l) * Math.sin(a)]);
/** Duas hastes iguais de comprimento l e massas iguais: [θ1, ω1, θ2, ω2]. */
export function duplo(l: number, g: number, graus1: number, graus2: number, duracao: number) {
  return trajetoria([rad(graus1), 0, rad(graus2), 0], duracao, ([a, w, b, v]) => {
    const d = a - b;
    const den = l * (3 - Math.cos(2 * d));
    return [
      w,
      (-3 * g * Math.sin(a) - g * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (v * v * l + w * w * l * Math.cos(d))) / den,
      v,
      (2 * Math.sin(d) * (2 * w * w * l + 2 * g * Math.cos(a) + v * v * l * Math.cos(d))) / den,
    ];
  });
}
/** Lê a trajetória no instante t, com interpolação. */
export function em(lista: Vetor[], t: number) {
  const x = Math.min(lista.length - 1, Math.max(0, t / PASSO));
  const i = Math.min(lista.length - 2, Math.floor(x));
  return lista[i].map((v, k) => v + (lista[i + 1][k] - v) * (x - i));
}
export function energias(m: number, l: number, g: number, [a, w]: Vetor) {
  return { cinetica: 0.5 * m * (l * w) ** 2, potencial: m * g * l * (1 - Math.cos(a)) };
}
/** Energia do pêndulo duplo por unidade de massa; serve para conferir a conta. */
export function energiaDuplo(l: number, g: number, [a, w, b, v]: Vetor) {
  return l * l * (w * w + 0.5 * v * v + w * v * Math.cos(a - b)) - g * l * (2 * Math.cos(a) + Math.cos(b));
}
/** Distância entre as pontas de dois pêndulos duplos. */
export function separacao(l: number, p: Vetor, q: Vetor) {
  const ponta = ([a, , b]: Vetor) => [l * (Math.sin(a) + Math.sin(b)), l * (Math.cos(a) + Math.cos(b))];
  const [x, y] = [ponta(p), ponta(q)];
  return Math.hypot(x[0] - y[0], x[1] - y[1]);
}
