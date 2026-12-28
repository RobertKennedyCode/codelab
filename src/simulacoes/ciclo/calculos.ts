/** Ciclo trigonométrico, transformações do seno e altura em uma roda-gigante. */
export const rad = (g: number) => (g * Math.PI) / 180;
export const seno = (g: number) => Math.sin(rad(g));
export const cosseno = (g: number) => Math.cos(rad(g));
export const tangente = (g: number) => (Math.abs(cosseno(g)) < 1e-9 ? null : Math.tan(rad(g)));
export function quadrante(g: number) {
  const a = ((g % 360) + 360) % 360;
  return a % 90 === 0 ? 'sobre um eixo' : `${Math.floor(a / 90) + 1}º quadrante`;
}
const EXATOS: Record<number, string> = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' };
/** Valor exato do seno nos arcos notáveis; nulo nos outros. */
export function exato(g: number): string | null {
  const a = ((g % 360) + 360) % 360;
  const ref = a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a;
  const v = EXATOS[ref];
  return v === undefined ? null : a > 180 && ref ? `−${v}` : v;
}
export const exatoCos = (g: number) => exato(g + 90);
/** Fração de π, simplificada: 60 → π/3. */
export function emPi(g: number) {
  if (g === 0) return '0';
  const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
  const d = mdc(g, 180);
  const [n, q] = [g / d, 180 / d];
  return `${n === 1 ? '' : n}π${q === 1 ? '' : `/${q}`}`;
}
export interface Onda { a: number; b: number; d: number }
export const valor = ({ a, b, d }: Onda, x: number) => a * Math.sin(b * x) + d;
export const periodo = ({ b }: Onda) => (2 * Math.PI) / b;
export interface Roda { raio: number; centro: number; volta: number }
/** Altura da cabine que parte do ponto mais baixo. */
export const altura = ({ raio, centro, volta }: Roda, t: number) => centro - raio * Math.cos((2 * Math.PI * t) / volta);
