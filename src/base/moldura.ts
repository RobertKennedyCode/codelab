import { botao } from './controles';
import { el } from './dom';
import { linkPular } from './marca';
import type { FichaBncc, Roteiro } from './tipos';
import { criarTopo } from './topo';
import './moldura.css';
import './palco/palco.css';
import './layout.css';

interface OpcoesMoldura {
  titulo: string;
  bncc: FichaBncc;
  roteiro: Roteiro;
  aoReiniciar: () => void;
}

/**
 * Tela das simulações que montam a própria cena (sem o relógio do "palco"):
 * mesmo topo, painel lateral, reiniciar e abas embaixo. Devolve as áreas a preencher.
 */
export function montarMoldura(raiz: HTMLElement, { titulo, bncc, roteiro, aoReiniciar }: OpcoesMoldura) {
  const { topo, professor } = criarTopo(titulo, roteiro, bncc);
  const palco = el('section', { class: 'palco', 'aria-label': 'Simulação' });
  const controles = el('div', { class: 'controles' });
  const abas = el('nav', { class: 'tela-abas', 'aria-label': 'Ideias da simulação' });
  const conteudo = el('main', { id: 'conteudo', tabindex: '-1', class: 'tela-meio' },
    palco,
    el('aside', { class: 'tela-lado', 'aria-label': 'Controles' }, controles, botao('↺ Reiniciar tudo', aoReiniciar, 'tela-reiniciar')));
  raiz.replaceChildren(linkPular(), el('div', { class: 'tela moldura' }, topo, conteudo, abas, professor));
  return { palco, controles, abas };
}
