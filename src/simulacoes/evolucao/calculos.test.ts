import { describe, expect, it } from 'vitest';
import { ambienteEm, cacar, contar, inicial, media, N, reproduzir, risco, simular, SOBREVIVEM } from './calculos';
import { gerador } from '../hereditariedade/calculos';

describe('seleção natural', () => {
  it('quem contrasta com o fundo corre mais risco', () => {
    expect(risco(4, 'claro')).toBeGreaterThan(risco(0, 'claro'));
    expect(risco(0, 'escuro')).toBeGreaterThan(risco(4, 'escuro'));
    expect(risco(0, 'sem')).toBe(risco(4, 'sem'));
  });
  it('o predador deixa sempre os mesmos tantos vivos', () => {
    const c = cacar(inicial(), 'escuro', gerador(1));
    expect(new Set(c).size).toBe(N - SOBREVIVEM);
  });
  it('sem mutação não surgem tons novos', () => {
    const f = reproduzir([1, 2], false, gerador(3));
    expect(f).toHaveLength(N);
    expect(new Set(f)).toEqual(new Set([1, 2]));
  });
  it('a população acompanha o fundo ao longo das gerações', () => {
    for (let semente = 1; semente <= 20; semente++) {
      expect(media(simular([[0, 'escuro']], true, semente, 15)[15].pop), `escuro ${semente}`).toBeGreaterThan(2.6);
      expect(media(simular([[0, 'claro']], true, semente, 15)[15].pop), `claro ${semente}`).toBeLessThan(1.4);
    }
  });
  it('os desafios são possíveis com o primeiro sorteio, inclusive trocando o ambiente', () => {
    for (const [de, para] of [['claro', 'escuro'], ['escuro', 'claro']] as const) {
      const l = simular([[0, de], [2, para]], true, 1);
      const alcanca = l.slice(3).some((g) => (para === 'escuro' ? media(g.pop) >= 2.8 : media(g.pop) <= 1.2));
      expect(alcanca, para).toBe(true);
    }
  });
  it('mudar o ambiente depois não altera o passado', () => {
    const a = simular([[0, 'claro']], true, 4, 10);
    const b = simular([[0, 'claro'], [6, 'escuro']], true, 4, 10);
    expect(b.slice(0, 6)).toEqual(a.slice(0, 6));
    expect(ambienteEm([[0, 'claro'], [6, 'escuro']], 7)).toBe('escuro');
    expect(contar(b[10].pop).reduce((x, y) => x + y)).toBe(N);
  });
});
