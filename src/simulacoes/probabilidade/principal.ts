/** Probabilidade (6º ano): moeda, um dado e dois dados, teoria × frequência. */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { decimal, EVENTOS, lancamentos, MAXIMO, ocorrencias, percentual, sinal, teorica, type Experimento } from './calculos';
import { cena as desenharCena, MESA } from './desenho';
import './estilo.css';

type Id = Experimento | 'desafio';
const EXPERIMENTOS: Experimento[] = ['moeda', 'dado', 'dados'];
let semente = 2026;
const gerar = () => ({ moeda: lancamentos('moeda', semente), dado: lancamentos('dado', semente + 1), dados: lancamentos('dados', semente + 2) });
let listas = gerar();
const escolhido: Record<Experimento, number> = { moeda: 0, dado: 0, dados: 0 };
let abaAtual: Id = 'moeda';
/** Lançamento único em andamento: o relógio para quando chega aqui. */
let meta: number | null = null;

const relogioDe = { duracao: MAXIMO, porSegundo: 1.2, passo: 1 };
const MOSTRAR: Array<[string, string]> = [['numeros', 'Contagens'], ['calculo', 'Probabilidade'], ['frequencia', 'Frequência'], ['teorica', 'Linha teórica']];
const abas: Aba<Id>[] = [
  { id: 'moeda', rotulo: 'Moeda', relogio: relogioDe, mostrar: MOSTRAR },
  { id: 'dado', rotulo: 'Um dado', relogio: relogioDe, mostrar: MOSTRAR },
  { id: 'dados', rotulo: 'Dois dados', relogio: relogioDe, mostrar: [...MOSTRAR, ['espaco', 'Tabela dos pares']] },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogioDe, mostrar: [['numeros', 'Contagens'], ['espaco', 'Tabela dos pares']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'probabilidade.html',
  titulo: 'Probabilidade',
  descricao: 'Mesa de lançamentos, gráfico de barras e evolução da frequência',
  roteiro: {
    objetivo: 'Calcular probabilidades em espaços equiprováveis, escrevê-las como fração, decimal e porcentagem e compará-las com a frequência em muitos lançamentos.',
    perguntas: [
      'Depois de sair cara cinco vezes seguidas, coroa fica mais provável?',
      'Por que 10 lançamentos quase nunca dão a mesma porcentagem da teoria? E 1000?',
      'Que evento do dado tem a mesma probabilidade de "sair cara" na moeda?',
      'Por que a soma 7 aparece mais que a soma 2 com dois dados?',
    ],
    atividade: 'Cada grupo escolhe um evento, calcula a probabilidade no caderno, prevê a frequência em 20 lançamentos, lança e registra. Juntem os resultados da turma e comparem. Os lançamentos do computador são pseudoaleatórios; repitam com uma moeda ou um dado de verdade.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    meta = null;
    // O palco retoma o relógio depois da troca: aqui os dados só rolam a pedido.
    queueMicrotask(() => relogio.pausar());
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    meta = null;
    semente = 2026;
    listas = gerar();
    for (const e of EXPERIMENTOS) {
      escolhido[e] = 0;
      seletores[e].value = '0';
      poes[e].definir(PERGUNTAS[e]);
    }
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');

/** Muitos lançamentos de uma vez: as barras e a linha crescem à vista, em vez de saltar. */
let [de, ate] = [0, 0];
const anima = animador(() => { if (anima.ativo) relogio.irPara(Math.round(de + (ate - de) * anima.f)); });
function saltar(n: number) {
  meta = null;
  anima.parar();
  relogio.pausar();
  [de, ate] = [Math.floor(relogio.tempo + 1e-6), Math.min(MAXIMO, n)];
  if (ate - de < 5) return relogio.irPara(ate);
  anima.tocar(ate - de < 50 ? 1600 : 2600, () => relogio.irPara(ate));
}
/** Lança uma vez, com o voo animado. */
function lancar() {
  anima.parar();
  const proximo = Math.floor(relogio.tempo + 1e-6) + 1;
  if (semMovimento()) return saltar(proximo);
  meta = proximo;
  relogio.tocar();
}

/* ---------- Lançar arrastando a moeda ou o dado ---------- */
let segurando = false;
const mao = svg('g', { class: 'alca' }, svg('rect', { class: 'area', x: MESA.x - 120, y: MESA.y - 100, width: 240, height: 180, rx: 20 }));
arrastavel(cena, mao, {
  rotulo: 'Lançar: arraste e solte, ou use Enter ou a seta para cima.',
  aoPegar: () => (segurando = true),
  aoArrastar: () => {},
  aoMover: (_, dy) => { if (dy < 0) lancar(); },
});
mao.addEventListener('pointerup', () => {
  if (segurando) lancar();
  segurando = false;
});
mao.addEventListener('pointercancel', () => (segurando = false));
mao.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  lancar();
});
mundo.append(fundo, mao);

/* ---------- Painéis ---------- */
const PERGUNTAS: Record<Experimento, Pergunta> = {
  moeda: {
    pergunta: 'Em 10 lançamentos de uma moeda, saem exatamente 5 caras?',
    opcoes: ['Sim, sempre', 'Às vezes: o número varia', 'Não, nunca'],
    certa: 1,
    explicacao: 'A probabilidade é 1/2 a cada lançamento, mas em poucas repetições a frequência oscila bastante. Lance muitas vezes e veja a linha se aproximar de 50%.',
  },
  dado: {
    pergunta: 'Em um dado honesto, qual face tem mais chance de sair?',
    opcoes: ['A face 6', 'A face 1', 'Todas têm a mesma'],
    certa: 2,
    explicacao: 'São 6 resultados igualmente prováveis: cada face tem probabilidade 1/6, cerca de 16,7%. Com poucas jogadas as barras ficam desiguais; com muitas, se parecem.',
  },
  dados: {
    pergunta: 'Lançando dois dados, qual soma deve sair mais?',
    opcoes: ['2', '7', '12'],
    certa: 1,
    explicacao: 'A soma 7 aparece em 6 dos 36 pares; 2 e 12, em apenas 1. Ligue a "Tabela dos pares" para conferir.',
  },
};
const poes = {} as Record<Experimento, ReturnType<typeof preverObservarExplicar>>;
const seletores = {} as Record<Experimento, HTMLSelectElement>;
const leituras = {} as Record<Experimento, HTMLElement>;
const calculos = {} as Record<Experimento, HTMLElement>;

/** Cartão "a/b = decimal = porcentagem". */
const cartao = (classe: string, titulo: string, a: number, b: number) =>
  el('p', { class: classe }, el('span', {}, titulo), el('strong', {}, b ? `${a}/${b} ${sinal(a / b, 3)} ${decimal(a / b)} ${sinal(a / b, 3)} ${percentual(a / b)}` : 'lance primeiro'));
for (const e of EXPERIMENTOS) {
  const lista = el('select', { id: `evento-${e}` }, ...EVENTOS[e].map((ev, i) => el('option', { value: String(i) }, ev.rotulo)));
  lista.addEventListener('change', () => {
    escolhido[e] = Number(lista.value);
    palco.atualizar();
  });
  seletores[e] = lista;
  leituras[e] = el('p', { class: 'nota', role: 'status' });
  calculos[e] = el('div', { class: 'calculos' });
  palco.painel(e).append(
    el('label', { class: 'campo' }, 'Evento observado', lista),
    el('div', { class: 'numeros', role: 'group', 'aria-label': 'Lançar' },
      botao('Lançar 1', lancar),
      ...[10, 100, 1000].map((q) => botao(`+${q}`, () => saltar(Math.floor(relogio.tempo) + q), 'opcional'))),
    botao('Começar outra série', () => {
      semente += 11;
      listas = gerar();
      saltar(0);
    }, 'opcional'),
  );
  poes[e] = preverObservarExplicar(e === 'moeda' ? 'Lançar 10 e observar' : 'Lançar 1000 e observar', () => saltar(e === 'moeda' ? 10 : 1000));
  poes[e].definir(PERGUNTAS[e]);
  palco.rodape(e).append(calculos[e], secao('Prever e observar', false, poes[e].caixa), leituras[e]);
}

/* ---------- Desafios ---------- */
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'no dado, qual é a probabilidade de sair número par?', opcoes: ['1/6', '1/2', '2/6'], certa: 1, explicacao: '2, 4 e 6: 3 favoráveis em 6 possíveis = 1/2 = 50%.', preparar: () => saltar(0) },
  { enunciado: 'no dado, qual é a probabilidade de sair um número maior que 4?', opcoes: ['1/3', '1/2', '4/6'], certa: 0, explicacao: 'Só 5 e 6: 2/6 = 1/3, cerca de 33,3%.' },
  { enunciado: 'uma sacola tem 3 bolas azuis e 1 vermelha, iguais no tato. Qual é a chance de tirar a vermelha?', opcoes: ['50%', '33%', '25%'], certa: 2, explicacao: '1 favorável em 4 possíveis: 1/4 = 0,25 = 25%.' },
  { enunciado: 'saíram 3 caras seguidas. No próximo lançamento, a chance de coroa é…', opcoes: ['maior que 50%', '50%', 'menor que 50%'], certa: 1, explicacao: 'A moeda não tem memória: cada lançamento continua com 1/2.' },
  { enunciado: 'lance pelo menos 100 vezes e confira.', explicacao: 'Com muitas repetições, a frequência costuma ficar perto da probabilidade, mas raramente é idêntica.', conferir: () => relogio.tempo >= 100, preparar: () => saltar(0) },
]));
palco.painel('desafio').append(trilha.caixa, el('div', { class: 'numeros' }, botao('Lançar 1', lancar), botao('+100', () => saltar(Math.floor(relogio.tempo) + 100), 'opcional')));

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, tocando, mostrar }: Quadro<Id>) {
  const e: Experimento = aba === 'desafio' ? 'dado' : aba;
  const evento = EVENTOS[e][aba === 'desafio' ? 0 : escolhido[e]];
  let t = tempo;
  if (meta !== null) {
    if (!tocando) meta = null;
    else if (tempo >= meta) {
      const fim = meta;
      meta = null;
      t = fim;
      queueMicrotask(() => relogio.irPara(fim));
    }
  }
  pintar(fundo, desenharCena({ e, lista: listas[e], t, evento, mostrar: aba === 'desafio' ? new Set([...mostrar].filter((m) => m === 'numeros' || m === 'espaco')) : mostrar, semGiro: semMovimento() }));
  if (aba === 'desafio') return;
  // O leitor de tela ouve o resultado só com o relógio parado.
  const n = Math.floor(t + 1e-6);
  const k = ocorrencias(listas[e], n, evento);
  const { favoraveis, possiveis } = teorica(e, evento);
  calculos[e].replaceChildren(
    ...(mostrar.has('calculo') ? [cartao('teoria', 'Probabilidade: favoráveis ÷ possíveis', favoraveis, possiveis)] : []),
    ...(mostrar.has('frequencia') ? [cartao('frequencia', 'Frequência: saiu ÷ lançamentos', k, n)] : []),
  );
  const texto = tocando || anima.ativo ? '' : n ? `Em ${n} ${n === 1 ? 'lançamento' : 'lançamentos'}, “${evento.rotulo}” saiu ${k} ${k === 1 ? 'vez' : 'vezes'} (${percentual(k / n)}).` : `Nenhum lançamento ainda. São ${possiveis} resultados possíveis.`;
  if (leituras[e].textContent !== texto) leituras[e].textContent = texto;
}

palco.iniciar();
// Começa parado: os resultados não aparecem antes da previsão.
relogio.pausar();
