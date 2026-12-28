import { describe, expect, it } from 'vitest';
import { amostra, amplitude, DE_ONIBUS, media, METAS, populacao, PONTO, setores, tombo, TOTAL } from './calculos';

describe('estatística', () => {
  it('calcula média e amplitude', () => {
    expect(media([2, 4, 9])).toBe(5);
    expect(amplitude([2, 4, 9])).toBe(7);
  });
  it('a tábua só equilibra na média', () => {
    expect(tombo([2, 4, 9], 5)).toBe(0);
    expect(tombo([2, 4, 9], 4)).toBeGreaterThan(0);
    expect(tombo([2, 4, 9], 6)).toBeLessThan(0);
  });
  it('os setores somam 360 graus', () => {
    const s = setores([12, 9, 6, 3]);
    expect(s.map((x) => x.graus)).toEqual([144, 108, 72, 36]);
    expect(setores([0, 0]).every((x) => x.graus === 0)).toBe(true);
  });
  it('a amostra não repete ninguém e o censo acerta a população', () => {
    const p = populacao();
    expect(p).toHaveLength(TOTAL);
    expect(p.filter(Boolean)).toHaveLength(DE_ONIBUS);
    const a = amostra(50, 3);
    expect(new Set(a).size).toBe(50);
    expect(amostra(50, 3)).toEqual(a);
    expect(amostra(TOTAL, 1).filter((i) => p[i])).toHaveLength(DE_ONIBUS);
    // Só no ponto de ônibus, o resultado sai muito acima de 40%.
    expect(amostra(PONTO, 5, true).filter((i) => p[i]).length / PONTO).toBe(0.75);
  });
  it('os desafios têm solução', () => {
    expect(METAS.media6([6, 6, 6, 6, 6])).toBe(true);
    expect(METAS.media5amplitude8([1, 9, 5, 5, 5])).toBe(true);
    expect(METAS.noventa([5, 5, 5, 5])).toBe(true);
    expect(METAS.metade([5, 10, 3, 2])).toBe(true);
  });
});
