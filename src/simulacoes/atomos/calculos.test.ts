import { describe, expect, it } from 'vitest';
import { camadas, contar, descrever, ELEMENTOS, MOLECULAS, reconhecer, sinal, substanciaSimples, VAZIA } from './calculos';

describe('átomos e moléculas', () => {
  it('distribui os elétrons em camadas', () => {
    expect(camadas(11)).toEqual([2, 8, 1]);
    expect(camadas(20)).toEqual([2, 8, 8, 2]);
    expect(camadas(0)).toEqual([]);
  });
  it('o número de prótons define o elemento; massa e carga', () => {
    expect(ELEMENTOS).toHaveLength(20);
    const na = descrever({ p: 11, n: 12, e: 10 });
    expect([na.nome, na.a, sinal(na.carga), na.estavel]).toEqual(['Sódio', 23, '+1', true]);
    expect(descrever({ p: 6, n: 8, e: 6 }).estavel).toBe(false);
    expect(descrever({ p: 17, n: 18, e: 18 }).especie).toContain('ânion');
  });
  it('cada composição leva a uma só molécula', () => {
    for (const m of MOLECULAS) expect(reconhecer(contar(m))).toBe(m);
    expect(reconhecer(VAZIA)).toBeUndefined();
    expect(reconhecer({ H: 3, C: 0, N: 0, O: 1 })).toBeUndefined();
  });
  it('cada átomo faz o número de ligações esperado', () => {
    const esperado = { H: [1], O: [1, 2, 3], N: [3], C: [3, 4] };
    for (const m of MOLECULAS)
      m.atomos.forEach(([s], i) => {
        const n = m.ligacoes.filter((l) => l[0] === i || l[1] === i).reduce((t, l) => t + l[2], 0);
        expect(esperado[s], `${m.formula} ${s}`).toContain(n);
      });
  });
  it('separa substância simples de composta', () => {
    expect(MOLECULAS.filter(substanciaSimples).map((m) => m.formula)).toEqual(['H₂', 'O₂', 'N₂', 'O₃']);
  });
});
