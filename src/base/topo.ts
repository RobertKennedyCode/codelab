/** Faixa do alto, igual em todas as simulações: voltar, título, professor, tela cheia e logos. */
import { botao } from './controles';
import { el } from './dom';
import { logos } from './marca';
import type { FichaBncc, Roteiro } from './tipos';

export function criarTopo(titulo: string, roteiro: Roteiro, ficha: FichaBncc) {
  const professor = el('dialog', { class: 'professor', 'aria-labelledby': 'titulo-professor' },
    el('h2', { id: 'titulo-professor' }, 'Para o professor'),
    el('h3', {}, 'Objetivo'), el('p', {}, roteiro.objetivo),
    el('h3', {}, 'Perguntas para a turma'), el('ol', {}, ...roteiro.perguntas.map((p) => el('li', {}, p))),
    el('h3', {}, 'Atividade'), el('p', {}, roteiro.atividade),
    el('h3', {}, `BNCC: ${ficha.habilidades.map((h) => h.codigo).join(', ') || 'habilidades em conferência'}`),
    el('p', {}, [ficha.etapa, ficha.ano, ficha.componente].filter(Boolean).join(' · ')),
    ...(ficha.habilidades.length ? [] : [el('p', {}, 'Os códigos serão incluídos depois de conferidos no documento oficial.')]),
    ...(ficha.unidadeTematica ? [el('p', {}, `Unidade temática: ${ficha.unidadeTematica}`), el('p', {}, `Objeto de conhecimento: ${ficha.objeto}`)] : []),
    ...ficha.habilidades.map((h) => el('p', {}, el('strong', {}, `(${h.codigo}) `), h.texto)));
  professor.append(botao('Fechar', () => professor.close()));

  const telaCheia = botao('⛶ Tela cheia', () => void alternarTelaCheia());
  telaCheia.setAttribute('aria-pressed', 'false');
  const topo = el('header', { class: 'tela-topo' },
    el('a', { href: './index.html', class: 'tela-voltar' }, '← Início'),
    el('h1', {}, titulo),
    botao('Professor', () => professor.showModal()),
    telaCheia,
    logos());

  async function alternarTelaCheia() {
    const entrar = telaCheia.getAttribute('aria-pressed') === 'false';
    telaCheia.setAttribute('aria-pressed', String(entrar));
    try {
      if (entrar) await document.documentElement.requestFullscreen?.();
      else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // Sem tela cheia no aparelho: a simulação já ocupa a janela.
    }
  }
  document.addEventListener('fullscreenchange', () => telaCheia.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement))));

  return { topo, professor };
}
