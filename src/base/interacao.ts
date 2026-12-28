/** Peças interativas comuns: arrastar, deslizar, prever-observar-explicar e desafio com estrelas. */
import { botao } from './controles';
import { el, svg } from './dom';
import { confete } from './efeitos';
import { embaralhar } from './sorteio';
import './interacao.css';

export interface Ponto {
  x: number;
  y: number;
}

/** Texto dentro de um SVG. */
export function escrito(conteudo: string, x: number, y: number, atributos: Record<string, string | number> = {}) {
  const t = svg('text', { x, y, 'text-anchor': 'middle', ...atributos });
  t.textContent = conteudo;
  return t;
}

/** Converte a posição do ponteiro na tela para coordenadas do desenho. */
function noDesenho(desenho: SVGSVGElement, evento: PointerEvent): Ponto {
  const p = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(desenho.getScreenCTM()!.inverse());
  return { x: p.x, y: p.y };
}

/**
 * Torna um grupo do SVG arrastável, com as setas do teclado como alternativa.
 * `aoArrastar` recebe o ponto do ponteiro; `aoMover` recebe passos (-1, 0 ou 1).
 */
/** Um dedo acabou de pegar um objeto. */
let tocando = false;
const seguros = new WeakSet<SVGSVGElement>();

/**
 * Os navegadores ignoram "touch-action" em partes de um desenho SVG: sem isto, arrastar um objeto
 * com o dedo rolaria a página e o arraste seria cancelado. O "touchstart" chega logo após o "pointerdown".
 */
function segurarRolagem(desenho: SVGSVGElement) {
  if (seguros.has(desenho)) return;
  seguros.add(desenho);
  desenho.addEventListener('touchstart', (e) => {
    if (tocando) e.preventDefault();
    tocando = false;
  }, { passive: false });
}

/** Folga, em pixels da tela, para pegar com o dedo um objeto pequeno. */
const FOLGA = 16;
const pegaveis = new WeakMap<SVGSVGElement, Array<{ alvo: SVGElement; pegar: (e: PointerEvent) => void }>>();

/** O objeto arrastável mais próximo do dedo, se o toque caiu logo ao lado dele. */
function vizinho(desenho: SVGSVGElement, origem: EventTarget | null, x: number, y: number) {
  if ((origem as Element | null)?.closest?.('[tabindex], [role=button]')) return null;
  let melhor = null;
  let menor = FOLGA;
  for (const item of pegaveis.get(desenho) ?? []) {
    if (!item.alvo.isConnected) continue;
    const r = item.alvo.getBoundingClientRect();
    if (!r.width || Math.min(r.width, r.height) > 44) continue;
    const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (d < menor) [melhor, menor] = [item, d];
  }
  return melhor;
}

function toquePerto(desenho: SVGSVGElement, alvo: SVGElement, pegar: (e: PointerEvent) => void) {
  const lista = pegaveis.get(desenho);
  if (lista) return void lista.push({ alvo, pegar });
  pegaveis.set(desenho, [{ alvo, pegar }]);
  desenho.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') vizinho(desenho, e.target, e.clientX, e.clientY)?.pegar(e);
  });
}

export function arrastavel(
  desenho: SVGSVGElement,
  alvo: SVGElement,
  opcoes: { rotulo: string; aoPegar?: (p: Ponto) => void; aoArrastar: (p: Ponto) => void; aoMover: (dx: number, dy: number) => void },
) {
  alvo.classList.add('arrastavel');
  alvo.setAttribute('tabindex', '0');
  alvo.setAttribute('role', 'button');
  alvo.setAttribute('aria-roledescription', 'objeto móvel: use as setas');
  alvo.setAttribute('aria-label', opcoes.rotulo);

  const pegar = (e: PointerEvent) => {
    e.preventDefault();
    alvo.focus({ preventScroll: true });
    alvo.setPointerCapture(e.pointerId);
    tocando = e.pointerType === 'touch';
    opcoes.aoPegar?.(noDesenho(desenho, e));
  };
  alvo.addEventListener('pointerdown', pegar);
  segurarRolagem(desenho);
  toquePerto(desenho, alvo, pegar);
  alvo.addEventListener('pointermove', (e) => {
    if (alvo.hasPointerCapture(e.pointerId)) opcoes.aoArrastar(noDesenho(desenho, e));
  });
  alvo.addEventListener('keydown', (e) => {
    const passo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!passo) return;
    e.preventDefault();
    opcoes.aoMover(passo[0], passo[1]);
  });
  return (rotulo: string) => alvo.setAttribute('aria-label', rotulo);
}

let deslizantes = 0;

/** Controle deslizante com rótulo e valor visível. */
export function deslizante(
  rotulo: string,
  { min, max, passo = 1 }: { min: number; max: number; passo?: number },
  formatar: (v: number) => string,
  aoMudar: (v: number) => void,
) {
  const id = `deslizante-${++deslizantes}`;
  const entrada = el('input', { id, type: 'range', min: String(min), max: String(max), step: String(passo) });
  const saida = el('output', {});
  entrada.addEventListener('input', () => aoMudar(Number(entrada.value)));
  // O <label> aponta para o controle; se envolvesse o <output>, nomearia o elemento errado.
  const caixa = el('div', { class: 'deslizante' }, el('label', { for: id }, rotulo), saida, entrada);
  return {
    caixa,
    definir(v: number) {
      entrada.value = String(v);
      saida.textContent = formatar(v);
      entrada.setAttribute('aria-valuetext', formatar(v));
    },
  };
}

