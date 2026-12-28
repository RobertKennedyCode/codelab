/** Valor posicional e sistemas de numeração (6º ano). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { contar, digito, ORDENS, trocarDigito, type Evento } from './calculos';
import { cenaQuadro, cenaSistemas, centro, COLUNA } from './desenho';

type Id = 'quadro' | 'sistemas' | 'desafio';
const inicio = () => ({ c: 32400, n: 124, meta: 0 });
let e = inicio();
let aba: Id = 'quadro';

const abas: Aba<Id>[] = [
  { id: 'quadro', rotulo: 'Ordens', mostrar: [['numero', 'Número'], ['decomposicao', 'Decomposição'], ['leitura', 'Leitura por ordens']] },
  { id: 'sistemas', rotulo: 'Sistemas', mostrar: [['valores', 'Valor dos símbolos']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'valor-posicional.html',
  titulo: 'Valor posicional',
  descricao: 'Quadro de ordens com peças e parede com sistemas de numeração',
  roteiro: {
    objetivo: 'Perceber que o valor de um algarismo depende da posição, compor e decompor naturais e decimais e comparar o sistema decimal com outros.',
    perguntas: [
      'O que acontece com o valor do 5 quando ele passa da casa das unidades para a das dezenas?',
      'Para que serve o zero em 2.045?',
      'Qual é maior, 0,5 ou 0,45? Como o quadro mostra isso?',
      'Nos sistemas egípcio e romano, a posição importa do mesmo jeito que no nosso?',
    ],
    atividade: 'Cada dupla dita um número para a outra montar no quadro, depois escreve a decomposição. Em seguida, representa o ano de nascimento nos três sistemas.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    pararTrocas();
    aba = nova;
    if (nova === 'sistemas') anima.tocar(900);
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    pararTrocas();
    marcarQuadro();
    e = inicio();
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
mundo.append(fundo);
const anima = animador(() => palco.atualizar());
/** Trocas que ainda faltam mostrar; a primeira é a que está na tela. */
let fila: Evento[] = [];
const DURA = { cai: 420, sai: 420, junta: 1250, abre: 1250 };
function proxima() {
  if (fila.length) anima.tocar(DURA[fila[0].tipo], () => { fila = fila.slice(1); if (fila.length) queueMicrotask(proxima); });
  else palco.atualizar();
}
const pararTrocas = () => { fila = []; anima.parar(); };
/** Soma ou tira uma peça. O número muda na hora; a cena conta como foi. */
function contarUma(ordem: number, sinal: 1 | -1) {
  pararTrocas();
  fila = contar(e.c, ordem, sinal);
  if (fila.length) e.c += sinal * ORDENS[ordem].valor;
  proxima();
}

