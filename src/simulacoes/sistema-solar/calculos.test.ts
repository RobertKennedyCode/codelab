import { describe, expect, it } from 'vitest';
import { angulo, DESTINOS, estrela, ESTRELAS, horas, indiceFase, PLANETAS, porId, raio, tempoPorExtenso, VELOCIDADES, raioEspacado } from './calculos';

describe('sistema solar e estrelas', () => {
  it('segue a 3ª lei de Kepler (T² ≈ a³)', () => {
    for (const p of PLANETAS) expect(p.periodo ** 2 / p.a ** 3).toBeCloseTo(1, 1);
  });
  it('um período dá uma volta completa', () => {
    const t = porId('terra');
    expect(angulo(t, 1) - angulo(t, 0)).toBeCloseTo(2 * Math.PI);
  });
  it('as duas escalas preservam a ordem dos planetas', () => {
    for (const real of [true, false]) {
      const r = PLANETAS.map((p) => raio(p.a, real));
      expect([...r].sort((x, y) => x - y)).toEqual(r);
      expect(r.at(-1)!).toBeLessThanOrEqual(285);
    }
  });
  it('a luz leva cerca de 1,3 s até a Lua e 4,24 anos até Próxima', () => {
    const luz = VELOCIDADES[3].kmh;
    expect(tempoPorExtenso(horas(DESTINOS[0].km, luz))).toBe('1,3 segundo');
    expect(horas(DESTINOS[4].km, luz) / 24 / 365.25).toBeCloseTo(4.24, 1);
  });
  it('o destino final depende da massa', () => {
    expect(ESTRELAS.map((e) => e.fases.at(-1)!.forma)).toEqual(['ana', 'ana', 'neutrons', 'buraco']);
    const sol = estrela('sol');
    expect([indiceFase(sol, 0), indiceFase(sol, 6.5), indiceFase(sol, 99)]).toEqual([0, 3, 5]);
  });
});

describe('vista geral', () => {
  it('as órbitas ficam na ordem real e bem separadas', () => {
    const r = PLANETAS.map((p) => raioEspacado(p.a));
    r.slice(1).forEach((v, i) => expect(v - r[i]).toBeCloseTo(29.5));
    expect(raioEspacado(2.7)).toBeGreaterThan(raioEspacado(1.524));
    expect(raioEspacado(2.7)).toBeLessThan(raioEspacado(5.203));
    expect(raioEspacado(35)).toBeGreaterThan(r[7]);
  });
});
