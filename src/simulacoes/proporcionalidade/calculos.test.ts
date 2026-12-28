import { describe, expect, it } from 'vitest';
import { duracao, feira, horas, relacao, taxi } from './calculos';

const ate = (f: (x: number) => number) => [1, 2, 3, 6].map((x) => [x, f(x)] as [number, number]);

describe('proporcionalidade', () => {
  it('reconhece cada tipo de relação', () => {
    expect(relacao(ate((kg) => feira(kg, 4)))).toBe('direta');
    expect(relacao(ate(horas))).toBe('inversa');
    expect(relacao(ate(taxi))).toBe('nenhuma');
  });
  it('escreve o tempo', () => {
    expect([duracao(horas(5)), duracao(horas(4)), duracao(24 / 7)]).toEqual(['4 h 48 min', '6 h', '3 h 26 min']);
  });
  it('torna os desafios possíveis', () => {
    expect(feira(7, 4)).toBe(28);
    expect(horas(8)).toBe(3);
    expect(taxi(9)).toBe(32);
  });
});
