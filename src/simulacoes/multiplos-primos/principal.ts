/** Múltiplos, divisores e primos com retângulos de peças (6º ano). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { arrumar, ehPrimo, PASSOS_CRIVO } from './calculos';
import { AREA, celulaDe, cenaCrivo, cenaGrade, cenaRetangulo, GRADE, lado } from './desenho';

type Id = 'retangulos' | 'multiplos' | 'crivo' | 'desafio';
const inicio = () => ({ n: 12, colunas: 5, k: 3, k2: 1, ate: 12 });
let e = inicio();
let aba: Id = 'retangulos';
const achados = new Set<number>();

const abas: Aba<Id>[] = [
  { id: 'retangulos', rotulo: 'Retângulos', mostrar: [['divisores', 'Divisores'], ['tipo', 'Primo ou composto']] },
  { id: 'multiplos', rotulo: 'Múltiplos', mostrar: [['comuns', 'Múltiplos comuns']] },
  { id: 'crivo', rotulo: 'Crivo dos primos', relogio: { duracao: PASSOS_CRIVO.length, porSegundo: 6, passo: 1 } },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'multiplos-primos.html',
  titulo: 'Retângulos de múltiplos e primos',
  descricao: 'Canteiro de peças em retângulo e quadro de números de 1 a 100',
  roteiro: {
    objetivo: 'Relacionar retângulos a divisores, distinguir números primos e compostos e investigar múltiplos e critérios de divisibilidade.',
    perguntas: [
      'O que significa sobrar peça quando arrumamos 14 peças em 4 colunas?',
      'Que números só formam um retângulo de 1 linha?',
      'Por que 1 não é primo nem composto?',
      'No quadro, que desenho formam os múltiplos de 2, de 5 e de 10? E os de 9?',
    ],
    atividade: 'Cada grupo investiga os números de um intervalo (1 a 9, 10 a 18…), registra todos os retângulos e monta um mural dos primos até 36.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    pararTudo();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    pararTudo();
    e = inicio();
    achados.clear();
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Arrumação anterior das peças, de onde elas saem andando. */
let antes: { n: number; colunas: number } | undefined;
let pulando = false;
function pararTudo() { pulando = false; antes = undefined; anima.parar(); }
const rearrumar = (de: { n: number; colunas: number }) => { pararTudo(); if (de.n !== e.n || de.colunas !== e.colunas) { antes = de; anima.tocar(420); } else palco.atualizar(); };
/** O sapo pula de k em k até 100. */
function pular() {
  pararTudo();
  e.ate = 1;
  let de = 0;
  pulando = true;
  const um = () => {
    if (!pulando) return;
    anima.tocar(Math.max(110, 420 - de * 4), () => {
      de += e.k;
      if (de <= 100) e.ate = de;
      saltoDe = de;
      if (de + e.k <= 100) queueMicrotask(um);
      else { pulando = false; e.ate = 100; }
    });
  };
  saltoDe = 0;
  um();
}
let saltoDe = 0;
const fundo = svg('g');
const prender = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

function arranjar(colunas: number) {
  const de = { n: e.n, colunas: e.colunas };
  e.colunas = prender(colunas, 1, e.n);
  anotar();
  rearrumar(de);
}
/** Guarda o retângulo fechado, contando 3 × 4 e 4 × 3 como um só. */
function anotar() {
  const { linhas, sobra } = arrumar(e.n, e.colunas);
  if (!sobra) achados.add(Math.min(linhas, e.colunas));
}
function pecas(n: number) {
  const de = { n: e.n, colunas: e.colunas };
  e.n = prender(n, 1, 36);
  e.colunas = Math.min(e.colunas, e.n);
  achados.clear();
  anotar();
  rearrumar(de);
}

