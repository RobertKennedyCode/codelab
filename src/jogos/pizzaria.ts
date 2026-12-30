/** Pizzaria das frações: separar na caixa a fração que o cliente pediu. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { avatar, NOMES } from '../fracoes/amigos';
import { montarJogo, tela, texto, tocavel } from './arena';
import { pedidos, type Fracao, type Pedido } from './regras';

const RODADAS = 6;
const [CX, CY, R] = [640, 310, 235];
const escrita = ([n, d]: Fracao) => `${n}/${d}`;

function fatia(i: number, total: number) {
  const passo = (2 * Math.PI) / total;
  const [a, b] = [i * passo - Math.PI / 2, (i + 1) * passo - Math.PI / 2];
  const setor = (r: number, cor: string) => svg('path', { d: `M0 0 L${r * Math.cos(a)} ${r * Math.sin(a)} A${r} ${r} 0 0 1 ${r * Math.cos(b)} ${r * Math.sin(b)} Z`, fill: cor });
  const m = (a + b) / 2;
  const em = (r: number, desvio: number) => ({ cx: r * Math.cos(m + desvio * passo), cy: r * Math.sin(m + desvio * passo) });
  const g = svg('g', { class: 'fatia' }, setor(R, '#c9803a'), setor(R - 20, '#ffd45e'),
    ...(total <= 12 ? [svg('circle', { ...em(R * 0.72, -0.16), r: 19, fill: '#c0392b' }), svg('circle', { ...em(R * 0.5, 0.12), r: 13, fill: '#c0392b' })] : [svg('circle', { ...em(i % 2 ? R * 0.76 : R * 0.6, 0), r: 13, fill: '#c0392b' })]),
    svg('circle', { ...em(R * 0.83, 0.25), r: 5, fill: '#2f7d32' }),
    svg('path', { d: `M0 0 L${R * Math.cos(a)} ${R * Math.sin(a)} A${R} ${R} 0 0 1 ${R * Math.cos(b)} ${R * Math.sin(b)} Z`, fill: 'none', stroke: '#fff6e0', 'stroke-width': 4, 'stroke-linejoin': 'round', class: 'corte' }));
  return { g, m };
}

montarJogo({
  pagina: 'jogo-pizzaria.html',
  comoJogar: ['Leia o pedido do cliente.', 'Conte em quantas fatias a pizza está cortada.', 'Toque nas fatias que formam o pedido e depois em Entregar.'],
  niveis: ['Uma fração simples da pizza.', 'Frações equivalentes: o denominador não é o número de fatias.', 'Dois pedidos na mesma caixa: somar frações.'],
  tempo: [40, 45, 60],
  rodadas: RODADAS,
  roteiro: {
    objetivo: 'Encontrar frações equivalentes e somar frações usando as fatias como denominador comum.',
    perguntas: ['A pizza tem 12 fatias. Quantas são 2/3 dela? Como você pensou?', 'Por que 3/4 pode ser 6 fatias em uma pizza e 9 fatias em outra?', 'Para somar 1/2 e 1/3, por que ajuda cortar em 12 fatias?'],
    atividade: 'Uma equipe joga e a outra confere no caderno, escrevendo a fração equivalente com o número de fatias no denominador. Depois, cada grupo cria um pedido que não dá para entregar com 8 fatias e explica o motivo.',
  },
  criar(c) {
    const cena = tela('Balcão da pizzaria com uma pizza fatiada', '#fdebd0');
    const cliente = svg('g');
    const pizza = svg('g', { transform: `translate(${CX} ${CY})` });
    cena.append(
      svg('rect', { x: -1000, y: 470, width: 3000, height: 900, fill: '#a8683a' }), svg('rect', { x: -1000, y: 470, width: 3000, height: 12, fill: '#8a5230' }),
      ...Array.from({ length: 10 }, (_, i) => svg('rect', { x: i * 100, y: 0, width: 100, height: 40, fill: i % 2 ? '#fff' : '#d64545' })),
      svg('circle', { cx: CX, cy: CY, r: R + 34, fill: '#d9b48a', stroke: '#a87a4c', 'stroke-width': 5 }), cliente, pizza);
    const conta = el('p', { class: 'missao', role: 'status' });
    const pedidoTexto = el('p', { class: 'numerao' });
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Pedido'), pedidoTexto, conta, botao('Entregar', entregar, 'grande'), botao('Devolver as fatias', () => { if (c.valendo()) { postas.clear(); pintar(); } }, 'claro'));
    let fila: Pedido[] = [];
    let p: Pedido;
    let quem = 0;
    let fatias: ReturnType<typeof fatia>[] = [];
    const postas = new Set<number>();

    function mostrarCliente(feliz: boolean | null) {
      const a = avatar(quem, feliz !== false);
      for (const [k, v] of Object.entries({ x: 50, y: 235, width: 250, height: 250 })) a.setAttribute(k, String(v));
      const fala = feliz === null ? `Quero ${p.partes.map(escrita).join(' + ')}` : feliz ? 'Obrigado!' : 'Não foi isso…';
      cliente.replaceChildren(a, svg('path', { d: 'M40 70 H330 Q350 70 350 90 V175 Q350 195 330 195 H215 L180 232 L172 195 H40 Q20 195 20 175 V90 Q20 70 40 70 Z', fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }), texto(185, 148, fala, fala.length > 13 ? 36 : 44), texto(175, 530, NOMES[quem], 40, { fill: '#fff' }));
    }
    function pintar() {
      fatias.forEach(({ g, m }, i) => {
        const posta = postas.has(i);
        g.setAttribute('transform', posta ? `translate(${24 * Math.cos(m)} ${24 * Math.sin(m)})` : '');
        g.setAttribute('aria-pressed', String(posta));
        g.querySelector('.corte')!.setAttribute('stroke', posta ? '#146c2e' : '#fff6e0');
        g.querySelector('.corte')!.setAttribute('stroke-width', posta ? '9' : '4');
      });
      conta.textContent = `${postas.size} ${postas.size === 1 ? 'fatia escolhida' : 'fatias escolhidas'}. A pizza tem ${p.fatias} fatias.`;
    }
    const explicar = () => {
      const trocas = p.partes.map(([n, d]) => `${n}/${d} = ${(n * p.fatias) / d}/${p.fatias}`);
      return p.partes.length === 1 ? `${trocas[0]}: ${p.resposta} ${p.resposta === 1 ? 'fatia' : 'fatias'}.` : `${trocas.join(' e ')}. Juntando: ${p.resposta}/${p.fatias}, ou seja, ${p.resposta} fatias.`;
    };
    function entregar() {
      if (!c.valendo()) return;
      const certo = postas.size === p.resposta;
      mostrarCliente(certo);
      c.terminar(certo ? 1 : 0, certo ? explicar() : `Você entregou ${postas.size}/${p.fatias}. O pedido era ${explicar()}`);
    }
    return {
      cena,
      controles,
      nova(nivel, rodada) {
        if (!fila.length || rodada === 0) fila = pedidos(nivel, RODADAS * 2, Math.random);
        p = fila[rodada % fila.length];
        quem = rodada % 4;
        postas.clear();
        fatias = Array.from({ length: p.fatias }, (_, i) => {
          const f = fatia(i, p.fatias);
          tocavel(f.g, `Fatia ${i + 1}`, () => {
            if (!c.valendo()) return;
            c.som('toque');
            if (!postas.delete(i)) postas.add(i);
            pintar();
          });
          return f;
        });
        pizza.replaceChildren(...fatias.map((f) => f.g));
        pedidoTexto.textContent = p.partes.map(escrita).join(' + ');
        mostrarCliente(null);
        pintar();
      },
      esgotou: () => { mostrarCliente(false); return explicar(); },
    };
  },
});
