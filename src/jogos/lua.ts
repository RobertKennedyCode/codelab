/** Fases da Lua: pôr a Lua no lugar certo da volta em torno da Terra. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { diferenca, faseDe, iluminada, noite, porErro } from './regras3';

const [TX, TY, R] = [380, 300, 215];

/** Lua vista do hemisfério Sul: na crescente, o lado claro fica à esquerda. */
function lua(angulo: number, r: number) {
  const a = ((angulo % 360) + 360) % 360;
  const k = Math.cos((a * Math.PI) / 180) * r;
  const crescente = a <= 180;
  // Metade clara mais ou menos a meia elipse do limite entre dia e noite.
  const borda = crescente ? 0 : 1;
  const d = `M0 ${-r}A${r} ${r} 0 0 ${borda} 0 ${r}A${Math.abs(k)} ${r} 0 0 ${(k > 0) === crescente ? 1 : 0} 0 ${-r}Z`;
  return svg('g', {}, svg('circle', { r, fill: '#343a52', stroke: '#868e96', 'stroke-width': 3 }), ...(iluminada(a) > 0.005 ? [svg('path', { d: iluminada(a) > 0.995 ? `M0 ${-r}A${r} ${r} 0 1 1 -0.1 ${-r}Z` : d, fill: '#f8f3d4' })] : []));
}

