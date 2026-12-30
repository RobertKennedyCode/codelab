/** Fábrica de átomos: montar o que a encomenda pede com prótons, nêutrons e elétrons. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { semMovimento } from '../base/efeitos';
import { camadas, descrever, MAX, sinal, type Atomo } from '../simulacoes/atomos/calculos';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { encomenda, explicarAtomo } from './regras';

const [CX, CY] = [640, 300];
const RAIOS = [120, 168, 216, 264];

montarJogo({
  pagina: 'jogo-atomos.html',
  comoJogar: ['Leia a encomenda na etiqueta.', 'Coloque os prótons, os nêutrons e os elétrons certos.', 'Toque em Entregar. Cada parte certa já vale pontos.'],
  niveis: ['A encomenda diz quantos prótons e nêutrons; descubra os elétrons.', 'A encomenda dá o número atômico (Z) e o número de massa (A).', 'Agora são íons: a carga mostra quantos elétrons saíram ou entraram.'],
  tempo: [40, 50, 60],
  rodadas: 6,
  roteiro: {
    objetivo: 'Usar número atômico, número de massa e carga para achar a quantidade de prótons, nêutrons e elétrons.',
    perguntas: ['Qual partícula decide qual é o elemento?', 'O que muda no átomo quando ele vira um íon?', 'Dois átomos do mesmo elemento podem ter massas diferentes? Como se chamam?'],
    atividade: 'Em grupos, uma pessoa cuida dos prótons, outra dos nêutrons e outra dos elétrons. Cada uma justifica o seu número antes de entregar. Lembre que o desenho não está em escala: o núcleo real é dezenas de milhares de vezes menor que o átomo.',
  },
  criar(c) {
    const cena = tela('Bancada com o átomo em montagem e a etiqueta da encomenda', '#e7f0fb');
    const desenho = svg('g', { transform: `translate(${CX} ${CY})` });
    const eletronsG = svg('g');
    const etiqueta = svg('g');
    cena.append(desenho, etiqueta);
    const campos = { p: campo('Prótons', 0, MAX.p, '', pintar), n: campo('Nêutrons', 0, MAX.n, '', pintar), e: campo('Elétrons', 0, MAX.e, '', pintar) };
    const missao = el('p', { class: 'missao' });
    const controles = el('div', { class: 'jogo-controles' }, missao, campos.p.caixa, campos.n.caixa, campos.e.caixa, botao('Entregar', entregar, 'grande'));
    let q = encomenda(0, Math.random);
    let mostrarFicha = false;
    const atual = (): Atomo => ({ p: campos.p.valor, n: campos.n.valor, e: campos.e.valor });

    function pintar() {
      const a = atual();
      // Intercala prótons e nêutrons em espiral, do centro para fora.
      const total = a.p + a.n;
      let sobraP = a.p;
      const nucleo = Array.from({ length: total }, (_, i) => {
        const proton = sobraP > 0 && (Math.round(((i + 1) * a.p) / total) > a.p - sobraP);
        if (proton) sobraP--;
        const [ang, r] = [i * 2.39996, 11.5 * Math.sqrt(i)];
        return svg('circle', { cx: r * Math.cos(ang), cy: r * Math.sin(ang), r: 13, fill: proton ? '#d6336c' : '#868e96', stroke: '#fff', 'stroke-width': 2 });
      });
      const cheias = camadas(a.e);
      eletronsG.replaceChildren(...cheias.flatMap((quantos, k) => Array.from({ length: quantos }, (_, i) => {
        const ang = (i / quantos) * 2 * Math.PI - Math.PI / 2;
        return svg('circle', { cx: RAIOS[k] * Math.cos(ang), cy: RAIOS[k] * Math.sin(ang), r: 13, fill: '#1c7ed6', stroke: '#fff', 'stroke-width': 3 });
      })));
      desenho.replaceChildren(...RAIOS.slice(0, Math.max(1, cheias.length)).map((r) => svg('circle', { r, fill: 'none', stroke: '#8fa9cc', 'stroke-width': 3 })), ...nucleo.reverse(), eletronsG);
      const d = descrever(a);
      etiqueta.replaceChildren(
        svg('rect', { x: 24, y: 40, width: 330, height: 236, rx: 16, fill: '#fff', stroke: '#0b2545', 'stroke-width': 5 }), svg('rect', { x: 24, y: 40, width: 330, height: 66, rx: 16, fill: '#0b2545' }),
        texto(189, 85, q.titulo, q.titulo.length > 14 ? 32 : 38, { fill: '#fff' }), ...q.pistas.map((p, i) => texto(189, 154 + i * 48, p, 31, { 'font-weight': 600 })),
        ...[['#d6336c', 'próton +'], ['#868e96', 'nêutron'], ['#1c7ed6', 'elétron −']].flatMap(([cor, nome], i) => [svg('circle', { cx: 50, cy: 448 + i * 46, r: 14, fill: cor }), texto(78, 459 + i * 46, nome, 30, { 'text-anchor': 'start', 'font-weight': 600 })]),
        ...(mostrarFicha ? [texto(189, 330, `Você fez: ${d.simbolo}`, 32), texto(189, 374, `carga ${sinal(d.carga)}`, 32)] : []));
    }
    function entregar() {
      if (!c.valendo()) return;
      const a = atual();
      const certas = (['p', 'n', 'e'] as const).filter((k) => a[k] === q.alvo[k]);
      const nomes = { p: 'prótons', n: 'nêutrons', e: 'elétrons' };
      mostrarFicha = true;
      pintar();
      const erradas = (['p', 'n', 'e'] as const).filter((k) => !certas.includes(k)).map((k) => nomes[k]);
      c.terminar(certas.length === 3 ? 1 : certas.length * 0.3, `${erradas.length ? `Confira: ${erradas.join(' e ')}. ` : ''}${explicarAtomo(q.alvo)}`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        let nova = encomenda(nivel, Math.random);
        while (nova.titulo === q.titulo) nova = encomenda(nivel, Math.random);
        q = nova;
        mostrarFicha = false;
        missao.textContent = `${q.titulo}: ${q.pistas.join(', ')}`;
        campos.p.valor = campos.n.valor = campos.e.valor = 0;
        pintar();
      },
      quadro(_, agora) { if (!semMovimento()) eletronsG.setAttribute('transform', `rotate(${(agora / 60) % 360})`); },
      esgotou: () => explicarAtomo(q.alvo),
    };
  },
});
