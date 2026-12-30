/** Drone de resgate: calcular o cabo, a altura ou a distância com o teorema de Pitágoras. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { acertoDoVoo, voo } from './regras4';

montarJogo({
  pagina: 'jogo-drone.html',
  comoJogar: ['Descubra a medida que falta. O chão e a altura formam um ângulo reto.', 'No triângulo retângulo, cabo² = chão² + altura².', 'Ajuste o valor e toque em Lançar. Errar por 1 vale metade.'],
  niveis: ['Falta o comprimento do cabo.', 'O cabo é conhecido: falta a altura do drone.', 'Dois pontos no plano: calcule a distância entre eles.'],
  tempo: [50, 60, 80],
  rodadas: 6,
  roteiro: {
    objetivo: 'Aplicar o teorema de Pitágoras para achar a hipotenusa, um cateto e a distância entre dois pontos.',
    perguntas: ['Qual lado é sempre o maior no triângulo retângulo?', 'Quando somo e quando subtraio os quadrados?', 'Por que a distância entre dois pontos não é a soma dos deslocamentos?', 'O que é um terno pitagórico?'],
    atividade: 'Com 12 nós em um barbante, a turma monta o triângulo 3-4-5 e confere o ângulo reto nos cantos da sala, como faz o pedreiro. Depois mede a diagonal da quadra e compara com a conta. No jogo, o cabo fica esticado em linha reta.',
  },
  criar(c) {
    const cena = tela('Drone no ar ligado por um cabo a um barco', '#cfe8f7');
    const camada = svg('g');
    const cabo = svg('path', { stroke: '#c92a2a', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' });
    const frente = svg('g');
    cena.append(camada, cabo, frente);
    const missao = el('p', { class: 'missao' });
    const valor = campo('Cabo', 0, 30, ' m', () => {});
    const lancar = botao('Lançar', ir, 'grande');
    const dica = el('p');
    const controles = el('div', { class: 'jogo-controles' }, missao, valor.caixa, lancar, dica);
    let q = voo(0, Math.random);
    let nivel = 0;
    const anim = animador(esticar);
    const drone = (x: number, y: number) => svg('g', { transform: `translate(${x} ${y})` }, svg('path', { d: 'M-46 -14H46M-46 -14V-26M46 -14V-26', stroke: '#14182b', 'stroke-width': 7, 'stroke-linecap': 'round' }), svg('ellipse', { cx: -46, cy: -29, rx: 29, ry: 6, fill: '#adb5bd', stroke: '#14182b', 'stroke-width': 3 }), svg('ellipse', { cx: 46, cy: -29, rx: 29, ry: 6, fill: '#adb5bd', stroke: '#14182b', 'stroke-width': 3 }), svg('rect', { x: -25, y: -26, width: 50, height: 27, rx: 9, fill: '#7048e8', stroke: '#14182b', 'stroke-width': 4 }));
    const barco = (x: number, y: number) => svg('g', { transform: `translate(${x} ${y})` }, svg('path', { d: 'M-46 0H46L32 26H-32Z', fill: '#e8590c', stroke: '#14182b', 'stroke-width': 4, 'stroke-linejoin': 'round' }), svg('circle', { cx: 0, cy: -20, r: 10, fill: '#8a5a2b', stroke: '#14182b', 'stroke-width': 3 }), svg('path', { d: 'M0 -10V0M-14 -18L0 -4L14 -18', stroke: '#14182b', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }));
    /** Escala e posição em cada cena. */
    const onde = () => { if (nivel === 2) return { u: 31, x: (v: number) => 252 + v * 31, y: (v: number) => 548 - v * 31 }; const u = Math.min(680 / q.a, 370 / q.b); const x0 = 500 - (q.a * u) / 2; return { u, x: (v: number) => x0 + v * u, y: (v: number) => 480 - v * u }; };
    function esticar() {
      const e = onde();
      const [x1, y1, x2, y2] = [e.x(q.de.x), e.y(q.de.y), e.x(q.ate.x), e.y(q.ate.y)];
      // Na altura, o que se testa é a altura do drone; nas outras, o cabo.
      const f = (anim.f * Math.min(1.12, valor.valor / q.resposta)) || 0;
      cabo.setAttribute('d', q.pede === 'altura' ? `M${x1} ${e.y(0)}V${e.y(q.b * f)}` : `M${x1} ${y1}L${x1 + (x2 - x1) * f} ${y1 + (y2 - y1) * f}`);
    }
    function pintar(final = false) {
      const e = onde();
      const [x1, y1, x2, y2] = [e.x(q.de.x), e.y(q.de.y), e.x(q.ate.x), e.y(q.ate.y)];
      const rotulo = (x: number, y: number, t: string, cor: string, onde = 'middle') => texto(x, y, t, 38, { fill: cor, stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke', 'text-anchor': onde });
      if (nivel === 2) {
        const n = Array.from({ length: 17 }, (_, i) => i);
        camada.replaceChildren(svg('rect', { x: e.x(0), y: e.y(16), width: 16 * e.u, height: 16 * e.u, fill: '#fff' }), svg('path', { d: n.map((v) => `M${e.x(v)} ${e.y(0)}V${e.y(16)}M${e.x(0)} ${e.y(v)}H${e.x(16)}`).join(''), stroke: '#d0d7e4', 'stroke-width': 2 }), svg('path', { d: `M${e.x(0)} ${e.y(16) - 14}V${e.y(0)}H${e.x(16) + 14}`, fill: 'none', stroke: '#14182b', 'stroke-width': 5 }), ...[0, 4, 8, 12, 16].flatMap((v) => [texto(e.x(v), e.y(0) + 34, String(v), 26, { fill: '#14182b' }), ...(v ? [texto(e.x(0) - 12, e.y(v) + 9, String(v), 26, { fill: '#14182b', 'text-anchor': 'end' })] : [])]),
          ...(final ? [svg('path', { d: `M${x1} ${y1}H${x2}V${y2}`, fill: 'none', stroke: '#2b8a3e', 'stroke-width': 5, 'stroke-dasharray': '11 8' })] : []));
        frente.replaceChildren(svg('circle', { cx: x1, cy: y1, r: 13, fill: '#7048e8', stroke: '#fff', 'stroke-width': 4 }), svg('circle', { cx: x2, cy: y2, r: 13, fill: '#e8590c', stroke: '#fff', 'stroke-width': 4 }), rotulo(x1, y1 + (q.de.y > q.ate.y || q.de.y < 2 ? -22 : 44), `(${q.de.x}; ${q.de.y})`, '#5028c6'), rotulo(x2 + 16, y2 + (q.de.y > q.ate.y ? 6 : -18), `(${q.ate.x}; ${q.ate.y})`, '#a33407', 'start'), ...(final ? [rotulo((x1 + x2) / 2, y1 + (q.de.y > q.ate.y ? -12 : 38), String(q.a), '#2b8a3e'), rotulo(x2 + 14, (y1 + y2) / 2 + 12, String(q.b), '#2b8a3e', 'start')] : []));
      } else {
        const alto = q.pede === 'altura' && !final ? '?' : `${q.b} m`;
        camada.replaceChildren(...[180, 720].map((x, i) => svg('path', { d: `M${x} ${70 + i * 24}q8 -32 42 -26q20 -28 52 -8q38 -6 38 34z`, fill: '#fff', opacity: 0.9 })), svg('rect', { x: -1000, y: 480, width: 3000, height: 800, fill: '#4dabf7' }), svg('path', { d: `M-1000 480${Array.from({ length: 30 }, () => 'q50 -14 100 0').join('')}`, fill: 'none', stroke: '#fff', 'stroke-width': 4 }),
          svg('path', { d: `M${x1} ${y1}V${e.y(0)}H${x2}`, fill: 'none', stroke: '#14182b', 'stroke-width': 4, 'stroke-dasharray': '12 9' }), svg('path', { d: `M${x1} ${e.y(0) - 26}h26v26`, fill: 'none', stroke: '#14182b', 'stroke-width': 4 }), ...(q.pede === 'altura' || final ? [svg('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: '#868e96', 'stroke-width': 5 })] : [svg('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: '#868e96', 'stroke-width': 4, 'stroke-dasharray': '4 12' })]));
        frente.replaceChildren(drone(x1, y1), barco(x2, y2), rotulo(x1 - 18, (y1 + e.y(0)) / 2 + 12, alto, '#14182b', 'end'), rotulo((x1 + x2) / 2, e.y(0) + 62, `${q.a} m`, '#14182b'), rotulo((x1 + x2) / 2 + 26, (y1 + y2) / 2 - 24, q.pede === 'cabo' && !final ? '?' : `${q.c} m`, '#a51111', 'start'));
      }
      cena.setAttribute('aria-label', nivel === 2 ? `Plano com os pontos (${q.de.x}; ${q.de.y}) e (${q.ate.x}; ${q.ate.y}).` : `Triângulo retângulo: chão de ${q.a} metros, ${q.pede === 'cabo' ? `altura de ${q.b} metros, cabo desconhecido` : `cabo de ${q.c} metros, altura desconhecida`}.`);
    }
    function ir() {
      if (!c.valendo()) return;
      c.som('tiro');
      c.congelar(true);
      lancar.disabled = true;
      anim.tocar(800, () => {
        c.congelar(false);
        lancar.disabled = false;
        const nota = acertoDoVoo(q, valor.valor);
        pintar(true);
        c.terminar(nota, `${nota === 1 ? 'Na medida! ' : `Com ${valor.valor}, ${valor.valor < q.resposta ? 'faltou' : 'sobrou'} ${Math.abs(valor.valor - q.resposta)}. `}${q.porque}`);
      });
    }
    return {
      cena,
      controles,
      nova(n) {
        anim.parar();
        nivel = n;
        q = voo(n, Math.random);
        valor.valor = 0;
        valor.nome({ cabo: 'Cabo', altura: 'Altura', distancia: 'Distância' }[q.pede]);
        missao.textContent = { cabo: 'Quantos metros de cabo ligam o drone ao barco?', altura: 'A que altura está o drone?', distancia: 'Qual é a distância entre o drone e o barco?' }[q.pede];
        dica.textContent = n === 2 ? 'Conte quanto anda na horizontal e na vertical.' : '';
        cabo.setAttribute('d', '');
        pintar();
      },
      esgotou: () => { pintar(true); return q.porque; },
    };
  },
});
