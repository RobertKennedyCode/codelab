import { describe, expect, it } from 'vitest';
import { EMISSOES, idade, intactos, passa, restante, sortear } from './calculos';
describe('radioatividade', () => {
  it('meia-vida e datação são inversas', () => {
    expect(restante(16, 8)).toBe(0.25);
    expect(idade(0.25, 5730)).toBeCloseTo(11460);
    for (const t of [100, 3000, 20000]) expect(idade(restante(t, 5730), 5730)).toBeCloseTo(t);
  });
  it('a amostra segue a curva, e núcleo que decaiu não volta', () => {
    const s = sortear(4000, 3);
    let antes = s.map(() => true);
    for (let t = 0; t <= 40; t += 4) {
      const agora = intactos(s, t, 8);
      expect(agora.filter(Boolean).length / 4000).toBeCloseTo(restante(t, 8), 1);
      agora.forEach((v, i) => expect(v && !antes[i]).toBe(false));
      antes = agora;
    }
  });
  it('massa e carga se conservam em toda emissão', () => {
    for (const { pai, filho, saida } of Object.values(EMISSOES)) { expect(filho.a + saida.a).toBe(pai.a); expect(filho.z + saida.z).toBe(pai.z); }
  });
  it('poder de penetração', () => {
    expect([0, 1, 2].map((b) => passa('alfa', b))).toEqual([0, 0, 0]);
    expect([0, 1, 2].map((b) => passa('beta', b))).toEqual([1, 0, 0]);
    expect(passa('gama', 1)).toBe(1);
  });
});
