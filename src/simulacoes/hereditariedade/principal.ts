/** Hereditariedade (9º ano): cruzamentos, gametas e as proporções de Mendel. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { caracteristica, CARACTERISTICAS, escrever, proporcoes, sortear, type Caracteristica, type Genotipo } from './calculos';
import { amostra, cruzamento, geracoes, txt } from './desenho';
import './estilo.css';

type Tela = 'mendel' | 'cruzar' | 'muitos' | 'desafio';
const ORIGEM = { x: 670, y: 140 };
const MAXIMO = 1000;

let aba: Tela = 'mendel';
let traco: Caracteristica['id'] = 'cor';
let g1: Genotipo = 1;
let g2: Genotipo = 1;
let semente = 1;
let cruzado = false;
let polen = { ...ORIGEM };

const tempoCruzar = { duracao: 6, porSegundo: 1, passo: 0.75 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'hereditariedade.html',
  titulo: 'Hereditariedade',
  descricao: 'Cruzamentos de ervilhas e cobaias, com gametas e quadro de Punnett',
  roteiro: {
    objetivo: 'Relacionar os gametas à transmissão de características e usar as ideias de Mendel para prever cruzamentos.',
    perguntas: [
      'Por que a característica verde some na F1 e volta a aparecer na F2?',
      'Quantos fatores para uma característica cada gameta leva?',
      'Dois indivíduos com a mesma aparência têm sempre o mesmo genótipo?',
      'Se a chance é de 3 para 1, quatro filhotes serão sempre 3 e 1?',
    ],
    atividade: 'Em duplas, cada estudante representa um genitor heterozigoto com uma moeda (cara: dominante; coroa: recessivo). Lancem as duas moedas 40 vezes, anotem os genótipos e comparem a turma toda com a aba Muitos. O modelo vale para características determinadas por um par de fatores com dominância completa; muitas características humanas dependem de vários genes e do ambiente.',
  },
  abas: [
    { id: 'mendel', rotulo: 'Mendel', relogio: { duracao: 2, porSegundo: 0.5, passo: 1 }, mostrar: [['genotipos', 'Genótipos'], ['proporcoes', 'Proporções']] },
    { id: 'cruzar', rotulo: 'Cruzar', relogio: tempoCruzar, mostrar: [['genotipos', 'Genótipos'], ['proporcoes', 'Proporções']] },
    { id: 'muitos', rotulo: 'Muitos', relogio: { duracao: MAXIMO, porSegundo: 25, passo: 4 }, mostrar: [['contagem', 'Contagem'], ['esperado', 'Proporção esperada']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: tempoCruzar, mostrar: [['genotipos', 'Genótipos'], ['proporcoes', 'Proporções']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    cruzado = false;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    traco = 'cor';
    g1 = 1;
    g2 = 1;
    semente = 1;
    cruzado = false;
    polen = { ...ORIGEM };
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

function cruzar() {
  cruzado = true;
  polen = { ...ORIGEM };
  r.voltar();
  if (semMovimento()) r.irPara(r.duracao);
  else r.tocar();
}

/* ---------- Grão de pólen arrastável: leva o gameta até o outro genitor ---------- */
const fundo = svg('g');
const grao = svg('g');
grao.innerHTML = `<circle r="24" fill="#ffd43b" stroke="#e8590c" stroke-width="5" stroke-dasharray="7 4"/><circle r="8" fill="#e8590c"/><circle class="pega" r="34"/>`;
mundo.append(fundo, grao);
arrastavel(palco.cena, grao, {
  rotulo: 'Gameta do genitor 1. Arraste até o genitor 2, ou aperte a seta para a esquerda, para cruzar.',
  aoArrastar: (p) => {
    if (Math.hypot(p.x - 225, p.y - 360) < 80) return cruzar();
    polen = p;
    palco.atualizar();
  },
  aoMover: (dx, dy) => {
    if (dx >= 0 && dy <= 0) return;
    cruzar();
    // O grão some ao cruzar: o foco do teclado vai para o botão.
    (aba === 'desafio' ? botaoCruzarDes : botaoCruzar).focus();
  },
});

/* ---------- Painéis ---------- */
const GENOTIPOS: Genotipo[] = [2, 1, 0];
function controles(tela: string, comGenitores: boolean) {
  const menu = escolha<Caracteristica['id']>('Característica', `traco-${tela}`, CARACTERISTICAS.map((c) => [c.id, c.nome]), (id) => { traco = id; mudou(); });
  const pais = [1, 2].map((n) => escolha<'2' | '1' | '0'>(`Genitor ${n}`, `genitor${n}-${tela}`, GENOTIPOS.map((g) => [String(g) as '1', '']), (v) => {
    if (n === 1) g1 = Number(v) as Genotipo;
    else g2 = Number(v) as Genotipo;
    mudou();
  }));
  return {
    nos: [menu.grupo, ...(comGenitores ? pais.map((p) => p.grupo) : [])],
    atualizar() {
      const c = caracteristica(traco);
      menu.marcar(traco);
      pais.forEach((p, i) => {
        p.marcar(String(i ? g2 : g1) as '1');
        p.grupo.querySelectorAll('.opcao span').forEach((s, j) => {
          const g = GENOTIPOS[j];
          s.textContent = `${escrever(c, g)} (${g > 0 ? c.dominante : c.recessivo})`;
        });
      });
    },
  };
}
function mudou() {
  cruzado = false;
  r.voltar();
}
const cMendel = controles('mendel', false);
const cCruzar = controles('cruzar', true);
const cMuitos = controles('muitos', true);
const cDes = controles('desafio', true);
const notaMendel = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('mendel').append(...cMendel.nos, notaMendel);
const botaoCruzar = botao('Cruzar', cruzar);
palco.painel('cruzar').append(...cCruzar.nos, botaoCruzar);
const sortearDeNovo = botao('Novo sorteio', () => { semente += 1; r.voltar(); if (semMovimento()) r.irPara(MAXIMO); else r.tocar(); });
palco.painel('muitos').append(sortearDeNovo, ...cMuitos.nos);
const botaoCruzarDes = botao('Cruzar', cruzar);

