/** Caixa rápido: calcular o preço com desconto ou acréscimo e pagar com as notas certas. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto, tocavel } from './arena';
import { compra, NOTAS } from './regras4';

const CORES: Record<number, string> = { 100: '#4c8fb5', 50: '#c98a2b', 20: '#d9a520', 10: '#b5485d', 5: '#6b74b8', 2: '#3f7fc1', 1: '#c9a227' };
const PRODUTOS: Array<[string, () => SVGElement]> = [
  ['Bola', () => svg('g', {}, svg('circle', { r: 72, fill: '#fff', stroke: '#14182b', 'stroke-width': 6 }), svg('path', { d: 'M0 -26L25 -8L15 21H-15L-25 -8Z', fill: '#14182b' }), svg('path', { d: 'M0 -26V-70M25 -8L67 -22M15 21L42 58M-15 21L-42 58M-25 -8L-67 -22', stroke: '#14182b', 'stroke-width': 6 }))],
  ['Camiseta', () => svg('path', { d: 'M-30 -70Q0 -48 30 -70L84 -42L66 -4L44 -14V72H-44V-14L-66 -4L-84 -42Z', fill: '#1c7ed6', stroke: '#14182b', 'stroke-width': 6, 'stroke-linejoin': 'round' })],
  ['Mochila', () => svg('g', {}, svg('path', { d: 'M-24 -62Q-24 -88 0 -88T24 -62', fill: 'none', stroke: '#14182b', 'stroke-width': 9 }), svg('rect', { x: -58, y: -64, width: 116, height: 138, rx: 34, fill: '#e8590c', stroke: '#14182b', 'stroke-width': 6 }), svg('rect', { x: -40, y: 6, width: 80, height: 50, rx: 10, fill: '#ffa94d', stroke: '#14182b', 'stroke-width': 5 }), svg('path', { d: 'M-40 24H40', stroke: '#14182b', 'stroke-width': 4 }))],
  ['Livro', () => svg('g', {}, svg('rect', { x: -54, y: -74, width: 108, height: 148, rx: 6, fill: '#2f9e44', stroke: '#14182b', 'stroke-width': 6 }), svg('path', { d: 'M-38 -74V74', stroke: '#14182b', 'stroke-width': 5 }), svg('rect', { x: -20, y: -46, width: 58, height: 34, fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }))],
  ['Fone', () => svg('g', {}, svg('path', { d: 'M-60 20V-4A60 60 0 0 1 60 -4V20', fill: 'none', stroke: '#14182b', 'stroke-width': 13 }), svg('rect', { x: -80, y: 4, width: 38, height: 62, rx: 14, fill: '#7048e8', stroke: '#14182b', 'stroke-width': 6 }), svg('rect', { x: 42, y: 4, width: 38, height: 62, rx: 14, fill: '#7048e8', stroke: '#14182b', 'stroke-width': 6 }))],
];
montarJogo({
  pagina: 'jogo-caixa.html',
  comoJogar: ['Veja o preço e a placa de desconto ou de aumento.', 'Calcule o valor final e toque nas notas até formar exatamente esse total.', 'Toque em uma nota do balcão para devolver. Depois, toque em Pagar.'],
  niveis: ['Descontos de 10%, 20%, 25% e 50%.', 'Descontos e acréscimos, de 5% a 40%.', 'Duas mudanças seguidas: a segunda vale sobre o novo preço.'],
  tempo: [35, 45, 70],
  rodadas: 6,
  roteiro: {
    objetivo: 'Calcular acréscimos e descontos com cálculo mental e perceber que porcentagens seguidas não se somam.',
    perguntas: ['Como achar 5% depois de saber 10%?', 'Pagar 80% do preço é o mesmo que ter 20% de desconto?', 'Um aumento de 10% e depois um desconto de 10% voltam ao mesmo preço?', 'Comprar parcelado com acréscimo compensa?'],
    atividade: 'Com folhetos de supermercado, cada grupo cria três ofertas e troca com outro, que calcula o preço final e escolhe como pagar com o menor número de notas. Aproveite para conversar sobre promoções enganosas e consumo consciente. As notas do jogo são desenhos simples, sem valor.',
  },
  criar(c) {
    const cena = tela('Balcão de uma loja com um produto e o dinheiro do cliente', '#fff7e6');
    const vitrine = svg('g');
    const balcao = svg('g');
    cena.append(svg('rect', { x: -1000, y: 330, width: 3000, height: 900, fill: '#d9b48a' }), svg('rect', { x: -1000, y: 330, width: 3000, height: 14, fill: '#a9713d' }), vitrine, balcao);
    const total = el('p', { class: 'missao', role: 'status' });
    const notas = el('div', { class: 'notas' }, ...NOTAS.map((v) => { const b = botao(String(v), () => { if (!c.valendo() || pago.length >= 12) return; c.som('toque'); pago.push(v); pintar(); }); b.setAttribute('aria-label', `Pôr ${v} ${v > 1 ? 'reais' : 'real'}`); b.style.setProperty('--nota', CORES[v]); return b; }));
    const pagar = botao('Pagar', fechar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Pague o valor final exato'), notas, total, botao('Tirar tudo', () => { if (c.valendo()) { pago = []; pintar(); } }, 'claro'), pagar);
    let q = compra(0, Math.random);
    let pago: number[] = [];
    let produto = 0;
    const soma = () => pago.reduce((a, b) => a + b, 0);
    function nota(v: number, x: number, y: number, i: number) {
      const g = svg('g', { transform: `translate(${x} ${y})` }, ...(v === 1 ? [svg('circle', { r: 36, fill: CORES[v], stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { r: 26, fill: '#e3e6ea', stroke: '#8a6d1f', 'stroke-width': 2 }), texto(0, 12, '1', 36, { fill: '#14182b' })] : [svg('rect', { x: -64, y: -34, width: 128, height: 68, rx: 6, fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }), svg('rect', { x: -56, y: -26, width: 112, height: 52, rx: 3, fill: CORES[v], opacity: 0.35 }), texto(0, 14, String(v), 40, { fill: '#14182b' })]));
      return tocavel(g, `Devolver ${v} ${v > 1 ? 'reais' : 'real'}`, () => { if (!c.valendo()) return; pago.splice(i, 1); pintar(); });
    }
    function pintar(final = false) {
      vitrine.replaceChildren(svg('g', { transform: 'translate(190 232) scale(1.22)' }, PRODUTOS[produto][1]()), svg('path', { d: 'M350 60H930V166H350L312 113Z', fill: '#fff', stroke: '#495057', 'stroke-width': 5, 'stroke-linejoin': 'round' }), svg('circle', { cx: 346, cy: 113, r: 9, fill: '#495057' }), texto(640, 134, `${PRODUTOS[produto][0]}: R$ ${q.preco}`, 54, { fill: '#14182b' }),
        ...q.mudancas.map((m, i) => { const l = q.mudancas.length > 1 ? 284 : 440; const x = 640 + (q.mudancas.length > 1 ? (i - 0.5) * 300 : 0); return svg('g', {}, svg('rect', { x: x - l / 2, y: 190, width: l, height: 108, rx: 14, fill: m < 0 ? '#2b8a3e' : '#a51111' }), texto(x, 240, `${m < 0 ? '−' : '+'}${Math.abs(m)}%`, 52, { fill: '#fff' }), texto(x, 280, `${i ? 'depois, ' : ''}${m < 0 ? 'desconto' : 'acréscimo'}`, 28, { fill: '#fff' })); }));
      const ordem = pago.map((v, i) => ({ v, i }));
      balcao.replaceChildren(...(pago.length ? ordem.map(({ v, i }, k) => nota(v, 104 + (k % 6) * 158, 410 + Math.floor(k / 6) * 88, i)) : [texto(500, 450, 'As notas aparecem aqui.', 34, { fill: '#5c3d1c' })]), ...(final ? [texto(500, 580, `Valor certo: R$ ${q.final}`, 40, { fill: '#14532d' })] : []));
      total.textContent = `No balcão: R$ ${soma()}`;
      pagar.disabled = !pago.length;
    }
    function fechar() {
      if (!c.valendo() || !pago.length) return;
      pintar(true);
      const s = soma();
      c.terminar(s === q.final ? 1 : 0, `${s === q.final ? '' : `Você pagou R$ ${s}, ${s > q.final ? 'a mais' : 'a menos'}. `}${q.porque}${q.mudancas.length > 1 ? ' A segunda porcentagem vale sobre o preço novo.' : ''}`);
    }
    return {
      cena,
      controles,
      nova(nivel) { q = compra(nivel, Math.random); pago = []; produto = (produto + 1 + Math.floor(Math.random() * 4)) % 5; pintar(); },
      esgotou: () => { pintar(true); return q.porque; },
    };
  },
});
