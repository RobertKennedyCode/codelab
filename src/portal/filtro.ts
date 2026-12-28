import type { Ano, Componente, Disciplina, ItemCatalogo } from '../dados/tipos';

export type Materia = Componente | Disciplina;

/** O nome que aparece na tela: no 9º ano, a disciplina no lugar de Ciências. */
export const materia = (item: ItemCatalogo): Materia => item.disciplina ?? item.componente;

export const ANOS: Ano[] = [6, 7, 8, 9, 'EM'];
export const nomeDoAno = (ano: Ano) => (ano === 'EM' ? 'Ensino Médio' : `${ano}º ano`);

/** Minúsculas e sem acentos, para a busca. */
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Busca por título ou código da BNCC, com filtro por componente. */
export function filtrar(catalogo: ItemCatalogo[], escolhida: Materia | 'Todos', busca: string) {
  const termo = normalizar(busca);
  return catalogo.filter(
    (item) =>
      (escolhida === 'Todos' || materia(item) === escolhida) &&
      (!termo || normalizar(item.titulo).includes(termo) || item.habilidades.some((c) => normalizar(c).includes(termo))),
  );
}
