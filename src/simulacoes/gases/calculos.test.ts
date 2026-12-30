import { describe, expect, it } from 'vitest';
import { dobrar, emAtm, INICIAL, pressao, R, trabalho, transformar } from './calculos';
describe('gases', () => {
  it('1 mol a 273,15 K em 22,4 L dá 1 atm', () => expect(emAtm(pressao(1, 273.15, 22.414))).toBeCloseTo(1, 3));
  it('toda transformação respeita PV = nRT', () => {
    for (const tipo of ['isotermica', 'isobarica', 'isocorica'] as const) for (const x of [10, 25, 40]) {
      const e = transformar(tipo, tipo === 'isocorica' ? x * 15 : x);
      expect(e.p * e.v).toBeCloseTo(R * e.t);
    }
  });
  it('trabalho é a área do gráfico', () => {
    const fim = transformar('isotermica', 40);
    let area = 0;
    for (let v = 20; v < 40; v += 0.01) area += transformar('isotermica', v + 0.005).p * 0.01;
    expect(trabalho('isotermica', fim)).toBeCloseTo(area, 0);
    expect(trabalho('isocorica', transformar('isocorica', 600))).toBe(0);
    expect(trabalho('isobarica', transformar('isobarica', 30))).toBeCloseTo(INICIAL.p * 10);
  });
  it('a partícula fica sempre dentro', () => { for (let x = -9; x < 9; x += 0.13) { expect(dobrar(x)).toBeGreaterThanOrEqual(0); expect(dobrar(x)).toBeLessThanOrEqual(1); } });
});
