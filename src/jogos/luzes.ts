/** Show de luzes: misturar vermelho, verde e azul para dar a cor pedida. */
import { botao, escolha } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { emRgb, igualLuz, nomeDaCor, respondeShow, show, visto, type Luz } from './regras4';

const PURAS: Luz[] = [[2, 0, 0], [0, 2, 0], [0, 0, 2]];
montarJogo({
  pagina: 'jogo-luzes.html',
  comoJogar: ['O palco tem três holofotes: vermelho, verde e azul.', 'Escolha a força de cada um para o palco, ou a camiseta, ficar da cor pedida.', 'Toque em Acender. São dois testes por rodada.'],
  niveis: ['Holofotes ligados ou desligados.', 'A camiseta colorida só devolve parte da luz.', 'Agora há meia força: surgem laranja, violeta e outras cores.'],
  tempo: [30, 40, 45],
  rodadas: 7,
  roteiro: {
    objetivo: 'Reconhecer a composição de cores a partir das três luzes primárias e relacionar a cor de um objeto com a luz que o ilumina.',
    perguntas: ['Vermelho com verde dá amarelo. Isso vale para tinta também?', 'Que cor tem uma camiseta verde sob luz só vermelha?', 'Como a tela do celular faz branco?', 'Por que uma roupa parece de outra cor na loja?'],
    atividade: 'Com três lanternas e celofane vermelho, verde e azul, a turma mistura luzes em uma parede branca e registra as combinações. Depois ilumina objetos coloridos com uma luz de cada vez e explica o que viu. Quem tem daltonismo pode jogar pelo nome das cores, que aparece escrito. As cores da tela são aproximadas.',
  },
  criar(c) {
    const cena = tela('Palco com três holofotes', '#0d1020');
    const feixes = svg('g');
    const alvo = svg('g');
    cena.append(feixes, alvo);
    const pedido = el('p', { class: 'numerao pedido' });
    const aviso = el('p', { role: 'status' });
    const luzes = el('div', { class: 'holofotes' });
    const controles = el('div', { class: 'jogo-controles' }, pedido, luzes, botao('Acender', acender, 'grande'), aviso);
    let q = show(0, Math.random);
    let nivel = 0;
    let luz: Luz = [0, 0, 0];
    let acesa: Luz = [0, 0, 0];
    let testes = 0;
    let grupo = 0;
    const camiseta = (cor: string) => svg('path', { d: 'M-46 -108Q0 -74 46 -108L130 -64L102 -6L68 -22V112H-68V-22L-102 -6L-130 -64Z', fill: cor, stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' });
    function pintar() {
      const cor = visto(acesa, q.objeto);
      feixes.replaceChildren(...[220, 500, 780].flatMap((x, i) => [
        ...(acesa[i] ? [svg('path', { d: `M${x - 24} 96L300 470H700L${x + 24} 96Z`, fill: emRgb(PURAS[i]), opacity: acesa[i] === 2 ? 0.34 : 0.17, style: 'mix-blend-mode:screen' })] : []),
        svg('g', { transform: `translate(${x} 60) rotate(${(500 - x) * -0.09})` }, svg('rect', { x: -46, y: -42, width: 92, height: 70, rx: 12, fill: '#495057', stroke: '#adb5bd', 'stroke-width': 4 }), svg('rect', { x: -38, y: 26, width: 76, height: 14, rx: 4, fill: acesa[i] ? emRgb(PURAS[i]) : '#343a40' }), svg('path', { d: 'M-24 -8H24M-24 8H24', stroke: '#868e96', 'stroke-width': 5, 'stroke-linecap': 'round' })), texto(x, 142, ['vermelho', 'verde', 'azul'][i], 30, { fill: '#fff', stroke: '#0d1020', 'stroke-width': 7, 'paint-order': 'stroke' }),
      ]), svg('ellipse', { cx: 500, cy: 470, rx: 310, ry: 96, fill: nivel === 1 ? emRgb(acesa) : emRgb(cor), stroke: '#868e96', 'stroke-width': 5 }), ...(nivel === 1 ? [svg('g', { transform: 'translate(500 366)' }, camiseta(emRgb(cor)))] : []), ...(testes || acesa.some(Boolean) ? [svg('rect', { x: 340, y: 548, width: 320, height: 46, rx: 10, fill: '#fff' }), texto(500, 582, nivel === 1 ? `camiseta: ${nomeDaCor(cor)}` : nomeDaCor(cor), 30, { fill: '#14182b' })] : []));
      alvo.replaceChildren(svg('rect', { x: 836, y: 214, width: 146, height: 172, rx: 12, fill: '#fff' }), svg('rect', { x: 850, y: 228, width: 118, height: 104, rx: 8, fill: emRgb(q.alvo), stroke: '#495057', 'stroke-width': 3 }), texto(909, 368, 'pedido', 28, { fill: '#14182b' }), ...(nivel === 1 ? [svg('rect', { x: 18, y: 214, width: 146, height: 172, rx: 12, fill: '#fff' }), svg('g', { transform: 'translate(91 284) scale(.42)' }, (() => { const k = camiseta(emRgb(q.objeto)); k.setAttribute('stroke', '#495057'); return k; })()), texto(91, 368, 'na luz do dia', 21, { fill: '#14182b' })] : []));
      cena.setAttribute('aria-label', `Palco. Acesas: ${['vermelho', 'verde', 'azul'].map((n, i) => `${n} ${['apagado', 'meia força', 'toda a força'][acesa[i]]}`).join(', ')}. Resultado: ${nomeDaCor(cor)}.`);
    }
    const receita = (l: Luz) => l.map((v, i) => (v ? `${['vermelho', 'verde', 'azul'][i]}${v === 1 ? ' (metade)' : ''}` : '')).filter(Boolean).join(' + ');
    /** Uma resposta que serve; com a camiseta, pode haver outras. */
    function certa(): Luz { for (let k = 1; k < 27; k++) { const l: Luz = [k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9)]; if (respondeShow(q, l) && (nivel === 2 || l.every((v) => v !== 1))) return l; } return q.alvo; }
    const porque = () => (nivel === 1 ? `A camiseta devolve só ${receita(q.objeto)}. ${q.alvo.some(Boolean) ? `Com ${receita(certa())}, ela parece ${nomeDaCor(q.alvo).replace(/o$/, 'a')}` : `Com ${receita(certa())}, ela não tem o que devolver e parece preta`}.` : `${receita(q.alvo).replace(/^./, (l) => l.toUpperCase())} dá ${nomeDaCor(q.alvo)}.`);
    function acender() {
      if (!c.valendo()) return;
      acesa = [...luz];
      testes++;
      pintar();
      if (respondeShow(q, luz)) return c.terminar(testes === 1 ? 1 : 0.5, porque());
      const saiu = nomeDaCor(visto(luz, q.objeto));
      const escuro = !luz.some(Boolean) && igualLuz(q.alvo, [0, 0, 0]);
      if (testes === 2) return c.terminar(0, `Saiu ${saiu}. ${porque()}`);
      c.som('errado');
      aviso.textContent = escuro ? 'Com tudo apagado, nada se vê. Acenda ao menos uma luz. Resta 1 teste.' : `Saiu ${saiu}. Resta 1 teste.`;
    }
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        q = show(n, Math.random, q.texto);
        luz = [0, 0, 0];
        acesa = [0, 0, 0];
        testes = 0;
        luzes.replaceChildren(...['Vermelho', 'Verde', 'Azul'].map((nome, i) => { const e = escolha(nome, `holofote luz${grupo++}`, (n === 2 ? [['0', 'Não'], ['1', 'Metade'], ['2', 'Toda']] : [['0', 'Não'], ['2', 'Sim']]) as Array<[string, string]>, (v) => { luz[i] = Number(v) as 0; }); e.marcar('0'); e.grupo.style.borderColor = ['#e03131', '#2f9e44', '#1c7ed6'][i]; return e.grupo; }));
        pedido.textContent = q.texto;
        aviso.textContent = '';
        pintar();
      },
      esgotou: () => { acesa = certa(); pintar(); return porque(); },
    };
  },
});
