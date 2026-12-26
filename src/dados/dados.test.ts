import { describe, expect, it } from 'vitest';
import { HABILIDADES } from './bncc';
import { CATALOGO } from './catalogo';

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
      expect(item.habilidades.length, item.id).toBeGreaterThan(0);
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

  it('tem as páginas combinadas com o front-end', () => {
    const paginas: Record<string, string[]> = {};
    // Dois itens podem abrir a mesma página (equação e sistemas).
    for (const i of CATALOGO) if (i.pagina) paginas[i.pagina] = [...(paginas[i.pagina] ?? []), ...i.habilidades];
    expect(paginas).toEqual({
      'fracoes.html': ['EF06MA07'],
      'misturas.html': ['EF06CI01', 'EF06CI03'],
      'inteiros.html': ['EF07MA03', 'EF07MA04'],
      'placas-tectonicas.html': ['EF07CI15', 'EF07CI16'],
      'reta-equacao.html': ['EF08MA07', 'EF08MA08'],
      'circuitos.html': ['EF08CI02'],
      'pitagoras.html': ['EF09MA13', 'EF09MA14'],
      'luz-cores.html': ['EF09CI04'],
      'reta-numerica.html': ['EF06MA01', 'EF06MA08'],
      'porcentagem.html': ['EF06MA13', 'EF06MA08'],
      'probabilidade.html': ['EF06MA30'],
      'angulos.html': ['EF06MA25', 'EF06MA26', 'EF06MA27'],
      'perimetro-area.html': ['EF06MA29'],
      'plano-cartesiano.html': ['EF06MA16', 'EF06MA21'],
      'olho-lentes.html': ['EF06CI08'],
      'camadas-terra.html': ['EF06CI11'],
      'sombra-gnomon.html': ['EF06CI14'],
      'operacoes-fracoes.html': ['EF06MA09', 'EF06MA10'],
      'valor-posicional.html': ['EF06MA02'],
      'multiplos-primos.html': ['EF06MA05', 'EF06MA06'],
      'estimativa.html': ['EF06MA11', 'EF06MA12'],
      'balanca-igualdade.html': ['EF06MA14'],
      'partilha.html': ['EF06MA15'],
      'prismas-piramides.html': ['EF06MA17', 'EF06MA18'],
      'poligonos.html': ['EF06MA18', 'EF06MA19', 'EF06MA20', 'EF06MA22'],
      'medidas.html': ['EF06MA24'],
      'planta-baixa.html': ['EF06MA28'],
      'graficos.html': ['EF06MA31', 'EF06MA32', 'EF06MA33'],
      'fluxogramas.html': ['EF06MA04', 'EF06MA23', 'EF06MA34'],
      'transformacoes-quimicas.html': ['EF06CI02'],
      'celulas.html': ['EF06CI05', 'EF06CI06'],
      'corpo-movimento.html': ['EF06CI07', 'EF06CI09'],
      'rochas-fosseis.html': ['EF06CI12'],
      'terra-redonda.html': ['EF06CI13'],
    });
  });
});

describe('9º ano', () => {
  it('toda simulação de Ciências tem disciplina, e só ela', () => {
    for (const i of CATALOGO) expect(Boolean(i.disciplina)).toBe(i.ano === 9 && i.componente === 'Ciências');
  });
});

