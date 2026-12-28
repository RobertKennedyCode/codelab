import { describe, expect, it } from 'vitest';
import { fluxo, gerador, induzida, perda, pico, transformar, variacaoFluxo } from './calculos';

describe('indução', () => {
  it('a variação é a derivada do fluxo', () => { for (const x of [-2, -0.4, 0, 0.7, 3]) expect(variacaoFluxo(x)).toBeCloseTo((fluxo(x + 1e-5) - fluxo(x - 1e-5)) / 2e-5, 5); });
  it('Lenz: aproximar e afastar dão sinais opostos; parado não dá nada', () => {
    expect(induzida(-1, 1, 300, 1)).toBeCloseTo(-induzida(1, 1, 300, 1));
    expect(induzida(-1, 1, 300, 1)).toBeCloseTo(-induzida(-1, 1, 300, -1));
    expect(induzida(-1, 0, 300, 1)).toBe(0);
    // ε = −N dΦ/dt: entrando, o fluxo cresce e a tensão é negativa.
    expect(induzida(-1, 1, 100, 1)).toBeLessThan(0);
  });
  it('mais voltas ou mais rapidez, mais tensão', () => {
    expect(induzida(-1, 1, 400, 1) / induzida(-1, 1, 100, 1)).toBeCloseTo(4);
    expect(pico(0.2, 2) / pico(0.2, 1)).toBeCloseTo(2);
    expect(pico(0.2, 1)).toBeCloseTo(1.257, 3);
    expect(gerador(0.2, 1, 0.25)).toBeCloseTo(pico(0.2, 1));
  });
  it('transformador e linha de transmissão', () => {
    expect(transformar(220, 1000, 500, true)).toBe(110);
    expect(transformar(12, 100, 1000, false)).toBe(0);
    expect(perda(1e5, 1e4, 5) / perda(1e5, 1e5, 5)).toBeCloseTo(100);
  });
});
