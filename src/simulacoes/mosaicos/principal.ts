/** Polígonos regulares e mosaicos (7º ano): encaixar, ladrilhar, medir ângulos e programar o desenho. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete, semMovimento } from '../../base/efeitos';
import { deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { encaixe, interno, METAS, NOMES } from './calculos';
import { cenaAngulos, cenaEncaixe, cenaPiso, cenaRobo, COR, type Piso } from './desenho';
import './estilo.css';

type Id = 'encaixar' | 'ladrilhar' | 'angulos' | 'construir' | 'desafio';
const inicial = () => ({ pecas: [] as number[], piso: '4' as Piso, n: 5, lados: 4, giro: 60, cenaDesafio: 'encaixar' as 'encaixar' | 'construir' });
let e = inicial();
let aba: Id = 'encaixar';

const relogioRobo = () => ({ duracao: e.lados, porSegundo: 1.2, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'encaixar', rotulo: 'Encaixar', mostrar: [['angulos', 'Ângulo de cada peça'], ['falta', 'Quanto falta'], ['soma', 'Soma']] },
  { id: 'ladrilhar', rotulo: 'Ladrilhar', relogio: { duracao: 1, porSegundo: 0.25, passo: 0.1 }, mostrar: [['vertice', 'Ângulos num vértice']] },
  { id: 'angulos', rotulo: 'Ângulos', mostrar: [['triangulos', 'Dividir em triângulos'], ['soma', 'Soma'], ['interno', 'Ângulo interno'], ['externo', 'Ângulo externo'], ['central', 'Ângulo central']] },
  { id: 'construir', rotulo: 'Programar', relogio: relogioRobo(), mostrar: [['fluxo', 'Fluxograma'], ['voltas', 'Soma dos giros']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'mosaicos.html',
  titulo: 'Polígonos regulares e mosaicos',
  descricao: 'Peças em forma de polígonos regulares e um robô que desenha',
  roteiro: {
    objetivo: 'Calcular os ângulos de polígonos regulares, explicar quais deles ladrilham o plano e descrever em passos a construção de um polígono regular.',
    perguntas: [
      'Quanto precisa somar o que se junta em torno de um ponto para não sobrar buraco?',
      'Por que o pentágono regular não ladrilha o plano sozinho?',
      'O que acontece com o ângulo interno quando o número de lados aumenta?',
      'Que giro o robô precisa fazer para desenhar um polígono de n lados?',
    ],
    atividade: 'Os grupos recortam polígonos regulares de mesmo lado em cartolina, montam um mosaico com dois tipos de peça e registram a soma dos ângulos em um vértice. Depois escrevem o fluxograma para desenhar uma das peças e testam com um colega fazendo o papel do robô.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova === 'construir') relogio.configurar(relogioRobo());
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    parar();
    e = inicial();
    if (aba === 'construir') relogio.configurar(relogioRobo());
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** Peça chegando ao ponto ou alguém dando a volta no polígono. */
let acao: 'peca' | 'volta' | null = null;
function parar() { acao = null; anima.parar(); }
const fundo = svg('g');
mundo.append(fundo);

function animar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}

/* ---------- Encaixar ---------- */
function por(n: number) {
  if (e.pecas.length >= 8) return;
  e.pecas = [...e.pecas, n];
  acao = 'peca';
  anima.tocar(600, () => { acao = null; });
  if (encaixe(e.pecas) === 'perfeito') confete();
}
function caixaDePecas() {
  const botoes = [3, 4, 5, 6, 8, 10, 12].map((n) => {
    const b = botao('', () => por(n), 'opcional peca');
    const pontos = Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) * 2 * Math.PI) / n + Math.PI / 2;
      return `${20 + 17 * Math.cos(a)},${20 + 17 * Math.sin(a)}`;
    }).join(' ');
    b.append(svg('svg', { viewBox: '0 0 40 40', width: 34, height: 34, 'aria-hidden': 'true' }, svg('polygon', { points: pontos, fill: COR[n], stroke: '#14182b', 'stroke-width': 2.5 })), el('span', {}, `${n}`));
    b.setAttribute('aria-label', `Colocar ${NOMES[n]}`);
    return b;
  });
  return el('div', { class: 'pecas', role: 'group', 'aria-label': 'Peças' }, ...botoes,
    botao('Tirar a última', () => { e.pecas = e.pecas.slice(0, -1); palco.atualizar(); }, 'opcional largo'),
    botao('Limpar', () => { e.pecas = []; palco.atualizar(); }, 'opcional largo'));
}
palco.painel('encaixar').append(el('p', { class: 'explicacao' }, 'Toque nas peças para colocá-las ao redor do ponto. O número é a quantidade de lados.'), caixaDePecas());

/* ---------- Ladrilhar ---------- */
const pisos = escolha<Piso>('Peça do piso', 'piso', [['3', 'Triângulos'], ['4', 'Quadrados'], ['5', 'Pentágonos'], ['6', 'Hexágonos'], ['8', 'Octógonos'], ['84', 'Octógonos e quadrados']], (v) => { e.piso = v; animar(); });
pisos.grupo.classList.add('pisos');
palco.painel('ladrilhar').append(pisos.grupo, botao('Assentar o piso', animar, 'observar'));

/* ---------- Ângulos ---------- */
const ctrlN = deslizante('Número de lados', { min: 3, max: 12 }, (v) => `${v}`, (v) => { parar(); e.n = v; palco.atualizar(); });
palco.painel('angulos').append(ctrlN.caixa, botao('Dar a volta no polígono', () => { parar(); acao = 'volta'; anima.tocar(1500 + e.n * 900); }));

