/** Média, amplitude, gráfico de setores e amostragem. */
export const soma = (v: number[]) => v.reduce((a, b) => a + b, 0);
export const media = (v: number[]) => soma(v) / v.length;
export const amplitude = (v: number[]) => Math.max(...v) - Math.min(...v);
export const num = (n: number, casas = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas });

/** Para onde a tábua pende: negativo, para a esquerda; zero, equilibrada. */
// Arredonda para que sobras de ponto flutuante não desequilibrem a tábua na média.
export const tombo = (v: number[], apoio: number) => Math.round(soma(v.map((x) => x - apoio)) * 1000) / 1000 + 0;

export const setores = (contagens: number[]) => {
  const total = soma(contagens);
  return contagens.map((c) => ({ fracao: total ? c / total : 0, graus: total ? (c * 360) / total : 0 }));
};

/** Gerador com semente: a mesma semente sorteia a mesma amostra. */
export function sorteioDe(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TOTAL = 200;
export const DE_ONIBUS = 80;
/** Os primeiros lugares do pátio são a fila do ponto de ônibus. */
export const PONTO = 60;

/** Quem vai de ônibus, em uma escola de 200: 45 dos 60 do ponto e 35 dos demais. */
export function populacao(): boolean[] {
  const misturar = (n: number, sim: number, semente: number) => {
    const sorteio = sorteioDe(semente);
    const lista = Array.from({ length: n }, (_, i) => i < sim);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(sorteio() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  };
  return [...misturar(PONTO, 45, 7), ...misturar(TOTAL - PONTO, DE_ONIBUS - 45, 11)];
}

/** Índices de `n` estudantes diferentes. `noPonto` sorteia só entre quem está no ponto de ônibus. */
export function amostra(n: number, semente: number, noPonto = false): number[] {
  const sorteio = sorteioDe(semente);
  const todos = Array.from({ length: noPonto ? PONTO : TOTAL }, (_, i) => i);
  const quantos = Math.min(n, todos.length);
  for (let i = 0; i < quantos; i++) {
    const j = i + Math.floor(sorteio() * (todos.length - i));
    [todos[i], todos[j]] = [todos[j], todos[i]];
  }
  return todos.slice(0, quantos);
}

export const METAS = {
  media6: (v: number[]) => media(v) === 6,
  media5amplitude8: (v: number[]) => media(v) === 5 && amplitude(v) === 8,
  noventa: (c: number[]) => setores(c)[0].graus === 90,
  metade: (c: number[]) => setores(c)[1].graus === 180,
};
