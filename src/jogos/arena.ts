/** Arena comum dos jogos: início, placar, relógio, vez das equipes, correção e resultado. */
import { botao, escolha } from '../base/controles';
import { el, svg } from '../base/dom';
import { confete, semMovimento } from '../base/efeitos';
import { fichaBncc } from '../base/ficha';
import { linkPular } from '../base/marca';
import { criarTopo } from '../base/topo';
import type { Roteiro } from '../base/tipos';
import '../base/moldura.css';
import '../base/palco/palco.css';
import { HABILIDADES } from '../dados/bncc';
import { JOGOS } from '../dados/jogos';
import { pontuar, type Nivel } from './regras';
import { ligarSom, tocar } from './som';
import './arena.css';

export interface Contexto {
  /** Falso entre as rodadas: os toques na cena não valem. */
  valendo(): boolean;
  /** Para o relógio durante uma animação da própria jogada. */
  congelar(sim: boolean): void;
  terminar(acerto: number, explicacao: string): void;
  som: typeof tocar;
}
export interface Partida {
  cena: Element;
  controles: Element;
  nova(nivel: Nivel, rodada: number): void;
  /** `resta` vai de 1 a 0; sem relógio, fica em 1. */
  quadro?(resta: number, agora: number): void;
  /** O tempo acabou: mostra a resposta na cena e devolve a explicação e, se couber, a nota parcial. */
  esgotou(): string | [acerto: number, explicacao: string];
}
interface Opcoes {
  pagina: string;
  roteiro: Roteiro;
  comoJogar: string[];
  niveis: [string, string, string];
  /** Segundos por rodada em cada nível. */
  tempo: [number, number, number];
  rodadas: number;
  criar(c: Contexto): Partida;
}
const EQUIPES = ['Equipe Azul', 'Equipe Laranja'];
const NIVEIS = ['Fácil', 'Médio', 'Difícil'];

