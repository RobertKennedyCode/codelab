import { describe, expect, it } from 'vitest';
import { CAMINHOS, limitar, nivelEm, ORDEM, ordemCerta, TEM } from './calculos';

describe('células', () => {
  it('vai do organismo à célula na ordem inversa dos níveis', () => {
    for (const v of ['pessoa', 'planta'] as const) expect(CAMINHOS[v].map((n) => n.nivel).reverse()).toEqual(ORDEM);
  });
  it('a bactéria é uma célula só, sem núcleo', () => {
    expect(CAMINHOS.bacteria).toHaveLength(1);
    expect(TEM.bacteria).not.toContain('nucleo');
    expect(nivelEm('bacteria', 4).nome).toBe('Bactéria');
  });
  it('só a planta tem cloroplasto; animal não tem parede', () => {
    expect(TEM.planta).toContain('cloroplasto');
    expect(TEM.pessoa).not.toContain('cloroplasto');
    expect(TEM.pessoa).not.toContain('parede');
    expect(TEM.planta).toContain('mitocondria');
  });
  it('limita o zoom', () => expect([limitar('pessoa', -2), limitar('pessoa', 9)]).toEqual([0, 4]));
  it('confere a ordem montada', () => {
    expect(ordemCerta([...ORDEM])).toBe(true);
    expect(ordemCerta([...ORDEM].reverse())).toBe(false);
    expect(ordemCerta(['Célula'])).toBe(false);
  });
});
