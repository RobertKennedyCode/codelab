import { describe, expect, it } from 'vitest';
import { amostrar, amplitude, classes, media, mediana, moda, PESQUISAS, populacao, semente, TURMAS } from './calculos';

describe('estatística', () => {
  const pop = populacao();
  it('a escola tem 200 estudantes e não muda', () => {
    expect(pop).toHaveLength(200);
    expect(populacao()).toEqual(pop);
  });
  it('cada método sorteia n estudantes sem repetir', () => {
    for (const m of ['casual', 'sistematica', 'estratificada'] as const)
      for (let n = 8; n <= 40; n++) expect(new Set(amostrar(pop, m, n, semente(n))).size, `${m} ${n}`).toBe(n);
  });
  it('a estratificada respeita as proporções', () => {
    const a = amostrar(pop, 'estratificada', 20, semente(1));
    expect(TURMAS.map(([ano]) => a.filter((i) => pop[i].ano === ano).length)).toEqual([6, 5, 5, 4]);
  });
  it('a sistemática tem passo constante', () => {
    const a = amostrar(pop, 'sistematica', 20, semente(3));
    expect(new Set(a.slice(1).map((v, i) => v - a[i]))).toEqual(new Set([10]));
  });
  it('média, mediana, moda e amplitude', () => {
    const v = [3, 5, 5, 6, 11];
    expect([media(v), mediana(v), moda(v), amplitude(v)]).toEqual([6, 5, [5], 8]);
    expect(mediana([1, 2, 3, 10])).toBe(2.5);
    expect(moda([1, 2, 3])).toEqual([]);
  });
  it('as classes somam o total', () => {
    const h = pop.map((a) => a.altura);
    for (const w of [5, 10, 20]) expect(classes(h, w).reduce((s, c) => s + c.f, 0)).toBe(200);
  });
  it('setores só para partes de um todo ou contagens', () => {
    expect(PESQUISAS[1].adequados).not.toContain('setores');
  });
});

describe('desafio da mediana', () => {
  it('a mediana dos 30 é um número inteiro, alcançável pelo controle', () => {
    const pop = populacao();
    expect(Number.isInteger(mediana(amostrar(pop, 'estratificada', 30, semente(11)).map((i) => pop[i].altura)))).toBe(true);
  });
});