montarJogo({
  pagina: 'jogo-lua.html',
  comoJogar: ['O Sol está longe, à direita. A Lua gira em volta da Terra no sentido da seta.', 'Leia o pedido e arraste a Lua até o lugar em que ela tem aquela fase.', 'Toque em Conferir para ver como ela aparece no céu.'],
  niveis: ['O nome de uma das quatro fases principais.', 'Só o desenho da Lua, com as fases do meio também.', 'Quantos dias depois: calcule a posição.'],
  tempo: [25, 35, 60],
  rodadas: 6,
  roteiro: {
    objetivo: 'Explicar as fases da Lua pela posição entre Sol, Terra e Lua, e não pela sombra da Terra.',
    perguntas: ['Metade da Lua está sempre iluminada? Então por que ela muda de aparência?', 'Por que não há eclipse em toda Lua cheia?', 'Quantos dias há entre uma Lua nova e uma cheia?', 'Quem está no hemisfério Norte vê a Lua crescente do mesmo jeito que nós?'],
    atividade: 'Com uma lanterna no papel de Sol e uma bola de isopor em um palito, cada estudante gira com o braço esticado e observa as fases na bola. Depois a turma desenha a Lua do céu por duas semanas e compara. O esquema é visto de cima do polo Norte e fora de escala; as aparências são as do hemisfério Sul, e perto do equador a Lua pode parecer deitada.',
  },
  criar(c) {
    const cena = tela('Terra no centro, Sol à direita e Lua em volta. Arraste a Lua ou use as setas do teclado.', '#0b1026');
    cena.setAttribute('tabindex', '0');
    (cena as SVGSVGElement).style.touchAction = 'none';
    for (let i = 0; i < 60; i++) cena.append(svg('circle', { cx: (i * 179) % 1000, cy: (i * 113) % 600, r: 1 + (i % 3) * 0.6, fill: '#fff', opacity: 0.6 }));
    cena.append(...[90, 200, 300, 400, 510].map((y) => svg('path', { d: `M900 ${y}H700m0 0l18 -10M700 ${y}l18 10`, stroke: '#ffd43b', 'stroke-width': 4, opacity: 0.7, fill: 'none' })), svg('circle', { cx: 1110, cy: 300, r: 210, fill: '#ffd43b' }), texto(948, 310, 'Sol', 32, { fill: '#5c3d00' }),
      svg('circle', { cx: TX, cy: TY, r: R, fill: 'none', stroke: '#5c6bc0', 'stroke-width': 4, 'stroke-dasharray': '12 10' }), svg('path', { d: `M${TX - 60} ${TY - R + 38}Q${TX - 92} ${TY - R + 52} ${TX - 116} ${TY - R + 74}m0 0l3 -22m-3 22l22 -4`, stroke: '#91a7ff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }),
      svg('circle', { cx: TX, cy: TY, r: 58, fill: '#1c7ed6', stroke: '#a5d8ff', 'stroke-width': 4 }), svg('path', { d: `M${TX - 34} ${TY - 30}q22 -14 34 4t-6 24t-24 2zM${TX + 4} ${TY + 8}q24 -8 30 10t-20 24z`, fill: '#51cf66' }), svg('path', { d: `M${TX} ${TY - 58}A58 58 0 0 0 ${TX} ${TY + 58}Z`, fill: '#0b1026', opacity: 0.55 }), texto(TX, TY + 92, 'Terra', 28, { fill: '#fff' }));
    const certa = svg('g');
    const nossa = svg('g');
    const ceu = svg('g', { transform: 'translate(840 470)' });
    cena.append(certa, nossa, ceu);
    const pedido = el('p', { class: 'numerao pedido' });
    const figura = svg('svg', { viewBox: '-80 -80 160 160', class: 'lua-pedida', role: 'img' });
    const controles = el('div', { class: 'jogo-controles' }, pedido, figura as unknown as HTMLElement, el('div', { class: 'quatro' }, botao('⟲ Girar', () => girar(angulo + 15), 'claro'), botao('Girar ⟳', () => girar(angulo - 15), 'claro')), botao('Conferir', conferir, 'grande'));
    let q = noite(0, Math.random);
    let angulo = 45;
    /** A metade voltada para o Sol está sempre clara. */
    const bola = (a: number, borda: string) => { const [x, y] = [TX + R * Math.cos((a * Math.PI) / 180), TY - R * Math.sin((a * Math.PI) / 180)]; return svg('g', { transform: `translate(${x} ${y})` }, svg('circle', { r: 34, fill: '#343a52', stroke: borda, 'stroke-width': 6 }), svg('path', { d: 'M0 -31A31 31 0 0 1 0 31Z', fill: '#f8f3d4' })); };
    const pintar = () => { nossa.replaceChildren(bola(angulo, '#ffd43b')); cena.setAttribute('aria-label', `Lua a ${angulo} graus da direção do Sol, no sentido da volta. Use as setas para mover.`); };
    const girar = (a: number) => { if (!c.valendo()) return; angulo = ((Math.round(a) % 360) + 360) % 360; pintar(); };
    const seguir = (ev: Event) => { const e = ev as PointerEvent; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform((cena as SVGSVGElement).getScreenCTM()!.inverse()); girar((Math.atan2(TY - p.y, p.x - TX) * 180) / Math.PI); };
    cena.addEventListener('pointerdown', (e) => { cena.setPointerCapture((e as PointerEvent).pointerId); seguir(e); });
    cena.addEventListener('pointermove', (e) => { if (cena.hasPointerCapture((e as PointerEvent).pointerId)) seguir(e); });
    cena.addEventListener('keydown', (ev) => { const e = ev as KeyboardEvent; const d = ({ ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); girar(angulo + d); } if (e.key === 'Enter') { e.preventDefault(); conferir(); } });
    function mostrar() {
      certa.replaceChildren(bola(q.angulo, '#51cf66'));
      ceu.replaceChildren(svg('rect', { x: -130, y: -112, width: 260, height: 226, rx: 14, fill: '#141b40', stroke: '#51cf66', 'stroke-width': 4 }), lua(q.angulo, 62), texto(0, 100, 'vista daqui', 25, { fill: '#fff' }));
    }
    function conferir() {
      if (!c.valendo()) return;
      const erro = diferenca(angulo, q.angulo);
      mostrar();
      c.terminar(porErro(erro, 14, 50), `${erro > 14 ? `Onde você pôs, a fase seria: ${faseDe(angulo).toLowerCase()}. ` : ''}${q.porque}`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        q = noite(nivel, Math.random, q.angulo);
        angulo = (q.angulo + 100 + Math.round(Math.random() * 140)) % 360;
        certa.replaceChildren();
        ceu.replaceChildren();
        pedido.textContent = q.texto;
        (figura as SVGElement).style.display = q.desenho ? '' : 'none';
        figura.replaceChildren(svg('rect', { x: -80, y: -80, width: 160, height: 160, rx: 12, fill: '#0b1026' }), lua(q.angulo, 62));
        figura.setAttribute('aria-label', `Lua com ${Math.round(iluminada(q.angulo) * 100)}% do disco claro${iluminada(q.angulo) > 0.01 && iluminada(q.angulo) < 0.99 ? `, do lado ${q.angulo < 180 ? 'esquerdo' : 'direito'}` : ''}`);
        pintar();
      },
      esgotou: () => { mostrar(); return q.porque; },
    };
  },
});
