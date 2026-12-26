import { el } from './dom';
import { barraDaMarca, linkPular } from './marca';
import type { FichaBncc, Roteiro } from './tipos';
import './moldura.css';

interface OpcoesMoldura {
  titulo: string;
  bncc: FichaBncc;
  roteiro: Roteiro;
  aoReiniciar: () => void;
}

/**
 * Monta a tela comum a todas as simulações e devolve as duas áreas
 * que cada simulação preenche: o desenho (palco) e os controles.
 */
export function montarMoldura(raiz: HTMLElement, opcoes: OpcoesMoldura) {
  const { titulo, bncc, roteiro } = opcoes;

  const reiniciar = el('button', { type: 'button' }, 'Reiniciar');
  reiniciar.addEventListener('click', opcoes.aoReiniciar);

  const telaCheia = el('button', { type: 'button', 'aria-pressed': 'false' }, 'Tela cheia');

  const palco = el('section', { class: 'palco', 'aria-label': 'Simulação' });
  const controles = el('section', { class: 'controles', 'aria-label': 'Controles' });
  const area = el('div', { class: 'area' }, palco, controles);

  const cabecalho = el(
    'header',
    {},
    el('div', {}, el('p', { class: 'marca' }, 'CodeLab · The Code Academy'), el('h1', {}, titulo)),
    el('div', { class: 'botoes' }, reiniciar, telaCheia),
  );

  // <details> abre e fecha pelo teclado sem precisar de código.
  const guia = el(
    'details',
    {},
    el('summary', {}, 'Roteiro do professor'),
    el('h2', {}, 'Objetivo'),
    el('p', {}, roteiro.objetivo),
    el('h2', {}, 'Perguntas para a turma'),
    el('ol', {}, ...roteiro.perguntas.map((p) => el('li', {}, p))),
    el('h2', {}, 'Atividade'),
    el('p', {}, roteiro.atividade),
  );

  const curriculo = el(
    'details',
    {},
    el('summary', {}, `BNCC: ${bncc.habilidades.map((h) => h.codigo).join(', ')}`),
    el('p', {}, `${bncc.etapa} · ${bncc.ano} · ${bncc.componente}`),
    el('p', {}, `Unidade temática: ${bncc.unidadeTematica}`),
    el('p', {}, `Objeto de conhecimento: ${bncc.objeto}`),
    ...bncc.habilidades.map((h) => el('p', {}, el('strong', {}, `(${h.codigo}) `), h.texto)),
  );

  const conteudo = el('main', { id: 'conteudo', tabindex: '-1' }, area, guia, curriculo);
  const moldura = el('div', { class: 'moldura' }, barraDaMarca(true), cabecalho, conteudo);
  raiz.replaceChildren(linkPular(), moldura);
  ligarTelaCheia(moldura, telaCheia);

  return { palco, controles };
}

/** Usa a tela cheia do navegador; onde não existe (iPhone), a moldura cobre a janela. */
function ligarTelaCheia(moldura: HTMLElement, botao: HTMLButtonElement) {
  const marcar = (cheia: boolean) => {
    moldura.classList.toggle('cheia', cheia);
    botao.setAttribute('aria-pressed', String(cheia));
    botao.textContent = cheia ? 'Sair da tela cheia' : 'Tela cheia';
  };

  botao.addEventListener('click', async () => {
    const entrar = !moldura.classList.contains('cheia');
    marcar(entrar);
    try {
      if (entrar) await moldura.requestFullscreen?.();
      else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // O navegador recusou: a moldura continua cobrindo a janela.
    }
  });

  // Sair com Esc também atualiza o botão.
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) marcar(false);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !document.fullscreenElement) marcar(false);
  });
}
