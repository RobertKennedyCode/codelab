import { describe, expect, it } from 'vitest';
import { ajustar, ARRANJOS, cordaPuxada, forcaEquilibrio, forcaRampa, forcaRoldana, resultado, trabalho, valida } from './calculos';

describe('máquinas simples', () => {
  it('aplica a lei da alavanca', () => {
    expect(forcaEquilibrio(ARRANJOS.interfixa, 60)).toBeCloseTo(600);
    expect(forcaEquilibrio({ ...ARRANJOS.interfixa, apoio: 1 }, 60)).toBeCloseTo(120);
    expect(forcaEquilibrio(ARRANJOS['inter-resistente'], 40)).toBeCloseTo(150);
    expect(forcaEquilibrio(ARRANJOS.interpotente, 10)).toBeCloseTo(266.67, 1);
  });
  it('não deixa a classe da alavanca mudar ao arrastar', () => {
    for (const a of Object.values(ARRANJOS)) expect(valida(a)).toBe(true);
    expect(ajustar(ARRANJOS.interfixa, 'apoio', 4)).toEqual(ARRANJOS.interfixa);
    expect(ajustar(ARRANJOS.interfixa, 'apoio', 1).apoio).toBe(1);
  });
  it('compara força aplicada e necessária', () => {
    expect(resultado(300, 200)).toBe(1);
    expect(resultado(200, 200)).toBe(0);
    expect(resultado(100, 200)).toBe(-1);
  });
  it('a roldana reduz a força e aumenta a corda, sem poupar trabalho', () => {
    for (const t of ['fixa', 'movel', 'talha'] as const) expect(trabalho(forcaRoldana(t, 80), cordaPuxada(t, 2))).toBeCloseTo(1600);
    expect(forcaRoldana('talha', 80)).toBe(200);
  });
  it('rampa mais comprida pede menos força; o atrito aumenta o trabalho', () => {
    expect(forcaRampa(60, 6, false)).toBeLessThan(forcaRampa(60, 3, false));
    expect(trabalho(forcaRampa(60, 6, false), 6)).toBeCloseTo(900);
    expect(trabalho(forcaRampa(60, 6, true), 6)).toBeGreaterThan(900);
  });
});
