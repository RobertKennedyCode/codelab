/** Transformações químicas (6º ano): misturar, aquecer e procurar evidências. */
import { animador } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { avanco, DURACAO, EVIDENCIAS, EXPERIENCIAS, pistasCertas, porId, temperatura, type Evidencia, type Id } from './calculos';
import { ALVO, cena, ingrediente, jorro, ORIGEM, texto, voo } from './desenho';
import './estilo.css';

type Tela = 'bancada' | 'calor' | 'desafio';
const inicial = { bancada: 'efervescencia' as Id, calor: 'bolo' as Id };
const atual = { ...inicial };
let abaAtual: Tela = 'bancada';
let desafioId: Id = 'sal';
let posto = false;
let arraste: { x: number; y: number } = { ...ORIGEM };
const marcadas = new Set<Evidencia>();

const relogio3 = { duracao: DURACAO, porSegundo: 1, passo: 1 };
const mostrar: Array<[string, string]> = [['modelo', 'Modelo das partículas'], ['termometro', 'Termômetro'], ['resumo', 'O que observei']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'transformacoes-quimicas.html',
  titulo: 'Transformações químicas',
  descricao: 'Bancada e fogão onde se juntam e se aquecem materiais',
  roteiro: {
    objetivo: 'Identificar evidências de transformações químicas em misturas e aquecimentos do dia a dia, e diferenciá-las de misturas e mudanças de estado.',
    perguntas: [
      'Que pistas indicaram que surgiu um material novo? Uma pista sozinha basta?',
      'A água fervendo solta bolhas. Por que isso não é uma transformação química?',
      'Onde o sal foi parar quando se misturou à água? Como provar?',
      'Que transformações químicas acontecem na cozinha da sua casa?',
    ],
    atividade: 'Em grupos, preencham uma tabela com cada experiência: previsão, pistas observadas e conclusão. Depois, com um adulto, repitam vinagre + bicarbonato em um copo grande. Na simulação o tempo é acelerado e as temperaturas são aproximadas. Fogo, forno e panelas só com um adulto.',
  },
  abas: [
    { id: 'bancada', rotulo: 'Misturar', relogio: relogio3, mostrar },
    { id: 'calor', rotulo: 'Aquecer', relogio: relogio3, mostrar },
    { id: 'desafio', rotulo: 'Desafio', relogio: relogio3, mostrar },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    limpar();
    if (aba === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    Object.assign(atual, inicial);
    desafioId = 'sal';
    limpar();
    novaPrevisao();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
/** O material sendo levado e despejado. */
const anima = animador(() => palco.atualizar());

const idAtual = (): Id => (abaAtual === 'desafio' ? desafioId : atual[abaAtual]);
function limpar() {
  anima.parar();
  posto = false;
  arraste = { ...ORIGEM };
  marcadas.clear();
  relogio.voltar();
}

/* ---------- Ingrediente arrastável ---------- */
const desenhoMundo = svg('g');
const alvo = svg('g', {}, svg('rect', { class: 'pega', x: -58, y: -70, width: 140, height: 130, rx: 14 }));
const figura = svg('g');
alvo.append(figura);
mundo.append(desenhoMundo, alvo);

/** Coloca o material e dá início à experiência. */
function juntar() {
  if (posto || anima.ativo) return;
  relogio.voltar();
  if (semMovimento()) {
    posto = true;
    relogio.irPara(DURACAO);
    return;
  }
  anima.tocar(1600, () => {
    posto = true;
    relogio.voltar();
    relogio.tocar();
  });
}
const perto = () => Math.hypot(arraste.x - ALVO.x, arraste.y - ALVO.y) < 130;
function mover(x: number, y: number) {
  if (posto || anima.ativo) return;
  arraste = { x: Math.min(800, Math.max(190, x)), y: Math.min(470, Math.max(100, y)) };
  if (perto()) juntar();
  else palco.atualizar();
}
const rotular = arrastavel(palco.cena, alvo, {
  rotulo: 'Material',
  aoArrastar: (p) => mover(p.x, p.y),
  aoMover: (dx, dy) => mover(arraste.x + dx * 40, arraste.y + dy * 40),
});

/* ---------- Painéis ---------- */
function painelDaAba(tela: 'bancada' | 'calor') {
  const lista = EXPERIENCIAS.filter((e) => e.onde === tela);
  const menu = escolha<Id>(tela === 'bancada' ? 'O que misturar' : 'O que aquecer', `mistura-${tela}`, lista.map((e) => [e.id, e.rotulo]), (id) => {
    atual[tela] = id;
    limpar();
    novaPrevisao();
    palco.atualizar();
  });
  const botaoJuntar = el('button', { type: 'button' }, tela === 'bancada' ? 'Juntar' : 'Levar ao fogo');
  botaoJuntar.addEventListener('click', juntar);
  const nota = el('p', { class: 'medida', 'aria-live': 'polite' });
  const poe = preverObservarExplicar(tela === 'bancada' ? '▶ Juntar e observar' : '▶ Aquecer e observar', () => {
    limpar();
    juntar();
  });
  palco.painel(tela).append(menu.grupo, botaoJuntar, nota);
  const caderno = el('fieldset', {}, el('legend', {}, 'Que pistas você viu?'));
  const caixas = (Object.keys(EVIDENCIAS) as Evidencia[]).map((k) => {
    const c = el('input', { type: 'checkbox' });
    c.addEventListener('change', () => {
      if (c.checked) marcadas.add(k);
      else marcadas.delete(k);
      retorno.textContent = '';
    });
    caderno.append(el('label', { class: 'opcao' }, c, el('span', {}, EVIDENCIAS[k])));
    return { k, c };
  });
  const retorno = el('p', { class: 'medida', 'aria-live': 'polite' });
  const conferir = el('button', { type: 'button' }, '✔ Conferir pistas');
  conferir.addEventListener('click', () => {
    const e = porId(idAtual());
    retorno.textContent = !posto || relogio.tempo < DURACAO ? 'Primeiro faça a experiência até o fim.' : pistasCertas(e, marcadas) ? '✔ Seu caderno confere!' : '✘ Falta ou sobra alguma pista. Observe de novo.';
  });
  palco.rodape(tela).append(secao('Investigar: prever e observar', false, poe.caixa), secao('Caderno de pistas', false, caderno, conferir, retorno));
  return { menu, nota, poe, botaoJuntar, limparCaderno: () => { caixas.forEach(({ k, c }) => (c.checked = marcadas.has(k))); if (!posto) retorno.textContent = ''; } };
}
const paineis = { bancada: painelDaAba('bancada'), calor: painelDaAba('calor') };

function novaPrevisao() {
  for (const tela of ['bancada', 'calor'] as const) {
    const e = porId(atual[tela]);
    paineis[tela].poe.definir({
      pergunta: `${e.rotulo}: vai surgir algum material novo?`,
      opcoes: ['Sim, surge material novo', 'Não, continuam os mesmos materiais'],
      certa: e.nova ? 0 : 1,
      explicacao: `${e.observado} ${e.explicacao} Tempo na vida real: ${e.duracao}.`,
    });
  }
}

/* ---------- Desafio ---------- */
const preparar = (id: Id) => () => {
  desafioId = id;
  limpar();
  palco.atualizar();
};
const feito = () => posto && relogio.tempo >= DURACAO;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Junte o material ao copo e observe até o fim. O que aconteceu com o sal?', opcoes: ['Virou outro material', 'Dissolveu e continua lá', 'Deixou de existir'], certa: 1, explicacao: 'O sal se dissolveu. Evaporando a água, ele reaparece.', preparar: preparar('sal') },
  { enunciado: 'Faça a experiência. Qual pista mostra que se formou um gás novo?', opcoes: ['As bolhas e a espuma', 'O copo ser de vidro', 'O líquido estar parado'], certa: 0, explicacao: 'As bolhas são de gás carbônico, formado na reação.', preparar: preparar('efervescencia') },
  { enunciado: 'A água ferve e solta bolhas. É transformação química?', opcoes: ['Sim, porque tem bolhas', 'Não: é a mesma água, agora como vapor', 'Sim, porque esquentou'], certa: 1, explicacao: 'Mudança de estado não cria material novo.', preparar: preparar('fervura') },
  { enunciado: 'Molhe a palha de aço e espere até o fim do tempo. Depois aperte Conferir.', explicacao: 'A cor mudou porque se formou ferrugem, um material novo.', conferir: feito, preparar: preparar('ferrugem') },
  { enunciado: 'Qual destas é uma transformação química?', opcoes: ['Derreter gelo', 'Assar um bolo', 'Misturar areia e água'], certa: 1, explicacao: 'No forno surgem materiais novos, com outra cor, textura e cheiro.', preparar: preparar('bolo') },
]));
const botaoDesafio = el('button', { type: 'button' }, 'Fazer a experiência');
botaoDesafio.addEventListener('click', juntar);
const notaDesafio = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('desafio').append(trilha.caixa, botaoDesafio, notaDesafio);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
function desenhar({ aba, tempo, mostrar: ligados }: Quadro<Tela>) {
  abaAtual = aba;
  const e = porId(idAtual());
  const p = posto ? avanco(tempo) : 0;
  const voando = anima.ativo;
  const rotulo = voando ? `${e.leva}…` : !posto ? `Arraste: ${e.leva}` : p < 1 ? 'Acontecendo…' : 'Fim da experiência';
  desenhoMundo.innerHTML = cena({ id: e.id, onde: e.onde, posto, p, t: tempo, temp: temperatura(e, p), mostrar: ligados, rotulo, voando })
    + (voando && e.onde === 'bancada' ? jorro(e.id, anima.f) : '')
    + (ligados.has('resumo') && posto && p >= 1 ? (e.evidencias.length ? e.evidencias : [null]).map((k, i) => texto(k ? `✔ ${EVIDENCIAS[k]}` : 'nenhuma das pistas', 500, 50 + i * 34)).join('') : '');
  const chave = `${e.id}${voando}`;
  if (figura.dataset.id !== chave) {
    figura.innerHTML = ingrediente(e.id, voando);
    (figura as SVGElement).dataset.id = chave;
  }
  const v = voando ? voo(e.id, e.onde, arraste, anima.f) : { ...arraste, giro: 0 };
  alvo.setAttribute('transform', `translate(${v.x} ${v.y}) rotate(${v.giro})`);
  alvo.setAttribute('display', posto ? 'none' : 'inline');
  rotular(`${e.leva}. Leve até o ${e.onde === 'bancada' ? 'copo' : 'fogo'} com as setas.`);

  const situacao = !posto ? 'Ainda não começou.' : p < 1 ? 'Observe…' : e.observado;
  for (const tela of ['bancada', 'calor'] as const) {
    const painel = paineis[tela];
    painel.menu.marcar(atual[tela]);
    painel.botaoJuntar.disabled = posto || voando;
    escrever(painel.nota, situacao);
    painel.limparCaderno();
  }
  botaoDesafio.disabled = posto || voando;
  escrever(notaDesafio, situacao);
}

novaPrevisao();
palco.iniciar();
relogio.pausar();