export interface Pergunta {
  pergunta: string;
  opcoes: string[];
  certa: number;
  explicacao: string;
}

/** Ciclo prever → observar → explicar. `definir` troca a situação e volta à previsão. */
export function preverObservarExplicar(rotuloObservar: string, aoObservar: () => void) {
  const passos = ['1. Prever', '2. Observar', '3. Explicar'].map((t) => el('li', {}, t));
  const enunciado = el('p', { class: 'veredito' });
  const opcoes = el('div', { class: 'palpites' });
  const retorno = el('div', { 'aria-live': 'polite', tabindex: '-1' });
  let atual: Pergunta;
  let palpite = -1;
  let visto = false;

  const etapa = (i: number) => passos.forEach((li, j) => li.toggleAttribute('data-atual', i === j));
  const observar = botao(
    rotuloObservar,
    () => {
      visto = true;
      etapa(2);
      observar.hidden = true;
      opcoes.querySelectorAll('button').forEach((b) => (b.disabled = true));
      const acertou = palpite === atual.certa;
      retorno.replaceChildren(
        ...(palpite < 0
          ? []
          : [el('p', { class: acertou ? 'acerto' : 'erro' }, acertou ? '✔ A previsão estava certa!' : '✘ A previsão foi diferente do observado.')]),
        el('p', { class: 'explicacao' }, atual.explicacao),
      );
      if (acertou) confete();
      aoObservar();
      // O botão sumiu: o foco do teclado segue para a explicação.
      retorno.focus({ preventScroll: true });
    },
    'observar',
  );
  const caixa = el('section', { class: 'poe', 'aria-label': 'Prever, observar e explicar' }, el('ol', { class: 'etapas' }, ...passos), enunciado, opcoes, observar, retorno);

  return {
    caixa,
    get observado() {
      return visto;
    },
    definir(nova: Pergunta) {
      // A certa muda de lugar a cada pergunta.
      const ordem = embaralhar(nova.opcoes.map((_, i) => i));
      atual = { ...nova, opcoes: ordem.map((i) => nova.opcoes[i]), certa: ordem.indexOf(nova.certa) };
      nova = atual;
      palpite = -1;
      visto = false;
      etapa(0);
      enunciado.textContent = nova.pergunta;
      retorno.replaceChildren();
      observar.hidden = false;
      opcoes.replaceChildren(
        ...nova.opcoes.map((texto, i) => {
          const b = botao(
            texto,
            () => {
              palpite = i;
              etapa(1);
              opcoes.querySelectorAll('button').forEach((o, j) => o.setAttribute('aria-pressed', String(i === j)));
            },
            'palpite',
          );
          b.setAttribute('aria-pressed', 'false');
          return b;
        }),
      );
    },
  };
}

export interface Desafio {
  enunciado: string;
  explicacao: string;
  /** Com opções, a resposta é escolhida; sem elas, vale o estado da simulação. */
  opcoes?: string[];
  certa?: number;
  conferir?: () => boolean;
  /** Prepara a cena quando o desafio aparece. */
  preparar?: () => void;
}

/** Sequência de desafios; cada acerto vale uma estrela. */
export function trilhaDeDesafios(lista: Desafio[]) {
  const estrelas = el('p', { class: 'placar', role: 'img' });
  const enunciado = el('p', { class: 'veredito' });
  const respostas = el('div', { class: 'palpites' });
  const retorno = el('div', { 'aria-live': 'polite' });
  let indice = 0;
  const ganhas = new Set<number>();

  const placar = () => {
    estrelas.textContent = lista.map((_, i) => (ganhas.has(i) ? '★' : '☆')).join('');
    estrelas.setAttribute('aria-label', `${ganhas.size} de ${lista.length} estrelas. Desafio ${indice + 1}.`);
  };
  const responder = (certo: boolean) => {
    if (certo) {
      ganhas.add(indice);
      confete();
      retorno.replaceChildren(el('p', { class: 'acerto' }, '✔ Muito bem!'), el('p', { class: 'explicacao' }, lista[indice].explicacao));
    } else retorno.replaceChildren(el('p', { class: 'erro' }, '✘ Ainda não. Observe o desenho e tente de novo.'));
    placar();
  };
  const mostrar = (i: number, preparando = true) => {
    indice = i;
    const d = lista[i];
    enunciado.textContent = `Desafio ${i + 1}: ${d.enunciado}`;
    retorno.replaceChildren();
    respostas.replaceChildren(
      ...(d.opcoes
        // A certa muda de lugar a cada vez que o desafio aparece.
        ? embaralhar(d.opcoes.map((_, j) => j)).map((j) => botao(d.opcoes![j], () => responder(j === d.certa), 'palpite'))
        : [botao('✔ Conferir', () => responder(d.conferir!()), 'observar')]),
    );
    placar();
    if (preparando) d.preparar?.();
  };
  const proximo = botao('Próximo desafio', () => mostrar((indice + 1) % lista.length), 'proximo');

  return {
    caixa: el('section', { class: 'trilha', 'aria-label': 'Desafios' }, estrelas, enunciado, respostas, retorno, proximo),
    abrir: () => mostrar(indice),
    /** Zera as estrelas sem mexer na cena; quem estiver no desafio chama `abrir` em seguida. */
    reiniciar() {
      ganhas.clear();
      mostrar(0, false);
    },
  };
}
