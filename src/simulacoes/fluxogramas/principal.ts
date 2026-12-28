/** Fluxogramas (6º ano): decidir, comandar um robô e ler um mapa de relações. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { chegou, CIDADES, comprimento, estrada, NOMES, type Comando, type Problema } from './calculos';
import { cenaDecisao, cenaMapa, cenaRobo } from './desenho';
import './estilo.css';

type Id = 'decidir' | 'robo' | 'mapa' | 'desafio';
const inicial = () => ({ problema: 'par' as Problema, n: 7, comandos: ['andar'] as Comando[], rota: [] as number[] });
let e = inicial();
let aba: Id = 'decidir';
let cenaDesafio: 'robo' | 'mapa' | 'decidir' = 'robo';

const relogioDecisao = { duracao: 5, porSegundo: 0.6, passo: 1 };
const relogioRobo = () => ({ duracao: e.comandos.length, porSegundo: 1.2, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'decidir', rotulo: 'Decidir', relogio: relogioDecisao, mostrar: [['conta', 'A divisão']] },
  { id: 'robo', rotulo: 'Robô', relogio: relogioRobo(), mostrar: [['rastro', 'Rastro'], ['posicao', 'Posição']] },
  { id: 'mapa', rotulo: 'Mapa', mostrar: [['rota', 'Nomes da rota'], ['soma', 'Distância']] },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogioRobo() },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'fluxogramas.html',
  titulo: 'Fluxogramas',
  descricao: 'Fluxograma, robô em uma malha e mapa de cidades',
  roteiro: {
    objetivo: 'Construir algoritmos em linguagem natural, representá-los por fluxogramas e interpretar relações em diagramas, como estradas entre cidades.',
    perguntas: [
      'Para que serve o losango? Quantas saídas ele tem?',
      'Como mudar o fluxograma para descobrir se um número é múltiplo de 5?',
      'Existe mais de um programa que leva o robô à estrela? Qual é o mais curto?',
      'No mapa, a estrada com menos cidades é sempre a mais curta?',
    ],
    atividade: 'Cada grupo escreve em linguagem natural o passo a passo de uma dobradura ou do caminho da sala até a biblioteca, desenha o fluxograma e pede a outro grupo que siga exatamente as instruções. Corrijam as ambiguidades.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    aba = nova;
    if (nova === 'robo') relogio.configurar(relogioRobo());
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    e = inicial();
    cenaDesafio = 'robo';
    if (aba === 'robo') relogio.configurar(relogioRobo());
    novas();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
mundo.append(fundo);
const anima = animador(() => palco.atualizar());
/** O carro percorre a rota; o contador soma os quilômetros. */
function viajar() {
  if (e.rota.length < 2) { aviso.textContent = 'Escolha pelo menos duas cidades ligadas por estrada.'; return; }
  aviso.textContent = '';
  anima.tocar(900 + comprimento(e.rota) * 45, () => palco.marcar('soma'));
}

/* ---------- Cidades tocáveis ---------- */
function visitar(c: number) {
  anima.parar();
  const ultima = e.rota[e.rota.length - 1];
  if (ultima === c) e.rota = e.rota.slice(0, -1);
  else if (ultima === undefined || estrada(ultima, c)) e.rota = [...e.rota, c];
  else aviso.textContent = `Não há estrada direta de ${CIDADES[ultima].nome} até ${CIDADES[c].nome}.`;
  if (e.rota[e.rota.length - 1] === c || ultima === c) aviso.textContent = '';
  palco.atualizar();
}
const cidades = CIDADES.map((c, i) => {
  const g = svg('g', { class: 'alca', transform: `translate(${c.x} ${c.y})` });
  g.innerHTML = `<circle class="area" r="44"/><circle r="30" fill="#fff" stroke="#14182b" stroke-width="4"/><path d="M-17 13V-4l9-9 9 9v17zM3 13V-9h13v22z" fill="#e8590c"/><text y="54" text-anchor="middle" class="p halo">${c.nome}</text>`;
  // Cidade não se move: só se toca. `arrastavel` dá foco e nome de botão.
  arrastavel(cena, g, { rotulo: `Cidade ${c.nome}: Enter inclui ou retira da rota`, aoPegar: () => visitar(i), aoArrastar: () => {}, aoMover: () => {} });
  g.removeAttribute('aria-roledescription');
  g.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    visitar(i);
  });
  mundo.append(g);
  return g;
});

