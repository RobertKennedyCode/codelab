import { describe, expect, it } from 'vitest';
import { espaco, evolucao, EVENTOS, frequencias, lancamentos, ocorrencias, percentual, sinal, teorica, valor } from './calculos';

const ev = (e: 'moeda' | 'dado' | 'dados', id: string) => EVENTOS[e].find((x) => x.id === id)!;

describe('probabilidade', () => {
  it('conta favoráveis e possíveis', () => {
    expect(teorica('moeda', ev('moeda', 'cara'))).toEqual({ favoraveis: 1, possiveis: 2 });
    expect(teorica('dado', ev('dado', 'par'))).toEqual({ favoraveis: 3, possiveis: 6 });
    expect(teorica('dado', ev('dado', 'maior4'))).toEqual({ favoraveis: 2, possiveis: 6 });
    expect(teorica('dados', ev('dados', 's7'))).toEqual({ favoraveis: 6, possiveis: 36 });
    expect(teorica('dados', ev('dados', 'spar'))).toEqual({ favoraveis: 18, possiveis: 36 });
    expect(teorica('dados', ev('dados', 'm9'))).toEqual({ favoraveis: 6, possiveis: 36 });
    expect(espaco('dados')).toHaveLength(36);
  });
  it('repete a sequência com a mesma semente e fica nas faces válidas', () => {
    expect(lancamentos('dado', 7, 50)).toEqual(lancamentos('dado', 7, 50));
    expect(lancamentos('dado', 7, 50)).not.toEqual(lancamentos('dado', 8, 50));
    for (const [a, b] of lancamentos('dados', 3, 500)) expect(a >= 1 && a <= 6 && b >= 1 && b <= 6).toBe(true);
  });
  it('as frequências somam o número de lançamentos', () => {
    const lista = lancamentos('dados', 1, 400);
    expect([...frequencias('dados', lista, 300).values()].reduce((a, b) => a + b)).toBe(300);
    const e = ev('dados', 's7');
    expect(evolucao(lista, 400, e).at(-1)).toEqual([400, ocorrencias(lista, 400, e) / 400]);
    expect(evolucao(lista, 0, e)).toEqual([]);
    expect(valor([3, 4])).toBe(7);
  });
  it('a frequência se aproxima da teoria com muitos lançamentos', () => {
    for (const [e, id] of [['moeda', 'cara'], ['dado', 'seis'], ['dados', 's7']] as const) {
      const t = teorica(e, ev(e, id));
      const lista = lancamentos(e, 2026, 3000);
      expect(Math.abs(ocorrencias(lista, 3000, ev(e, id)) / 3000 - t.favoraveis / t.possiveis)).toBeLessThan(0.03);
    }
  });
  it('escreve em porcentagem e avisa quando arredonda', () => {
    expect([percentual(1 / 6), percentual(0.5)]).toEqual(['16,7%', '50%']);
    expect([sinal(0.5, 3), sinal(1 / 6, 3)]).toEqual(['=', '≈']);
  });
});
