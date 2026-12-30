/** Estrelas da função: o cometa segue o gráfico; a função certa passa pelas três estrelas. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { avaliarFuncao, ceu, CEU, num, pegas, VALOR_DO_TIRO, type Nivel, type Parametros } from './regras';

const U = 46;
const X = (x: number) => 500 + x * U;
const Y = (y: number) => 300 - y * U;
const ESTRELA = 'M0 -27 L7 -8 L26 -8 L11 4 L16 23 L0 11 L-16 23 L-11 4 L-26 -8 L-7 -8 Z';

montarJogo({
  pagina: 'jogo-funcoes.html',
  comoJogar: ['Veja onde estão as três estrelas.', 'Escolha os números da função e toque em Lançar.', 'O cometa segue o gráfico. São três lançamentos: acertar de primeira vale mais.'],
  niveis: ['Reta: y = ax + b, com uma prévia do gráfico.', 'Parábola: y = ax² + b.', 'Parábola deslocada: y = a(x − h)² + k.'],
  tempo: [75, 90, 120],
  rodadas: 4,
  roteiro: {
    objetivo: 'Relacionar os coeficientes de uma função com o formato e a posição do gráfico.',
    perguntas: ['O que muda no gráfico quando só o b (ou o k) aumenta?', 'Como descobrir o a da reta usando duas estrelas?', 'Na parábola, o que acontece quando o a é negativo?', 'Onde fica o ponto mais alto ou mais baixo de y = a(x − h)² + k?'],
    atividade: 'Antes de lançar, a equipe lê as coordenadas das estrelas, monta uma tabela com x e y e calcula os coeficientes no caderno. O lançamento serve para conferir a conta.',
  },
  criar(c) {
    const cena = tela('Plano cartesiano com três estrelas', '#101a3a');
    const grade = Array.from({ length: 17 }, (_, i) => `M${X(i - 8)} ${Y(6)}V${Y(-6)}`).join('') + Array.from({ length: 13 }, (_, i) => `M${X(-8)} ${Y(i - 6)}H${X(8)}`).join('');
    cena.append(svg('path', { d: grade, stroke: '#2f3f75', 'stroke-width': 2 }), svg('path', { d: `M${X(-8)} ${Y(0)}H${X(8)}M${X(0)} ${Y(6)}V${Y(-6)}`, stroke: '#a5b4ff', 'stroke-width': 4 }),
      ...[-8, -6, -4, -2, 2, 4, 6, 8].map((v) => texto(X(v), Y(0) + 30, num(v), 24, { fill: '#c5d0ff' })), ...[-6, -4, -2, 2, 4, 6].map((v) => texto(X(0) - 12, Y(v) + (v === 6 ? 20 : v === -6 ? -4 : 8), num(v), 24, { fill: '#c5d0ff', 'text-anchor': 'end' })));
    const rastros = svg('g');
    const previa = svg('path', { fill: 'none', stroke: '#8ce99a', 'stroke-width': 4, 'stroke-dasharray': '4 11', 'stroke-linecap': 'round' });
    const estrelas = svg('g');
    const cometa = svg('g', {}, svg('circle', { r: 20, fill: '#ffd43b', opacity: 0.35 }), svg('circle', { r: 11, fill: '#fff3bf', stroke: '#ffd43b', 'stroke-width': 4 }));
    cena.append(rastros, previa, estrelas, cometa);
    const formula = el('p', { class: 'numerao formula' });
    const aviso = el('p', { role: 'status' });
    // Os controles andam de 1 em 1; o a vale metade do que marcam.
    const [a, h, k] = [campo('Valor de a', -6, 6, '', mudar, 0.5), campo('Valor de h', -5, 5, '', mudar), campo('Valor de b', -6, 6, '', mudar)];
    const lancar = botao('Lançar', disparar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, formula, a.caixa, h.caixa, k.caixa, lancar, aviso);
    let nivel: Nivel = 0;
    let q = ceu(0, Math.random);
    let tentativas = 0;
    let voo: { p: Parametros; linha: SVGElement } | null = null;
    const anim = animador(voar);
    const atual = (): Parametros => [a.valor, nivel === 2 ? h.valor : 0, k.valor];
    const mais = (n: number) => (n < 0 ? ` − ${num(-n)}` : ` + ${num(n)}`);
    const escrever = ([pa, ph, pk]: Parametros) => {
      const f = pa === 1 ? '' : pa === -1 ? '−' : num(pa);
      if (pa === 0) return `y = ${num(pk)}`;
      const x = nivel === 0 ? 'x' : nivel === 1 || !ph ? 'x²' : `(x${mais(-ph)})²`;
      return `y = ${f}${x}${pk ? mais(pk) : ''}`;
    };
    function caminho(p: Parametros, ate = 1) {
      let d = '';
      let dentro = false;
      for (let i = 0; i <= 320 * ate; i++) {
        const x = -CEU.x + (i / 320) * 2 * CEU.x;
        const y = avaliarFuncao(nivel, p, x);
        if (Math.abs(y) > CEU.y) { dentro = false; continue; }
        d += `${dentro ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
        dentro = true;
      }
      return d;
    }
    function mudar() {
      formula.textContent = escrever(atual());
      previa.setAttribute('d', nivel === 0 ? caminho(atual()) : '');
    }
    const pintarEstrelas = (ok: boolean[], ate = CEU.x) => estrelas.replaceChildren(...q.estrelas.map((e, i) => {
      const pega = ok[i] && e.x <= ate;
      return svg('g', { transform: `translate(${X(e.x)} ${Y(e.y)})` }, svg('path', { d: ESTRELA, fill: pega ? '#ffd43b' : '#5c6bc0', stroke: pega ? '#fff' : '#c5d0ff', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        texto(0, e.y > 4.5 ? 50 : -36, `(${num(e.x)}; ${num(e.y)})`, 24, { fill: '#fff', stroke: '#101a3a', 'stroke-width': 6, 'paint-order': 'stroke' }));
    }));
    function voar() {
      if (!voo) return;
      const x = -CEU.x + 2 * CEU.x * anim.f;
      const y = avaliarFuncao(nivel, voo.p, x);
      cometa.setAttribute('opacity', Math.abs(y) <= CEU.y && anim.f < 1 ? '1' : '0');
      cometa.setAttribute('transform', `translate(${X(x)} ${Y(Math.max(-9, Math.min(9, y)))})`);
      voo.linha.setAttribute('d', caminho(voo.p, anim.f));
      pintarEstrelas(pegas(nivel, voo.p, q), x);
    }
    function rastro(p: Parametros, cor: string) {
      const linha = svg('path', { d: caminho(p), fill: 'none', stroke: cor, 'stroke-width': 6, 'stroke-linecap': 'round' });
      rastros.append(linha);
      return linha;
    }
    function disparar() {
      if (!c.valendo()) return;
      const p = atual();
      [...rastros.children].forEach((r) => r.setAttribute('opacity', '0.3'));
      voo = { p, linha: rastro(p, '#ffa94d') };
      c.congelar(true);
      lancar.disabled = true;
      c.som('tiro');
      anim.tocar(1600, () => {
        c.congelar(false);
        lancar.disabled = false;
        const ok = pegas(nivel, p, q);
        const quantas = ok.filter(Boolean).length;
        const valor = VALOR_DO_TIRO[tentativas++];
        if (quantas === 3) return c.terminar(valor, `${escrever(p)} passa pelas três estrelas. Conquista no ${tentativas}º lançamento.`);
        const e = q.estrelas[ok.indexOf(false)];
        const erro = `Em x = ${num(e.x)}, a sua função dá y = ${num(avaliarFuncao(nivel, p, e.x))}, e a estrela está em y = ${num(e.y)}.`;
        if (tentativas === 3) {
          rastro(q.certo, '#8ce99a');
          return c.terminar(quantas * 0.1, `${erro} A função era ${escrever(q.certo)}.`);
        }
        c.som('errado');
        aviso.textContent = `${quantas} de 3 estrelas. ${erro} ${tentativas === 2 ? 'Resta 1 lançamento.' : 'Restam 2 lançamentos.'}`;
      });
    }
    return {
      cena,
      controles,
      nova(n) {
        anim.parar();
        voo = null;
        nivel = n;
        q = ceu(n, Math.random);
        tentativas = 0;
        rastros.replaceChildren();
        cometa.setAttribute('opacity', '0');
        h.caixa.hidden = n !== 2;
        k.nome(n === 2 ? 'Valor de k' : 'Valor de b');
        a.valor = 1;
        h.valor = k.valor = 0;
        lancar.disabled = false;
        aviso.textContent = 'Você tem 3 lançamentos.';
        pintarEstrelas([false, false, false]);
        mudar();
      },
      esgotou: () => { anim.parar(); rastro(q.certo, '#8ce99a'); return `Uma função que servia: ${escrever(q.certo)}.`; },
    };
  },
});
