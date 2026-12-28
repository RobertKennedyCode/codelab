import { describe, expect, it } from 'vitest';
import { altura, clones, diaDoCiclo, endometrio, fase, jaComecaram, nivel, OVULACAO, SERES, sexuados, sobreviventes } from './calculos';

describe('formas de reprodução', () => {
  it('há assexuadas e sexuadas, com quatro etapas', () => {
    expect(Object.values(SERES).filter((s) => s.tipo === 'assexuada').map((s) => s.nome)).toEqual(['Bactéria', 'Hidra', 'Morangueiro']);
    for (const s of Object.values(SERES)) expect(s.etapas).toHaveLength(4);
  });
  it('clones morrem ou vivem juntos; a variedade deixa sobreviventes', () => {
    expect(sobreviventes(clones(false), 'doenca')).toBe(0);
    expect(sobreviventes(clones(true), 'doenca')).toBe(12);
    const s = sobreviventes(sexuados(), 'doenca');
    expect(s).toBeGreaterThan(0);
    expect(s).toBeLessThan(12);
    expect(sobreviventes(clones(false), 'nenhuma')).toBe(12);
  });
});

describe('puberdade', () => {
  it('o estirão das meninas vem antes; depois os meninos ficam mais altos em média', () => {
    expect(altura('menina', 12)).toBeGreaterThan(altura('menino', 12));
    expect(altura('menino', 16)).toBeGreaterThan(altura('menina', 16));
    expect(jaComecaram('menina', 9)).toHaveLength(0);
    expect(jaComecaram('menino', 18)).toHaveLength(6);
  });
});

describe('ciclo menstrual', () => {
  it('fases na ordem, ovulação no meio do ciclo de 28 dias', () => {
    expect([fase(1), fase(5), fase(6), fase(13), fase(OVULACAO), fase(15), fase(28)]).toEqual(['menstruacao', 'menstruacao', 'folicular', 'folicular', 'ovulacao', 'lutea', 'lutea']);
    expect(diaDoCiclo(0)).toBe(1);
    expect(diaDoCiclo(28)).toBe(1);
  });
  it('o endométrio afina na menstruação e engrossa depois', () => {
    expect(endometrio(5)).toBeLessThan(endometrio(1));
    expect(endometrio(22)).toBeGreaterThan(endometrio(10));
  });
  it('LH tem pico antes da ovulação e progesterona sobe depois', () => {
    const maximo = (f: (d: number) => number) => Array.from({ length: 28 }, (_, i) => i + 1).reduce((m, d) => (f(d) > f(m) ? d : m), 1);
    expect([13, 14]).toContain(maximo(nivel.lh));
    expect(maximo(nivel.estrogenio)).toBe(13);
    expect(maximo(nivel.progesterona)).toBeGreaterThan(OVULACAO);
  });
});
