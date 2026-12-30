/** Sapo na reta: marcar decimais, frações e porcentagens no lugar certo. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { num } from './regras';
import { acertoDoPulo, pulo } from './regras4';

const [X0, L, YR] = [90, 820, 400];
montarJogo({
  pagina: 'jogo-sapo.html',
  comoJogar: ['O sapo quer pular até o número pedido.', 'Toque na reta ou arraste a bandeira até o lugar em que o número fica. Só os inteiros aparecem marcados.', 'Toque em Pular. Quanto mais perto, mais pontos.'],
  niveis: ['De 0 a 1: décimos e frações simples.', 'De 0 a 2: centésimos e frações maiores que 1.', 'De 0 a 3: decimais, frações e porcentagens.'],
  tempo: [20, 25, 30],
  rodadas: 8,
  roteiro: {
    objetivo: 'Relacionar frações, decimais e porcentagens a pontos da reta numérica, estimando a partir de referências como o meio.',
    perguntas: ['O número é maior ou menor que a metade? E que 1?', 'Por que 0,75 e 3/4 ficam no mesmo lugar?', '1,09 está antes ou depois de 1,5?', 'Como dividir o espaço para achar 2/3?'],
    atividade: 'Estique um barbante na sala com 0 e 2 nas pontas. Cada estudante recebe um cartão com um número e pendura no lugar. A turma discute as trocas necessárias. Depois, no jogo, a equipe diz em voz alta entre quais inteiros o número está antes de pular.',
  },
  criar(c) {
    const cena = tela('Reta numérica sobre um lago. Toque para pôr a bandeira; com o teclado, use as setas.', '#a5dff0');
    cena.setAttribute('tabindex', '0');
    (cena as SVGSVGElement).style.touchAction = 'none';
    const marcas = svg('g');
    const bandeira = svg('g', {}, svg('path', { d: 'M0 0V-92', stroke: '#14182b', 'stroke-width': 6, 'stroke-linecap': 'round' }), svg('path', { d: 'M3 -92L54 -74L3 -56Z', fill: '#e8590c', stroke: '#14182b', 'stroke-width': 4, 'stroke-linejoin': 'round' }), svg('circle', { r: 11, fill: '#e8590c', stroke: '#fff', 'stroke-width': 4 }));
    const certo = svg('g');
    const sapo = svg('g', {}, svg('path', { d: 'M-46 0Q-70 -14 -50 -34Q-34 -28 -28 -8ZM46 0Q70 -14 50 -34Q34 -28 28 -8Z', fill: '#2f9e44', stroke: '#14532d', 'stroke-width': 4 }), svg('ellipse', { cx: 0, cy: -26, rx: 40, ry: 28, fill: '#51cf66', stroke: '#14532d', 'stroke-width': 4 }), ...[-20, 20].flatMap((x) => [svg('circle', { cx: x, cy: -54, r: 15, fill: '#51cf66', stroke: '#14532d', 'stroke-width': 4 }), svg('circle', { cx: x, cy: -56, r: 6, fill: '#14182b' })]), svg('path', { d: 'M-20 -24Q0 -8 20 -24', fill: 'none', stroke: '#14532d', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    cena.append(svg('rect', { x: -1000, y: 0, width: 3000, height: 150, fill: '#d3f0c8' }), svg('path', { d: `M-1000 150${Array.from({ length: 30 }, (_, i) => `q50 ${i % 2 ? 16 : -16} 100 0`).join('')}V152H-1000Z`, fill: '#74b85c' }), ...[60, 170, 880, 950].map((x, i) => svg('path', { d: `M${x} 190V${84 + i * 9}m-7 4q7 -30 14 0v26q-7 12 -14 0z`, stroke: '#5c7a29', 'stroke-width': 7, fill: '#8a5a2b' })),
      ...[250, 330, 480, 540].flatMap((y, i) => [svg('path', { d: `M${120 + i * 210} ${y}q20 -9 40 0t40 0`, stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: 0.7 })]),
      svg('path', { d: `M${X0 - 46} ${YR}H${X0 + L + 46}`, stroke: '#14182b', 'stroke-width': 9, 'stroke-linecap': 'round' }), marcas, certo, bandeira, sapo);
    const pedido = el('p', { class: 'numerao' });
    const pular = botao('Pular!', saltar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Pule até'), pedido, el('div', { class: 'quatro' }, botao('◀ um pouco', () => por(x - q.max / 100), 'claro'), botao('um pouco ▶', () => por(x + q.max / 100), 'claro')), pular);
    let q = pulo(0, Math.random);
    let x = 0;
    const X = (v: number) => X0 + (v / q.max) * L;
    const anim = animador(voar);
    function pintar() { bandeira.setAttribute('transform', `translate(${X(x)} ${YR})`); cena.setAttribute('aria-label', `Reta de 0 a ${q.max}. A bandeira está a ${Math.round((x / q.max) * 100)}% do caminho. Use as setas.`); }
    function voar() { const f = anim.f; sapo.setAttribute('transform', `translate(${X0 + (X(x) - X0) * f} ${YR - 8 - 210 * Math.sin(Math.PI * f)})`); }
    const por = (v: number) => { if (!c.valendo()) return; x = Math.min(q.max, Math.max(0, v)); pintar(); };
    const seguir = (ev: Event) => { const e = ev as PointerEvent; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform((cena as SVGSVGElement).getScreenCTM()!.inverse()); por(((p.x - X0) / L) * q.max); };
    cena.addEventListener('pointerdown', (e) => { cena.setPointerCapture((e as PointerEvent).pointerId); seguir(e); });
    cena.addEventListener('pointermove', (e) => { if (cena.hasPointerCapture((e as PointerEvent).pointerId)) seguir(e); });
    cena.addEventListener('keydown', (ev) => { const e = ev as KeyboardEvent; const d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); por(x + (d * q.max) / (e.shiftKey ? 10 : 100)); } if (e.key === 'Enter') { e.preventDefault(); saltar(); } });
    function mostrar() { certo.replaceChildren(svg('ellipse', { cx: X(q.valor), cy: YR + 4, rx: 42, ry: 14, fill: '#2f9e44', stroke: '#fff', 'stroke-width': 4 }), svg('path', { d: `M${X(q.valor)} ${YR + 16}v44`, stroke: '#14532d', 'stroke-width': 5 }), texto(Math.min(900, Math.max(100, X(q.valor))), YR + 160, q.texto, 48, { fill: '#14532d', stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke' }), svg('path', { d: `M${X(q.valor)} ${YR + 60}v52`, stroke: '#14532d', 'stroke-width': 5, 'stroke-dasharray': '8 7' })); }
    function saltar() {
      if (!c.valendo()) return;
      c.congelar(true);
      pular.disabled = true;
      c.som('tiro');
      anim.tocar(700, () => { c.congelar(false); pular.disabled = false; mostrar(); c.terminar(acertoDoPulo(q, x), `Você marcou perto de ${num(Math.round(x * 100) / 100)}. ${q.porque}`); });
    }
    return {
      cena,
      controles,
      nova(nivel) {
        anim.parar();
        q = pulo(nivel, Math.random);
        x = 0;
        certo.replaceChildren();
        sapo.setAttribute('transform', `translate(${X0} ${YR - 8})`);
        marcas.replaceChildren(...Array.from({ length: q.max + 1 }, (_, i) => i).flatMap((i) => [svg('path', { d: `M${X(i)} ${YR - 24}v48`, stroke: '#14182b', 'stroke-width': 9, 'stroke-linecap': 'round' }), texto(X(i), YR + 82, String(i), 50, { fill: '#14182b' })]));
        pedido.textContent = q.texto;
        pintar();
      },
      esgotou: () => { mostrar(); return `${q.texto}: ${q.porque}`; },
    };
  },
});
