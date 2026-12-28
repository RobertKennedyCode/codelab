/** Padrões e expressões (7º ano): figuras que crescem, expressões equivalentes e regras. */
import { animador } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { EXPRESSOES, REGRAS, type Padrao } from './calculos';
import { cenaExpressoes, cenaFiguras, cenaRegra, TRILHO } from './desenho';
import './estilo.css';

type Id = 'figuras' | 'expressoes' | 'desafio';
const inicial = { padrao: 'quadrados' as Padrao, expressao: 0, nExp: 4, passo: 1, inicio: 0 };
let { padrao, expressao, nExp, passo, inicio } = inicial;
let abaAtual: Id = 'figuras';
/** No desafio: uma sequência para descobrir, ou uma figura para observar. */
let cenaDoDesafio: { termos: number[] } | { padrao: Padrao; n: number } = { termos: [5, 8, 11, 14, 17] };

const crescer = { duracao: 7, porSegundo: 1, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'figuras', rotulo: 'Figuras', relogio: crescer, mostrar: [['total', 'Contagem'], ['tabela', 'Tabela'], ['recursiva', 'Regra de passo'], ['regra', 'Regra com n']] },
  { id: 'expressoes', rotulo: 'Expressões', mostrar: [['como', 'Como ver'], ['conta', 'Conta'], ['iguais', 'Expressões iguais']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'sequencias.html',
  titulo: 'Padrões e expressões',
  descricao: 'Figuras feitas de palitos, mesas ou azulejos que crescem em um padrão',
  roteiro: {
    objetivo: 'Usar letras para representar a regularidade de uma sequência, distinguir a regra de passo (recursiva) da regra direta e reconhecer expressões equivalentes.',
    perguntas: [
      'Quantos palitos são acrescentados de uma figura para a próxima?',
      'Como achar a quantidade da figura 100 sem desenhar as anteriores?',
      'Por que 4 + 3(n − 1) e 3n + 1 dão sempre o mesmo resultado?',
      'Que significado a letra n tem nessas expressões?',
    ],
    atividade: 'Cada grupo cria um padrão com palitos ou tampinhas, escreve a regra de passo e a regra com n. Outro grupo observa só as três primeiras figuras, escreve a própria expressão e discutem se são equivalentes.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    relogio.pausar();
    relogio.voltar();
    if (aba === 'figuras') novaPrevisaoFiguras();
    if (aba === 'expressoes') novaPrevisaoExp();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    ({ padrao, expressao, nExp, passo, inicio } = inicial);
    relogio.pausar();
    relogio.voltar();
    novaPrevisaoFiguras();
    novaPrevisaoExp();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
/** Peças novas caindo quando a figura cresce. */
const anima = animador(() => palco.atualizar());
let visto = 1;
const fundo = svg('g');

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
const figuraAtual = () => limitar(Math.floor(relogio.tempo + 1e-6) + 1, 1, 8);
function irParaFigura(n: number) {
  relogio.pausar();
  relogio.irPara(limitar(n, 1, 8) - 1);
  palco.atualizar();
}

/* ---------- Alça para fazer a figura crescer arrastando ---------- */
const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30 }), svg('circle', { r: 17, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-10 0h20M-10 0l6-6M-10 0l6 6M10 0l-6-6M10 0l-6 6', stroke: '#14182b', 'stroke-width': 3, fill: 'none' }));
const rotular = arrastavel(cena, puxador, {
  rotulo: 'Número da figura',
  aoArrastar: (p) => irParaFigura((p.x - 200) / 85 + 1),
  aoMover: (dx, dy) => irParaFigura(figuraAtual() + dx - dy),
});
mundo.append(fundo, puxador);

const opcoesPadrao = (nome: string) => {
  const e = escolha<Padrao>('Padrão', nome, (Object.keys(REGRAS) as Padrao[]).map((k) => [k, REGRAS[k].nome]), (v) => {
    padrao = v;
    expressao = 0;
    relogio.pausar();
    relogio.voltar();
    palco.atualizar();
  });
  e.grupo.classList.add('padrao');
  return e;
};
const padraoFig = opcoesPadrao('padrao');
const padraoExp = opcoesPadrao('padrao-exp');
const ctrlN = deslizante('Número da figura (n)', { min: 1, max: 8 }, String, irParaFigura);
const ctrlNExp = deslizante('Número da figura (n)', { min: 1, max: 8 }, String, (v) => { nExp = v; palco.atualizar(); });
const vistas = el('div', { class: 'numeros', role: 'group', 'aria-label': 'Jeito de ver a figura' });
const botoesVer = [0, 1, 2].map((i) => {
  const b = el('button', { type: 'button', class: 'opcional' });
  b.addEventListener('click', () => { expressao = i; palco.atualizar(); });
  vistas.append(b);
  return b;
});

const poeFiguras = preverObservarExplicar('Ver a figura 7', () => {
  padrao = 'quadrados';
  irParaFigura(7);
});
function novaPrevisaoFiguras() {
  poeFiguras.definir({
    pergunta: 'Na fila de quadrados, a figura 1 usa 4 palitos, a 2 usa 7 e a 3 usa 10. Quantos usa a figura 7?',
    opcoes: ['28', '22', '19'],
    certa: 1,
    explicacao: 'Cada figura tem 3 palitos a mais. Direto: 3 · 7 + 1 = 22. Não é 7 · 4 = 28, porque quadrados vizinhos dividem um palito.',
  });
}
const poeExp = preverObservarExplicar('Comparar na figura 5', () => {
  padrao = 'mesas';
  expressao = 1;
  nExp = 5;
  palco.atualizar();
});
function novaPrevisaoExp() {
  poeExp.definir({
    pergunta: 'Ana conta as cadeiras de n mesas juntas como 2n + 2. Beto conta como 2(n + 1). Os resultados são iguais?',
    opcoes: ['Só quando n = 1', 'Sim, para qualquer n', 'Não, o de Beto é sempre maior'],
    certa: 1,
    explicacao: '2(n + 1) é duas vezes (n + 1), ou seja, 2n + 2. As duas expressões são equivalentes: valem o mesmo para qualquer n. Com 5 mesas, 12 cadeiras.',
  });
}
palco.painel('figuras').append(padraoFig.grupo, ctrlN.caixa);
palco.rodape('figuras').append(secao('Prever e observar', false, poeFiguras.caixa), el('p', { class: 'explicacao' }, 'Toque ▶ para a figura crescer, ou arraste a bolinha amarela para os lados.'));
palco.painel('expressoes').append(padraoExp.grupo, ctrlNExp.caixa, vistas);
palco.rodape('expressoes').append(secao('Prever e observar', false, poeExp.caixa));

/* ---------- Desafios ---------- */
const misteriosa = (termos: number[]) => () => {
  cenaDoDesafio = { termos };
  passo = 1;
  inicio = 0;
  palco.atualizar();
};
const acertou = (a: number, b: number) => () => passo === a && inicio === b;
const observarFigura = (p: Padrao, n: number) => () => {
  cenaDoDesafio = { padrao: p, n };
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'descubra a regra da sequência 5, 8, 11, 14, 17 e monte-a com os controles.', explicacao: 'Cresce de 3 em 3, e antes do primeiro viria 2: 3n + 2.', preparar: misteriosa([5, 8, 11, 14, 17]), conferir: acertou(3, 2) },
  { enunciado: 'monte a regra da sequência 3, 7, 11, 15, 19.', explicacao: 'Cresce de 4 em 4: 4n − 1.', preparar: misteriosa([3, 7, 11, 15, 19]), conferir: acertou(4, -1) },
  { enunciado: 'quantos palitos tem a figura 20 desta fila de triângulos?', opcoes: ['40', '41', '60'], certa: 1, explicacao: '2n + 1, com n = 20: 2 · 20 + 1 = 41.', preparar: observarFigura('triangulos', 3) },
  { enunciado: 'qual expressão é equivalente a 3(n + 2)?', opcoes: ['3n + 2', '3n + 6', 'n + 6'], certa: 1, explicacao: 'O 3 multiplica as duas parcelas: 3 · n + 3 · 2 = 3n + 6.', preparar: observarFigura('quadrados', 3) },
  { enunciado: '"Comece no 2 e some sempre 5." Essa regra é recursiva: para saber um termo, usa o anterior. Qual regra dá o termo direto pela posição n?', opcoes: ['n + 5', '2n + 5', '5n − 3'], certa: 2, explicacao: 'Os termos são 2, 7, 12, 17… Para n = 1, 5 · 1 − 3 = 2.', preparar: observarFigura('cruz', 2) },
]));
palco.painel('desafio').append(trilha.caixa);
const ctrlPasso = deslizante('Quantas vezes n', { min: 0, max: 8 }, (v) => `${v} · n`, (v) => { passo = v; palco.atualizar(); });
const ctrlInicio = deslizante('Número somado', { min: -5, max: 8 }, (v) => (v < 0 ? `− ${-v}` : `+ ${v}`), (v) => { inicio = v; palco.atualizar(); });
const extraRegra = el('div', { class: 'tela-painel' }, ctrlPasso.caixa, ctrlInicio.caixa);
palco.rodape('desafio').append(extraRegra);

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const n = figuraAtual();
  const d = cenaDoDesafio;
  const vendo = aba === 'expressoes' ? nExp : n;
  if (vendo !== visto && aba !== 'desafio') {
    if (vendo === visto + 1) queueMicrotask(() => anima.tocar(750));
    else anima.parar();
    visto = vendo;
  }
  pintar(fundo, aba === 'figuras' ? cenaFiguras(padrao, n, mostrar, anima.f, true) : aba === 'expressoes' ? cenaExpressoes(padrao, nExp, expressao, mostrar, anima.f) : 'termos' in d ? cenaRegra(d.termos, passo, inicio) : cenaFiguras(d.padrao, d.n, new Set()));
  puxador.setAttribute('display', aba === 'figuras' ? 'inline' : 'none');
  puxador.setAttribute('transform', `translate(${200 + (n - 1) * 85} ${TRILHO})`);
  rotular(`Número da figura: ${n}. Arraste ou use as setas.`);
  padraoFig.marcar(padrao);
  padraoExp.marcar(padrao);
  ctrlN.definir(n);
  ctrlNExp.definir(nExp);
  botoesVer.forEach((b, i) => {
    b.textContent = EXPRESSOES[padrao][i].texto;
    b.setAttribute('aria-pressed', String(i === expressao));
  });
  ctrlPasso.definir(passo);
  ctrlInicio.definir(inicio);
  extraRegra.hidden = !('termos' in d);
}

novaPrevisaoFiguras();
novaPrevisaoExp();
palco.iniciar();
relogio.pausar();