export function montarJogo({ pagina, roteiro, comoJogar, niveis, tempo, rodadas, criar }: Opcoes) {
  const { titulo } = JOGOS.find((j) => j.pagina === pagina)!;
  const { topo, professor } = criarTopo(titulo, roteiro, fichaBncc(JOGOS, HABILIDADES, pagina));
  let nivel: Nivel = 0;
  let equipes = 1;
  let comRelogio = true;
  let fase: 'inicio' | 'valendo' | 'corrigido' | 'fim' = 'inicio';
  let vez = 0;
  let resta = 0;
  let pausado = false;
  let congelado = false;
  let pontos = [0, 0];
  let historico: Array<{ equipe: number; acerto: number; explicacao: string }> = [];

  const total = () => rodadas * equipes;
  const daVez = () => vez % equipes;
  const partida = criar({
    valendo: () => fase === 'valendo' && !pausado && !congelado,
    congelar: (sim) => { congelado = sim; },
    terminar,
    som: tocar,
  });

  /* ---------- Placar ---------- */
  const placares = EQUIPES.map((nome, i) => el('p', { class: `equipe equipe-${i}` }, el('span', {}, nome), el('strong', {}, '0')));
  const rodadaTexto = el('p', { class: 'rodada' });
  const barra = el('div', { class: 'relogio-barra' });
  const relogio = el('div', { class: 'relogio' }, barra, el('span', {}));
  const pausar = botao('❚❚ Pausar', () => mudarPausa(!pausado), 'claro');
  const somBotao = botao('Som: ligado', () => {
    const ligado = somBotao.getAttribute('aria-pressed') !== 'true';
    ligarSom(ligado);
    somBotao.setAttribute('aria-pressed', String(ligado));
    somBotao.textContent = ligado ? 'Som: ligado' : 'Som: desligado';
  }, 'claro');
  somBotao.setAttribute('aria-pressed', 'true');
  const hud = el('div', { class: 'jogo-placar' }, placares[0], el('div', { class: 'meio-placar' }, rodadaTexto, relogio), placares[1], el('div', { class: 'botoes-placar' }, pausar, somBotao));

  /* ---------- Correção ---------- */
  const retornoTitulo = el('h2', { tabindex: '-1' });
  const retornoTexto = el('p');
  const seguir = botao('Próxima', avancar, 'grande');
  const retorno = el('section', { class: 'retorno', 'aria-live': 'polite' }, retornoTitulo, retornoTexto, seguir);
  const painel = el('div', { class: 'jogo-painel' }, partida.controles, retorno);
  const cena = el('div', { class: 'jogo-cena' }, partida.cena);
  const cobertura = el('div', { class: 'cobertura' });
  const meio = el('main', { id: 'conteudo', tabindex: '-1', class: 'jogo-meio' }, cena, painel, cobertura);
  document.body.replaceChildren(linkPular(), el('div', { class: 'jogo moldura' }, topo, hud, meio), professor);

  function mudarPausa(sim: boolean) {
    if (fase !== 'valendo') return;
    pausado = sim;
    pausar.textContent = sim ? '▶ Continuar' : '❚❚ Pausar';
    meio.toggleAttribute('data-pausado', sim);
  }
  // O relógio não corre enquanto o roteiro está aberto ou a página está escondida.
  document.addEventListener('visibilitychange', () => { if (document.hidden) mudarPausa(true); });

  function pintar() {
    const jogando = fase === 'valendo' || fase === 'corrigido';
    hud.hidden = !jogando;
    cobertura.hidden = jogando;
    retorno.hidden = fase !== 'corrigido';
    pausar.disabled = fase !== 'valendo';
    (partida.controles as HTMLElement).toggleAttribute('inert', fase !== 'valendo');
    (partida.controles as HTMLElement).hidden = fase === 'corrigido';
    placares[1].hidden = equipes === 1;
    placares.forEach((p, i) => {
      p.firstElementChild!.textContent = equipes === 1 ? 'Pontos' : EQUIPES[i];
      p.lastElementChild!.textContent = String(pontos[i]);
      p.toggleAttribute('data-vez', equipes === 2 && daVez() === i);
    });
    rodadaTexto.textContent = `Rodada ${Math.floor(vez / equipes) + 1} de ${rodadas}${equipes === 2 ? ` · vez da ${EQUIPES[daVez()]}` : ''}`;
    pintarRelogio();
  }
  function pintarRelogio() {
    relogio.hidden = !comRelogio;
    const s = Math.ceil(resta);
    barra.style.transform = `scaleX(${resta / tempo[nivel]})`;
    relogio.toggleAttribute('data-acabando', resta <= 5);
    if (relogio.lastElementChild!.textContent !== `${s} s`) {
      relogio.lastElementChild!.textContent = `${s} s`;
      if (fase === 'valendo' && s <= 3 && s > 0) tocar('tique');
    }
  }

  function comecar() {
    pontos = [0, 0];
    historico = [];
    vez = 0;
    iniciarRodada();
  }
  function iniciarRodada() {
    fase = 'valendo';
    pausado = congelado = false;
    pausar.textContent = '❚❚ Pausar';
    meio.removeAttribute('data-pausado');
    resta = tempo[nivel];
    partida.nova(nivel, vez);
    pintar();
    meio.scrollIntoView({ block: 'nearest' });
  }
  function terminar(acerto: number, explicacao: string) {
    if (fase !== 'valendo') return;
    fase = 'corrigido';
    congelado = false;
    const ganhos = pontuar(acerto, comRelogio ? resta / tempo[nivel] : 0);
    pontos[daVez()] += ganhos;
    historico.push({ equipe: daVez(), acerto, explicacao });
    tocar(acerto === 1 ? 'certo' : acerto > 0 ? 'quase' : 'errado');
    retorno.dataset.como = acerto === 1 ? 'certo' : acerto > 0 ? 'quase' : 'errado';
    retornoTitulo.textContent = acerto === 1 ? `✔ Acertou! +${ganhos}` : acerto > 0 ? `Quase! +${ganhos}` : '✘ Não foi dessa vez';
    retornoTexto.textContent = explicacao;
    const ultima = vez + 1 >= total();
    seguir.textContent = ultima ? 'Ver o resultado' : equipes === 2 ? `Passar para a ${EQUIPES[(vez + 1) % 2]} ▶` : 'Próxima rodada ▶';
    pintar();
    retornoTitulo.focus({ preventScroll: true });
    retorno.scrollIntoView({ block: 'nearest', behavior: semMovimento() ? 'auto' : 'smooth' });
  }
  function avancar() {
    if (fase !== 'corrigido') return;
    vez++;
    if (vez >= total()) mostrarFim();
    else iniciarRodada();
  }

  /* ---------- Início e fim ---------- */
  function mostrarInicio() {
    fase = 'inicio';
    const dica = el('p', { class: 'dica-nivel' });
    const n = escolha('Nível', 'nivel', NIVEIS.map((t, i) => [String(i), t] as [string, string]), (v) => { nivel = Number(v) as Nivel; dica.textContent = niveis[nivel]; });
    n.marcar(String(nivel));
    dica.textContent = niveis[nivel];
    const q = escolha('Quem joga', 'quem', [['1', 'Uma pessoa'], ['2', 'Duas equipes']], (v) => { equipes = Number(v); });
    q.marcar(equipes === 1 ? '1' : '2');
    const r = escolha('Relógio', 'relogio-op', [['sim', 'Com tempo'], ['nao', 'Sem tempo']], (v) => { comRelogio = v === 'sim'; });
    r.marcar(comRelogio ? 'sim' : 'nao');
    cobertura.replaceChildren(el('div', { class: 'cartaz' },
      el('h2', {}, titulo),
      el('ol', { class: 'como' }, ...comoJogar.map((t) => el('li', {}, t))),
      el('div', { class: 'opcoes' }, n.grupo, q.grupo, r.grupo), dica,
      botao('▶ Jogar', comecar, 'grande jogar')));
    pintar();
  }
  function mostrarFim() {
    fase = 'fim';
    const [a, b] = pontos;
    const certas = historico.filter((h) => h.acerto === 1).length;
    const fatia = historico.reduce((s, h) => s + h.acerto, 0) / total();
    const estrelas = fatia >= 0.9 ? 3 : fatia >= 0.6 ? 2 : fatia >= 0.3 ? 1 : 0;
    const manchete = equipes === 1 ? `${a} pontos` : a === b ? `Empate: ${a} a ${b}` : `${EQUIPES[a > b ? 0 : 1]} venceu!`;
    const rever = historico.filter((h) => h.acerto < 1);
    const cartaz = el('div', { class: 'cartaz' },
      el('h2', { tabindex: '-1' }, manchete),
      ...(equipes === 1
        ? [el('p', { class: 'estrelas', role: 'img', 'aria-label': `${estrelas} de 3 estrelas` }, '★'.repeat(estrelas), el('span', {}, '★'.repeat(3 - estrelas)))]
        : [el('p', { class: 'duelo' }, el('span', { class: 'equipe-0' }, `Azul ${a}`), el('span', { class: 'equipe-1' }, `Laranja ${b}`))]),
      el('p', {}, `${certas} de ${total()} rodadas certas no nível ${NIVEIS[nivel].toLowerCase()}.`),
      ...(rever.length ? [el('details', {}, el('summary', {}, `O que rever (${rever.length})`), el('ul', {}, ...rever.map((h) => el('li', {}, h.explicacao))))] : []),
      el('p', { class: 'fim-botoes' }, botao('↻ Jogar de novo', comecar), botao('Mudar opções', mostrarInicio, 'claro'), el('a', { href: './index.html#jogos', class: 'outro-jogo' }, 'Outros jogos')));
    cobertura.replaceChildren(cartaz);
    pintar();
    cartaz.querySelector('h2')!.focus();
    if (estrelas >= 2 || equipes === 2) { confete(); tocar('fim'); }
  }

  let antes = performance.now();
  function passo(agora: number) {
    const dt = Math.min(0.1, (agora - antes) / 1000);
    antes = agora;
    if (fase === 'valendo' && !pausado && !professor.open) {
      if (comRelogio && !congelado) {
        resta = Math.max(0, resta - dt);
        pintarRelogio();
      }
      partida.quadro?.(comRelogio ? resta / tempo[nivel] : 1, agora);
      if (resta <= 0 && fase === 'valendo') {
        const fim = partida.esgotou();
        const [acerto, texto] = typeof fim === 'string' ? [0, fim] : fim;
        terminar(Math.min(0.9, acerto), `O tempo acabou. ${texto}`);
      }
    }
    requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
  mostrarInicio();
}

/* ---------- Desenho ---------- */
export const texto = (x: number, y: number, frase: string, tamanho: number, atributos: Record<string, string | number> = {}) => {
  const t = svg('text', { x, y, 'font-size': tamanho, 'text-anchor': 'middle', 'font-weight': 700, fill: '#14182b', ...atributos });
  t.textContent = frase;
  return t;
};
export const tela = (rotulo: string, fundo: string) => svg('svg', { viewBox: '0 0 1000 600', role: 'group', 'aria-label': rotulo, class: 'jogo-svg', style: `background:${fundo}` });
/** Torna um desenho clicável, também pelo teclado. */
export function tocavel(alvo: SVGElement, rotulo: string, aoTocar: () => void) {
  alvo.setAttribute('role', 'button');
  alvo.setAttribute('tabindex', '0');
  alvo.setAttribute('aria-label', rotulo);
  alvo.classList.add('tocavel');
  alvo.addEventListener('click', aoTocar);
  alvo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aoTocar(); }
  });
  return alvo;
}
