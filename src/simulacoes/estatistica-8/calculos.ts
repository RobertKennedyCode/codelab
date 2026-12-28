/** Amostragem (casual, sistemática, estratificada), classes e medidas de tendência central. */

export function semente(n: number) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Aluno {
  ano: 6 | 7 | 8 | 9;
  altura: number;
}
export const TURMAS: Array<[Aluno['ano'], number, number]> = [[6, 60, 148], [7, 50, 155], [8, 50, 162], [9, 40, 167]];

/** Escola fictícia de 200 estudantes, sempre a mesma; alturas em cm. */
export function populacao(): Aluno[] {
  const r = semente(7);
  return TURMAS.flatMap(([ano, quantos, media]) =>
    Array.from({ length: quantos }, () => ({ ano, altura: Math.round(media + (r() + r() + r() - 1.5) * 13) })));
}

export type Metodo = 'casual' | 'sistematica' | 'estratificada';

function sortearSem(indices: number[], n: number, r: () => number) {
  const c = [...indices];
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(r() * (c.length - i));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c.slice(0, n);
}

export function amostrar(pop: Aluno[], metodo: Metodo, n: number, r: () => number = Math.random): number[] {
  const todos = pop.map((_, i) => i);
  if (metodo === 'casual') return sortearSem(todos, n, r).sort((a, b) => a - b);
  if (metodo === 'sistematica') {
    const passo = pop.length / n;
    const inicio = r() * passo;
    return Array.from({ length: n }, (_, i) => Math.floor(inicio + i * passo));
  }
  // Estratificada proporcional: as sobras vão para os maiores restos.
  const grupos = TURMAS.map(([ano]) => todos.filter((i) => pop[i].ano === ano));
  const cotas = grupos.map((g) => (g.length * n) / pop.length);
  const q = cotas.map(Math.floor);
  cotas.map((c, i) => [c - q[i], i]).sort((a, b) => b[0] - a[0]).slice(0, n - q.reduce((a, b) => a + b, 0)).forEach(([, i]) => q[i]++);
  return grupos.flatMap((g, i) => sortearSem(g, q[i], r)).sort((a, b) => a - b);
}

export const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export function mediana(v: number[]) {
  const o = [...v].sort((a, b) => a - b);
  const m = o.length >> 1;
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
}
/** Todos os valores mais frequentes; vazio se nenhum se repete. */
export function moda(v: number[]) {
  const f = new Map<number, number>();
  for (const x of v) f.set(x, (f.get(x) ?? 0) + 1);
  const max = Math.max(...f.values());
  return max < 2 ? [] : [...f].filter(([, q]) => q === max).map(([x]) => x).sort((a, b) => a - b);
}
export const amplitude = (v: number[]) => Math.max(...v) - Math.min(...v);

/** Classes [início, início + largura) que cobrem todos os valores. */
export function classes(v: number[], largura: number) {
  const comeco = Math.floor(Math.min(...v) / largura) * largura;
  const quantas = Math.floor((Math.max(...v) - comeco) / largura) + 1;
  return Array.from({ length: quantas }, (_, i) => {
    const de = comeco + i * largura;
    return { de, ate: de + largura, f: v.filter((x) => x >= de && x < de + largura).length };
  });
}

export type Grafico = 'colunas' | 'setores' | 'linha';
export const PESQUISAS: Array<{ id: string; nome: string; unidade: string; rotulos: string[]; valores: number[]; adequados: Grafico[]; porque: string }> = [
  { id: 'esporte', nome: 'Esporte preferido', unidade: 'votos', rotulos: ['futebol', 'vôlei', 'basquete', 'natação', 'dança'], valores: [34, 22, 15, 9, 20], adequados: ['colunas', 'setores'], porque: 'São categorias sem ordem no tempo: colunas comparam as quantidades e setores mostram a parte de cada uma. A linha sugeriria uma continuidade que não existe.' },
  { id: 'temperatura', nome: 'Temperatura ao longo do dia', unidade: '°C', rotulos: ['6h', '9h', '12h', '15h', '18h'], valores: [21, 25, 31, 33, 27], adequados: ['linha', 'colunas'], porque: 'A linha mostra a variação no tempo; colunas também permitem comparar. Setores não servem: as temperaturas não são partes de um total.' },
  { id: 'transporte', nome: 'Como chegam à escola (100% dos alunos)', unidade: '%', rotulos: ['a pé', 'ônibus', 'carro', 'bicicleta'], valores: [40, 35, 15, 10], adequados: ['setores', 'colunas'], porque: 'Os valores são partes de um todo (somam 100%): setores mostram isso bem, e colunas comparam os tamanhos.' },
];
