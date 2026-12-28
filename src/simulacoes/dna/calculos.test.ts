import { describe, expect, it } from 'vitest';
import { aminoacido, codons, efeito, MOLDE, traduzir, transcrever, trocar, type Rna } from './calculos';

describe('do DNA à proteína', () => {
  it('o código genético confere em códons conhecidos', () => {
    const esperado = { AUG: 'Met', UGG: 'Trp', UUU: 'Phe', GAA: 'Glu', GUG: 'Val', AAA: 'Lys', GGG: 'Gly', CAU: 'His', AGA: 'Arg', AUA: 'Ile', UAA: 'PARE', UAG: 'PARE', UGA: 'PARE', UGU: 'Cys', AGU: 'Ser', CUA: 'Leu', CCC: 'Pro', ACU: 'Thr', AAU: 'Asn', GAC: 'Asp', CAG: 'Gln', UAC: 'Tyr', GCU: 'Ala' };
    for (const [c, a] of Object.entries(esperado)) expect(aminoacido(c).sigla, c).toBe(a);
    const todos = [...'UCAG'].flatMap((a) => [...'UCAG'].flatMap((b) => [...'UCAG'].map((c) => aminoacido(a + b + c).sigla)));
    expect(new Set(todos).size).toBe(21);
    expect(todos.filter((x) => x === 'PARE')).toHaveLength(3);
  });
  it('transcreve e traduz o gene da simulação', () => {
    expect(codons(transcrever(MOLDE))).toEqual(['AUG', 'GCU', 'UUC', 'GAA', 'UGC', 'AAA', 'GGU', 'UAA']);
    expect(traduzir(transcrever(MOLDE))).toEqual(['Met', 'Ala', 'Phe', 'Glu', 'Cys', 'Lys', 'Gly']);
    expect(traduzir([...'GCUAUG'] as Rna[])).toEqual([]);
  });
  it('classifica as mutações', () => {
    expect(efeito(MOLDE)).toContain('Nenhuma');
    expect(efeito(trocar(MOLDE, 5, 'G'))).toContain('Silenciosa'); // GCU → GCC
    expect(efeito(trocar(MOLDE, 10, 'A'))).toContain('Troca'); // GAA → GUA
    expect(efeito(trocar(MOLDE, 9, 'A'))).toContain('Sem sentido'); // GAA → UAA
    expect(efeito(trocar(MOLDE, 0, 'A'))).toContain('início');
    expect(efeito(trocar(MOLDE, 21, 'G'))).toContain('parada'); // UAA → CAA
  });
});
