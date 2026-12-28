import { describe, expect, it } from 'vitest';
import { cilindro, cone, conica, corteCilindroSemCone, corteMeiaEsfera, esfera, excentricidade, noPlano, raioDoCone, secao } from './calculos';

describe('corpos redondos', () => {
  it('Arquimedes: cone, esfera e cilindro na razão 1 : 2 : 3', () => {
    const r = 3;
    expect(esfera(r) / cone(r, 2 * r)).toBeCloseTo(2);
    expect(cilindro(r, 2 * r) / cone(r, 2 * r)).toBeCloseTo(3);
  });
  it('Cavalieri: cortes iguais em todas as alturas, e volumes iguais', () => {
    let s = 0;
    for (let i = 0; i < 1000; i++) { const y = (4 * (i + 0.5)) / 1000; expect(corteMeiaEsfera(4, y)).toBeCloseTo(corteCilindroSemCone(4, y)); s += corteMeiaEsfera(4, y) * 0.004; }
    expect(s).toBeCloseTo(esfera(4) / 2, 2);
  });
  it('seções do cone', () => {
    expect([0, 30, 60, 75].map(conica)).toEqual(['circunferência', 'elipse', 'parábola', 'hipérbole']);
    expect(excentricidade(60)).toBeCloseTo(1);
    expect([secao(0, 2, 5).length, secao(30, 2, 5).length]).toEqual([1, 1]);
    expect(new Set(secao(75, 1, 5).map((t) => Math.sign(t[0][2]))).size).toBe(2);
    for (const i of [0, 30, 60, 75]) for (const t of secao(i, 1.5, 5)) for (const [x, y, z] of t) { expect(Math.hypot(x, y)).toBeCloseTo(raioDoCone(z)); expect(z).toBeCloseTo(1.5 + x * Math.tan((i * Math.PI) / 180)); }
  });
  it('a elipse medida no plano tem a excentricidade prevista', () => {
    const p = secao(40, 1.5, 9).flat().map((q) => noPlano(q, 40));
    const semi = (k: 0 | 1) => (Math.max(...p.map((q) => q[k])) - Math.min(...p.map((q) => q[k]))) / 2;
    expect(Math.sqrt(1 - (semi(1) / semi(0)) ** 2)).toBeCloseTo(excentricidade(40), 2);
  });
});
