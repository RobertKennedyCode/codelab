import { describe, expect, it } from 'vitest';
import { DIA2, FIM, maximo, PASSO, serie, SINTOMAS } from './calculos';

const antic = (s: ReturnType<typeof serie>, d: number) => s[Math.round(d / PASSO)].anticorpos;
const dia = (s: ReturnType<typeof serie>, de: number, alvo: number) => { for (let d = de; d < FIM; d += PASSO) if (antic(s, d) > alvo) return d - de; return Infinity; };
describe('resposta imune', () => {
  const [nada, inf, vac, soro] = (['nada', 'infeccao', 'vacina', 'soro'] as const).map(serie);
  it('o primeiro contato causa sintomas; o segundo, não', () => {
    expect(maximo(nada, DIA2, FIM)).toBeGreaterThan(SINTOMAS);
    expect(maximo(inf, 0, 30)).toBeGreaterThan(SINTOMAS);
    expect(maximo(inf, DIA2, FIM)).toBeLessThan(SINTOMAS);
  });
  it('a vacina prepara sem doença', () => {
    expect(maximo(vac, 0, DIA2 - 1)).toBe(0);
    expect(maximo(vac, DIA2, FIM)).toBeLessThan(SINTOMAS);
    expect(vac.at(-1)!.memoria).toBeGreaterThan(0.1);
  });
  it('o soro age na hora, mas não cria memória', () => {
    expect(antic(soro, DIA2 - 1)).toBeGreaterThan(5);
    expect(soro[Math.round((DIA2 - 1) / PASSO)].memoria).toBe(0);
    expect(maximo(soro, DIA2, FIM)).toBeLessThan(SINTOMAS);
    expect(antic(soro, FIM)).toBeLessThan(antic(soro, DIA2));
  });
  it('sem preparo, os anticorpos demoram; o vírus some no fim', () => {
    expect(dia(nada, DIA2, 1)).toBeGreaterThan(5);
    expect(nada.at(-1)!.virus).toBe(0);
  });
  it('com memória, a resposta é bem mais rápida', () => {
    // Pouco antes do segundo contato quase não há anticorpos, só memória.
    for (const s of [inf, vac]) { expect(antic(s, DIA2 - 1)).toBeLessThan(1); expect(dia(s, DIA2, 1.5)).toBeLessThan(dia(nada, DIA2, 1.5) - 3); }
    const pico = (de: number, ate: number) => Math.max(...inf.slice(de / PASSO, ate / PASSO).map((e) => e.anticorpos));
    expect(pico(DIA2, FIM)).toBeGreaterThan(pico(0, 40));
  });
});
