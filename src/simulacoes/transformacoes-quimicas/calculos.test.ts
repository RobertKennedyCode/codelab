import { describe, expect, it } from 'vitest';
import { avanco, DURACAO, EXPERIENCIAS, pistasCertas, porId, temperatura } from './calculos';

describe('transformações químicas', () => {
  it('separa transformação química de mudança física e mistura', () => {
    expect(EXPERIENCIAS.filter((e) => e.nova).map((e) => e.id)).toEqual(['efervescencia', 'leite', 'ferrugem', 'bolo', 'caramelo', 'vela']);
  });
  it('bolhas sozinhas não provam: a fervura solta gás e não cria material', () => {
    expect(porId('fervura').evidencias).toContain('gas');
    expect(porId('fervura').nova).toBe(false);
  });
  it('a efervescência esfria um pouco e a água não passa de 100 °C', () => {
    expect(temperatura(porId('efervescencia'), 1)).toBeLessThan(temperatura(porId('efervescencia'), 0));
    expect(temperatura(porId('fervura'), 1)).toBe(100);
  });
  it('o avanço fica entre 0 e 1', () => {
    expect([avanco(-1), avanco(DURACAO / 2), avanco(99)]).toEqual([0, 0.5, 1]);
  });
  it('confere o caderno de pistas', () => {
    const e = porId('leite');
    expect(pistasCertas(e, new Set(['solido', 'cheiro']))).toBe(true);
    expect(pistasCertas(e, new Set(['solido']))).toBe(false);
    expect(pistasCertas(porId('sal'), new Set())).toBe(true);
  });
});
