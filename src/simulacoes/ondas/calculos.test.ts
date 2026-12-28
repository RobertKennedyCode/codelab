import { describe, expect, it } from 'vitest';
import { C, comprimento, comPrefixo, corVisivel, E_IONIZANTE, E_MAX, E_MIN, EXEMPLOS, faixaDe, FAIXAS, tamanhoDe, USOS } from './calculos';
import { altura, criarMao, formaDoPulso, L, PULSO, type Comando, type Corda } from './corda';

describe('ondas e radiações', () => {
  it('v = λ·f', () => {
    expect(comprimento(2, 0.5)).toBe(4);
    expect(comprimento(C, 100e6)).toBeCloseTo(3, 1);
  });
  it('as faixas cobrem o espectro sem buracos', () => {
    expect(FAIXAS[0].de).toBe(E_MIN);
    expect(FAIXAS.at(-1)!.ate).toBe(E_MAX);
    FAIXAS.slice(1).forEach((f, i) => expect(f.de).toBeCloseTo(FAIXAS[i].ate));
  });
  it('classifica por frequência', () => {
    expect(faixaDe(Math.log10(100e6)).id).toBe('radio');
    expect(faixaDe(Math.log10(2.45e9)).id).toBe('micro');
    expect(faixaDe(Math.log10(5.5e14)).id).toBe('visivel');
    expect(faixaDe(18).id).toBe('x');
  });
  it('escreve com prefixo', () => {
    expect(comPrefixo(100e6, 'Hz')).toBe('100 MHz');
    expect(comPrefixo(5e-7, 'm')).toBe('500 nm');
  });
  it('ultrassom não é eletromagnético; só raios X e radioterapia são ionizantes', () => {
    expect(USOS.filter((u) => !u.eletromagnetica).map((u) => u.id)).toEqual(['ultrassom']);
    expect(USOS.filter((u) => u.ionizante).map((u) => u.id)).toEqual(['raiox', 'radioterapia']);
  });
  it('cada exemplo fica na sua faixa e a escala de tamanhos confere', () => {
    for (const [id, [exp]] of Object.entries(EXEMPLOS)) expect(faixaDe(exp).id, id).toBe(id);
    expect(corVisivel((C / 10 ** EXEMPLOS.visivel[0]) * 1e9)[1]).toBe('verde');
    expect([700, 600, 580, 470, 400].map((n) => corVisivel(n)[1])).toEqual(['vermelho', 'laranja', 'amarelo', 'azul', 'violeta']);
    expect(tamanhoDe(C / 100e6)).toContain('pessoa'); // FM: 2,998 m
    expect(tamanhoDe(C / 2.45e9)).toContain('mão'); // 12 cm
    expect(tamanhoDe(5.5e-7)).toContain('bactéria');
    expect(tamanhoDe(1e-10)).toContain('de um átomo');
    expect(tamanhoDe(1e-13)).toContain('menor');
    expect(C / 10 ** E_IONIZANTE).toBeCloseTo(1.2e-7, 8);
  });
});

describe('corda', () => {
  const corda = (ponta: Corda['ponta'], alfa = 0, v = 2): Corda => ({ v, ponta, alfa });
  /** Pulso único enviado há `t` segundos. */
  const ha = (t: number) => (atraso: number) => formaDoPulso(t - atraso);
  const maior = (f: (x: number) => number) => {
    const xs = Array.from({ length: 601 }, (_, i) => (i * L) / 600);
    return xs.reduce((m, x) => (Math.abs(f(x)) > Math.abs(m.y) ? { x, y: f(x) } : m), { x: 0, y: 0 });
  };

  it('o pulso anda com a velocidade da corda', () => {
    const p = maior((x) => altura(x, ha(2 + PULSO / 2), corda('presa')));
    expect(p.x).toBeCloseTo(4, 1); // 2 m/s durante 2 s
    expect(p.y).toBeCloseTo(1, 2);
  });
  it('na ponta presa o pulso volta invertido; na solta, do mesmo lado; sem fim, não volta', () => {
    const depois = 4 + PULSO / 2; // andou 8 m: 6 de ida e 2 de volta
    const presa = maior((x) => altura(x, ha(depois), corda('presa')));
    const solta = maior((x) => altura(x, ha(depois), corda('solta')));
    expect([presa.x, solta.x].map((x) => Math.round(x * 10) / 10)).toEqual([4, 4]);
    expect(presa.y).toBeCloseTo(-1, 2);
    expect(solta.y).toBeCloseTo(1, 2);
    expect(maior((x) => altura(x, ha(depois), corda('infinita'))).y).toBe(0);
  });
  it('as pontas obedecem: a presa não sai do lugar, a solta dobra e a mão manda na outra', () => {
    for (let t = 0; t < 20; t += 0.17) {
      const mao = (a: number) => 0.3 * Math.sin(2 * (t - a)) * (a <= t ? 1 : 0);
      expect(altura(L, mao, corda('presa', 0.05))).toBeCloseTo(0, 6);
      for (const p of ['presa', 'solta', 'infinita'] as const) expect(altura(0, mao, corda(p, 0.05))).toBeCloseTo(mao(0), 1);
    }
    expect(altura(L, ha(3 + PULSO / 2), corda('solta'))).toBeCloseTo(2, 2);
  });
  it('respeita a equação da onda quando não há perda', () => {
    const [h, x0, t0, v] = [1e-3, 2.3, 7.9, 2];
    const y = (x: number, t: number) => altura(x, (a) => (a <= t ? 0.2 * Math.sin(3 * (t - a)) : 0), corda('solta', 0, v));
    const segunda = (f: (d: number) => number) => (f(h) - 2 * f(0) + f(-h)) / h ** 2;
    expect(segunda((d) => y(x0, t0 + d))).toBeCloseTo(v ** 2 * segunda((d) => y(x0 + d, t0)), 2);
  });
  it('com amortecimento, o pulso enfraquece com a distância', () => {
    expect(maior((x) => altura(x, ha(2 + PULSO / 2), corda('presa', 0.3))).y).toBeCloseTo(Math.exp(-0.3 * 4), 1);
  });

  const comando: Comando = { modo: 'onda', amp: 0.6, f: 1, alvo: 0 };
  it('a mão gravada refaz a onda: repete a cada λ e a cada período', () => {
    const mao = criarMao();
    mao.completar(comando, 14);
    mao.avancar(1.3, comando);
    const y = (x: number) => altura(x, mao.em, corda('infinita'));
    expect(y(1.1 + 2)).toBeCloseTo(y(1.1), 3); // λ = 2 m
    const antes = y(1.1);
    mao.avancar(2.3, comando);
    expect(y(1.1)).toBeCloseTo(antes, 3);
    expect(maior(y).y ** 2).toBeCloseTo(0.36, 2);
  });
  it('voltar limpa a corda, e no modo manual a mão chega ao alvo sem saltar', () => {
    const mao = criarMao();
    mao.pulsar(1);
    mao.avancar(0.25, { ...comando, modo: 'pulso' });
    expect(mao.posicao).toBeCloseTo(1, 2);
    mao.zerar();
    expect([mao.posicao, mao.em(0), mao.em(3)]).toEqual([0, 0, 0]);
    const manual: Comando = { ...comando, modo: 'mao', alvo: 0.5 };
    mao.avancar(1 / 240, manual);
    expect(mao.posicao).toBeLessThan(0.05);
    mao.avancar(1, manual);
    expect(mao.posicao).toBeCloseTo(0.5, 2);
  });
});
