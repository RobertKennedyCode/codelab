import type { Ano, Componente, ItemCatalogo } from '../dados/tipos';

export const ANOS: Ano[] = [6, 7, 8, 9];

/** Minúsculas e sem acentos, para a busca. */
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Busca por título ou código da BNCC, com filtro por componente. */
export function filtrar(catalogo: ItemCatalogo[], componente: Componente | 'Todos', busca: string) {
  const termo = normalizar(busca);
  return catalogo.filter(
    (item) =>
      (componente === 'Todos' || item.componente === componente) &&
      (!termo || normalizar(item.titulo).includes(termo) || item.habilidades.some((c) => normalizar(c).includes(termo))),
  );
}
