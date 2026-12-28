/** Gráficos que enganam, eventos dependentes e independentes e pesquisa amostral. */
export type Sorteio = () => number;

/** Quantas vezes uma coluna parece maior que a outra quando o eixo começa em `inicio`. */
export const razaoAparente = (a: number, b: number, inicio: number) => (a - inicio) / (b - inicio);
export const aMais = (a: number, b: number) => ((a - b) / b) * 100;

export interface Urna { vermelhas: number; azuis: number }
export type Cor = 'v' | 'a';
/** Probabilidade de sair a sequência de cores, em fração (numerador, denominador). */
export function chance({ vermelhas, azuis }: Urna, cores: Cor[], repor: boolean): [number, number] {
  let v = vermelhas;
  let a = azuis;
  let num = 1;
  let den = 1;
  for (const c of cores) {
    num *= c === 'v' ? v : a;
    den *= v + a;
    if (!repor) c === 'v' ? v-- : a--;
  }
  return [num, den];
}
export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
export const simplificar = ([n, d]: [number, number]) => (n === 0 ? '0' : n === d ? '1' : `${n / mdc(n, d)}/${d / mdc(n, d)}`);

export function sortearPar(urna: Urna, repor: boolean, sorteio: Sorteio = Math.random): [Cor, Cor] {
  let v = urna.vermelhas;
  let a = urna.azuis;
  const tirar = (): Cor => {
    const c: Cor = sorteio() * (v + a) < v ? 'v' : 'a';
    if (!repor) c === 'v' ? v-- : a--;
    return c;
  };
  return [tirar(), tirar()];
}

export const media = (l: number[]) => l.reduce((s, v) => s + v, 0) / l.length;
export function mediana(l: number[]) {
  const o = [...l].sort((a, b) => a - b);
  const m = o.length >> 1;
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
}
/** Todos os valores mais frequentes; lista vazia se todos empatam e há mais de um valor. */
export function moda(l: number[]) {
  const n = new Map<number, number>();
  for (const v of l) n.set(v, (n.get(v) ?? 0) + 1);
  const max = Math.max(...n.values());
  const modas = [...n.keys()].filter((k) => n.get(k) === max).sort((a, b) => a - b);
  return modas.length === n.size && n.size > 1 ? [] : modas;
}
export const amplitude = (l: number[]) => Math.max(...l) - Math.min(...l);

/** Escola fictícia: horas de sono de 200 estudantes, sempre as mesmas. */
const QUANTOS: Array<[horas: number, estudantes: number]> = [[4, 6], [5, 18], [6, 46], [7, 62], [8, 44], [9, 18], [10, 6]];
export const POPULACAO: number[] = (() => {
  const l = QUANTOS.flatMap(([h, n]) => Array<number>(n).fill(h));
  // Ordem espalhada, para a lista não sair em fila.
  return l.map((_, i) => l[(i * 77) % l.length]);
})();

export function amostra(quantos: number, sorteio: Sorteio = Math.random) {
  const resto = [...POPULACAO];
  return Array.from({ length: quantos }, () => resto.splice(Math.floor(sorteio() * resto.length), 1)[0]);
}

export const TRANSPORTE: Array<[string, number]> = [['A pé', 70], ['Ônibus', 80], ['Bicicleta', 30], ['Carro', 20]];
