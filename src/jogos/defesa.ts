/** Defesa do corpo: cada anticorpo só encaixa em um antígeno; a vacina deixa a memória pronta. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { FORMAS, onda, PREPARO, TRAVESSIA, type Forma, type Nivel } from './regras';

const COR: Record<Forma, string> = { triângulo: '#e8590c', quadrado: '#1971c2', círculo: '#2f9e44', estrela: '#ae3ec9' };
const FIG: Record<Forma, string> = {
  triângulo: 'M0 -17L17 13H-17Z', quadrado: 'M-14 -14H14V14H-14Z', círculo: 'M16 0A16 16 0 1 1 -16 0A16 16 0 1 1 16 0Z',
  estrela: 'M0 -19L5 -6L18 -6L8 3L12 16L0 8L-12 16L-8 3L-18 -6L-5 -6Z',
};
const FAIXAS = [165, 255, 345, 435];
const figura = (f: Forma, cor = COR[f]) => svg('path', { d: FIG[f], fill: cor, stroke: '#fff', 'stroke-width': 3, 'stroke-linejoin': 'round' });

montarJogo({
  pagina: 'jogo-defesa.html',
  comoJogar: ['Veja a previsão de invasores e escolha uma vacina.', 'Quando um invasor aparecer, solte o anticorpo com a mesma forma do antígeno dele.', 'O anticorpo que o corpo já conhece sai na hora. O que ele nunca viu demora para ser produzido.'],
  niveis: ['Dois tipos de invasor.', 'Três tipos de invasor.', 'Quatro tipos, mais rápidos.'],
  tempo: [60, 60, 60],
  rodadas: 3,
  roteiro: {
    objetivo: 'Entender que o anticorpo é específico e que a vacina cria memória, o que deixa a resposta do corpo mais rápida.',
    perguntas: ['Por que um anticorpo não serve para qualquer vírus?', 'O que mudou na segunda vez em que o mesmo invasor apareceu?', 'Por que vale a pena se vacinar antes de a doença chegar?', 'Se quase todos se vacinam, o que acontece com quem não pode tomar a vacina?'],
    atividade: 'Cada equipe joga duas vezes: uma escolhendo a vacina pela previsão e outra escolhendo a menos indicada. A turma compara quantos invasores passaram e escreve uma conclusão. O jogo é um modelo: no corpo, a primeira resposta leva dias e várias células participam.',
  },
  criar(c) {
    const cena = tela('Vaso sanguíneo com invasores vindo da esquerda', '#ffd9d3');
    cena.append(svg('rect', { x: -1000, y: 108, width: 3000, height: 384, fill: '#ffb3a7' }), svg('path', { d: 'M-1000 104H2000M-1000 496H2000', stroke: '#c9544a', 'stroke-width': 22 }),
      ...Array.from({ length: 13 }, (_, i) => svg('ellipse', { cx: 40 + ((i * 137) % 940), cy: 150 + ((i * 89) % 310), rx: 27, ry: 18, fill: '#e8685c', opacity: 0.4 })));
    const camada = svg('g');
    const placarTexto = texto(500, 66, '', 34);
    const previsao = svg('g');
    cena.append(camada, svg('g', {}, svg('rect', { x: 905, y: 116, width: 1200, height: 368, fill: '#fff5f5', opacity: 0.85 }), texto(952, 294, 'órgãos', 21), texto(952, 322, 'do corpo', 21)), placarTexto, previsao);
    const missao = el('p', { class: 'missao' });
    const arsenal = el('div', { class: 'bases' });
    const aviso = el('p', { role: 'status' });
    const controles = el('div', { class: 'jogo-controles' }, missao, arsenal, aviso);
    let nivel: Nivel = 0;
    let q = onda(0, Math.random);
    let vacina: Forma | null = null;
    let relogio = 0;
    let antes = 0;
    let vivos: Array<{ forma: Forma; nasce: number; faixa: number; estado: 'vem' | 'morto' | 'passou'; quando: number; no: SVGElement | null }> = [];
    let tiros: Array<{ alvo: (typeof vivos)[number]; sai: number; no: SVGElement; de: number }> = [];
    /** Anticorpos que o corpo já sabe fazer e os que estão sendo produzidos (hora em que ficam prontos). */
    let memoria = new Set<Forma>();
    let produzindo = new Map<Forma, number>();
    const x = (v: (typeof vivos)[number], t = relogio) => 30 + ((t - v.nasce) / TRAVESSIA[nivel]) * 870;
    const VOO = 0.45;

    const virus = (f: Forma) => svg('g', {}, ...Array.from({ length: 8 }, (_, i) => svg('path', { d: 'M0 -26V-37', stroke: '#6b4f8a', 'stroke-width': 6, 'stroke-linecap': 'round', transform: `rotate(${i * 45})` })), svg('circle', { r: 29, fill: '#d0bfff', stroke: '#6b4f8a', 'stroke-width': 4 }), figura(f));
    const anticorpo = (f: Forma) => svg('g', {}, svg('path', { d: 'M0 26V0M0 0L-16 -20M0 0L16 -20', stroke: COR[f], 'stroke-width': 10, 'stroke-linecap': 'round' }), figura(f));

    function mostrarPrevisao() {
      const nos: SVGElement[] = [svg('rect', { x: 190, y: 150, width: 620, height: 300, rx: 18, fill: '#fff', stroke: '#c9544a', 'stroke-width': 5 }), texto(500, 200, 'Previsão de invasores', 34)];
      FORMAS.forEach((f, i) => {
        const cx = 280 + i * 147;
        const n = q.contagem[i];
        const fig = figura(f);
        fig.setAttribute('transform', `translate(${cx} 408) scale(1.3)`);
        nos.push(svg('rect', { x: cx - 32, y: 370 - n * 19, width: 64, height: n * 19, fill: COR[f], opacity: 0.75 }), texto(cx, 362 - n * 19, String(n), 28), fig);
      });
      previsao.replaceChildren(...nos);
    }
    function pintarArsenal() {
      const escolhendo = vacina === null;
      missao.textContent = escolhendo ? 'Qual vacina tomar?' : 'Solte o anticorpo que encaixa';
      arsenal.replaceChildren(...FORMAS.map((f) => {
        const b = botao('', () => (vacina === null ? vacinar(f) : soltar(f)));
        const espera = produzindo.has(f);
        b.dataset.forma = f;
        b.append(svg('svg', { viewBox: '-24 -24 48 48', width: 44, height: 44, 'aria-hidden': 'true' }, figura(f)), el('small', {}, escolhendo ? f : memoria.has(f) ? 'pronto' : espera ? 'produzindo…' : 'nunca visto'));
        b.setAttribute('aria-label', escolhendo ? `Vacina contra o antígeno ${f}` : `Anticorpo ${f}: ${memoria.has(f) ? 'pronto' : espera ? 'produzindo' : 'nunca visto'}`);
        b.style.background = escolhendo || memoria.has(f) ? '#fff' : '#e9ecef';
        b.style.border = `4px solid ${COR[f]}`;
        return b;
      }));
    }
    function vacinar(f: Forma) {
      if (!c.valendo()) return;
      vacina = f;
      memoria.add(f);
      previsao.replaceChildren();
      aviso.textContent = `Vacina tomada: o corpo já conhece o antígeno ${f}.`;
      c.som('certo');
      pintarArsenal();
    }
    function soltar(f: Forma) {
      if (!c.valendo()) return;
      if (!memoria.has(f)) {
        if (!produzindo.has(f)) {
          produzindo.set(f, relogio + PREPARO.primeira);
          aviso.textContent = `Primeiro contato com o antígeno ${f}: o corpo está aprendendo.`;
          pintarArsenal();
        }
        return;
      }
      const alvo = vivos.filter((v) => v.estado === 'vem' && v.forma === f && x(v) > 30 && !tiros.some((t) => t.alvo === v)).sort((a, b) => x(b) - x(a))[0];
      if (!alvo) { aviso.textContent = `Nenhum invasor com antígeno ${f} agora.`; return; }
      const no = anticorpo(f);
      camada.append(no);
      tiros.push({ alvo, sai: relogio, no, de: alvo.faixa });
      c.som('toque');
    }
    const mortos = () => vivos.filter((v) => v.estado === 'morto').length;
    const resumo = () => {
      const passou = vivos.filter((v) => v.estado === 'passou');
      const usada = vacina ? q.contagem[FORMAS.indexOf(vacina)] : 0;
      return `${mortos()} de ${vivos.length} invasores neutralizados. ${passou.length ? `Passaram ${passou.length}, com antígeno ${[...new Set(passou.map((v) => v.forma))].join(' e ')}. ` : ''}${vacina ? `A sua vacina preparou o corpo para ${usada} deles antes do primeiro contato.` : ''}`;
    };
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        q = onda(n, Math.random);
        vacina = null;
        relogio = antes = 0;
        memoria = new Set();
        produzindo = new Map();
        tiros = [];
        vivos = q.invasores.map((i) => ({ ...i, estado: 'vem', quando: 0, no: null }));
        camada.replaceChildren();
        placarTexto.textContent = '';
        aviso.textContent = 'A vacina deixa um anticorpo pronto desde o começo.';
        mostrarPrevisao();
        pintarArsenal();
      },
      quadro(_, agora) {
        const dt = antes ? Math.min(0.1, (agora - antes) / 1000) : 0;
        antes = agora;
        if (vacina === null) return;
        relogio += dt;
        for (const [f, hora] of produzindo) if (relogio >= hora) {
          produzindo.delete(f);
          memoria.add(f);
          aviso.textContent = `Anticorpo ${f} pronto! Agora o corpo se lembra dele.`;
          pintarArsenal();
        }
        for (const v of vivos) {
          if (v.estado === 'vem' && relogio >= v.nasce) {
            if (!v.no) { v.no = virus(v.forma); camada.prepend(v.no); }
            v.no.setAttribute('transform', `translate(${x(v).toFixed(1)} ${(FAIXAS[v.faixa] + 8 * Math.sin(relogio * 2 + v.nasce)).toFixed(1)}) rotate(${((relogio * 25 + v.nasce * 40) % 360).toFixed(0)})`);
            // O antígeno fica em pé, para a forma ser lida com clareza.
            v.no.lastElementChild!.setAttribute('transform', `rotate(${(-(relogio * 25 + v.nasce * 40) % 360).toFixed(0)})`);
            if (x(v) >= 900) { v.estado = 'passou'; v.no.remove(); c.som('errado'); }
          }
        }
        tiros = tiros.filter((t) => {
          const f = (relogio - t.sai) / VOO;
          const [ax, ay] = [x(t.alvo), FAIXAS[t.alvo.faixa]];
          if (f < 1 && t.alvo.estado === 'vem') {
            t.no.setAttribute('transform', `translate(${(900 + (ax - 900) * f).toFixed(1)} ${(300 + (ay - 300) * f).toFixed(1)}) rotate(-90)`);
            return true;
          }
          t.no.remove();
          if (t.alvo.estado === 'vem') { t.alvo.estado = 'morto'; t.alvo.no?.remove(); c.som('toque'); }
          return false;
        });
        placarTexto.textContent = `Neutralizados: ${mortos()} de ${vivos.length}`;
        if (vivos.every((v) => v.estado !== 'vem')) c.terminar(mortos() / vivos.length, resumo());
      },
      esgotou: () => { previsao.replaceChildren(); return [mortos() / vivos.length, resumo()]; },
    };
  },
});
