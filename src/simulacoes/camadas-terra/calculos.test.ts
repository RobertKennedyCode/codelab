import { describe, expect, it } from 'vitest';
import { altitudeEmY, ATMOSFERA, camadaEm, chega, INTERIOR, RAIO_KM, temperaturaAr, temperaturaInterior, yDaAltitude } from './calculos';

describe('camadas da Terra', () => {
  it('as camadas se encadeiam sem buracos e o interior vai até o centro', () => {
    for (const lista of [INTERIOR, ATMOSFERA]) lista.slice(1).forEach((c, i) => expect(c.de).toBe(lista[i].ate));
    expect(INTERIOR.at(-1)!.ate).toBe(RAIO_KM);
  });
  it('acha a camada de cada profundidade e altitude', () => {
    expect([10, 100, 3000, 6371].map((k) => camadaEm(INTERIOR, k).id)).toEqual(['crosta', 'manto-sup', 'nucleo-ext', 'nucleo-int']);
    expect([1, 25, 70, 400].map((k) => camadaEm(ATMOSFERA, k).id)).toEqual(['troposfera', 'estratosfera', 'mesosfera', 'termosfera']);
  });
  it('a temperatura só aumenta para o centro', () => {
    for (let k = 100; k <= RAIO_KM; k += 100) expect(temperaturaInterior(k)).toBeGreaterThanOrEqual(temperaturaInterior(k - 100));
  });
  it('no ar, cai na troposfera e sobe na estratosfera', () => {
    expect(temperaturaAr(10)).toBeLessThan(temperaturaAr(0));
    expect(temperaturaAr(45)).toBeGreaterThan(temperaturaAr(20));
    expect(temperaturaAr(85)).toBeLessThan(temperaturaAr(50));
  });
  it('escala do ar vai e volta', () => {
    for (const k of [0, 5, 30, 70, 400]) expect(altitudeEmY(yDaAltitude(k))).toBeCloseTo(k, 5);
  });
  it('zona de sombra das ondas', () => {
    expect([chega('S', 90), chega('S', 120), chega('P', 120), chega('P', 160), chega('S', 160)]).toEqual([true, false, false, true, false]);
  });
});
