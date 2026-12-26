import { describe, expect, it } from 'vitest';
import { comprimentoDoOlho, focalizar, LONGE, nitido, PERTO, pupilaMm, tipoDeLente, corrigido } from './calculos';

describe('olho e lentes', () => {
  it('o olho sem defeito vê longe relaxado e perto com esforço', () => {
    expect(focalizar('normal', LONGE, 0)).toMatchObject({ onde: 'na retina', acomodacao: 0 });
    expect(focalizar('normal', PERTO, 0)).toMatchObject({ onde: 'na retina', acomodacao: 4 });
  });
  it('o olho míope é mais comprido e o hipermetrope, mais curto', () => {
    expect(comprimentoDoOlho(-3)).toBeGreaterThan(comprimentoDoOlho(0));
    expect(comprimentoDoOlho(4)).toBeLessThan(comprimentoDoOlho(0));
  });
  it('miopia: longe forma antes da retina; lente divergente corrige', () => {
    expect(focalizar('miopia', LONGE, 0).onde).toBe('antes da retina');
    expect(focalizar('miopia', LONGE, 0).focoMm).toBeLessThan(focalizar('miopia', LONGE, 0).retinaMm);
    expect(nitido('miopia', PERTO, 0)).toBe(true);
    expect(nitido('miopia', LONGE, -3)).toBe(true);
    expect(nitido('miopia', LONGE, 3)).toBe(false);
  });
  it('hipermetropia: de longe compensa com esforço, de perto não; lente convergente corrige', () => {
    expect(focalizar('hipermetropia', LONGE, 0)).toMatchObject({ onde: 'na retina', acomodacao: 4 });
    expect(focalizar('hipermetropia', PERTO, 0).onde).toBe('depois da retina');
    expect(nitido('hipermetropia', PERTO, 4)).toBe(true);
    expect(focalizar('hipermetropia', LONGE, 4).acomodacao).toBe(0);
  });
  it('presbiopia: só de perto; lente convergente de leitura', () => {
    expect(nitido('presbiopia', LONGE, 0)).toBe(true);
    expect(focalizar('presbiopia', PERTO, 0).onde).toBe('depois da retina');
    expect(nitido('presbiopia', PERTO, 3)).toBe(true);
    expect(nitido('presbiopia', LONGE, 3)).toBe(false);
  });
  it('nomes das lentes e pupila', () => {
    expect([tipoDeLente(-1), tipoDeLente(0), tipoDeLente(2)]).toEqual(['divergente', 'sem lente', 'convergente']);
    expect(pupilaMm(0)).toBeGreaterThan(pupilaMm(100));
  });
});

describe('lente bem escolhida', () => {
  it('não aceita lente forte demais só porque o cristalino compensa', () => {
    expect(corrigido('miopia', LONGE, -3)).toBe(true);
    expect(corrigido('miopia', LONGE, -6)).toBe(false);
    expect(corrigido('presbiopia', PERTO, 3)).toBe(true);
    expect(corrigido('hipermetropia', PERTO, 4)).toBe(true);
    expect(corrigido('hipermetropia', PERTO, 0)).toBe(false);
  });
});