const redondo = (cor: string) => svg('g', { class: 'alca' },
  svg('circle', { class: 'area', r: 32 }),
  svg('circle', { r: 17, fill: cor, stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M-4-6l-6 6 6 6M4-6l6 6-6 6', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const canto = redondo('#c2255c');
// A escala fica parada enquanto se arrasta: as peças mudam de tamanho ao arrumar.
let escala = 56;
const rotularCanto = arrastavel(cena, canto, {
  rotulo: 'Largura do retângulo',
  aoPegar: () => (escala = Math.min(82, AREA.w / Math.min(e.n, 12))),
  aoArrastar: (p) => arranjar((p.x - AREA.x) / escala),
  aoMover: (dx, dy) => arranjar(e.colunas + dx - dy),
});

function irAte(n: number) {
  pararTudo();
  e.ate = prender(n, 1, 100);
  palco.atualizar();
}
const marcador = svg('g', { class: 'alca' },
  svg('rect', { class: 'area', x: -22, y: -22, width: 44, height: 44 }),
  svg('rect', { x: -22, y: -22, width: 44, height: 44, rx: 6, fill: 'none', stroke: '#c92a2a', 'stroke-width': 5 }));
const rotularMarcador = arrastavel(cena, marcador, {
  rotulo: 'Até onde pintar',
  aoArrastar: (p) => irAte(Math.min(9, Math.max(0, Math.floor((p.y - GRADE.y) / GRADE.u))) * 10 + prender(Math.floor((p.x - GRADE.x) / GRADE.u), 0, 9) + 1),
  aoMover: (dx, dy) => irAte(e.ate + dx + dy * 10),
});
mundo.append(fundo, canto, marcador);

const total = deslizante('Número de peças', { min: 1, max: 36 }, (v) => `${v}`, pecas);
const colunas = deslizante('Peças por linha', { min: 1, max: 36 }, (v) => `${v}`, arranjar);
const mais = (d: number) => botao(d > 0 ? '+1 peça' : '−1 peça', () => pecas(e.n + d));
palco.painel('retangulos').append(total.caixa, colunas.caixa, el('div', { class: 'numeros' }, mais(-1), mais(1)));

const passoK = deslizante('Pular de quanto em quanto', { min: 2, max: 12 }, (v) => `${v}`, (v) => { pararTudo(); e.k = v; palco.atualizar(); });
const passoK2 = deslizante('Comparar com', { min: 1, max: 12 }, (v) => (v > 1 ? `de ${v} em ${v}` : 'nada'), (v) => { e.k2 = v; palco.atualizar(); });
const ate = deslizante('Pintar até', { min: 1, max: 100 }, (v) => `${v}`, irAte);
palco.painel('multiplos').append(botao('Pular de número em número', pular), passoK.caixa, passoK2.caixa, ate.caixa);

palco.painel('crivo').append(el('p', { class: 'explicacao' }, 'Há mais de 2 200 anos, Eratóstenes achou os primos assim: marcar o menor número livre e riscar os múltiplos dele. Toque ▶ ou avance passo a passo.'));

const poes = {
  crivo: preverObservarExplicar('▶ Riscar e observar', () => {
    palco.relogio.voltar();
    if (semMovimento()) palco.relogio.irPara(PASSOS_CRIVO.length);
    else palco.relogio.tocar();
  }),
  retangulos: preverObservarExplicar('▶ Arrumar e observar', () => {
    pecas(13);
    arranjar(13);
  }),
  multiplos: preverObservarExplicar('▶ Pintar e observar', () => {
    [e.k, e.k2] = [6, 3];
    irAte(100);
  }),
};
function novasPrevisoes() {
  poes.retangulos.definir({ pergunta: 'Quantos retângulos diferentes dá para montar com 13 peças? (3×4 e 4×3 contam como um só.)', opcoes: ['Só um', 'Dois', 'Três'], certa: 0, explicacao: 'Só 1 × 13 fecha sem sobra. 13 tem apenas dois divisores, 1 e 13: é um número primo.' });
  poes.crivo.definir({ pergunta: 'Depois de riscar os múltiplos de 2, 3, 5 e 7 (menos eles mesmos), que números sobram até 100?', opcoes: ['Só os ímpares', 'Só os primos', 'Só o 1 e o 100'], certa: 1, explicacao: 'Todo composto até 100 tem um divisor primo menor ou igual a 10: 2, 3, 5 ou 7. Quem escapa dos quatro é primo.' });
  poes.multiplos.definir({ pergunta: 'Todo múltiplo de 6 é também múltiplo de 3?', opcoes: ['Sim, todos', 'Só os ímpares', 'Nenhum'], certa: 0, explicacao: '6 = 2 × 3. Então todo número formado por grupos de 6 também se divide em grupos de 3: todo quadrado amarelo ganhou um círculo.' });
}
palco.rodape('retangulos').append(secao('Prever e observar', false, poes.retangulos.caixa), el('p', { class: 'explicacao' }, 'Arraste a bolinha rosa (ou use as setas) para mudar quantas peças cabem em cada linha.'));
palco.rodape('crivo').append(secao('Prever e observar', false, poes.crivo.caixa));
palco.rodape('multiplos').append(secao('Prever e observar', false, poes.multiplos.caixa), el('p', { class: 'explicacao' }, 'Arraste o quadrado vermelho pelo quadro, ou use as setas.'));

const comecar = (n: number) => () => { pecas(n); arranjar(1); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'com 24 peças, monte um retângulo com 6 peças em cada linha.', explicacao: '24 = 4 × 6. Então 6 é divisor de 24, e 24 é múltiplo de 6.', conferir: () => e.n === 24 && e.colunas === 6, preparar: comecar(24) },
  { enunciado: 'escolha um número de peças maior que 20 que seja primo.', explicacao: '23, 29 e 31 são os primos entre 21 e 36: só formam uma fileira.', conferir: () => e.n > 20 && ehPrimo(e.n), preparar: comecar(20) },
  { enunciado: 'monte um quadrado com 25 peças.', explicacao: '5 × 5 = 25. Números que formam quadrados têm um divisor que se repete.', conferir: () => e.n === 25 && e.colunas === 5, preparar: comecar(25) },
  { enunciado: 'qual destes números é divisível por 3?', opcoes: ['124', '231', '302'], certa: 1, explicacao: 'Some os algarismos: 2 + 3 + 1 = 6, que é múltiplo de 3.', preparar: comecar(18) },
  { enunciado: 'dois ônibus saem juntos. Um volta a cada 4 min e o outro a cada 6 min. Quando saem juntos de novo?', opcoes: ['10 min', '12 min', '24 min'], certa: 1, explicacao: '12 é o primeiro múltiplo comum de 4 e 6.', preparar: comecar(12) },
]));
palco.painel('desafio').append(trilha.caixa, el('div', { class: 'numeros' }, mais(-1), mais(1)));
palco.rodape('desafio').append(el('p', { class: 'observacao' }, 'Arraste a bolinha rosa ou use as setas.'));

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const grade = atual === 'multiplos';
  pintar(fundo, atual === 'crivo' ? cenaCrivo(tempo) : grade ? cenaGrade(e.k, e.k2, e.ate, mostrar, pulando ? { de: saltoDe, f: anima.f % 1 } : undefined) : cenaRetangulo(e.n, e.colunas, achados, atual === 'desafio' ? new Set() : mostrar, antes, anima.f));
  canto.setAttribute('display', grade || atual === 'crivo' ? 'none' : 'inline');
  const u = lado(e.n, e.colunas);
  canto.setAttribute('transform', `translate(${AREA.x + e.colunas * u} ${AREA.y})`);
  rotularCanto(`Peças por linha: ${e.colunas}. Arraste ou use as setas.`);
  marcador.setAttribute('display', grade && !pulando ? 'inline' : 'none');
  const c = celulaDe(e.ate);
  marcador.setAttribute('transform', `translate(${c.x + 22} ${c.y + 22})`);
  rotularMarcador(`Pintar até ${e.ate}. Arraste ou use as setas.`);
  total.definir(e.n);
  colunas.caixa.querySelector('input')!.max = String(e.n);
  colunas.definir(e.colunas);
  passoK.definir(e.k);
  passoK2.definir(e.k2);
  ate.definir(e.ate);
}

novasPrevisoes();
palco.iniciar();
