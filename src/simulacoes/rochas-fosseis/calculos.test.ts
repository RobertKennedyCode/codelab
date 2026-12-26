import { describe, expect, it } from 'vitest';
import { COLUNA, DURACAO, faseEm, FASES, idadeEscrita, maisAntiga, PROCESSOS } from './calculos';

describe('rochas e fósseis', () => {
  it('as camadas de baixo são as mais antigas', () => {
    const idades = COLUNA.map((c) => c.idade);
    expect(idades).toEqual([...idades].sort((a, b) => b - a));
    expect(maisAntiga(COLUNA[3], COLUNA[1])).toBe(COLUNA[1]);
  });
  it('só o corpo soterrado chega a virar fóssil', () => {
    expect(faseEm('soterrado', DURACAO).nome).toBe('Erosão');
    expect(faseEm('exposto', DURACAO).nome).toBe('Sem fóssil');
    expect(faseEm('soterrado', 0).nome).toBe('Peixe vivo');
    for (const f of Object.values(FASES)) expect(f.at(-1)!.ate).toBe(DURACAO);
  });
  it('cada processo leva a um tipo de rocha', () => {
    expect(Object.values(PROCESSOS).map((p) => p.resultado).sort()).toEqual(['ignea', 'metamorfica', 'sedimentar']);
  });
  it('escreve idades', () => {
    expect(idadeEscrita(0.02)).toBe('cerca de 20 mil anos');
    expect(idadeEscrita(150)).toBe('cerca de 150 milhões de anos');
  });
});