/* ---------- Painéis ---------- */
const problemas = escolha<Problema>('Pergunta', 'duas problema', [['par', 'É par?'], ['multiplo3', 'É múltiplo de 3?']], (p) => { e.problema = p; relogio.voltar(); });
const numero = deslizante('Número n', { min: 0, max: 60 }, String, (v) => { e.n = v; relogio.voltar(); });
palco.painel('decidir').append(problemas.grupo, numero.caixa, el('p', { class: 'explicacao' }, 'Toque ▶ (ou ⏭, um passo por vez) e siga o caminho.'));

function programar(comandos: Comando[]) {
  e.comandos = comandos.slice(0, 12);
  relogio.configurar(relogioRobo());
}
function editorDePrograma() {
  const conta = el('p', { class: 'observacao', 'aria-live': 'polite' });
  const botoes = el('div', { class: 'numeros' },
    ...(Object.keys(NOMES) as Comando[]).map((c) => botao({ andar: '↑ Avançar 1', direita: '↱ Virar à direita', esquerda: '↰ Virar à esquerda' }[c], () => programar([...e.comandos, c]), 'opcional')),
    botao('⌫ Apagar último', () => programar(e.comandos.slice(0, -1)), 'opcional'),
    botao('Limpar', () => programar([]), 'opcional'),
    botao('▶ Executar', () => { if (semMovimento()) relogio.irPara(e.comandos.length); else { relogio.voltar(); relogio.tocar(); } }, 'observar'));
  return { caixa: el('div', { class: 'tela-painel' }, botoes, conta), conta };
}
const editores = [editorDePrograma(), editorDePrograma()];
palco.painel('robo').append(editores[0].caixa);

const aviso = el('p', { class: 'observacao', 'aria-live': 'polite' });
palco.painel('mapa').append(el('p', { class: 'explicacao' }, 'Toque nas cidades, uma depois da outra, seguindo as estradas. Toque de novo na última para voltar.'), aviso, botao('Viajar pela rota', viajar), botao('Apagar rota', () => { anima.parar(); e.rota = []; aviso.textContent = ''; palco.atualizar(); }, 'opcional'));

