/** Fotossíntese e respiração: modelo simples, com taxas relativas (100 = melhor condição da simulação). */
export interface Condicoes { luz: number; co2: number; t: number } // luz em %, CO₂ em % do ar, °C
const [MIN, OTIMA, MAX] = [0, 30, 45];
export const efeitoLuz = (l: number) => l / (l + 25);
export const efeitoCo2 = (c: number) => c / (c + 0.04);
export function efeitoTemperatura(t: number) {
  if (t <= MIN || t >= MAX) return 0;
  return ((MAX - t) / (MAX - OTIMA)) * ((t - MIN) / (OTIMA - MIN)) ** ((OTIMA - MIN) / (MAX - OTIMA));
}
const bruto = (c: Condicoes) => efeitoLuz(c.luz) * efeitoCo2(c.co2) * efeitoTemperatura(c.t);
const MELHOR = bruto({ luz: 100, co2: 0.12, t: 30 });
export const fotossintese = (c: Condicoes) => (100 * bruto(c)) / MELHOR;
/** Dobra a cada 10 °C, dia e noite. */
export const respiracao = (t: number) => 8 * 2 ** ((t - 25) / 10);
/** Luz ao longo do dia, com nascer do sol às 6 h e pôr às 18 h. */
export const luzDoDia = (h: number, meioDia: number) => Math.max(0, Math.sin((Math.PI * (h - 6)) / 12)) * meioDia;
export const AR = 0.04;
export const saldo = (h: number, meioDia: number, t: number) => fotossintese({ luz: luzDoDia(h, meioDia), co2: AR, t }) - respiracao(t);
/** Saldo acumulado em 24 h. */
export function saldoDoDia(meioDia: number, t: number) { let s = 0; for (let i = 0; i < 480; i++) s += saldo((i + 0.5) / 20, meioDia, t) / 20; return s; }
/** Fator que mais aumenta a taxa quando melhora 10% do caminho até o seu melhor valor. */
export function limitante(c: Condicoes): 'luz' | 'co2' | 't' {
  const f = fotossintese(c);
  const g = { luz: fotossintese({ ...c, luz: c.luz + (100 - c.luz) * 0.1 }) - f, co2: fotossintese({ ...c, co2: c.co2 + (0.12 - c.co2) * 0.1 }) - f, t: fotossintese({ ...c, t: c.t + (OTIMA - c.t) * 0.1 }) - f };
  return (Object.keys(g) as Array<keyof typeof g>).reduce((a, b) => (g[b] > g[a] ? b : a));
}
