/** Chuva de meteoros: quatro contas caem; só uma dá o número pedido. */
import { el, svg } from '../base/dom';
import { animador } from '../base/animar';
import { semMovimento } from '../base/efeitos';
import { montarJogo, tela, texto, tocavel } from './arena';
import { num, ondaDeMeteoros } from './regras';

const XS = [130, 377, 623, 870];
const [ALTO, CHAO] = [95, 395];
const CANHAO = { x: 500, y: 520 };

function cidade() {
  const g = svg('g', {}, svg('rect', { x: -1000, y: 598, width: 3000, height: 900, fill: '#14264a' }));
  const predios = [[20, 70], [80, 110], [150, 85], [215, 130], [290, 75], [350, 100], [590, 95], [650, 125], [725, 80], [790, 140], [865, 90], [930, 110]];
  predios.forEach(([x, h], i) => {
    g.append(svg('rect', { x, y: 600 - h, width: 54, height: h, fill: i % 2 ? '#2c4a7c' : '#1f3a66' }));
    for (let y = 612 - h; y < 585; y += 24) for (const dx of [9, 31]) g.append(svg('rect', { x: x + dx, y, width: 13, height: 12, fill: (i + dx + Math.round(y)) % 3 ? '#ffd76a' : '#14264a' }));
  });
  g.append(svg('path', { d: 'M440 600 V566 Q500 512 560 566 V600 Z', fill: '#8fa3c4' }));
  return g;
}
function rocha() {
  const pontos = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * 2 * Math.PI;
    const r = 88 + [0, 7, -5, 4, -3, 8, -6, 2, 6, -4, 5, -7, 3, -2][i];
    return `${(r * 1.12 * Math.cos(a)).toFixed(1)},${(r * 0.82 * Math.sin(a)).toFixed(1)}`;
  });
  return svg('g', {},
    svg('path', { d: 'M-62 -42 Q-26 -190 34 -230 Q22 -180 48 -160 Q62 -120 66 -40 Z', fill: '#ff922b', opacity: 0.75, class: 'cauda' }),
    svg('path', { d: 'M-34 -50 Q-10 -140 24 -165 Q24 -110 38 -48 Z', fill: '#ffe066', opacity: 0.85 }),
    svg('polygon', { points: pontos.join(' '), fill: '#7d5a45', stroke: '#4b3327', 'stroke-width': 5 }),
    svg('circle', { cx: -58, cy: 34, r: 13, fill: '#66473a' }), svg('circle', { cx: 60, cy: -38, r: 10, fill: '#66473a' }), svg('circle', { cx: 44, cy: 44, r: 8, fill: '#66473a' }));
}

/** Conta comprida vai em duas linhas, para ler de longe e no celular. */
function escrever(conta: string) {
  const corte = conta.length > 9 ? conta.indexOf(' ') : -1;
  const linhas = corte < 0 ? [conta] : [conta.slice(0, corte), conta.slice(corte + 1)];
  return linhas.map((l, i) => texto(0, linhas.length === 1 ? 14 : i * 42 - 6, l, l.length > 8 ? 37 : 42, { fill: '#fff', stroke: '#2b1a12', 'stroke-width': 7, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }));
}

