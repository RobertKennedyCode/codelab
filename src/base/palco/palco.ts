/**
 * Base de "palco": a cena ocupa a janela, com relógio, painel "Mostrar",
 * instrumentos de medida, abas por ideia e reiniciar. Veja PALCO.md.
 */
import { HABILIDADES } from '../../dados/bncc';
import { CATALOGO } from '../../dados/catalogo';
import { botao, escolha } from '../controles';
import { el, svg } from '../dom';
import { semMovimento } from '../efeitos';
import { fichaBncc } from '../ficha';
import { linkPular, logos } from '../marca';
import type { Roteiro } from '../tipos';
import { criarCaixaCronometro, criarFita } from './instrumentos';
import type { Escala } from './medidas';
import { criarRelogio, type ConfigRelogio, type Velocidade } from './relogio';
import '../moldura.css';
import './palco.css';

export interface Aba<A extends string> {
  id: A;
  rotulo: string;
  /** Escala de tempo desta aba; sem ela, os botões do relógio somem. */
  relogio?: ConfigRelogio;
  /** Opções do painel "Mostrar" nesta aba, todas desmarcadas no começo. */
  mostrar?: Array<[id: string, rotulo: string]>;
  fita?: Escala;
  /** Como o cronômetro escreve o tempo; sem ele, a aba não tem cronômetro. */
  cronometro?: (tempo: number) => string;
}

export interface Quadro<A> {
  aba: A;
  tempo: number;
  tocando: boolean;
  /** Caixas do painel "Mostrar" que estão marcadas. */
  mostrar: ReadonlySet<string>;
}

interface Opcoes<A extends string> {
  pagina: string;
  titulo: string;
  roteiro: Roteiro;
  abas: Aba<A>[];
  /** Descrição da cena para leitores de tela. */
  descricao: string;
  aoDesenhar: (quadro: Quadro<A>) => void;
  aoTrocarAba?: (aba: A) => void;
  aoReiniciar: () => void;
}