/* ---------- Uma alça por ordem: arraste para cima ou para baixo ---------- */
function mudar(i: number, d: number) {
  pararTrocas();
  e.c = trocarDigito(e.c, i, d);
  palco.atualizar();
}
const alcas = ORDENS.map((o, i) => {
  const g = svg('g', { class: 'alca' },
    svg('circle', { class: 'area', r: 30 }),
    svg('circle', { r: 17, fill: '#c2255c', stroke: '#fff', 'stroke-width': 4 }),
    svg('path', { d: 'M-6-3l6-7 6 7M-6 3l6 7 6-7', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
  const rotular = arrastavel(cena, g, {
    rotulo: o.nome,
    aoArrastar: (p) => mudar(i, (COLUNA.base - p.y) / COLUNA.passo),
    aoMover: (dx, dy) => mudar(i, digito(e.c, i) + dx - dy),
  });
  mundo.append(g);
  return { g, rotular };
});

/* ---------- Painéis ---------- */
const somar = (rotulo: string, nome: string, ordem: number, sinal: 1 | -1) => {
  const b = botao(rotulo, () => contarUma(ordem, sinal));
  b.setAttribute('aria-label', `${rotulo}: ${nome.toLowerCase()}`);
  return b;
};
palco.painel('quadro').append(
  el('p', { class: 'explicacao' }, 'Arraste as bolinhas para cima ou para baixo (ou use as setas). Some e veja as trocas: 10 peças de uma ordem viram 1 da ordem à esquerda. Ao tirar, 1 peça pode se abrir em 10.'),
  el('div', { class: 'numeros' },
    somar('+1', 'Somar 1 unidade', 3, 1), somar('+10', 'Somar 1 dezena', 2, 1), somar('+0,1', 'Somar 1 décimo', 4, 1), somar('+0,01', 'Somar 1 centésimo', 5, 1),
    somar('−1', 'Tirar 1 unidade', 3, -1), somar('−0,1', 'Tirar 1 décimo', 4, -1), botao('Zerar', () => { pararTrocas(); e.c = 0; palco.atualizar(); })),
);
const numero = deslizante('Número', { min: 1, max: 3999 }, (v) => v.toLocaleString('pt-BR'), (v) => { e.n = v; anima.parar(); palco.atualizar(); });
const passo = (d: number) => botao(d > 0 ? `+${d}` : `−${-d}`, () => { e.n = Math.min(3999, Math.max(1, e.n + d)); anima.tocar(700); });
palco.painel('sistemas').append(numero.caixa, el('div', { class: 'numeros' }, passo(-1), passo(1), passo(10), passo(100)));

const poes = {
  quadro: preverObservarExplicar('▶ Somar e observar', () => { e.c = 29900; contarUma(3, 1); }),
  sistemas: preverObservarExplicar('▶ Escrever e observar', () => { e.n = 999; anima.tocar(1600); }),
};
function novasPrevisoes() {
  poes.quadro.definir({ pergunta: 'Imagine o quadro com 299. Somando 1 unidade, como ficam as peças?', opcoes: ['2 centenas, 9 dezenas e 10 unidades', '3 centenas e nada nas outras ordens', '2 centenas e 100 unidades soltas'], certa: 1, explicacao: '10 unidades viram 1 dezena; 10 dezenas viram 1 centena. Ficam 3 centenas: 300. Os zeros guardam os lugares vazios.' });
  poes.sistemas.definir({ pergunta: 'Quantos símbolos egípcios são necessários para escrever 999?', opcoes: ['3', '27', '999'], certa: 1, explicacao: 'São 9 símbolos de 100, 9 de 10 e 9 de 1: 27 no total. No nosso sistema bastam 3 algarismos, porque a posição já diz o valor.' });
}
palco.rodape('quadro').append(secao('Prever e observar', false, poes.quadro.caixa));
palco.rodape('sistemas').append(secao('Prever e observar', false, poes.sistemas.caixa));

/* ---------- Desafios ---------- */
const comecar = (c = 0) => () => { pararTrocas(); e.c = c; palco.atualizar(); };
const montar = (enunciado: string, meta: number, explicacao: string) => ({ enunciado, explicacao, conferir: () => e.c === meta, preparar: comecar() });
const trilha = trilhaDeDesafios(misturar([
  montar('monte o número dois mil e quarenta e cinco.', 204500, '2.045: o zero mostra que não há centenas soltas.'),
  montar('monte três inteiros e sete centésimos.', 307, '3,07: zero décimos e 7 centésimos.'),
  montar('monte 5 centenas + 12 unidades + 3 décimos.', 51230, '12 unidades são 1 dezena e 2 unidades: 512,3.'),
  { enunciado: 'qual é o maior?', opcoes: ['0,45', '0,5', '0,099'], certa: 1, explicacao: 'Compare os décimos primeiro: 5 é maior que 4 e que 0. Então 0,5 é o maior.', preparar: comecar() },
  { enunciado: 'que número é XLIV?', opcoes: ['64', '46', '44'], certa: 2, explicacao: 'XL é 50 − 10 = 40 e IV é 5 − 1 = 4: 44.', preparar: comecar() },
]));
palco.painel('desafio').append(trilha.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const quadro = atual !== 'sistemas';
  pintar(fundo, quadro ? cenaQuadro(e.c, atual === 'desafio' ? new Set() : mostrar, fila.length && anima.ativo ? { e: fila[0], f: anima.f } : undefined) : cenaSistemas(e.n, mostrar, anima.f));
  alcas.forEach(({ g, rotular }, i) => {
    const d = digito(e.c, i);
    g.setAttribute('display', quadro && !fila.length ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${centro(i) + 38} ${COLUNA.base - d * COLUNA.passo})`);
    rotular(`${ORDENS[i].nome}: ${d}. Arraste ou use as setas.`);
  });
  numero.definir(e.n);
}

function marcarQuadro() { palco.marcar('numero'); palco.marcar('decomposicao'); }
novasPrevisoes();
marcarQuadro();
palco.iniciar();
