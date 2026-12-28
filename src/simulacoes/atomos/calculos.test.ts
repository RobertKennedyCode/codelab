import { describe, expect, it } from 'vitest';
import { alcancaveis, camadas, contar, descrever, ELEMENTOS, MOLECULAS, reconhecer, sinal, substanciaSimples, VAZIA } from './calculos';
import { casa, classe, lugar, NEUTRONS_COMUNS, ONDE, TABELA } from './elementos';

describe('átomos e moléculas', () => {
  it('distribui os elétrons em camadas', () => {
    expect(camadas(11)).toEqual([2, 8, 1]);
    expect(camadas(20)).toEqual([2, 8, 8, 2]);
    expect(camadas(0)).toEqual([]);
  });
  it('o número de prótons define o elemento; massa e carga', () => {
    expect(ELEMENTOS).toHaveLength(20);
    const na = descrever({ p: 11, n: 12, e: 10 });
    expect([na.nome, na.a, sinal(na.carga), na.estavel]).toEqual(['Sódio', 23, '+1', true]);
    expect(descrever({ p: 6, n: 8, e: 6 }).estavel).toBe(false);
    expect(descrever({ p: 17, n: 18, e: 18 }).especie).toContain('ânion');
  });
  it('cada composição leva a uma só molécula', () => {
    for (const m of MOLECULAS) expect(reconhecer(contar(m))).toBe(m);
    expect(reconhecer(VAZIA)).toBeUndefined();
    expect(reconhecer({ H: 3, C: 0, N: 0, O: 1 })).toBeUndefined();
  });
  it('cada átomo faz o número de ligações esperado', () => {
    const esperado = { H: [1], O: [1, 2, 3], N: [3], C: [3, 4] };
    for (const m of MOLECULAS)
      m.atomos.forEach(([s], i) => {
        const n = m.ligacoes.filter((l) => l[0] === i || l[1] === i).reduce((t, l) => t + l[2], 0);
        expect(esperado[s], `${m.formula} ${s}`).toContain(n);
      });
  });
  it('separa substância simples de composta', () => {
    expect(MOLECULAS.filter(substanciaSimples).map((m) => m.formula)).toEqual(['H₂', 'O₂', 'N₂', 'O₃']);
  });
});

describe('tabela periódica', () => {
  const z = (s: string) => TABELA.find((e) => e.simbolo === s)!.z;
  it('tem 118 elementos, sem símbolo nem nome repetido', () => {
    expect(TABELA).toHaveLength(118);
    expect(new Set(TABELA.map((e) => e.simbolo)).size).toBe(118);
    expect(new Set(TABELA.map((e) => e.nome)).size).toBe(118);
    expect(TABELA.every((e) => /^[A-Z][a-z]?$/.test(e.simbolo) && e.nome)).toBe(true);
    const conferidos = { Fe: 26, Kr: 36, Nb: 41, Ag: 47, I: 53, Xe: 54, La: 57, Lu: 71, W: 74, Au: 79, Pb: 82, Rn: 86, Ra: 88, U: 92, Lr: 103, Cn: 112, Og: 118 };
    for (const [s, n] of Object.entries(conferidos)) expect(z(s), s).toBe(n);
    ELEMENTOS.forEach(([s, nome], i) => expect(TABELA[i]).toEqual({ z: i + 1, simbolo: s, nome }));
    for (const s of Object.keys(ONDE)) expect(z(s)).toBeGreaterThan(0);
  });
  it('coloca cada elemento no período e no grupo certos', () => {
    const em = (s: string) => { const l = lugar(z(s)); return [l.periodo, l.grupo]; };
    expect([em('H'), em('He'), em('B'), em('Cl'), em('K')]).toEqual([[1, 1], [1, 18], [2, 13], [3, 17], [4, 1]]);
    expect([em('Fe'), em('Br'), em('Ag'), em('Ba'), em('Hf'), em('Au'), em('Rn')]).toEqual([[4, 8], [4, 17], [5, 11], [6, 2], [6, 4], [6, 11], [6, 18]]);
    expect([em('Rf'), em('Og'), em('U')]).toEqual([[7, 4], [7, 18], [7, null]]);
    for (const g of [[2, 10, 18, 36, 54, 86, 118], [3, 11, 19, 37, 55, 87]]) expect(new Set(g.map((n) => lugar(n).grupo)).size).toBe(1);
  });
  it('não põe dois elementos na mesma casa', () => {
    for (const [completa, n] of [[false, 20], [true, 118]] as const) {
      const casas = TABELA.slice(0, n).map((e) => casa(e.z, completa));
      expect(new Set(casas.map((c) => `${c.linha},${c.coluna}`)).size).toBe(n);
      expect(Math.max(...casas.map((c) => c.coluna))).toBe(completa ? 17 : 7);
    }
  });
  it('mesma coluna, mesmo número de elétrons na última camada; período = camadas', () => {
    for (let n = 1; n <= 20; n++) {
      const { periodo, grupo } = lugar(n);
      const c = camadas(n);
      expect(c).toHaveLength(periodo);
      expect(c[c.length - 1]).toBe(n === 2 ? 2 : grupo! <= 2 ? grupo : grupo! - 10);
    }
  });
  it('isótopo mais comum é estável e as classes conferem', () => {
    NEUTRONS_COMUNS.forEach((n, i) => expect(descrever({ p: i + 1, n, e: i + 1 }).estavel, String(i + 1)).toBe(true));
    expect(['Na', 'Fe', 'Cl', 'Ar', 'U', 'Og'].map((s) => classe(z(s)))).toEqual(['metal', 'metal', 'naometal', 'gasnobre', 'metal', 'incerto']);
  });
  it('diz o que ainda dá para formar', () => {
    expect(alcancaveis({ H: 0, C: 0, N: 0, O: 3 })).toEqual([]);
    expect(alcancaveis({ H: 0, C: 1, N: 0, O: 1 }).map((m) => m.formula)).toEqual(['CO₂', 'CH₂O']);
    expect(alcancaveis({ H: 5, C: 0, N: 0, O: 0 })).toEqual([]);
  });
});
