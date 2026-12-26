import { describe, expect, it } from 'vitest';
import type { ItemCatalogo } from '../dados/tipos';
import { filtrar } from './filtro';

const itens: ItemCatalogo[] = [
  { id: 'a', ano: 6, componente: 'Matemática', titulo: 'Frações', resumo: '', habilidades: ['EF06MA07'] },
  { id: 'b', ano: 7, componente: 'Ciências', titulo: 'Placas tectônicas', resumo: '', habilidades: ['EF07CI15'] },
];
const ids = (l: ItemCatalogo[]) => l.map((i) => i.id);

describe('busca do portal', () => {
  it('ignora acentos e maiúsculas no título', () => expect(ids(filtrar(itens, 'Todos', 'FRACOES'))).toEqual(['a']));
  it('acha por código da BNCC', () => expect(ids(filtrar(itens, 'Todos', 'ef07ci'))).toEqual(['b']));
  it('filtra por componente', () => expect(ids(filtrar(itens, 'Ciências', ''))).toEqual(['b']));
  it('combina filtro e busca', () => expect(filtrar(itens, 'Ciências', 'fra')).toEqual([]));
});