montarJogo({
  pagina: 'jogo-meteoros.html',
  comoJogar: ['Olhe o número pedido no painel.', 'Faça as contas dos meteoros de cabeça.', 'Toque no meteoro cuja conta dá esse número. Só vale um tiro por rodada!'],
  niveis: ['Números naturais: vezes, mais e dividir.', 'Números inteiros: somar e subtrair com negativos.', 'Números inteiros: multiplicar, dividir e a ordem das operações.'],
  tempo: [15, 20, 25],
  rodadas: 8,
  roteiro: {
    objetivo: 'Calcular de cabeça com números naturais e inteiros, com atenção ao sinal e à ordem das operações.',
    perguntas: ['Dá para descartar algum meteoro só olhando o sinal do resultado?', 'Por que subtrair um número negativo é o mesmo que somar?', 'Em 5 + (−3) × 2, o que se faz primeiro? Por quê?'],
    atividade: 'Duas equipes se revezam na lousa. Antes de tocar, quem joga diz em voz alta a conta de um meteoro que não serve e por que ele não serve. Depois, cada grupo inventa quatro contas para a outra equipe.',
  },
  criar(c) {
    const cena = tela('Céu com quatro meteoros caindo sobre a cidade', '#0b1737');
    const alvoTexto = el('p', { class: 'numerao' });
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Destrua o meteoro que vale'), alvoTexto, el('p', {}, 'Toque nele antes que caia na cidade.'));
    for (let i = 0; i < 60; i++) cena.append(svg('circle', { cx: (i * 173) % 1000, cy: (i * 97) % 430, r: 1 + (i % 3) * 0.7, fill: '#fff', opacity: 0.7 }));
    const camada = svg('g');
    const raio = svg('line', { x1: CANHAO.x, y1: CANHAO.y, stroke: '#7dffb0', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0 });
    const cano = svg('rect', { x: -13, y: -62, width: 26, height: 66, rx: 9, fill: '#dfe7f5', stroke: '#14264a', 'stroke-width': 4 });
    const base = svg('g', { transform: `translate(${CANHAO.x} ${CANHAO.y + 40})` }, cano);
    cena.append(camada, raio, base, cidade());
    let onda = ondaDeMeteoros(0, Math.random);
    let meteoros: SVGElement[] = [];
    let y = ALTO;
    let atingido = -1;
    const anim = animador(desenharTiro);

    function desenharTiro() {
      raio.setAttribute('opacity', String(atingido >= 0 && anim.f < 0.45 ? 1 : 0));
      if (atingido < 0) return;
      const m = meteoros[atingido];
      const depois = Math.max(0, (anim.f - 0.25) / 0.75);
      if (atingido === onda.certa) {
        m.setAttribute('opacity', String(1 - depois));
        m.setAttribute('transform', `translate(${XS[atingido]} ${y}) scale(${1 + depois * 0.7})`);
      }
    }
    const mostrarCerta = () => meteoros.forEach((m, i) => {
      if (i !== onda.certa) m.setAttribute('opacity', '0.35');
      else m.querySelector('polygon')!.setAttribute('stroke', '#7dffb0');
    });
    const contas = () => onda.contas.map((k) => `${k.texto} = ${num(k.valor)}`);
    const porque = () => `${contas()[onda.certa]}.`;
    function tiro(i: number) {
      if (!c.valendo()) return;
      atingido = i;
      c.som('tiro');
      raio.setAttribute('x2', String(XS[i]));
      raio.setAttribute('y2', String(y));
      base.setAttribute('transform', `translate(${CANHAO.x} ${CANHAO.y + 40}) rotate(${(Math.atan2(XS[i] - CANHAO.x, CANHAO.y - y) * 180) / Math.PI})`);
      const certo = i === onda.certa;
      if (!certo) mostrarCerta();
      anim.tocar(700);
      c.terminar(certo ? 1 : 0, certo ? porque() : `O seu tiro pegou ${contas()[i]}. O alvo era ${num(onda.alvo)}: ${porque()}`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        anim.parar();
        atingido = -1;
        raio.setAttribute('opacity', '0');
        onda = ondaDeMeteoros(nivel, Math.random);
        alvoTexto.textContent = num(onda.alvo);
        meteoros = onda.contas.map((k, i) => {
          const corpo = rocha();
          const g = svg('g', { class: 'meteoro' }, corpo, ...escrever(k.texto));
          return tocavel(g, k.texto, () => tiro(i));
        });
        camada.replaceChildren(...meteoros);
        this.quadro!(1, 0);
      },
      quadro(resta, agora) {
        y = semMovimento() ? ALTO + 120 : ALTO + (1 - resta) * (CHAO - ALTO);
        meteoros.forEach((m, i) => m.setAttribute('transform', `translate(${XS[i]} ${(y + (semMovimento() ? 0 : Math.sin(agora / 600 + i * 2) * 7)).toFixed(1)})`));
      },
      esgotou: () => { mostrarCerta(); return `O meteoro certo era ${porque()}`; },
    };
  },
});