const poe = preverObservarExplicar('Observar a F2', () => { traco = 'cor'; r.voltar(); r.irPara(2); });
function previsao() {
  poe.definir({
    pergunta: 'Ervilhas F1, todas amarelas, são cruzadas entre si. Como serão as sementes da geração seguinte (F2)?',
    opcoes: ['Todas amarelas', 'Metade amarelas e metade verdes', 'Cerca de 3 amarelas para cada verde'],
    certa: 2,
    explicacao: 'Cada F1 é Vv. Ao formar gametas, os fatores V e v se separam. Na fecundação, 1 em cada 4 combinações é vv, a única verde. Mendel contou 6022 amarelas e 2001 verdes.',
  });
}
palco.rodape('mendel').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const preparar = (a: Genotipo, b: Genotipo, t: Caracteristica['id'] = 'cor') => () => { traco = t; g1 = a; g2 = b; mudou(); };
const feito = () => cruzado && r.tempo >= 6;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha os genitores para metade dos descendentes terem semente verde. Cruze e confira.', explicacao: 'Vv × vv: o genitor vv só passa v; o Vv passa V ou v.', conferir: () => feito() && traco === 'cor' && proporcoes(g1, g2).recessivo === 0.5, preparar: preparar(2, 2) },
  { enunciado: 'Cruze duas cobaias pretas que possam ter filhotes brancos.', explicacao: 'As duas precisam ser Pp: cada uma guarda um fator p.', conferir: () => feito() && traco === 'pelo' && g1 === 1 && g2 === 1, preparar: preparar(2, 2, 'pelo') },
  { enunciado: 'Faça um cruzamento em que todos os descendentes sejam heterozigotos.', explicacao: 'Um genitor puro dominante e outro puro recessivo.', conferir: () => feito() && proporcoes(g1, g2).Aa === 1, preparar: preparar(1, 1) },
  { enunciado: 'Uma planta de flor branca tem qual genótipo?', opcoes: ['BB', 'Bb', 'bb'], certa: 2, explicacao: 'A característica recessiva só aparece com dois fatores recessivos.', preparar: preparar(1, 0, 'flor') },
  { enunciado: 'Quantos fatores para a cor da semente há em um gameta de planta Vv?', opcoes: ['Um: V ou v', 'Dois: V e v', 'Nenhum'], certa: 0, explicacao: 'Os fatores do par se separam na formação dos gametas.', preparar: preparar(1, 1) },
]));
palco.painel('desafio').append(trilha.caixa, botaoCruzarDes, ...cDes.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = caracteristica(traco);
  const cruza = tela === 'cruzar' || tela === 'desafio';
  // Tocar o tempo também realiza o cruzamento.
  if (cruza && r.tocando) cruzado = true;
  let g = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#ebfbee"/>';
  if (tela === 'mendel') {
    const etapa = Math.floor(tempo);
    g += geracoes(c, etapa, mostrar);
    const t = ['Geração P: duas plantas de linhagens puras são cruzadas. Aperte tocar ou o passo.', `F1: todos mostram a característica “${c.dominante}”. A outra sumiu?`, `F2: da autofecundação da F1, a característica “${c.recessivo}” reaparece.`][etapa];
    if (notaMendel.textContent !== t) notaMendel.textContent = t;
  } else if (cruza) g += cruzamento(c, g1, g2, cruzado ? tempo : 0, mostrar);
  else {
    const n = Math.floor(tempo);
    g += amostra(c, sortear(g1, g2, n, semente), proporcoes(g1, g2).dominante, mostrar)
      + (n ? '' : txt('aperte tocar para sortear', 390, 300));
  }
  fundo.innerHTML = g;
  grao.setAttribute('display', cruza && !cruzado ? 'inline' : 'none');
  grao.setAttribute('transform', `translate(${polen.x} ${polen.y})`);
  for (const x of [cMendel, cCruzar, cMuitos, cDes]) x.atualizar();
  botaoCruzar.textContent = cruzado ? 'Cruzar de novo' : 'Cruzar';
  botaoCruzarDes.textContent = botaoCruzar.textContent;

}

previsao();
palco.iniciar();
r.pausar();
