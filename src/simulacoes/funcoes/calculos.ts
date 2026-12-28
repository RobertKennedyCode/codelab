/** Funções: a cada x corresponde um único y. */
export interface Regra {
  texto: string;
  f: (x: number) => number;
}
export const REGRAS: Regra[] = [
  { texto: 'y = 2x + 1', f: (x) => 2 * x + 1 },
  { texto: 'y = 3x − 2', f: (x) => 3 * x - 2 },
  { texto: 'y = 10 − x', f: (x) => 10 - x },
  { texto: 'y = x² + 1', f: (x) => x * x + 1 },
  { texto: 'y = 5x', f: (x) => 5 * x },
  { texto: 'y = x² − x', f: (x) => x * x - x },
];

export type Familia = 'afim' | 'quadrado' | 'constante';
export const valor = (fam: Familia, a: number, b: number, x: number) => (fam === 'afim' ? a * x + b : fam === 'quadrado' ? a * x * x + b : b);

const n = (v: number) => String(v).replace('-', '−').replace('.', ',');
export function formula(fam: Familia, a: number, b: number) {
  if (fam === 'constante' || a === 0) return `y = ${n(b)}`;
  const coef = a === 1 ? '' : a === -1 ? '−' : n(a);
  const termo = `${coef}${fam === 'afim' ? 'x' : 'x²'}`;
  return `y = ${termo}${b ? ` ${b > 0 ? '+' : '−'} ${n(Math.abs(b))}` : ''}`;
}

export const JANELA = { x: 6, y: 10 };

/** Valores de y que uma relação liga a um mesmo x (teste da reta vertical). */
export type IdRelacao = 'reta' | 'parabola' | 'circulo' | 'deitada' | 'escada' | 'vertical';
export const RELACOES: Record<IdRelacao, { nome: string; ys: (x: number) => number[]; funcao: boolean; motivo: string }> = {
  reta: { nome: 'Reta inclinada', ys: (x) => [x / 2 + 1], funcao: true, motivo: 'Cada x tem um só y.' },
  parabola: { nome: 'Parábola em pé', ys: (x) => (Math.abs(x) <= 4 ? [x * x / 2 - 2] : [x * x / 2 - 2].filter((y) => y <= 10)), funcao: true, motivo: 'Dois x diferentes podem ter o mesmo y, mas cada x tem um só y.' },
  circulo: { nome: 'Circunferência', ys: (x) => (Math.abs(x) > 5 ? [] : Math.abs(x) === 5 ? [0] : [Math.sqrt(25 - x * x), -Math.sqrt(25 - x * x)]), funcao: false, motivo: 'Há um x ligado a dois valores de y.' },
  deitada: { nome: 'Parábola deitada', ys: (x) => (x < -4 ? [] : x === -4 ? [0] : [Math.sqrt(3 * (x + 4)), -Math.sqrt(3 * (x + 4))]), funcao: false, motivo: 'Há um x ligado a dois valores de y.' },
  escada: { nome: 'Degraus', ys: (x) => [2 * Math.floor(x / 2) + 1], funcao: true, motivo: 'Nos saltos, a bolinha cheia mostra qual valor vale: continua havendo um só y.' },
  vertical: { nome: 'Reta em pé', ys: (x) => (x === 2 ? [-10, 10] : []), funcao: false, motivo: 'Um único x está ligado a infinitos valores de y.' },
};
