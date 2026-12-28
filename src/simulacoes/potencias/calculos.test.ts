import { describe, expect, it } from 'vitest';
import { comVirgula, OBJETOS, porExtenso, potencia, raizExata } from './calculos';

describe('potências, raízes e notação científica', () => {
  it('toda medida vira notação científica com a vírgula depois do primeiro algarismo não nulo', () => {
    for (const o of OBJETOS) {
      const { digitos, virgula } = porExtenso(o);
      const posicao = digitos.search(/[1-9]/) + 1;
      const r = comVirgula(digitos, posicao, virgula);
      expect(r.cientifica, o.id).toBe(true);
      expect(r.expoente, o.id).toBe(o.expoente);
    }
  });
  it('o valor não muda quando a vírgula anda', () => {
    const { digitos, virgula } = porExtenso(OBJETOS[1]);
    for (let v = 1; v <= digitos.length; v++) {
      const r = comVirgula(digitos, v, virgula);
      expect(r.coeficiente * 10 ** r.expoente).toBeCloseTo(6371000, 3);
    }
  });
  it('expoente negativo é o inverso', () => {
    expect(potencia(2, -3)).toEqual([1, 8]);
    expect(potencia(10, 0)).toEqual([1, 1]);
    expect(potencia(3, 4)).toEqual([81, 1]);
  });
  it('acha só raízes exatas', () => {
    expect([raizExata(49, 2), raizExata(64, 3), raizExata(50, 2)]).toEqual([7, 4, null]);
  });
});
