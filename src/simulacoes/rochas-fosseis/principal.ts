/** Rochas e fósseis (6º ano): fossilização, leitura de camadas e ciclo das rochas. */
import { animador } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { COLUNA, DURACAO, faseEm, idadeEscrita, PROCESSOS, ROCHAS, type Destino, type Processo, type Rocha } from './calculos';
import { amostra, cenaCiclo, cenaColuna, cenaLago, mudanca, POSTOS } from './desenho';
import './estilo.css';

type Id = 'fossil' | 'camadas' | 'rochas' | 'desafio';
const INICIO = { x: 500, y: 260 };
let destino: Destino = 'soterrado';
let picareta = 4;
const abertas = new Set<string>();
let rocha: Rocha = 'ignea';
let onde = { ...INICIO };
let abaAtual: Id = 'fossil';
let desafioVista: 'fossil' | 'camadas' | 'rochas' = 'fossil';

const relogio3 = { duracao: DURACAO, porSegundo: 0.8, passo: 1 };
const nomes: Array<[string, string]> = [['nomes', 'Nomes']];
const palco = montarPalco<Id>(document.body, {
  pagina: 'rochas-fosseis.html',
  titulo: 'Rochas e fósseis',
  descricao: 'Lago com sedimentos, coluna de camadas de rocha e ciclo das rochas',
  roteiro: {
    objetivo: 'Identificar rochas sedimentares, ígneas e metamórficas e relacionar os fósseis às rochas sedimentares de diferentes períodos.',
    perguntas: [
      'Por que quase todos os seres vivos que morrem não viram fósseis?',
      'Em camadas que não foram reviradas, qual é a mais antiga? Por quê?',
      'Por que é difícil achar um fóssil em um granito?',
      'Pessoas e dinossauros viveram na mesma época? O que as camadas mostram?',
    ],
    atividade: 'Montem "camadas" em um pote transparente com terra, areia e pedrinhas, colocando conchas ou folhas em cada uma, e peçam a outro grupo que diga a ordem de formação. A regra "a de baixo é a mais antiga" só vale se as camadas não foram dobradas ou reviradas. As idades são arredondadas, o tempo está fora de escala e a coluna reúne fósseis que, na natureza, raramente aparecem todos no mesmo lugar.',
  },
  abas: [
    { id: 'fossil', rotulo: 'Fóssil', relogio: relogio3, mostrar: nomes },
    { id: 'camadas', rotulo: 'Camadas', mostrar: [['idades', 'Idades']] },
    { id: 'rochas', rotulo: 'Rochas', relogio: { duracao: 3600, porSegundo: 1, passo: 0.25 }, mostrar: nomes },
    { id: 'desafio', rotulo: 'Desafio', relogio: relogio3, mostrar: [...nomes, ['idades', 'Idades']] },
  ] satisfies Aba<Id>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    onde = { ...INICIO };
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    destino = 'soterrado';
    picareta = 4;
    abertas.clear();
    rocha = 'ignea';
    onde = { ...INICIO };
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** O que está em movimento: um golpe, as camadas chegando ou a rocha mudando. */
let acao: 'golpe' | 'deposito' | 'rocha' | null = null;
let mudando: { processo: Processo; antes: Rocha; de: { x: number; y: number } } | null = null;
function parar() { acao = null; mudando = null; anima.parar(); }
function fazer(qual: NonNullable<typeof acao>, ms: number) { anima.parar(); acao = qual; anima.tocar(ms, () => { acao = null; mudando = null; }); }

/* ---------- Peças arrastáveis ---------- */
const desenhoMundo = svg('g');
const pedra = svg('g');
const figura = svg('g');
pedra.append(svg('circle', { class: 'pega', r: 100 }), figura);
const pica = svg('g');
pica.innerHTML = '<rect class="pega" x="-48" y="-44" width="96" height="88" rx="14"/><path d="M-22 26L20-18" stroke="#8d5524" stroke-width="11" stroke-linecap="round"/><path d="M-6-34Q28-36 36 2" fill="none" stroke="#343a40" stroke-width="12" stroke-linecap="round"/>';
mundo.append(desenhoMundo, pedra, pica);

const camadaEmY = (y: number) => Math.min(4, Math.max(0, Math.floor((570 - y) / 100)));
function cavar(i: number) {
  const nova = Math.min(4, Math.max(0, i));
  const jaVista = nova === picareta && abertas.has(COLUNA[nova].id);
  if (acao === 'deposito') parar();
  picareta = nova;
  abertas.add(COLUNA[picareta].id);
  if (jaVista) palco.atualizar();
  else fazer('golpe', 750);
}
const rotularPica = arrastavel(palco.cena, pica, {
  rotulo: 'Picareta',
  aoPegar: (p) => cavar(camadaEmY(p.y)),
  aoArrastar: (p) => cavar(camadaEmY(p.y)),
  aoMover: (_, dy) => cavar(picareta - dy),
});

function transformar(p: Processo) {
  mudando = { processo: p, antes: rocha, de: { ...onde } };
  rocha = PROCESSOS[p].resultado;
  onde = { ...INICIO };
  fazer('rocha', 3400);
}
function moverPedra(x: number, y: number) {
  // Enquanto a rocha muda, ela não é arrastada.
  if (acao === 'rocha') return;
  onde = { x: Math.min(780, Math.max(220, x)), y: Math.min(520, Math.max(90, y)) };
  const destinoDaPedra = (Object.keys(POSTOS) as Processo[]).find((k) => Math.hypot(onde.x - POSTOS[k].x, onde.y - POSTOS[k].y) < 95);
  if (destinoDaPedra) transformar(destinoDaPedra);
  else palco.atualizar();
}
const rotularPedra = arrastavel(palco.cena, pedra, {
  rotulo: 'Amostra de rocha',
  aoArrastar: (p) => moverPedra(p.x, p.y),
  aoMover: (dx, dy) => moverPedra(onde.x + dx * 40, onde.y + dy * 40),
});

/* ---------- Fóssil ---------- */
function correr() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(DURACAO);
  else relogio.tocar();
}
const menuDestino = escolha<Destino>('Depois que o peixe morre', 'destino', [['soterrado', 'Coberto depressa'], ['exposto', 'Fica descoberto']], (v) => {
  destino = v;
  relogio.voltar();
});
const passar = el('button', { type: 'button' }, 'Passar o tempo');
passar.addEventListener('click', correr);
const nota = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('fossil').append(menuDestino.grupo, passar, nota);
const poeFossil = preverObservarExplicar('▶ Passar o tempo e observar', () => {
  destino = 'soterrado';
  correr();
});
const P_FOSSIL: Pergunta = { pergunta: 'Em que situação o peixe tem mais chance de virar fóssil?', opcoes: ['Coberto depressa por sedimentos', 'Descoberto no fundo do lago', 'Sobre lava derretida'], certa: 0, explicacao: 'Coberto, o corpo fica protegido de animais e de parte da decomposição. Lava destruiria os restos.' };
palco.rodape('fossil').append(secao('Investigar: prever e observar', false, poeFossil.caixa));

/* ---------- Camadas ---------- */
const depositar = el('button', { type: 'button' }, '▶ Ver as camadas se formarem');
depositar.addEventListener('click', () => { abertas.clear(); picareta = 4; fazer('deposito', 7000); });
const achado = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('camadas').append(el('p', { class: 'observacao' }, 'Arraste a picareta (ou use ↑ ↓) para descobrir os fósseis.'), depositar, achado);
const poeCamadas = preverObservarExplicar('▶ Cavar tudo e observar', () => {
  parar();
  COLUNA.forEach((c) => abertas.add(c.id));
  picareta = 0;
  palco.atualizar();
});
const P_CAMADAS: Pergunta = { pergunta: 'Sem revirar o terreno, onde deve estar o fóssil mais antigo?', opcoes: ['Na camada de cima', 'Na camada do meio', 'Na camada de baixo'], certa: 2, explicacao: 'Os sedimentos se depositam um sobre o outro: a camada de baixo se formou primeiro.' };
palco.rodape('camadas').append(secao('Investigar: prever e observar', false, poeCamadas.caixa));

/* ---------- Rochas ---------- */
const botoes = (Object.keys(PROCESSOS) as Processo[]).map((k) => {
  const b = el('button', { type: 'button' }, PROCESSOS[k].nome);
  b.addEventListener('click', () => transformar(k));
  return b;
});
const notaRocha = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('rochas').append(el('p', { class: 'observacao' }, 'Leve a rocha até um dos círculos ou use os botões.'), ...botoes, notaRocha);
const poeRocha = preverObservarExplicar('▶ Aplicar e observar', () => transformar('calor'));
const P_ROCHA: Pergunta = { pergunta: 'Um calcário sofre muito calor e pressão, sem derreter. Ele vira uma rocha…', opcoes: ['ígnea', 'metamórfica', 'sedimentar'], certa: 1, explicacao: 'Vira mármore, uma rocha metamórfica.' };
palco.rodape('rochas').append(secao('Investigar: prever e observar', false, poeRocha.caixa));
function novasPrevisoes() {
  poeFossil.definir(P_FOSSIL);
  poeCamadas.definir(P_CAMADAS);
  poeRocha.definir(P_ROCHA);
}

/* ---------- Desafios ---------- */
const vista = (v: typeof desafioVista) => () => {
  parar();
  desafioVista = v;
  destino = 'soterrado';
  abertas.clear();
  picareta = 4;
  rocha = 'sedimentar';
  onde = { ...INICIO };
  relogio.voltar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Cave até encontrar o trilobita.', explicacao: 'Ele está na camada mais funda, a mais antiga desta coluna.', conferir: () => COLUNA[picareta].id === 'trilobita', preparar: vista('camadas') },
  { enunciado: 'Transforme a rocha em uma rocha ígnea. (Arraste a amostra até um círculo ou use as setas.)', explicacao: 'Derretida, a rocha vira magma; ao esfriar, forma rocha ígnea.', conferir: () => rocha === 'ignea', preparar: vista('rochas') },
  { enunciado: 'Em qual tipo de rocha se encontra a maioria dos fósseis?', opcoes: ['Ígnea', 'Sedimentar', 'Metamórfica'], certa: 1, explicacao: 'Na sedimentar os restos podem ser cobertos sem serem destruídos por calor intenso.', preparar: vista('fossil') },
  { enunciado: 'Um fóssil está 3 camadas abaixo de outro, em terreno não revirado. Ele é…', opcoes: ['mais novo', 'mais antigo', 'da mesma idade'], certa: 1, explicacao: 'Camadas de baixo se formaram antes.', preparar: vista('camadas') },
  { enunciado: 'O mármore é uma rocha…', opcoes: ['ígnea', 'sedimentar', 'metamórfica'], certa: 2, explicacao: 'O mármore vem do calcário transformado por calor e pressão.', preparar: vista('rochas') },
]));
const passarDesafio = el('button', { type: 'button' }, 'Passar o tempo');
passarDesafio.addEventListener('click', correr);
palco.painel('desafio').append(trilha.caixa, passarDesafio);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const v = aba === 'desafio' ? desafioVista : aba;
  passarDesafio.hidden = desafioVista !== 'fossil';
  desenhoMundo.innerHTML = v === 'fossil' ? cenaLago(destino, tempo, mostrar) : v === 'camadas' ? cenaColuna(picareta, abertas, mostrar, { golpe: acao === 'golpe' ? anima.f : 1, deposito: acao === 'deposito' ? anima.f : 1 })
    : cenaCiclo(tempo, mostrar, rocha) + (acao === 'rocha' && mudando ? mudanca(mudando.processo, mudando.antes, rocha, mudando.de, anima.f, anima.f * 6) : '');
  pica.setAttribute('display', v === 'camadas' && acao !== 'deposito' ? 'inline' : 'none');
  pica.setAttribute('transform', `translate(${acao === 'golpe' ? 770 - 40 * Math.sin(Math.PI * Math.min(1, anima.f * 2)) : 770} ${520 - picareta * 100}) rotate(${acao === 'golpe' ? -55 * Math.sin(Math.PI * Math.min(1, anima.f * 2)) : 0})`);
  pedra.setAttribute('display', v === 'rochas' && acao !== 'rocha' ? 'inline' : 'none');
  pedra.setAttribute('transform', `translate(${onde.x} ${onde.y})`);
  if (figura.dataset.r !== rocha) {
    figura.dataset.r = rocha;
    figura.innerHTML = amostra(rocha);
  }
  const c = COLUNA[picareta];
  rotularPica(`Picareta na camada ${picareta + 1} de baixo para cima. Setas para cima e para baixo.`);
  rotularPedra(`Rocha ${ROCHAS[rocha].nome}. Leve com as setas até um círculo.`);
  menuDestino.marcar(destino);
  escrever(nota, faseEm(destino, tempo).texto);
  escrever(achado, abertas.has(c.id) ? `${c.fossil}, ${idadeEscrita(c.idade)}: ${c.detalhe}` : 'Nenhum fóssil descoberto ainda.');
  escrever(notaRocha, `${ROCHAS[rocha].nome} (${ROCHAS[rocha].exemplo}): ${ROCHAS[rocha].como}`);
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
