/** Monta uma simulação do catálogo: a ficha BNCC vem dos dados da plataforma. */
import { HABILIDADES } from '../dados/bncc';
import { CATALOGO } from '../dados/catalogo';
import { fichaBncc } from './ficha';
import { montarMoldura } from './moldura';
import type { Roteiro } from './tipos';

interface Opcoes {
  /** Arquivo da página, como está no catálogo (ex.: "inteiros.html"). */
  pagina: string;
  titulo: string;
  roteiro: Roteiro;
  aoReiniciar: () => void;
}

export function montarSimulacao(raiz: HTMLElement, { pagina, ...opcoes }: Opcoes) {
  return montarMoldura(raiz, { ...opcoes, bncc: fichaBncc(CATALOGO, HABILIDADES, pagina) });
}
