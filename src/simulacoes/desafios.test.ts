import { describe, expect, it } from 'vitest';
import { misturar } from './desafios';

describe('misturar', () => {
  const d = { enunciado: 'x', explicacao: 'y', opcoes: ['a', 'b', 'c'], certa: 1 };

  it('mantém a resposta certa e muda a posição dela conforme o sorteio', () => {
    const posicoes = new Set<number>();
    for (const sorteio of [() => 0, () => 0.5, () => 0.99]) {
      const [m] = misturar([d], sorteio);
      expect(m.opcoes![m.certa!]).toBe('b');
      posicoes.add(m.certa!);
    }
    expect(posicoes.size).toBeGreaterThan(1);
  });

  it('não mexe em desafio sem opções', () => {
    const livre = { enunciado: 'x', explicacao: 'y', conferir: () => true };
    expect(misturar([livre])[0]).toBe(livre);
  });
});