export function montarPalco<A extends string>(raiz: HTMLElement, opcoes: Opcoes<A>) {
  const { titulo, roteiro, abas } = opcoes;
  let atual = abas[0];
  const marcadas = new Set<string>();
  const parado = { duracao: 0, porSegundo: 0, passo: 0 };
  // Quem pede menos movimento começa com tudo parado.
  const relogio = criarRelogio(atual.relogio ?? parado, !semMovimento() && Boolean(atual.relogio));

  /* ---------- Topo: voltar, título, professor, tela cheia, logos ---------- */
  const ficha = fichaBncc(CATALOGO, HABILIDADES, opcoes.pagina);
  const professor = el('dialog', { class: 'professor', 'aria-labelledby': 'titulo-professor' },
    el('h2', { id: 'titulo-professor' }, 'Para o professor'),
    el('h3', {}, 'Objetivo'), el('p', {}, roteiro.objetivo),
    el('h3', {}, 'Perguntas para a turma'), el('ol', {}, ...roteiro.perguntas.map((p) => el('li', {}, p))),
    el('h3', {}, 'Atividade'), el('p', {}, roteiro.atividade),
    el('h3', {}, `BNCC: ${ficha.habilidades.map((h) => h.codigo).join(', ')}`),
    el('p', {}, `${ficha.etapa} · ${ficha.ano} · ${ficha.componente}`),
    el('p', {}, `Unidade temática: ${ficha.unidadeTematica}`),
    el('p', {}, `Objeto de conhecimento: ${ficha.objeto}`),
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

  /* ---------- Cena e instrumentos ---------- */
  const cena = svg('svg', { viewBox: '0 0 1000 600', class: 'tela-desenho', role: 'group', 'aria-label': opcoes.descricao }) as SVGSVGElement;
  /** A simulação desenha aqui; a fita fica sempre por cima. */
  const mundo = svg('g');
  const fita = criarFita(cena);
  cena.append(mundo, fita.grupo);
  const areaCena = el('div', { class: 'tela-cena' });
  const cronometro = criarCaixaCronometro(areaCena);
  areaCena.append(cena, cronometro.caixa);
  // Em telas estreitas, corta as laterais: o essencial fica entre x = 140 e 860.
  const estreita = matchMedia('(max-width: 48rem)');
  const enquadrar = () => cena.setAttribute('viewBox', estreita.matches ? '130 0 740 600' : '0 0 1000 600');
  estreita.addEventListener('change', enquadrar);
  enquadrar();

  /* ---------- Relógio ---------- */
  const voltar = botao('⏮', () => relogio.voltar(), 'redondo');
  voltar.setAttribute('aria-label', 'Voltar ao início do tempo');
  const tocar = botao('', () => (relogio.tocando ? relogio.pausar() : relogio.tocar()), 'redondo grandao');
  const passo = botao('⏭', () => relogio.passo(), 'redondo');
  passo.setAttribute('aria-label', 'Avançar um passo');
  const velocidades = escolha<Velocidade>('Velocidade', 'velocidade', [['lenta', 'Lenta'], ['normal', 'Normal'], ['rapida', 'Rápida']], (v) => relogio.definirVelocidade(v));
  const barraRelogio = el('div', { class: 'tela-relogio', role: 'group', 'aria-label': 'Tempo da simulação' }, voltar, tocar, passo, velocidades.grupo);

  /* ---------- Lado: painéis da simulação e "Mostrar" ---------- */
  // Cada aba tem controles acima do painel "Mostrar" e, se precisar, outros abaixo dele.
  const paineis = new Map(abas.map((a) => [a.id, el('div', { class: 'tela-painel' })]));
  const rodapes = new Map(abas.map((a) => [a.id, el('div', { class: 'tela-painel' })]));
  const caixas = el('div');
  const mostrar = el('details', { class: 'tela-mostrar' }, el('summary', {}, 'Mostrar'), caixas);
  mostrar.open = true;
  let montado = false;
  setTimeout(() => (montado = true), 300);
  // Numa lateral baixa não cabe tudo: abrir uma seção de baixo recolhe o "Mostrar".
  for (const rodape of rodapes.values())
    rodape.addEventListener('toggle', (e) => {
      const secaoAberta = e.target as HTMLDetailsElement;
      const lateral = rodape.parentElement!;
      // Só quando a pessoa abre: seções que já nascem abertas não rolam o painel.
      if (!montado) return;
      if (!secaoAberta.open || lateral.scrollHeight <= lateral.clientHeight) return;
      mostrar.open = false;
      secaoAberta.scrollIntoView({ block: 'nearest' });
    }, true);
  const reiniciar = botao('↺ Reiniciar tudo', () => {
    mostrar.open = true;
    marcadas.clear();
    fita.reiniciar();
    cronometro.reiniciar();
    relogio.definirVelocidade('normal');
    relogio.voltar();
    opcoes.aoReiniciar();
    montarCaixas();
    desenhar();
  }, 'tela-reiniciar');
  const lado = el('aside', { class: 'tela-lado', 'aria-label': 'Controles' }, ...paineis.values(), mostrar, ...rodapes.values(), reiniciar);

  /* ---------- Abas ---------- */
  const escolhaAbas = escolha<A>('Ideias', 'abas', abas.map((a) => [a.id, a.rotulo]), (id) => trocarAba(id));

  const conteudo = el('main', { id: 'conteudo', tabindex: '-1', class: 'tela-meio' },
    el('div', { class: 'tela-centro' }, areaCena, barraRelogio), lado);
  const tela = el('div', { class: 'tela' }, topo, conteudo, el('nav', { class: 'tela-abas', 'aria-label': 'Ideias da simulação' }, escolhaAbas.grupo), professor);
  raiz.replaceChildren(linkPular(), tela);

  function montarCaixas() {
    const itens = [...(atual.mostrar ?? [])];
    if (atual.fita) itens.push(['fita', 'Fita métrica']);
    if (atual.cronometro) itens.push(['cronometro', 'Cronômetro']);
    caixas.replaceChildren(...itens.map(([id, rotulo]) => {
      const caixa = el('input', { type: 'checkbox' });
      caixa.checked = marcadas.has(id);
      caixa.addEventListener('change', () => {
        if (caixa.checked) marcadas.add(id);
        else marcadas.delete(id);
        desenhar();
      });
      return el('label', { class: 'opcao' }, caixa, el('span', {}, rotulo));
    }));
    mostrar.hidden = !itens.length;
  }

  function prepararAba() {
    relogio.configurar(atual.relogio ?? parado);
    barraRelogio.hidden = !atual.relogio;
    if (atual.fita) fita.definirEscala(atual.fita);
    if (atual.cronometro) cronometro.definirFormato(atual.cronometro);
    for (const grupo of [paineis, rodapes]) grupo.forEach((painel, id) => (painel.hidden = id !== atual.id));
    escolhaAbas.marcar(atual.id);
    montarCaixas();
    mostrar.open = true;
  }

  function trocarAba(id: A) {
    atual = abas.find((a) => a.id === id)!;
    const tocava = relogio.tocando;
    prepararAba();
    opcoes.aoTrocarAba?.(id);
    if (tocava && atual.relogio) relogio.tocar();
    desenhar();
  }

  // Só desenha depois de `iniciar`, quando a simulação já montou o que usa.
  let pronto = false;
  function desenhar() {
    if (!pronto) return;
    fita.mostrar(Boolean(atual.fita) && marcadas.has('fita'));
    cronometro.mostrar(Boolean(atual.cronometro) && marcadas.has('cronometro'));
    tocar.textContent = relogio.tocando ? '⏸' : '▶';
    tocar.setAttribute('aria-label', relogio.tocando ? 'Pausar' : 'Tocar');
    velocidades.marcar(relogio.velocidade);
    opcoes.aoDesenhar({ aba: atual.id, tempo: relogio.tempo, tocando: relogio.tocando, mostrar: marcadas });
  }

  // Um único laço de animação, ligado só enquanto o relógio toca.
  let quadro = 0;
  let antes = 0;
  const bater = (agora: number) => {
    relogio.avancar((agora - antes) / 1000);
    antes = agora;
    quadro = relogio.tocando ? requestAnimationFrame(bater) : 0;
  };
  relogio.observar((andou) => {
    cronometro.avancar(andou);
    desenhar();
    if (relogio.tocando && !quadro) {
      antes = performance.now();
      quadro = requestAnimationFrame(bater);
    }
  });

  async function alternarTelaCheia() {
    const entrar = telaCheia.getAttribute('aria-pressed') === 'false';
    telaCheia.setAttribute('aria-pressed', String(entrar));
    try {
      if (entrar) await document.documentElement.requestFullscreen?.();
      else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // Sem tela cheia no aparelho: o palco já ocupa a janela.
    }
  }
  document.addEventListener('fullscreenchange', () => telaCheia.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement))));

  const inicio = relogio.tocando;
  prepararAba();

  return {
    cena,
    mundo,
    relogio,
    /** Área do lado onde a simulação põe os controles de uma aba. */
    painel: (aba: A) => paineis.get(aba)!,
    /** Área abaixo do painel "Mostrar": investigação, leituras e textos. */
    rodape: (aba: A) => rodapes.get(aba)!,
    /** Começa a simulação; chame depois de montar os painéis. */
    iniciar() {
      pronto = true;
      if (inicio) relogio.tocar();
      else desenhar();
    },
    atualizar: desenhar,
  };
}

/** Seção recolhível para o painel lateral. */
export function secao(titulo: string, aberta: boolean, ...conteudo: Node[]) {
  const s = el('details', {}, el('summary', {}, titulo), ...conteudo);
  s.open = aberta;
  return s;
}
