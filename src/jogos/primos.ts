/** Caça aos primos: estourar só os balões que atendem ao pedido. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { semMovimento } from '../base/efeitos';
import { montarJogo, tela, texto, tocavel } from './arena';
import { acertoDaCaca, caca } from './regras';

const CORES = ['#e8590c', '#1971c2', '#c2255c', '#2f9e44', '#7048e8', '#b35c00'];
const lugar = (i: number) => ({ x: 140 + (i % 4) * 240, y: 105 + Math.floor(i / 4) * 178 });

montarJogo({
  pagina: 'jogo-primos.html',
  comoJogar: ['Leia o que o painel pede: múltiplos, primos ou divisores.', 'Estoure só os balões que servem.', 'Cada balão errado desconta um certo. Quando achar que acabou, toque em Terminei.'],
  niveis: ['Múltiplos de um número.', 'Números primos até 60.', 'Divisores e múltiplos comuns.'],
  tempo: [30, 35, 45],
  rodadas: 6,
  roteiro: {
    objetivo: 'Reconhecer múltiplos, divisores e números primos usando critérios de divisibilidade.',
    perguntas: ['Por que o 1 não é primo?', 'Existe algum primo par além do 2? Por quê?', 'Para saber se 53 é primo, até que número preciso testar a divisão?'],
    atividade: 'Antes de estourar um balão, a equipe diz qual critério usou (soma dos algarismos, final par, final 0 ou 5). Depois, cada grupo escolhe um número composto que sobrou e escreve todos os seus divisores.',
  },
  criar(c) {
    const cena = tela('Céu com doze balões numerados', '#cfe8fb');
    cena.append(...[[150, 60, 1], [620, 40, 1.3], [880, 250, 0.9], [330, 330, 1.1]].map(([x, y, k]) => svg('path', { d: 'M-60 20a26 26 0 0 1 12-48 38 38 0 0 1 72-8 30 30 0 0 1 30 56z', fill: '#fff', opacity: 0.8, transform: `translate(${x} ${y}) scale(${k})` })));
    const camada = svg('g');
    cena.append(camada);
    const pedido = el('p', { class: 'numerao pedido' });
    const conta = el('p', { role: 'status' });
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Estoure os'), pedido, conta, botao('Terminei', fechar, 'grande'));
    let q = caca(0, Math.random);
    let baloes: SVGElement[] = [];
    let estourados = new Set<number>();
    const bons = () => q.numeros.filter(q.serve);
    const certos = () => [...estourados].filter(q.serve).length;
    const errados = () => estourados.size - certos();
    const mostrar = () => { conta.textContent = `${certos()} ${certos() === 1 ? 'certo' : 'certos'}, ${errados()} ${errados() === 1 ? 'errado' : 'errados'}.`; };
    function revelar() {
      q.numeros.forEach((n, i) => {
        if (estourados.has(n)) return;
        baloes[i].setAttribute('opacity', q.serve(n) ? '1' : '0.3');
        if (q.serve(n)) baloes[i].querySelector('ellipse')!.setAttribute('stroke', '#ffd43b');
      });
    }
    const explicar = () => {
      const erro = [...estourados].find((n) => !q.serve(n));
      const falta = bons().find((n) => !estourados.has(n));
      return `Eram ${bons().sort((a, b) => a - b).join(', ')}.${erro !== undefined ? ` O ${erro} não servia: ${q.porque(erro)}.` : ''}${falta !== undefined ? ` Faltou o ${falta}: ${q.porque(falta)}.` : ''}`;
    };
    function fechar() {
      if (!c.valendo()) return;
      revelar();
      c.terminar(acertoDaCaca(certos(), errados(), bons().length), explicar());
    }
    function estourar(i: number) {
      const n = q.numeros[i];
      if (!c.valendo() || estourados.has(n)) return;
      estourados.add(n);
      const { x, y } = lugar(i);
      const bom = q.serve(n);
      c.som(bom ? 'toque' : 'errado');
      baloes[i].replaceChildren(
        svg('path', { d: Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5; return `M${26 * Math.cos(a)} ${26 * Math.sin(a)}L${58 * Math.cos(a)} ${58 * Math.sin(a)}`; }).join(''), stroke: bom ? '#2b8a3e' : '#c92a2a', 'stroke-width': 8, 'stroke-linecap': 'round' }),
        texto(0, 14, bom ? '✔' : '✘', 42, { fill: bom ? '#2b8a3e' : '#c92a2a' }));
      baloes[i].setAttribute('transform', `translate(${x} ${y})`);
      baloes[i].setAttribute('aria-label', `${n}: ${q.porque(n)}`);
      mostrar();
      if (certos() === bons().length) fechar();
    }
    return {
      cena,
      controles,
      nova(nivel) {
        q = caca(nivel, Math.random);
        estourados = new Set();
        pedido.textContent = q.pedido;
        baloes = q.numeros.map((n, i) => tocavel(svg('g', { transform: `translate(${lugar(i).x} ${lugar(i).y})` },
          svg('path', { d: 'M0 74q-14 26 4 46', fill: 'none', stroke: '#495057', 'stroke-width': 3 }), svg('path', { d: 'M-11 76L0 62l11 14z', fill: CORES[i % 6] }),
          svg('ellipse', { rx: 62, ry: 70, fill: CORES[i % 6], stroke: '#fff', 'stroke-width': 5 }), svg('ellipse', { cx: -24, cy: -30, rx: 12, ry: 18, fill: '#fff', opacity: 0.45, transform: 'rotate(25 -24 -30)' }),
          texto(0, 17, String(n), 48, { fill: '#fff' })), String(n), () => estourar(i)));
        camada.replaceChildren(...baloes);
        mostrar();
      },
      quadro(_, agora) {
        if (semMovimento()) return;
        baloes.forEach((b, i) => { if (!estourados.has(q.numeros[i])) b.setAttribute('transform', `translate(${lugar(i).x + 6 * Math.sin(agora / 900 + i)} ${(lugar(i).y + 9 * Math.sin(agora / 700 + i * 1.7)).toFixed(1)})`); });
      },
      esgotou: () => { revelar(); return [acertoDaCaca(certos(), errados(), bons().length), explicar()]; },
    };
  },
});
