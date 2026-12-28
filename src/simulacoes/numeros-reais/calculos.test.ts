import { describe, expect, it } from 'vitest';
import { contaDaPotencia, dica, escreverPotencia, inicioDoIntervalo, notacao, NUMEROS, OBJETOS, porExtenso, proximoAlgarismo, SEGMENTOS, valorDe, type IdNumero } from './calculos';

describe('números reais', () => {
  it('cada construção tem o comprimento certo', () => {
    for (const [id, s] of Object.entries(SEGMENTOS)) if (id !== 'pi') expect(s.valor ** 2).toBeCloseTo(s.a ** 2 + s.b ** 2, 10);
  });
  it('as casas escritas batem com os valores', () => {
    const valor: Record<IdNumero, number> = { r2: Math.SQRT2, r3: Math.sqrt(3), r7: Math.sqrt(7), pi: Math.PI, terco: 4 / 3, quartos: 7 / 4 };
    for (const id of Object.keys(NUMEROS) as IdNumero[]) expect(NUMEROS[id].casas).toBe(valor[id].toFixed(9).slice(0, 8));
  });
  it('aproxima por intervalos e orienta o erro', () => {
    expect(proximoAlgarismo('r2', 0)).toBe(4);
    expect(proximoAlgarismo('r2', 1)).toBe(1);
    expect(inicioDoIntervalo('r2', 2)).toBe(1.41);
    expect(proximoAlgarismo('quartos', 2)).toBe(0);
    expect(dica('r2', 0, 5)).toContain('1,5² = 2,25, que é maior que 2');
    expect(dica('r2', 0, 3)).toContain('1,4² = 1,96, que é menor que 2');
    expect(dica('pi', 0, 5)).toContain('menor que 3,5');
  });
  it('potências com expoente negativo e fracionário', () => {
    expect(escreverPotencia(2, -3)).toBe('1/8');
    expect(escreverPotencia(9, 0.5)).toBe('3');
    expect(escreverPotencia(4, -1.5)).toBe('1/8');
    expect(escreverPotencia(2, 0.5)).toBe('√2');
    expect(escreverPotencia(2, -2.5)).toBe('1/(4√2)');
    expect(escreverPotencia(2, 0)).toBe('1');
    expect(contaDaPotencia(2, -3)).toBe('2⁻³ = 1 / (2 × 2 × 2) = 1/8');
  });
  it('notação científica', () => {
    expect(notacao(0.00045)).toEqual({ m: 4.5, e: -4 });
    expect(notacao(150000000000)).toEqual({ m: 1.5, e: 11 });
    expect(valorDe(4.5, -4)).toBe(0.00045);
    expect(porExtenso(4.5, -4)).toBe('0,00045');
    expect(porExtenso(1.3, 7)).toBe('13 000 000');
    expect(porExtenso(1.7, 0)).toBe('1,7');
    for (const o of OBJETOS) expect(notacao(valorDe(o.m, o.e))).toEqual({ m: o.m, e: o.e });
  });
});
