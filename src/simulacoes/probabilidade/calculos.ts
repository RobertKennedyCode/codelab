/** Probabilidade teórica e por frequência: moeda, um dado e dois dados. */
export type Experimento = 'moeda' | 'dado' | 'dados';
export const MAXIMO = 3000;

/** Gerador pseudoaleatório com semente (mulberry32): a mesma semente repete a sequência. */
export function gerador(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cada lançamento: moeda [0 = cara, 1 = coroa]; dado [face]; dois dados [face, face]. */
export function lancamentos(experimento: Experimento, semente: number, quantos = MAXIMO): number[][] {
  const r = gerador(semente);
  const face = () => 1 + Math.floor(r() * 6);
  return Array.from({ length: quantos }, () => (experimento === 'moeda' ? [r() < 0.5 ? 0 : 1] : experimento === 'dado' ? [face()] : [face(), face()]));
}

/** Valor observado num lançamento: o lado, a face ou a soma. */
export const valor = (lance: number[]) => lance.reduce((s, v) => s + v, 0);
export const valores = (e: Experimento) => (e === 'moeda' ? [0, 1] : e === 'dado' ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

/** Todos os resultados possíveis, todos com a mesma chance. */
export function espaco(e: Experimento): number[][] {
  const faces = [1, 2, 3, 4, 5, 6];
  return e === 'moeda' ? [[0], [1]] : e === 'dado' ? faces.map((f) => [f]) : faces.flatMap((a) => faces.map((b) => [a, b]));
}

export interface Evento {
  id: string;
  rotulo: string;
  vale: (soma: number) => boolean;
}
export const EVENTOS: Record<Experimento, Evento[]> = {
  moeda: [
    { id: 'cara', rotulo: 'sair cara', vale: (v) => v === 0 },
    { id: 'coroa', rotulo: 'sair coroa', vale: (v) => v === 1 },
  ],
  dado: [
    { id: 'seis', rotulo: 'sair 6', vale: (v) => v === 6 },
    { id: 'par', rotulo: 'sair número par', vale: (v) => v % 2 === 0 },
    { id: 'maior4', rotulo: 'sair maior que 4', vale: (v) => v > 4 },
    { id: 'menor4', rotulo: 'sair menor que 4', vale: (v) => v < 4 },
  ],
  dados: [
    { id: 's7', rotulo: 'soma 7', vale: (v) => v === 7 },
    ...[2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map((s) => ({ id: `s${s}`, rotulo: `soma ${s}`, vale: (v: number) => v === s })),
    { id: 'spar', rotulo: 'soma par', vale: (v) => v % 2 === 0 },
    { id: 'm9', rotulo: 'soma maior que 9', vale: (v) => v > 9 },
  ],
};

/** Favoráveis e possíveis. */
export function teorica(e: Experimento, evento: Evento) {
  const todos = espaco(e);
  return { favoraveis: todos.filter((l) => evento.vale(valor(l))).length, possiveis: todos.length };
}

/** Quantas vezes cada valor saiu nos primeiros `n` lançamentos. */
export function frequencias(e: Experimento, lista: number[][], n: number) {
  const conta = new Map(valores(e).map((v) => [v, 0]));
  for (let i = 0; i < n; i++) conta.set(valor(lista[i]), conta.get(valor(lista[i]))! + 1);
  return conta;
}

/** Frequência relativa do evento ao longo dos lançamentos, em no máximo ~`pontos` pontos. */
export function evolucao(lista: number[][], n: number, evento: Evento, pontos = 200) {
  const salto = Math.max(1, Math.ceil(n / pontos));
  const serie: Array<[n: number, fr: number]> = [];
  let sim = 0;
  for (let i = 1; i <= n; i++) {
    if (evento.vale(valor(lista[i - 1]))) sim++;
    if (i % salto === 0 || i === n) serie.push([i, sim / i]);
  }
  return serie;
}
export const ocorrencias = (lista: number[][], n: number, evento: Evento) => lista.slice(0, n).filter((l) => evento.vale(valor(l))).length;

export const percentual = (razao: number) => `${(razao * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
export const decimal = (razao: number) => razao.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
/** "=" quando a escrita com essas casas é exata; "≈" quando foi arredondada. */
export const sinal = (razao: number, casas: number) => (Math.abs(razao * 10 ** casas - Math.round(razao * 10 ** casas)) < 1e-9 ? '=' : '≈');
