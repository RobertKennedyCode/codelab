/** Fita métrica (no desenho) e cronômetro (caixa flutuante), ambos arrastáveis. */
import { botao } from '../controles';
import { el, svg } from '../dom';
import { arrastavel, escrito } from '../interacao';
import { criarCronometro, distancia, numero, type Escala, type Ponto } from './medidas';

export function criarFita(cena: SVGSVGElement) {
  let escala: Escala = { x: 1, y: 1, unidade: '' };
  const inicio: Ponto[] = [{ x: 350, y: 45 }, { x: 500, y: 45 }];
  let pontas = structuredClone(inicio);

  const linha = svg('line', { class: 'fita-linha' });
  const projecao = svg('line', { class: 'fita-projecao' });
  const guia = svg('line', { class: 'fita-projecao' });
  const valor = escrito('', 0, 0, { class: 'fita-valor' });
  const alcas = [0, 1].map((i) => {
    const g = svg('g', {},
      svg('circle', { r: 26, fill: 'transparent' }),
      svg('circle', { r: 11, class: 'fita-ponta' }),
      svg('path', { d: 'M-17 0H17M0-17V17', class: 'fita-mira' }));
    arrastavel(cena, g, {
      rotulo: `Ponta ${i + 1} da fita métrica`,
      aoArrastar: (p) => mover(i, p.x, p.y),
      aoMover: (dx, dy) => mover(i, pontas[i].x + dx * 10, pontas[i].y + dy * 10),
    });
    return g;
  });
  const grupo = svg('g', { class: 'fita', display: 'none' }, linha, projecao, guia, valor, ...alcas);

  function mover(i: number, x: number, y: number) {
    pontas[i] = { x: Math.min(1000, Math.max(0, x)), y: Math.min(600, Math.max(0, y)) };
    desenhar();
  }
  const liga = (l: SVGElement, a: Ponto, b: Ponto) => {
    for (const [k, v] of [['x1', a.x], ['y1', a.y], ['x2', b.x], ['y2', b.y]] as const) l.setAttribute(k, String(v));
  };
  function desenhar() {
    const [a, b] = pontas;
    const horizontal = escala.y === null;
    liga(linha, a, b);
    liga(projecao, a, horizontal ? { x: b.x, y: a.y } : a);
    liga(guia, { x: b.x, y: a.y }, horizontal ? b : { x: b.x, y: a.y });
    alcas.forEach((g, i) => g.setAttribute('transform', `translate(${pontas[i].x} ${pontas[i].y})`));
    valor.setAttribute('x', String((a.x + b.x) / 2));
    valor.setAttribute('y', String(Math.min(a.y, b.y) - 22));
    valor.textContent = `${numero(distancia(a, b, escala))} ${escala.unidade}${horizontal ? ' na horizontal' : ''}`;
  }

  return {
    grupo,
    definirEscala(nova: Escala) {
      escala = nova;
      desenhar();
    },
    mostrar(sim: boolean) {
      grupo.setAttribute('display', sim ? 'inline' : 'none');
    },
    reiniciar() {
      pontas = structuredClone(inicio);
      desenhar();
    },
  };
}

export function criarCaixaCronometro(area: HTMLElement) {
  const cronometro = criarCronometro();
  let formatar = (t: number) => numero(t, 1);
  const visor = el('output', { class: 'cronometro-visor' });
  const ligar = botao('', () => { cronometro.alternar(); desenhar(); });
  const zerar = botao('Zerar', () => { cronometro.zerar(); desenhar(); });
  const pegador = el('button', { type: 'button', class: 'cronometro-pegador', 'aria-label': 'Mover o cronômetro: arraste ou use as setas' }, '⠿ Cronômetro');
  const caixa = el('div', { class: 'cronometro', role: 'group', 'aria-label': 'Cronômetro' }, pegador, visor, el('div', {}, ligar, zerar));
  caixa.hidden = true;

  // Começa no canto de baixo, longe da fita; `colocar` limita ao tamanho da cena.
  const canto = (direita: boolean) => ({ x: direita ? 10000 : 2, y: 10000 });
  let posicao = canto(false);
  let aDireita = false;
  function colocar(x: number, y: number) {
    posicao = {
      x: Math.min(Math.max(0, area.clientWidth - caixa.offsetWidth), Math.max(0, x)),
      y: Math.min(Math.max(0, area.clientHeight - caixa.offsetHeight), Math.max(0, y)),
    };
    // Escondido ainda não tem tamanho: guarda o pedido e ajusta quando aparecer.
    if (caixa.hidden) return void (posicao = { x, y });
    caixa.style.translate = `${posicao.x}px ${posicao.y}px`;
  }
  let pega = { x: 0, y: 0 };
  pegador.addEventListener('pointerdown', (e) => {
    pega = { x: e.clientX - posicao.x, y: e.clientY - posicao.y };
    pegador.setPointerCapture(e.pointerId);
  });
  pegador.addEventListener('pointermove', (e) => {
    if (pegador.hasPointerCapture(e.pointerId)) colocar(e.clientX - pega.x, e.clientY - pega.y);
  });
  pegador.addEventListener('keydown', (e) => {
    const passo = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (!passo) return;
    e.preventDefault();
    colocar(posicao.x + passo[0], posicao.y + passo[1]);
  });

  function desenhar() {
    visor.textContent = formatar(cronometro.total);
    ligar.textContent = cronometro.ligado ? '⏸ Parar' : '▶ Contar';
  }
  desenhar();

  return {
    caixa,
    definirFormato(f: (t: number) => string) {
      formatar = f;
      cronometro.zerar();
      desenhar();
    },
    avancar(andou: number) {
      cronometro.avancar(andou);
      desenhar();
    },
    mostrar(sim: boolean) {
      caixa.hidden = !sim;
      if (sim) colocar(posicao.x, posicao.y);
    },
    /** Canto em que aparece, para não cobrir o que a aba mostra. */
    canto(direita: boolean) {
      if (direita === aDireita) return;
      aDireita = direita;
      const { x, y } = canto(direita);
      colocar(x, y);
    },
    reiniciar() {
      cronometro.zerar();
      const { x, y } = canto(aDireita);
      colocar(x, y);
      desenhar();
    },
  };
}