/* ---------- Programar ---------- */
function mudarRobo(lados: number, giro: number) {
  e.lados = lados;
  e.giro = giro;
  if (aba === 'construir') relogio.configurar(relogioRobo());
  palco.atualizar();
}
const controlesRobo = () => [
  deslizante('Repetir (lados)', { min: 3, max: 12 }, (v) => `${v} vezes`, (v) => mudarRobo(v, e.giro)),
  deslizante('Girar, em cada canto', { min: 20, max: 150, passo: 5 }, (v) => `${v}°`, (v) => mudarRobo(e.lados, v)),
];
const robo = controlesRobo();
palco.painel('construir').append(...robo.map((c) => c.caixa), botao('Executar', animar, 'observar'));

/* ---------- Prever ---------- */
const previsoes = {
  encaixar: { botao: 'Colocar 3 e observar', fazer: () => { e.pecas = [5, 5, 5]; palco.atualizar(); }, p: { pergunta: 'O que acontece ao juntar três pentágonos regulares em torno de um ponto?', opcoes: ['Sobra um buraco', 'Fecha certinho', 'Um fica por cima do outro'], certa: 0, explicacao: 'Cada canto do pentágono mede 108°. Três somam 324°: faltam 36° para a volta. Um quarto pentágono não cabe.' } },
  ladrilhar: { botao: 'Assentar e observar', fazer: () => { e.piso = '6'; animar(); }, p: { pergunta: 'Hexágonos regulares cobrem um piso sem frestas?', opcoes: ['Sim', 'Não, sobram buracos triangulares', 'Só se cortarmos as peças ao meio'], certa: 0, explicacao: 'O canto do hexágono mede 120°. Três cantos completam 360°. Ligue “Ângulos num vértice”.' } },
  angulos: { botao: 'Observar', fazer: () => { e.n = 6; palco.atualizar(); }, p: { pergunta: 'Qual é a soma dos ângulos internos de um hexágono?', opcoes: ['720°', '360°', '1080°'], certa: 0, explicacao: 'De um vértice, o hexágono se divide em 4 triângulos: 4 × 180° = 720°. Cada canto do regular mede 120°.' } },
  construir: { botao: 'Executar e observar', fazer: () => { mudarRobo(3, 60); animar(); }, p: { pergunta: 'Para desenhar um triângulo equilátero, o robô repete 3 vezes “andar e girar 60°”. Ele fecha o triângulo?', opcoes: ['Não', 'Sim', 'Fecha se o lado for maior'], certa: 0, explicacao: 'O canto do triângulo mede 60°, mas o robô gira o ângulo de fora: 180° − 60° = 120°. Três giros de 120° completam 360°.' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).append(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios ---------- */
const caixaD = el('div', { class: 'tela-painel' }, caixaDePecas());
const roboD = controlesRobo();
const caixaR = el('div', { class: 'tela-painel' }, ...roboD.map((c) => c.caixa));
function controlesDesafio() {
  caixaD.hidden = e.cenaDesafio !== 'encaixar';
  caixaR.hidden = e.cenaDesafio !== 'construir';
}
const preparar = (cenaDesafio: 'encaixar' | 'construir') => () => {
  Object.assign(e, { pecas: [], lados: 4, giro: 45, cenaDesafio });
  controlesDesafio();
  palco.atualizar();
};
const ajustar = (enunciado: string, c: 'encaixar' | 'construir', conferir: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir, preparar: preparar(c) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar('encaixar') });
const trilha = trilhaDeDesafios(misturar([
  ajustar('complete a volta sem buracos usando dois tipos de peça.', 'encaixar', () => METAS.doisTipos(e.pecas), 'Um exemplo: 3 triângulos e 2 quadrados, 3 × 60° + 2 × 90° = 360°.'),
  ajustar('complete a volta usando pelo menos um octógono.', 'encaixar', () => METAS.octogonos(e.pecas), 'Dois octógonos (2 × 135°) e um quadrado (90°) somam 360°.'),
  ajustar('complete a volta usando pelo menos um dodecágono.', 'encaixar', () => METAS.dodecagono(e.pecas), 'O canto do dodecágono mede 150°. Duas peças dessas e um triângulo fecham 360°.'),
  ajustar('programe o robô para desenhar um hexágono regular.', 'construir', () => METAS.hexagono(e.lados, e.giro), '6 vezes, girando 360° ÷ 6 = 60°.'),
  ajustar('programe o polígono regular cujo ângulo interno mede 140°.', 'construir', () => METAS.interno140(e.lados, e.giro), 'O giro é 180° − 140° = 40°, e 360° ÷ 40° = 9 lados.'),
  perguntar('qual destes polígonos regulares ladrilha o plano sozinho?', ['o triângulo', 'o pentágono', 'o octógono'], `O canto do triângulo mede ${interno(3)}°, que divide 360°: seis peças em cada vértice.`),
  perguntar('quanto mede cada ângulo interno de um decágono regular?', ['144°', '36°', '180°'], '(10 − 2) × 180° ÷ 10 = 144°.'),
]));
palco.painel('desafio').append(trilha.caixa, caixaD, caixaR);
controlesDesafio();

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  const qual = atual === 'desafio' ? e.cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundo,
    qual === 'encaixar' ? cenaEncaixe(e.pecas, ver, acao === 'peca' ? suave(anima.f) : 1)
    : qual === 'ladrilhar' ? cenaPiso(e.piso, tempo, ver)
    : qual === 'angulos' ? cenaAngulos(e.n, ver, acao === 'volta' ? anima.f : undefined)
    : cenaRobo(e.lados, e.giro, atual === 'desafio' ? e.lados : tempo, ver));
  pisos.marcar(e.piso);
  ctrlN.definir(e.n);
  for (const c of [robo, roboD]) {
    c[0].definir(e.lados);
    c[1].definir(e.giro);
  }
}

novaPrevisao();
palco.iniciar();
