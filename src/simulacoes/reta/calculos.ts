export interface Ponto { x: number; y: number }
/** Reta a·x + b·y = c, com inteiros. */
export interface Reta { a: number; b: number; c: number }

export const LIMITE = 8;
export const limitar = (n: number) => Math.min(LIMITE, Math.max(-LIMITE, Math.round(n)));

const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));

/** Divide pelos fatores comuns e deixa o primeiro coeficiente não nulo positivo. */
export function simplificar({ a, b, c }: Reta): Reta {
  const d = mdc(mdc(a, b), c) || 1;
  const sinal = a < 0 || (a === 0 && b < 0) ? -1 : 1;
  const ajuste = (n: number) => (n * sinal) / d + 0;
  return { a: ajuste(a), b: ajuste(b), c: ajuste(c) };
}

/** Reta que passa por dois pontos diferentes. */
export function retaPorPontos(p: Ponto, q: Ponto): Reta {
  const a = q.y - p.y;
  const b = p.x - q.x;
  return simplificar({ a, b, c: a * p.x + b * p.y });
}

export const pertence = ({ a, b, c }: Reta, { x, y }: Ponto) => Math.abs(a * x + b * y - c) < 1e-9;
export const mesmaReta = (r: Reta, s: Reta) => {
  const [u, v] = [simplificar(r), simplificar(s)];
  return u.a === v.a && u.b === v.b && u.c === v.c;
};

export type Sistema = { tipo: 'uma'; ponto: Ponto } | { tipo: 'nenhuma' } | { tipo: 'infinitas' };

export function resolver(r: Reta, s: Reta): Sistema {
  const det = r.a * s.b - s.a * r.b;
  if (det === 0) return mesmaReta(r, s) ? { tipo: 'infinitas' } : { tipo: 'nenhuma' };
  return { tipo: 'uma', ponto: { x: (r.c * s.b - s.c * r.b) / det + 0, y: (r.a * s.c - s.a * r.c) / det + 0 } };
}

export const numero = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')).replace('-', '−');

export function equacao({ a, b, c }: Reta): string {
  const termos = ([[a, 'x'], [b, 'y']] as const)
    .filter(([k]) => k !== 0)
    .map(([k, v], i) => {
      const sinal = k < 0 ? (i ? ' − ' : '−') : i ? ' + ' : '';
      return `${sinal}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`;
    });
  return `${termos.join('') || '0'} = ${numero(c)}`;
}

/** y isolado, quando a reta não é vertical. */
export function explicita({ a, b, c }: Reta): string {
  if (b === 0) return `reta vertical: x = ${numero(c / a)}`;
  const m = -a / b + 0;
  const n = c / b + 0;
  if (m === 0) return `y = ${numero(n)}`;
  const mx = `${m === 1 ? '' : m === -1 ? '−' : numero(m)}x`;
  return `y = ${mx}${n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${numero(Math.abs(n))}`}`;
}

/** Um valor de x em que y fica inteiro e dentro do plano, fora dos pontos já marcados. */
export function exemplo({ a, b, c }: Reta, evitar: Ponto[] = []): Ponto | null {
  if (b === 0) return null;
  for (const x of [3, 1, -2, 2, -1, 4, 0, 5, -3, 6, -4, 7, -5, 8, -6, -7, -8]) {
    const y = (c - a * x) / b + 0;
    if (Number.isInteger(y) && Math.abs(y) <= LIMITE && !evitar.some((p) => p.x === x && p.y === y)) return { x, y };
  }
  return null;
}
