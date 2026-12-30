/** Monstrinhos: escolher o casal que dá a proporção de filhotes pedida. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto, tocavel } from './arena';
import { chance, cruzamento, fracaoDe, genes, type Monstro, type Desejo } from './regras2';

const POR = { 0.75: '3 em cada 4 filhotes', 0.5: 'Metade dos filhotes', 0.25: '1 em cada 4 filhotes' } as Record<number, string>;
const quanto = (v: number) => POR[v] ?? `${fracaoDe(v).replace('/', ' em cada ')} filhotes`;
const descrever = (p: Desejo) => `${p.cor === 'roxo' ? 'roxos' : 'verdes'}${p.chifre ? ` ${p.chifre} chifres` : ''}`;

/** Monstrinho original; `k` é o tamanho. */
function monstro(verde: boolean, chifres: boolean, k = 1) {
  const [cor, escura] = verde ? ['#69db7c', '#2b8a3e'] : ['#b197fc', '#5f3dc4'];
  return svg('g', { transform: `scale(${k})` },
    ...(chifres ? [svg('path', { d: 'M-26 -40Q-46 -56 -40 -78Q-22 -66 -12 -48ZM26 -40Q46 -56 40 -78Q22 -66 12 -48Z', fill: '#ffe8cc', stroke: '#14182b', 'stroke-width': 4, 'stroke-linejoin': 'round' })] : []),
    svg('path', { d: 'M-46 44Q-58 -52 0 -54Q58 -52 46 44Q36 34 26 44Q14 56 2 44Q-12 34 -22 44Q-34 54 -46 44Z', fill: cor, stroke: '#14182b', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
    svg('circle', { cx: -17, cy: -14, r: 14, fill: '#fff', stroke: '#14182b', 'stroke-width': 3 }), svg('circle', { cx: 17, cy: -14, r: 14, fill: '#fff', stroke: '#14182b', 'stroke-width': 3 }), svg('circle', { cx: -14, cy: -12, r: 6, fill: '#14182b' }), svg('circle', { cx: 14, cy: -12, r: 6, fill: '#14182b' }),
    svg('path', { d: 'M-16 14Q0 30 16 14Z', fill: '#7f1d1d', stroke: '#14182b', 'stroke-width': 3, 'stroke-linejoin': 'round' }), svg('circle', { cx: -33, cy: 10, r: 5, fill: escura, opacity: 0.5 }), svg('circle', { cx: 34, cy: 6, r: 4, fill: escura, opacity: 0.5 }));
}

montarJogo({
  pagina: 'jogo-monstrinhos.html',
  comoJogar: ['Leia o pedido: que parte dos filhotes deve ter a característica.', 'Olhe os genes e toque em dois monstrinhos para formar o casal.', 'Toque em Cruzar e veja os 16 filhotes esperados.'],
  niveis: ['Uma característica: a cor. Verde (V) domina roxo (v).', 'Pedidos com verdes ou roxos e mais monstrinhos.', 'Duas características: cor e chifres (C domina c).'],
  tempo: [40, 45, 75],
  rodadas: 5,
  roteiro: {
    objetivo: 'Usar a separação dos alelos nos gametas para prever a proporção de descendentes.',
    perguntas: ['Dois pais verdes podem ter filhote roxo? Em que caso?', 'Que gametas um monstrinho Vv produz?', 'Se a chance é 1/4, em 4 filhotes sempre nasce exatamente 1?', 'Por que as duas características podem ser calculadas separadas?'],
    atividade: 'Antes de cruzar, a equipe monta o quadro de Punnett no caderno e mostra o cálculo. Depois, cada dupla sorteia dois genótipos com moedas, faz 16 cruzamentos e compara o resultado sorteado com o esperado. Os filhotes da tela são a proporção esperada, não um sorteio. Os monstrinhos são inventados.',
  },
  criar(c) {
    const cena = tela('Monstrinhos com os genes escritos embaixo', '#fff4e6');
    const camada = svg('g');
    cena.append(svg('rect', { x: -1000, y: 262, width: 3000, height: 900, fill: '#ffe3c2' }), camada);
    const pedido = el('p', { class: 'numerao pedido' });
    const casal = el('p', { role: 'status' });
    const cruzar = botao('Cruzar', responder, 'grande');
    const legenda = el('p');
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Pedido'), pedido, casal, cruzar, legenda);
    let q = cruzamento(0, Math.random);
    let dois = false;
    let escolhidos: number[] = [];
    let nos: SVGElement[] = [];
    const filhotes = svg('g');
    const nomes = (m: Monstro) => genes(m, dois);
    function pintar() {
      nos.forEach((n, i) => {
        const on = escolhidos.includes(i);
        n.querySelector('.fundo')!.setAttribute('fill', on ? '#fff3bf' : '#ffffff');
        n.querySelector('.fundo')!.setAttribute('stroke', on ? '#e8590c' : '#adb5bd');
        n.setAttribute('aria-pressed', String(on));
      });
      casal.textContent = escolhidos.length === 2 ? `Casal: ${escolhidos.map((i) => nomes(q.monstros[i])).join(' × ')}` : escolhidos.length ? 'Escolha mais um.' : 'Escolha dois monstrinhos.';
      cruzar.disabled = escolhidos.length !== 2;
    }
    /** Dezesseis filhotes na proporção esperada, com os pedidos em destaque. */
    function mostrarFilhotes(a: Monstro, b: Monstro) {
      const lista: Array<{ verde: boolean; chifre: boolean }> = [];
      for (const verde of [true, false]) for (const chifre of dois ? [true, false] : [false]) {
        const n = Math.round(16 * chance(a, b, { cor: verde ? 'verde' : 'roxo', chifre: dois ? (chifre ? 'com' : 'sem') : null }));
        for (let i = 0; i < n; i++) lista.push({ verde, chifre });
      }
      filhotes.replaceChildren(texto(500, 312, 'De cada 16 filhotes, em média:', 28), ...lista.map((f, i) => {
        const serve = f.verde === (q.pedido.cor === 'verde') && (q.pedido.chifre === null || f.chifre === (q.pedido.chifre === 'com'));
        const g = svg('g', { transform: `translate(${108 + (i % 8) * 112} ${390 + Math.floor(i / 8) * 122})` }, ...(serve ? [svg('rect', { x: -50, y: -54, width: 100, height: 104, rx: 14, fill: '#fff3bf', stroke: '#e8590c', 'stroke-width': 4 })] : []), monstro(f.verde, f.chifre, 0.62));
        return g;
      }));
    }
    const explicar = (a: Monstro, b: Monstro) => {
      const v = chance(a, b, q.pedido);
      const contaCor = chance(a, b, { cor: q.pedido.cor, chifre: null });
      return `${nomes(a)} × ${nomes(b)} dá ${v === 0 ? 'nenhum' : v === 1 ? 'todos' : fracaoDe(v)} ${descrever(q.pedido)}${dois && v > 0 && v < 1 ? `: ${fracaoDe(contaCor)} pela cor vezes ${fracaoDe(v / contaCor)} pelos chifres` : ''}.`;
    };
    const certo = () => { for (let i = 0; i < q.monstros.length; i++) for (let j = i + 1; j < q.monstros.length; j++) if (chance(q.monstros[i], q.monstros[j], q.pedido) === q.meta) return [i, j]; return [0, 1]; };
    function solucao() {
      const [i, j] = certo();
      return `Um casal que servia: ${explicar(q.monstros[i], q.monstros[j])}`;
    }
    function responder() {
      if (!c.valendo() || escolhidos.length !== 2) return;
      const [a, b] = escolhidos.map((i) => q.monstros[i]);
      mostrarFilhotes(a, b);
      const ok = chance(a, b, q.pedido) === q.meta;
      c.terminar(ok ? 1 : 0, ok ? explicar(a, b) : `${explicar(a, b)} O pedido era ${fracaoDe(q.meta)}. ${solucao()}`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        q = cruzamento(nivel, Math.random);
        dois = nivel === 2;
        escolhidos = [];
        filhotes.replaceChildren(texto(500, 440, 'Os filhotes aparecem aqui.', 32, { fill: '#8a5a2b' }));
        const passo = 1000 / q.monstros.length;
        nos = q.monstros.map((m, i) => tocavel(svg('g', { transform: `translate(${passo * (i + 0.5)} 118)` }, svg('rect', { class: 'fundo', x: -passo / 2 + 10, y: -104, width: passo - 20, height: 236, rx: 18, 'stroke-width': 5 }), monstro(m.cor > 0, dois && m.chifre > 0, 1.08), texto(0, 108, nomes(m), 42)), `Monstrinho ${m.cor > 0 ? 'verde' : 'roxo'}, genes ${nomes(m)}`, () => {
          if (!c.valendo()) return;
          c.som('toque');
          escolhidos = escolhidos.includes(i) ? escolhidos.filter((k) => k !== i) : [...escolhidos, i].slice(-2);
          pintar();
        }));
        camada.replaceChildren(...nos, filhotes);
        pedido.textContent = `${quanto(q.meta)}: ${descrever(q.pedido)}`;
        legenda.textContent = dois ? 'V: verde. v: roxo. C: com chifres. c: sem chifres.' : 'V: verde (dominante). v: roxo (recessivo).';
        pintar();
      },
      esgotou: () => { const [i, j] = certo(); mostrarFilhotes(q.monstros[i], q.monstros[j]); return solucao(); },
    };
  },
});
