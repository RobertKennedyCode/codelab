/** Estados físicos (9º ano): aquecer e resfriar e ver o movimento das partículas. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { energiaEm, estado, marcos, mudanca, nomeDoEstado, porId, SUBSTANCIAS, type Substancia } from './calculos';
import { aVista, fogoOuGelo, grafico, laboratorio, particulas, recipiente, termometro, tripe, txt } from './desenho';
import './estilo.css';

type Tela = 'particulas' | 'curva' | 'desafio';
type Id = Substancia['id'];
const CURVA = 30;

let aba: Tela = 'particulas';
let substancia: Id = 'agua';
let potencia = 0;
let energia = 0;
let fase = 0;
let ultimo = 0;
let subCurva: Id = 'agua';
let sentido: 1 | -1 = 1;
const inicio = () => energiaEm(porId(substancia), porId(substancia).tf - (porId(substancia).tf - porId(substancia).tMin) / 2);
energia = inicio();

const mostrarPart: Array<[string, string]> = [['temperatura', 'Temperatura'], ['estado', 'Nome do estado']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'estados-fisicos.html',
  titulo: 'Estados físicos',
  descricao: 'Recipiente fechado com partículas sobre uma chapa que aquece ou resfria',
  roteiro: {
    objetivo: 'Explicar as mudanças de estado físico pelo modelo de partículas: organização, movimento e energia.',
    perguntas: [
      'O que muda no movimento das partículas quando a temperatura sobe?',
      'Durante a fusão, a chapa continua fornecendo calor. Para onde vai essa energia, se a temperatura não sobe?',
      'As partículas aumentam de tamanho ou mudam de substância quando o gelo derrete?',
      'Por que o ferro precisa de temperaturas tão mais altas que a água para derreter?',
    ],
    atividade: 'Em grupos, prevejam o formato do gráfico de temperatura no aquecimento do gelo, desenhem no caderno e comparem com a aba Curva. Repitam com outra substância. O desenho é um modelo: partículas não estão em escala, o termômetro da cena não tem graduação, o gás só fica visível no modelo de partículas, o tempo é acelerado, a pressão é de 1 atm e os calores específicos são aproximados. A água também evapora abaixo de 100 °C, o que este modelo de recipiente não mostra.',
  },
  abas: [
    { id: 'particulas', rotulo: 'Partículas', relogio: { duracao: 1e7, porSegundo: 1, passo: 0.5 }, mostrar: mostrarPart },
    { id: 'curva', rotulo: 'Curva', relogio: { duracao: CURVA, porSegundo: 1, passo: 1 }, mostrar: [['temperatura', 'Temperatura'], ['nomes', 'Nomes das mudanças']], cronometro: (t) => `${t.toFixed(1)} s`, cronometroADireita: true },
    { id: 'desafio', rotulo: 'Desafio', relogio: { duracao: 1e7, porSegundo: 1, passo: 0.5 }, mostrar: mostrarPart },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    ultimo = 0;
    definirPotencia(0);
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    substancia = 'agua';
    subCurva = 'agua';
    sentido = 1;
    potencia = 0;
    energia = inicio();
    fase = 0;
    ultimo = 0;
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;

/* ---------- Fonte de calor: botão arrastável e deslizante ---------- */
const fundo = svg('g');
const botaoCalor = svg('g', {}, svg('circle', { r: 27, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M0-18l9 12h-18zM0 18l9-12h-18z', fill: '#14182b' }), svg('circle', { class: 'pega', r: 36 }));
mundo.append(fundo, botaoCalor);
const NOMES_POTENCIA = ['Resfriar forte', 'Resfriar', 'Desligado', 'Aquecer', 'Aquecer forte'];
function definirPotencia(p: number) {
  const nova = Math.max(-2, Math.min(2, Math.round(p)));
  const mudou = nova !== potencia;
  potencia = nova;
  if (mudou && nova && !semMovimento() && !relogio.tocando && aba !== 'curva') relogio.tocar();
  else palco.atualizar();
}
const rotular = arrastavel(palco.cena, botaoCalor, {
  rotulo: 'Controle da chapa',
  aoArrastar: (p) => definirPotencia((330 - p.y) / 55),
  aoMover: (dx, dy) => definirPotencia(potencia + dx - dy),
});

/* ---------- Painéis ---------- */
function controles(tela: 'particulas' | 'desafio') {
  const menu = escolha<Id>('Substância', `subst-${tela}`, SUBSTANCIAS.map((s) => [s.id, s.nome]), (id) => {
    substancia = id;
    potencia = 0;
    energia = inicio();
    palco.atualizar();
  });
  const chapa = deslizante('Chapa', { min: -2, max: 2 }, (v) => NOMES_POTENCIA[v + 2], definirPotencia);
  const nota = el('p', { class: 'medida', 'aria-live': 'polite' });
  return { menu, chapa, nota };
}
const principais = controles('particulas');
const doDesafio = controles('desafio');
palco.painel('particulas').append(principais.menu.grupo, principais.chapa.caixa, principais.nota);

const menuCurva = escolha<Id>('Substância', 'subst-curva', SUBSTANCIAS.map((s) => [s.id, s.nome]), (id) => {
  subCurva = id;
  relogio.voltar();
});
const menuSentido = escolha<'1' | '-1'>('Processo', 'sentido', [['1', 'Aquecer'], ['-1', 'Resfriar']], (v) => {
  sentido = v === '1' ? 1 : -1;
  relogio.voltar();
});
const notaCurva = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('curva').append(menuCurva.grupo, menuSentido.grupo, notaCurva);

const poe = preverObservarExplicar('Aquecer e observar', () => {
  subCurva = 'agua';
  sentido = 1;
  relogio.voltar();
  if (semMovimento()) relogio.irPara(CURVA);
  else relogio.tocar();
});
function previsao() {
  poe.definir({
    pergunta: 'Um bloco de gelo a −40 °C vai ser aquecido sem parar até virar vapor. Como a temperatura se comporta?',
    opcoes: ['Sobe sempre, no mesmo ritmo', 'Sobe, para por um tempo em duas etapas e volta a subir', 'Sobe e depois desce quando a água ferve'],
    certa: 1,
    explicacao: 'Há dois patamares: a 0 °C (fusão) e a 100 °C (ebulição). Neles, a energia recebida é usada para separar as partículas, e não para agitá-las mais. O patamar da ebulição é bem maior.',
  });
}
palco.rodape('curva').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const comecar = (id: Id, t: number) => () => {
  substancia = id;
  potencia = 0;
  energia = energiaEm(porId(id), t);
  relogio.pausar();
};
const atual = () => estado(porId(substancia), energia);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Use a chapa até a água ficar toda líquida e aperte Conferir.', explicacao: 'No líquido as partículas continuam próximas, mas mudam de lugar umas entre as outras.', conferir: () => substancia === 'agua' && atual().liquido === 1, preparar: comecar('agua', -20) },
  { enunciado: 'Pare a água no meio da fusão, com gelo e líquido juntos, e aperte Conferir.', explicacao: 'Enquanto há os dois estados, a temperatura fica em 0 °C.', conferir: () => substancia === 'agua' && atual().solido > 0.05 && atual().liquido > 0.05, preparar: comecar('agua', -20) },
  { enunciado: 'O vapor está a 120 °C. Resfrie até haver gotas líquidas junto com o gás.', explicacao: 'É a condensação: as partículas perdem energia e voltam a se juntar.', conferir: () => substancia === 'agua' && atual().gas > 0.05 && atual().liquido > 0.05, preparar: comecar('agua', 120) },
  { enunciado: 'O que acontece com as partículas quando o gelo vira água líquida?', opcoes: ['Elas derretem', 'Continuam as mesmas, mas passam a se mover umas entre as outras', 'Viram outra substância'], certa: 1, explicacao: 'Mudança de estado é transformação física: a substância é a mesma.', preparar: comecar('agua', -5) },
  { enunciado: 'Qual dessas substâncias já é gás a 25 °C?', opcoes: ['Ferro', 'Álcool (etanol)', 'Nitrogênio'], certa: 2, explicacao: 'O nitrogênio ferve a −196 °C. É o gás mais abundante do ar.', preparar: comecar('nitrogenio', -225) },
]));
palco.painel('desafio').append(trilha.caixa, doDesafio.menu.grupo, doDesafio.chapa.caixa, doDesafio.nota);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
function desenhar({ aba: qual, tempo, mostrar }: Quadro<Tela>) {
  aba = qual;
  const dt = tempo - ultimo;
  ultimo = tempo;
  botaoCalor.setAttribute('display', qual === 'curva' ? 'none' : 'inline');
  if (qual === 'curva') {
    const s = porId(subCurva);
    const { total } = marcos(s);
    const f = tempo / CURVA;
    const de = sentido > 0 ? 0 : total;
    const e = sentido > 0 ? total * f : total * (1 - f);
    const est = estado(s, e);
    const caixa = { x: 150, y: 150, l: 230, a: 290 };
    fundo.innerHTML = laboratorio(541) + tripe(265, 446, 541, 115) + recipiente(caixa) + particulas(s, est, tempo, caixa) + grafico(s, de, e, mostrar.has('nomes'), { x: 430, y: 110, l: 410, a: 360 })
      + fogoOuGelo(tempo > 0 && tempo < CURVA ? sentido : 0, tempo, 265, 455)
      + (mostrar.has('temperatura') ? txt(`${Math.round(est.temperatura)} °C`, 265, 115) : '');
    menuCurva.marcar(subCurva);
    menuSentido.marcar(sentido > 0 ? '1' : '-1');
    escrever(notaCurva, tempo === 0 ? 'Aperte tocar para começar.' : mudanca(est, sentido) || (tempo >= CURVA ? 'Fim do processo.' : sentido > 0 ? 'Aquecendo…' : 'Resfriando…'));
    return;
  }
  const s = porId(substancia);
  const { total } = marcos(s);
  if (dt > 0 && dt < 5) {
    energia = Math.min(total, Math.max(0, energia + (dt * potencia * total) / 40));
    const t = estado(s, energia).temperatura;
    fase += dt * (0.35 + 0.9 * ((t - s.tMin) / (s.tMax - s.tMin)));
  }
  const est = estado(s, energia);
  const caixa = { x: 280, y: 85, l: 360, a: 370 };
  fundo.innerHTML = laboratorio(549) + tripe(460, 461, 549, 170) + recipiente(caixa) + particulas(s, est, fase, caixa) + aVista(s, est, 690, 12) + fogoOuGelo(potencia, tempo, 460, 463)
    + `<path d="M760 230v200" stroke="#14182b" stroke-width="6" stroke-linecap="round"/>` + txt('aquece', 760, 203) + txt('resfria', 760, 462)
    + termometro(s, est.temperatura, 205, 120, 280) + (mostrar.has('temperatura') ? txt(`${Math.round(est.temperatura)} °C`, 205, 90) : '')
    + (mostrar.has('estado') ? txt(nomeDoEstado(est), 460, 55, 'style="font-size:28px"') : '');
  botaoCalor.setAttribute('transform', `translate(760 ${330 - potencia * 45})`);
  rotular(`Controle da chapa: ${NOMES_POTENCIA[potencia + 2]}. Setas para cima aquecem, para baixo resfriam.`);
  for (const c of [principais, doDesafio]) {
    c.menu.marcar(substancia);
    c.chapa.definir(potencia);
    const m = mudanca(est, potencia);
    escrever(c.nota, m ? `${m} em andamento.` : potencia && !relogio.tocando ? 'Aperte tocar para o tempo passar.' : potencia ? (potencia > 0 ? 'Recebendo calor.' : 'Perdendo calor.') : 'Chapa desligada.');
  }
}

previsao();
palco.iniciar();
relogio.pausar();
