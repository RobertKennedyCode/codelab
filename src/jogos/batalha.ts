/** Batalha no plano: a ordem dá uma coordenada ou uma simetria, e a equipe mira no ponto. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { animador } from '../base/animar';
import { montarJogo, tela, texto } from './arena';
import { num, type Ponto } from './regras';
import { MAR, ordem, par } from './regras2';

const U = 52;
const X = (x: number) => 500 + x * U;
const Y = (y: number) => 300 - y * U;

montarJogo({
  pagina: 'jogo-batalha.html',
  comoJogar: ['Leia a mensagem do radar no painel.', 'Toque no ponto do mapa em que o navio está. Pode mudar a mira quantas vezes quiser.', 'Toque em Fogo. São dois tiros por navio: acertar de primeira vale o dobro.'],
  niveis: ['O radar dá as coordenadas do navio.', 'O navio está no simétrico de um ponto, em relação a um dos eixos.', 'Simetria pela origem e multiplicação das coordenadas.'],
  tempo: [20, 30, 40],
  rodadas: 8,
  roteiro: {
    objetivo: 'Localizar pontos nos quatro quadrantes e achar simétricos em relação aos eixos e à origem.',
    perguntas: ['O que muda entre (3; −4) e (−4; 3)?', 'Que coordenada troca de sinal no espelho do eixo x?', 'Se espelhar no eixo x e depois no y, chego aonde?', 'O que acontece com um triângulo quando multiplico as coordenadas por −1?'],
    atividade: 'Antes de atirar, a equipe diz em voz alta o quadrante do alvo e os sinais das coordenadas. Depois, em papel quadriculado, cada dupla desenha um barco com quatro pontos, faz o espelho dele nos dois eixos e escreve as novas coordenadas.',
  },
  criar(c) {
    const cena = tela('Mapa do mar com eixos x e y. Toque para mirar; com o teclado, use as setas.', '#1971a8');
    cena.setAttribute('tabindex', '0');
    const nums = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n).filter(Boolean);
    cena.append(svg('path', { d: nums(MAR.x).concat(0).map((x) => `M${X(x)} ${Y(MAR.y) - 14}V${Y(-MAR.y) + 14}`).join('') + nums(MAR.y).concat(0).map((y) => `M${X(-MAR.x) - 14} ${Y(y)}H${X(MAR.x) + 14}`).join(''), stroke: '#ffffff', opacity: 0.28, 'stroke-width': 2 }),
      svg('path', { d: `M${X(-MAR.x) - 24} ${Y(0)}H${X(MAR.x) + 24}M${X(0)} ${Y(-MAR.y) + 24}V${Y(MAR.y) - 24}`, stroke: '#fff', 'stroke-width': 5 }), texto(X(MAR.x) + 44, Y(0) + 10, 'x', 32, { fill: '#fff' }), texto(X(0) + 24, Y(MAR.y) - 12, 'y', 32, { fill: '#fff' }),
      ...nums(MAR.x).map((v) => texto(X(v), Y(0) + 30, num(v), 24, { fill: '#e7f5ff' })), ...nums(MAR.y).map((v) => texto(X(0) - 12, Y(v) + 9, num(v), 24, { fill: '#e7f5ff', 'text-anchor': 'end' })));
    const marcas = svg('g');
    const mira = svg('g', {}, svg('circle', { r: 21, fill: 'none', stroke: '#ffd43b', 'stroke-width': 6 }), svg('path', { d: 'M-32 0H-10M10 0H32M0 -32V-10M0 10V32', stroke: '#ffd43b', 'stroke-width': 6 }));
    const bala = svg('circle', { r: 9, fill: '#14182b', stroke: '#fff', 'stroke-width': 3, opacity: 0 });
    cena.append(marcas, mira, bala);
    const ordemTexto = el('p', { class: 'numerao pedido' });
    const aviso = el('p', { role: 'status' });
    const fogo = botao('Fogo!', atirar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Mensagem do radar'), ordemTexto, fogo, aviso);
    let q = ordem(0, Math.random);
    let alvo: Ponto | null = null;
    let tiros = 0;
    const anim = animador(voar);
    const navio = (p: Ponto, afundou: boolean) => svg('g', { transform: `translate(${X(p.x)} ${Y(p.y)})${afundou ? ' rotate(-16)' : ''}` }, svg('path', { d: 'M-36 2H36L25 20H-25Z', fill: '#495057', stroke: '#fff', 'stroke-width': 3 }), svg('path', { d: 'M-16 2V-12H12V2M-2 -12V-26H8V-12', fill: '#adb5bd', stroke: '#fff', 'stroke-width': 3 }), ...(afundou ? [svg('path', { d: 'M-4 -18l6 -20 8 12 10 -16 2 24z', fill: '#ff922b', stroke: '#ffd43b', 'stroke-width': 3 })] : []));
    function pintar() {
      mira.setAttribute('opacity', alvo ? '1' : '0');
      if (alvo) mira.setAttribute('transform', `translate(${X(alvo.x)} ${Y(alvo.y)})`);
      fogo.disabled = !alvo;
      cena.setAttribute('aria-label', `Mapa do mar.${alvo ? ` Mira em x ${num(alvo.x)}, y ${num(alvo.y)}.` : ''} Use as setas para mirar.`);
    }
    function voar() {
      if (!alvo) return;
      bala.setAttribute('opacity', anim.f < 1 ? '1' : '0');
      bala.setAttribute('cx', String(500 + (X(alvo.x) - 500) * anim.f));
      bala.setAttribute('cy', String(620 + (Y(alvo.y) - 620) * anim.f - 150 * Math.sin(Math.PI * anim.f)));
    }
    const mirar = (x: number, y: number) => {
      if (!c.valendo()) return;
      alvo = { x: Math.max(-MAR.x, Math.min(MAR.x, Math.round(x))), y: Math.max(-MAR.y, Math.min(MAR.y, Math.round(y))) };
      pintar();
    };
    cena.addEventListener('pointerdown', (e) => {
      const p = new DOMPoint((e as PointerEvent).clientX, (e as PointerEvent).clientY).matrixTransform((cena as SVGSVGElement).getScreenCTM()!.inverse());
      mirar((p.x - 500) / U, (300 - p.y) / U);
    });
    cena.addEventListener('keydown', (ev) => {
      const e = ev as KeyboardEvent;
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key];
      if (d) { e.preventDefault(); mirar((alvo?.x ?? 0) + d[0], (alvo?.y ?? 0) + d[1]); }
      if (e.key === 'Enter') { e.preventDefault(); atirar(); }
    });
    function atirar() {
      if (!c.valendo() || !alvo) return;
      const p = alvo;
      c.som('tiro');
      c.congelar(true);
      fogo.disabled = true;
      anim.tocar(650, () => {
        c.congelar(false);
        fogo.disabled = false;
        tiros++;
        if (p.x === q.alvo.x && p.y === q.alvo.y) {
          marcas.append(navio(p, true));
          mira.setAttribute('opacity', '0');
          return c.terminar(tiros === 1 ? 1 : 0.5, `Navio em ${par(q.alvo)}. ${q.porque}`);
        }
        marcas.append(svg('g', { transform: `translate(${X(p.x)} ${Y(p.y)})` }, svg('circle', { r: 17, fill: '#e7f5ff', opacity: 0.85 }), svg('path', { d: 'M-8 -8L8 8M8 -8L-8 8', stroke: '#c92a2a', 'stroke-width': 5, 'stroke-linecap': 'round' })));
        const trocou = p.x === q.alvo.y && p.y === q.alvo.x;
        const erro = `Você atirou em ${par(p)}. ${trocou ? 'Cuidado: o x vem primeiro. ' : ''}`;
        if (tiros === 2) {
          marcas.append(navio(q.alvo, false));
          return c.terminar(0, `${erro}O navio estava em ${par(q.alvo)}. ${q.porque}`);
        }
        c.som('errado');
        aviso.textContent = `${erro}Água! Resta 1 tiro.`;
      });
    }
    return {
      cena,
      controles,
      nova(nivel) {
        anim.parar();
        bala.setAttribute('opacity', '0');
        q = ordem(nivel, Math.random);
        alvo = null;
        tiros = 0;
        marcas.replaceChildren(...(q.de ? [svg('circle', { cx: X(q.de.x), cy: Y(q.de.y), r: 13, fill: '#69db7c', stroke: '#fff', 'stroke-width': 4 }), texto(X(q.de.x) + Math.sign(q.de.x) * 20, Y(q.de.y) + (q.de.y > 0 ? -16 : 36), par(q.de), 27, { 'text-anchor': q.de.x > 0 ? 'start' : 'end', fill: '#fff', stroke: '#1971a8', 'stroke-width': 6, 'paint-order': 'stroke' })] : []));
        ordemTexto.textContent = q.texto;
        aviso.textContent = 'Toque no mapa para mirar.';
        pintar();
      },
      esgotou: () => { marcas.append(navio(q.alvo, false)); return `O navio estava em ${par(q.alvo)}. ${q.porque}`; },
    };
  },
});
