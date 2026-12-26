/** Valor posicional e sistemas de numeração (6º ano). */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { digito, MAXIMO, ORDENS, trocarDigito } from './calculos';
import { cenaQuadro, cenaSistemas, centro, COLUNA } from './desenho';

type Id = 'quadro' | 'sistemas' | 'desafio';
const inicio = () => ({ c: 32400, n: 124, meta: 0 });
let e = inicio();
let aba: Id = 'quadro';

const abas: Aba<Id>[] = [
  { id: 'quadro', rotulo: '🧱 Ordens', mostrar: [['numero', 'Número'], ['decomposicao', 'Decomposição'], ['leitura', 'Leitura por ordens']] },
  { id: 'sistemas', rotulo: '🏺 Sistemas', mostrar: [['valores', 'Valor dos símbolos']] },
  { id: 'desafio', rotulo: '⭐ Desafio' },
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
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    e = inicio();
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
mundo.append(fundo);

/* ---------- Uma alça por ordem: arraste para cima ou para baixo ---------- */
function mudar(i: number, d: number) {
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
const somar = (rotulo: string, nome: string, v: number) => {
  const b = botao(rotulo, () => {
    e.c = Math.min(MAXIMO, Math.max(0, e.c + v));
    palco.atualizar();
  });
  b.setAttribute('aria-label', nome);
  return b;
};
palco.painel('quadro').append(
  el('p', { class: 'explicacao' }, 'Arraste as bolinhas para cima ou para baixo (ou use as setas). Some e veja as trocas: 10 peças de uma ordem viram 1 da ordem à esquerda.'),
  el('div', { class: 'numeros' },
    somar('+1', 'Somar 1 unidade', 100), somar('+10', 'Somar 10 unidades', 1000), somar('+0,1', 'Somar 1 décimo', 10), somar('+0,01', 'Somar 1 centésimo', 1),
    somar('−1', 'Tirar 1 unidade', -100), botao('🧽 Zerar', () => { e.c = 0; palco.atualizar(); })),
);
const numero = deslizante('Número', { min: 1, max: 3999 }, (v) => v.toLocaleString('pt-BR'), (v) => { e.n = v; palco.atualizar(); });
const passo = (d: number) => botao(d > 0 ? `+${d}` : `−${-d}`, () => { e.n = Math.min(3999, Math.max(1, e.n + d)); palco.atualizar(); });
palco.painel('sistemas').append(numero.caixa, el('div', { class: 'numeros' }, passo(-1), passo(1), passo(10), passo(100)));

const poes = {
  quadro: preverObservarExplicar('▶ Somar e observar', () => { e.c = 30000; palco.atualizar(); }),
  sistemas: preverObservarExplicar('▶ Escrever e observar', () => { e.n = 999; palco.atualizar(); }),
};
function novasPrevisoes() {
  poes.quadro.definir({ pergunta: 'No quadro há 299. Somando 1 unidade, como ficam as peças?', opcoes: ['2 centenas, 9 dezenas e 10 unidades', '3 centenas e nada nas outras ordens', '2 centenas e 100 unidades soltas'], certa: 1, explicacao: '10 unidades viram 1 dezena; 10 dezenas viram 1 centena. Ficam 3 centenas: 300. Os zeros guardam os lugares vazios.' });
  poes.sistemas.definir({ pergunta: 'Quantos símbolos egípcios são necessários para escrever 999?', opcoes: ['3', '27', '999'], certa: 1, explicacao: 'São 9 símbolos de 100, 9 de 10 e 9 de 1: 27 no total. No nosso sistema bastam 3 algarismos, porque a posição já diz o valor.' });
}
palco.rodape('quadro').append(secao('🔎 Prever e observar', false, poes.quadro.caixa));
palco.rodape('sistemas').append(secao('🔎 Prever e observar', false, poes.sistemas.caixa));

/* ---------- Desafios ---------- */
const comecar = (c = 0) => () => { e.c = c; palco.atualizar(); };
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
  pintar(fundo, quadro ? cenaQuadro(e.c, atual === 'desafio' ? new Set() : mostrar) : cenaSistemas(e.n, mostrar));
  alcas.forEach(({ g, rotular }, i) => {
    const d = digito(e.c, i);
    g.setAttribute('display', quadro ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${centro(i) + 38} ${COLUNA.base - d * COLUNA.passo})`);
    rotular(`${ORDENS[i].nome}: ${d}. Arraste ou use as setas.`);
  });
  numero.definir(e.n);
}

novasPrevisoes();
palco.iniciar();
