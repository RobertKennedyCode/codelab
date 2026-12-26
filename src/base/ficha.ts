import type { HabilidadeBncc, ItemCatalogo } from '../dados/tipos';
import type { FichaBncc } from './tipos';

const juntar = (valores: string[]) => [...new Set(valores)].join('; ');

/** Reúne os códigos de todos os itens do catálogo que abrem a página. */
export function fichaBncc(catalogo: ItemCatalogo[], habilidades: HabilidadeBncc[], pagina: string): FichaBncc {
  const itens = catalogo.filter((i) => i.pagina === pagina);
  const codigos = new Set(itens.flatMap((i) => i.habilidades));
  const lista = habilidades.filter((h) => codigos.has(h.codigo));
  return {
    etapa: 'Ensino Fundamental',
    ano: juntar(lista.map((h) => `${h.ano}º ano`)),
    componente: juntar(lista.map((h) => h.componente)),
    unidadeTematica: juntar(lista.map((h) => h.unidadeTematica)),
    objeto: juntar(lista.map((h) => h.objeto)),
    habilidades: lista.map(({ codigo, texto }) => ({ codigo, texto })),
  };
}
