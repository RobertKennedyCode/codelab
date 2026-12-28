import { describe, expect, it } from 'vitest';
import { disparos, fase, JANELA, LIMIAR, PICO, potencial, REPOUSO, tempoDe, VELOCIDADE } from './calculos';

const serie = (e: number) => Array.from({ length: JANELA * 100 }, (_, i) => potencial(i / 100, e));
describe('impulso nervoso', () => {
  it('tudo ou nada: abaixo do limiar não dispara; acima, o pico é o mesmo', () => {
    expect(disparos(14)).toHaveLength(0);
    expect(Math.max(...serie(14))).toBeLessThan(LIMIAR);
    for (const e of [15, 20, 30]) expect(Math.max(...serie(e))).toBeCloseTo(PICO, 0);
  });
  it('estímulo mais forte dispara mais vezes', () => {
    expect([15, 22, 30].map((e) => disparos(e).length)).toEqual([1, 3, 4]);
  });
  it('a curva é contínua e volta ao repouso', () => {
    for (const e of [8, 15, 22, 30]) { const s = serie(e); for (let i = 1; i < s.length; i++) expect(Math.abs(s[i] - s[i - 1])).toBeLessThan(5); }
    expect(potencial(12, 15)).toBeCloseTo(REPOUSO);
    expect(Math.min(...serie(15))).toBeCloseTo(-80);
  });
  it('fases em ordem', () => {
    const f = [1, 2.3, 2.7, 3.5, 4.7, 10].map((t) => fase(t, 15));
    expect(f).toEqual(['repouso', 'estímulo', 'despolarização', 'repolarização', 'hiperpolarização', 'repouso']);
  });
  it('a mielina acelera a condução', () => {
    expect(tempoDe(1, VELOCIDADE.mielina)).toBe(20);
    expect(tempoDe(1, VELOCIDADE.sem)).toBe(500);
  });
});
