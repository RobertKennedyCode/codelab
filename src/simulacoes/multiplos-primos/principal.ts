/** Múltiplos, divisores e primos com retângulos de peças (6º ano). */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { arrumar, ehPrimo } from './calculos';
import { AREA, celulaDe, cenaGrade, cenaRetangulo, GRADE, lado } from './desenho';

type Id = 'retangulos' | 'multiplos' | 'desafio';
const inicio = () => ({ n: 12, colunas: 5, k: 3, k2: 1, ate: 12 });
let e = inicio();
let aba: Id = 'retangulos';
const achados = new Set<number>();

const abas: Aba<Id>[] = [
  { id: 'retangulos', rotulo: 'Retângulos', mostrar: [['divisores', 'Divisores'], ['tipo', 'Primo ou composto']] },
  { id: 'multiplos', rotulo: 'Múltiplos', mostrar: [['comuns', 'Múltiplos comuns']] },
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
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    e = inicio();
    achados.clear();
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
const prender = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

function arranjar(colunas: number) {
  e.colunas = prender(colunas, 1, e.n);
  anotar();
  palco.atualizar();
}
/** Guarda o retângulo fechado, contando 3 × 4 e 4 × 3 como um só. */
function anotar() {
  const { linhas, sobra } = arrumar(e.n, e.colunas);
  if (!sobra) achados.add(Math.min(linhas, e.colunas));
}
function pecas(n: number) {
  e.n = prender(n, 1, 36);
  e.colunas = Math.min(e.colunas, e.n);
  achados.clear();
  anotar();
  palco.atualizar();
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
  aoPegar: () => (escala = Math.min(56, AREA.w / Math.min(e.n, 12))),
  aoArrastar: (p) => arranjar((p.x - AREA.x) / escala),
  aoMover: (dx, dy) => arranjar(e.colunas + dx - dy),
});

function irAte(n: number) {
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

const passoK = deslizante('Pular de quanto em quanto', { min: 2, max: 12 }, (v) => `${v}`, (v) => { e.k = v; palco.atualizar(); });
const passoK2 = deslizante('Comparar com', { min: 1, max: 12 }, (v) => (v > 1 ? `de ${v} em ${v}` : 'nada'), (v) => { e.k2 = v; palco.atualizar(); });
const ate = deslizante('Pintar até', { min: 1, max: 100 }, (v) => `${v}`, irAte);
palco.painel('multiplos').append(passoK.caixa, passoK2.caixa, ate.caixa);

const poes = {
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
  poes.multiplos.definir({ pergunta: 'Todo múltiplo de 6 é também múltiplo de 3?', opcoes: ['Sim, todos', 'Só os ímpares', 'Nenhum'], certa: 0, explicacao: '6 = 2 × 3. Então todo número formado por grupos de 6 também se divide em grupos de 3: todo quadrado amarelo ganhou um círculo.' });
}
palco.rodape('retangulos').append(secao('Prever e observar', false, poes.retangulos.caixa), el('p', { class: 'explicacao' }, 'Arraste a bolinha rosa (ou use as setas) para mudar quantas peças cabem em cada linha.'));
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

function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const grade = atual === 'multiplos';
  pintar(fundo, grade ? cenaGrade(e.k, e.k2, e.ate, mostrar) : cenaRetangulo(e.n, e.colunas, achados, atual === 'desafio' ? new Set() : mostrar));
  canto.setAttribute('display', grade ? 'none' : 'inline');
  const u = lado(e.n, e.colunas);
  canto.setAttribute('transform', `translate(${AREA.x + e.colunas * u} ${AREA.y})`);
  rotularCanto(`Peças por linha: ${e.colunas}. Arraste ou use as setas.`);
  marcador.setAttribute('display', grade ? 'inline' : 'none');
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
