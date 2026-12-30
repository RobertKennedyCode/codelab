/** Acende a cidade: girar as peças de fio até fechar o circuito. */
import { el, svg } from '../base/dom';
import { montarJogo, tela, tocavel } from './arena';
import { acendeu, circuito, rodar, seguir, type Placa } from './regras4';

const FIOS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
montarJogo({
  pagina: 'jogo-circuito.html',
  comoJogar: ['Toque em uma peça para girar o fio um quarto de volta. A pilha não gira.', 'O fio precisa sair de um lado da pilha, passar por todas as lâmpadas e voltar pelo outro lado.', 'O trecho já ligado à pilha fica azul. Nem toda peça é usada.'],
  niveis: ['Placa pequena, com 1 lâmpada.', 'Placa média, com 2 lâmpadas.', 'Placa grande, com 3 lâmpadas.'],
  tempo: [60, 90, 120],
  rodadas: 4,
  roteiro: {
    objetivo: 'Reconhecer que a corrente só circula em um caminho fechado e identificar pilha, fios e lâmpadas em série.',
    perguntas: ['O que acontece se um fio se solta?', 'Em série, se uma lâmpada queima, as outras acendem?', 'As lâmpadas da sua casa estão em série? Como você sabe?', 'O que faz o interruptor?'],
    atividade: 'Com uma pilha, fios e uma lâmpada pequena (ou LED com resistor), cada grupo monta um circuito fechado e desenha o esquema. Depois acrescenta outra lâmpada em série e observa o brilho. Use só pilhas: nunca a tomada. Compare com a instalação de casa, em que cada lâmpada tem o seu próprio caminho.',
  },
  criar(c) {
    const cena = tela('Placa com peças de fio que giram', '#e3ecf7');
    const mesa = svg('g');
    cena.append(mesa);
    const aviso = el('p', { class: 'missao', role: 'status' });
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Feche o circuito'), aviso, el('p', {}, 'Toque nas peças para girar.'));
    let certa: Placa;
    let q: Placa;
    let foco = -1;
    function pintar(aceso = false) {
      const { casas, fechou } = seguir(q);
      const T = Math.min(560 / q.linhas, 960 / q.colunas);
      const [x0, y0] = [500 - (q.colunas * T) / 2, 300 - (q.linhas * T) / 2];
      const k = T / 100;
      const nos = q.pecas.map((p, i) => {
        const on = casas.includes(i);
        const cor = aceso && on ? '#f08c00' : on ? '#1c7ed6' : '#868e96';
        const [a, b] = p.lados.map((l) => FIOS[l]);
        const g = svg('g', { transform: `translate(${x0 + ((i % q.colunas) + 0.5) * T} ${y0 + (Math.floor(i / q.colunas) + 0.5) * T}) scale(${k})` }, svg('rect', { x: -48, y: -48, width: 96, height: 96, rx: 10, fill: p.tipo === 'pilha' ? '#fff3bf' : '#fff', stroke: '#adb5bd', 'stroke-width': 3 }), svg('path', { d: `M${a[0] * 48} ${a[1] * 48}Q0 0 ${b[0] * 48} ${b[1] * 48}`, fill: 'none', stroke: cor, 'stroke-width': 13 }));
        const deitado = p.lados.includes(1) && p.lados.includes(3);
        if (p.tipo === 'pilha') g.append(svg('g', { transform: deitado ? '' : 'rotate(90)' }, svg('rect', { x: -36, y: -22, width: 62, height: 44, rx: 6, fill: '#343a40', stroke: '#14182b', 'stroke-width': 3 }), svg('rect', { x: 26, y: -11, width: 10, height: 22, rx: 3, fill: '#d9a066', stroke: '#14182b', 'stroke-width': 3 }), svg('path', { d: 'M8 0H22M15 -7V7M-28 0H-14', stroke: '#fff', 'stroke-width': 4 })));
        if (p.tipo === 'lampada') g.append(...(aceso ? [svg('circle', { r: 45, fill: '#ffe066', opacity: 0.65 })] : []), svg('circle', { r: 27, fill: aceso ? '#ffd43b' : '#f1f3f5', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-12 8L-6 -9L0 8L6 -9L12 8', fill: 'none', stroke: aceso ? '#c92a2a' : '#495057', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
        if (p.tipo === 'pilha') return g;
        const reta = (p.lados[1] - p.lados[0]) % 2 === 0;
        return tocavel(g, `Linha ${Math.floor(i / q.colunas) + 1}, coluna ${(i % q.colunas) + 1}: ${p.tipo === 'lampada' ? 'lâmpada' : reta ? 'fio reto' : 'curva'}, liga ${p.lados.map((l) => ['cima', 'direita', 'baixo', 'esquerda'][l]).join(' e ')}${on ? ', ligado à pilha' : ''}`, () => {
          if (!c.valendo()) return;
          q = { ...q, pecas: q.pecas.map((x, j) => (j === i ? rodar(x) : x)) };
          foco = i;
          c.som('toque');
          const ok = acendeu(q);
          pintar(ok);
          if (ok) c.terminar(1, `${q.lampadas === 1 ? 'A lâmpada acendeu' : `As ${q.lampadas} lâmpadas acenderam`}: o caminho está fechado.${q.lampadas > 1 ? ' Elas estão em série: a mesma corrente passa por todas. Se uma queimar, todas apagam.' : ' Se um fio se soltar, a corrente para.'}`);
        });
      });
      mesa.replaceChildren(...nos);
      // Quem joga pelo teclado continua na mesma peça.
      if (foco >= 0 && document.activeElement === document.body) (nos[foco] as SVGElement).focus();
      const n = casas.filter((i) => q.pecas[i].tipo === 'lampada').length;
      aviso.textContent = fechou && !aceso ? `Fechou, mas só com ${n} de ${q.lampadas} lâmpadas.` : `Ligadas à pilha: ${n} de ${q.lampadas} ${q.lampadas > 1 ? 'lâmpadas' : 'lâmpada'}.`;
    }
    return {
      cena,
      controles,
      nova(nivel) { ({ certa, placa: q } = circuito(nivel, Math.random)); foco = -1; pintar(); },
      esgotou: () => { q = certa; pintar(true); return 'Veja na placa um caminho que fecha: ele sai da pilha, passa pelas lâmpadas e volta.'; },
    };
  },
});
