import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HABILIDADES } from './bncc';
import { CATALOGO } from './catalogo';
import { JOGOS } from './jogos';

const porCodigo = new Map(HABILIDADES.map((h) => [h.codigo, h]));
const unicos = (lista: string[]) => expect(new Set(lista).size).toBe(lista.length);

describe('BNCC', () => {
  it('não repete códigos', () => unicos(HABILIDADES.map((h) => h.codigo)));

  it.each([
    [6, 'Matemática', 34], [7, 'Matemática', 37], [8, 'Matemática', 27], [9, 'Matemática', 23],
    [6, 'Ciências', 14], [7, 'Ciências', 16], [8, 'Ciências', 16], [9, 'Ciências', 17],
  ] as const)('%iº ano de %s tem %i habilidades em sequência', (ano, componente, total) => {
    const sigla = componente === 'Matemática' ? 'MA' : 'CI';
    const codigos = HABILIDADES.filter((h) => h.ano === ano && h.componente === componente).map((h) => h.codigo);
    expect(codigos).toEqual(
      Array.from({ length: total }, (_, i) => `EF0${ano}${sigla}${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('tem textos completos, sem resíduos da extração', () => {
    for (const h of HABILIDADES) {
      expect(h.unidadeTematica, h.codigo).not.toBe('');
      expect(h.objeto, h.codigo).not.toBe('');
      expect(h.texto, h.codigo).toMatch(/^\p{Lu}.+\.$/u);
      expect(h.texto, h.codigo).not.toMatch(/\s{2}|\p{L}- |BASE NACIONAL|ENSINO FUNDAMENTAL|\(EF0/u);
    }
  });
});

describe('catálogo', () => {
  it('não repete ids, e só a página de retas serve a dois itens', () => {
    unicos(CATALOGO.map((i) => i.id));
    unicos(CATALOGO.flatMap((i) => (i.id === 'sistemas' ? [] : (i.pagina ?? []))));
  });

  it('aponta só para habilidades do mesmo ano e componente', () => {
    for (const item of CATALOGO) {
      if (item.ano !== 'EM') expect(item.habilidades.length, item.id).toBeGreaterThan(0);
      unicos(item.habilidades);
      for (const codigo of item.habilidades) {
        const h = porCodigo.get(codigo);
        expect(h, `${item.id}: ${codigo}`).toBeDefined();
        expect([h?.ano, h?.componente], `${item.id}: ${codigo}`).toEqual([item.ano, item.componente]);
      }
    }
  });

  it('tem itens nos dois componentes de todos os anos', () => {
    for (const ano of [6, 7, 8, 9]) {
      for (const componente of ['Matemática', 'Ciências']) {
        expect(CATALOGO.some((i) => i.ano === ano && i.componente === componente)).toBe(true);
      }
    }
  });

  it('cada página do catálogo existe, e cada página tem o seu item', () => {
    const paginas = readdirSync(new URL('../..', import.meta.url)).filter((a) => a.endsWith('.html') && a !== 'index.html');
    const noCatalogo = new Set([...CATALOGO, ...JOGOS].flatMap((i) => (i.pagina ? [i.pagina] : [])));
    for (const pagina of noCatalogo) expect(paginas).toContain(pagina);
    for (const pagina of paginas) expect(noCatalogo, pagina).toContain(pagina);
  });
});

describe('jogos', () => {
  it('têm um de cada matéria e só usam códigos do próprio ano', () => {
    unicos(JOGOS.map((j) => j.id));
    expect(new Set(JOGOS.map((j) => j.disciplina ?? j.componente))).toEqual(new Set(['Matemática', 'Ciências', 'Física', 'Química', 'Biologia']));
    for (const j of JOGOS) {
      expect(j.habilidades.length > 0, j.id).toBe(j.ano !== 'EM');
      for (const codigo of j.habilidades) expect([porCodigo.get(codigo)?.ano, porCodigo.get(codigo)?.componente], `${j.id}: ${codigo}`).toEqual([j.ano, j.componente]);
    }
  });
});

describe('9º ano', () => {
  it('toda simulação de Ciências tem disciplina, e só ela', () => {
    for (const i of CATALOGO) expect(Boolean(i.disciplina)).toBe((i.ano === 9 || i.ano === 'EM') && i.componente === 'Ciências');
  });
});

