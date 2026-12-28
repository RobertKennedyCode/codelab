/** Indução eletromagnética: ímã e bobina, gerador e transformador. */
/** Fluxo relativo do ímã na bobina, a `x` larguras de bobina do centro (campo de um dipolo no eixo). */
export const fluxo = (x: number) => (1 + x * x) ** -1.5;
export const variacaoFluxo = (x: number) => -3 * x * (1 + x * x) ** -2.5;
/** Tensão induzida relativa: ε = −N · dΦ/dt. `polo` 1 = norte à direita. */
export const induzida = (x: number, v: number, voltas: number, polo: 1 | -1) => -(voltas / 100) * polo * variacaoFluxo(x) * v + 0;
export const AREA = 0.01; // m²: espira de 10 cm × 10 cm
export const VOLTAS = 100;
/** Gerador: pico da tensão (V), com B em teslas e f em voltas por segundo. */
export const pico = (b: number, f: number) => 2 * Math.PI * f * VOLTAS * b * AREA;
export const gerador = (b: number, f: number, t: number) => pico(b, f) * Math.sin(2 * Math.PI * f * t);
/** Transformador ideal; em corrente contínua não há variação de fluxo. */
export const transformar = (v1: number, n1: number, n2: number, alternada: boolean) => (alternada ? (v1 * n2) / n1 : 0);
/** Potência perdida no fio (W) ao transmitir `p` watts com tensão `v` por uma linha de resistência `r`. */
export const perda = (p: number, v: number, r: number) => (p / v) ** 2 * r;