const poeDecisao = preverObservarExplicar('Executar e observar', () => {
  e.problema = 'par';
  e.n = 0;
  relogio.voltar();
  if (semMovimento()) relogio.irPara(5);
  else relogio.tocar();
});
const poeRobo = preverObservarExplicar('Executar e observar', () => {
  e.comandos = ['direita', 'direita', 'direita', 'direita'];
  relogio.configurar(relogioRobo());
  if (semMovimento()) relogio.irPara(4);
  else relogio.tocar();
});
const poeMapa = preverObservarExplicar('Traçar e observar', () => {
  e.rota = [0, 1, 3, 5, 4];
  viajar();
});
function novas() {
  poeDecisao.definir({ pergunta: 'Se n = 0, por qual saída do losango o fluxograma "É par?" passa?', opcoes: ['Sim: 0 é par', 'Não: 0 é ímpar', 'Nenhuma das duas'], certa: 0, explicacao: '0 ÷ 2 = 0 com resto 0. Pela regra do fluxograma, 0 é par.' });
  poeRobo.definir({ pergunta: 'O robô olha para o leste e executa "virar à direita" 4 vezes. Para onde fica olhando?', opcoes: ['Leste', 'Oeste', 'Sul'], certa: 0, explicacao: 'Cada virada é um quarto de volta (90°). Quatro viradas são uma volta inteira: volta a olhar para o leste, no mesmo lugar.' });
  poeMapa.definir({ pergunta: 'Qual é o caminho mais curto de Aroeira até Embaúba?', opcoes: ['Aroeira, Buriti, Dunas, Embaúba', 'Aroeira, Buriti, Dunas, Figueira, Embaúba', 'Aroeira, Carnaúba, Dunas, Embaúba'], certa: 1, explicacao: '30 + 25 + 15 + 20 = 90 km. Os outros dois têm 95 km e 105 km: passar por mais cidades pode encurtar a viagem.' });
}
palco.rodape('decidir').append(secao('Prever e observar', false, poeDecisao.caixa), el('p', { class: 'explicacao' }, 'Oval: início e fim. Paralelogramo: entrada e saída. Retângulo: ação. Losango: decisão.'));
palco.rodape('robo').append(secao('Prever e observar', false, poeRobo.caixa), el('p', { class: 'explicacao' }, 'Monte o programa (até 12 passos) para levar o robô à estrela sem bater. Direita e esquerda são as do robô.'));
palco.rodape('mapa').append(secao('Prever e observar', false, poeMapa.caixa));

/* ---------- Desafios ---------- */
const preparar = (cenaNova: typeof cenaDesafio, extra: () => void = () => {}) => () => {
  anima.parar();
  cenaDesafio = cenaNova;
  e.comandos = [];
  e.rota = [];
  extra();
  relogio.configurar(cenaNova === 'robo' ? relogioRobo() : relogioDecisao);
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'programe o robô para chegar à estrela sem bater.', conferir: () => chegou(e.comandos), explicacao: 'Um algoritmo é uma sequência de passos clara, que resolve o problema.', preparar: preparar('robo') },
  { enunciado: 'no fluxograma "É par?", qual número sai pelo "Não"?', opcoes: ['18', '35', '50'], certa: 1, explicacao: '35 ÷ 2 = 17, resto 1: é ímpar.', preparar: preparar('decidir', () => Object.assign(e, { problema: 'par', n: 1 })) },
  { enunciado: 'qual é a ordem certa do algoritmo?', opcoes: ['Ler n → dividir → testar o resto → escrever', 'Escrever → ler n → dividir → testar o resto', 'Testar o resto → ler n → escrever → dividir'], certa: 0, explicacao: 'Cada passo usa o que o anterior preparou.', preparar: preparar('decidir') },
  { enunciado: 'que forma representa uma decisão?', opcoes: ['Retângulo', 'Losango', 'Oval'], certa: 1, explicacao: 'Do losango saem dois caminhos: sim e não.', preparar: preparar('decidir') },
  { enunciado: 'quantos quilômetros tem o caminho Aroeira → Carnaúba → Dunas?', opcoes: ['55 km', '65 km', '45 km'], certa: 1, explicacao: '20 + 45 = 65 km.', preparar: preparar('mapa') },
]));
palco.painel('desafio').append(trilha.caixa, editores[1].caixa);

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const qual = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set(qual === 'robo' ? ['rastro'] : []) : mostrar;
  pintar(fundo, qual === 'decidir' ? cenaDecisao(e.problema, e.n, atual === 'desafio' ? 0 : tempo, ver) : qual === 'robo' ? cenaRobo(e.comandos, tempo, ver) : cenaMapa(e.rota, ver, anima.ativo ? anima.f : undefined));
  cidades.forEach((g) => g.setAttribute('display', qual === 'mapa' ? 'inline' : 'none'));
  problemas.marcar(e.problema);
  numero.definir(e.n);
  for (const x of editores) x.conta.textContent = `${e.comandos.length} de 12 passos`;
  editores[1].caixa.hidden = cenaDesafio !== 'robo';
}

novas();
palco.iniciar();
relogio.pausar();
