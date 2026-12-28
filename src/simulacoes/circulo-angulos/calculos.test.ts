import { describe, expect, it } from 'vitest';
import { arcoOposto, inscrito, medidaNasParalelas, medir, naCircunferencia, PARES, CENTRO } from './calculos';

describe('ângulos', () => {
  it('o inscrito é metade do central, para qualquer posição', () => {
    for (let a = 0; a < 360; a += 35)
      for (let b = 0; b < 360; b += 55)
        for (let p = 10; p < 360; p += 45) {
          if ([a % 360, b % 360].includes(p) || a === b) continue;
          expect(medir(naCircunferencia(p), naCircunferencia(a), naCircunferencia(b))).toBeCloseTo(inscrito(a, b, p), 6);
        }
  });
  it('o diâmetro é visto sob 90°', () => expect(inscrito(0, 180, 73)).toBe(90));
  it('escolhe o arco que não contém P', () => {
    expect(arcoOposto(0, 80, 200)).toBe(80);
    expect(arcoOposto(0, 80, 40)).toBe(280);
    expect(medir(CENTRO, naCircunferencia(0), naCircunferencia(80))).toBeCloseTo(80, 6);
  });
  it('relações entre paralelas', () => {
    for (const t of [30, 75, 90, 140])
      for (const { angulos: [i, j], relacao } of Object.values(PARES)) {
        const [a, b] = [medidaNasParalelas(i, t), medidaNasParalelas(j, t)];
        if (relacao === 'iguais') expect(a).toBe(b);
        else expect(a + b).toBe(180);
      }
  });
});
