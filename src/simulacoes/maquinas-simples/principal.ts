/** Máquinas simples (7º ano): alavancas, roldanas e plano inclinado. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { ajustar, ARRANJOS, cordaPuxada, forcaEquilibrio, forcaRampa, forcaRoldana, resultado, trabalho, TRECHOS, type Classe, type Roldana } from './calculos';
import { CHAO, cenaAlavanca, cenaRampa, cenaRoldana, comprimentoDeX, DEFS, sDeX, xBarra, xPe } from './desenho';
import './estilo.css';

type Id = 'alavanca' | 'roldana' | 'rampa' | 'desafio';
type Maquina = 'alavanca' | 'roldana' | 'rampa';
const inicial = () => ({
  maquina: 'alavanca' as Maquina,
  alavanca: { ...ARRANJOS.interfixa },
  massa: 40,
  aplicada: 200,
  roldana: 'fixa' as Roldana,
  comprimento: 3,
  atrito: false,
});
let s = inicial();
let abaAtual: Id = 'alavanca';

const relogio = { duracao: 4, porSegundo: 1, passo: 0.5 };
const abas: Aba<Id>[] = [
  { id: 'alavanca', rotulo: 'Alavancas', relogio, mostrar: [['forcas', 'Forças'], ['bracos', 'Braços']] },
  { id: 'roldana', rotulo: 'Roldanas', relogio, mostrar: [['forcas', 'Forças'], ['trechos', 'Trechos de corda'], ['distancias', 'Distâncias']] },
  { id: 'rampa', rotulo: 'Plano inclinado', relogio, mostrar: [['forcas', 'Forças'], ['medidas', 'Medidas']] },
  { id: 'desafio', rotulo: 'Desafios', relogio, mostrar: [['forcas', 'Forças'], ['bracos', 'Braços / medidas']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'maquinas-simples.html',
  titulo: 'Máquinas simples',
  descricao: 'Alavanca, roldanas e rampa levantando uma caixa',
  roteiro: {
    objetivo: 'Explicar como alavancas, roldanas e planos inclinados mudam a força necessária, relacionar esse ganho com a distância percorrida e discutir usos ao longo da história.',
    perguntas: [
      'Onde pôr o apoio para levantar a caixa com menos força? O que se perde em troca?',
      'A roldana fixa não diminui a força. Então por que é usada em poços e mastros?',
      'Uma rampa mais comprida exige menos força. O trabalho total muda?',
      'Que máquinas simples há na tesoura, no abridor de garrafas, na pinça e na escada rolante?',
    ],
    atividade: 'Em grupos, projetar uma solução para levar uma geladeira a um caminhão ou tirar água de um poço, escolhendo e justificando a máquina simples. Pesquisar um uso histórico: alavancas e rampas em obras antigas, o shaduf egípcio, roldanas em navios. Simplificações: máquinas ideais (barra, corda e roldanas sem peso), g = 10 N/kg e atrito só na rampa, quando ligado.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicial();
    for (const p of previsoes) p.definir();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

/** Mudou a montagem: volta o movimento ao começo. */
const mudar = () => {
  palco.relogio.voltar();
};

/* ---------- Alças arrastáveis ---------- */
const desenhoMundo = svg('g');
mundo.append(desenhoMundo);
function alca(cor: string, nome: string) {
  const rotulo = svg('text', { y: 6, 'text-anchor': 'middle', fill: '#fff' });
  rotulo.textContent = nome;
  return svg('g', {}, svg('rect', { x: -60, y: -38, width: 120, height: 76, fill: '#fff', 'fill-opacity': 0.001 }), svg('rect', { x: -52, y: -20, width: 104, height: 40, rx: 20, fill: cor, stroke: '#fff', 'stroke-width': 3 }), rotulo);
}
const PECAS = [['carga', 'carga', '#a61e4d'], ['apoio', 'apoio', '#343a40'], ['forca', 'força', '#1864ab']] as const;
const alcas = PECAS.map(([qual, nome, cor]) => {
  const g = alca(cor, `⇔ ${nome}`);
  const mover = (x: number) => {
    const nova = ajustar(s.alavanca, qual, x);
    if (nova === s.alavanca || nova[qual] === s.alavanca[qual]) return;
    s.alavanca = nova;
    mudar();
  };
  const rotular = arrastavel(cena, g, {
    rotulo: `Posição: ${nome}`,
    aoArrastar: (p) => mover(sDeX(p.x)),
    aoMover: (dx, dy) => mover(s.alavanca[qual] + (dx || -dy) * 0.25),
  });
  mundo.append(g);
  return { qual, nome, g, rotular };
});
const peRampa = alca('#343a40', '⇔ rampa');
const moverRampa = (L: number) => {
  const novo = Math.round(Math.max(2, Math.min(6, L)) * 2) / 2;
  if (novo !== s.comprimento) {
    s.comprimento = novo;
    mudar();
  }
};
const rotularRampa = arrastavel(cena, peRampa, {
  rotulo: 'Pé da rampa',
  aoArrastar: (p) => moverRampa(comprimentoDeX(p.x)),
  aoMover: (dx, dy) => moverRampa(s.comprimento + (-dx || dy) * 0.5),
});
mundo.append(peRampa);

/* ---------- Controles ---------- */
const n = (v: number, casas = 0) => v.toFixed(casas).replace('.', ',');
const criar = (rotulo: string, faixa: { min: number; max: number; passo: number }, fmt: (v: number) => string, fixar: (v: number) => void) =>
  deslizante(rotulo, faixa, fmt, (v) => {
    fixar(v);
    mudar();
  });
const controlesMassa = () => criar('Massa da caixa', { min: 10, max: 100, passo: 5 }, (v) => `${v} kg`, (v) => (s.massa = v));
const controlesForca = () => criar('Força que você faz', { min: 0, max: 1200, passo: 10 }, (v) => `${v} N`, (v) => (s.aplicada = v));
const massas = { alavanca: controlesMassa(), roldana: controlesMassa(), rampa: controlesMassa(), desafio: controlesMassa() };
const forcas = { alavanca: controlesForca(), roldana: controlesForca(), rampa: controlesForca(), desafio: controlesForca() };
const leituras = Object.fromEntries((['alavanca', 'roldana', 'rampa', 'desafio'] as Id[]).map((id) => [id, el('p', { class: 'medida', 'aria-live': 'polite' })])) as unknown as Record<Id, HTMLElement>;

const escolhaClasse = escolha<Classe>('Tipo de alavanca', 'classe', [['interfixa', 'Interfixa'], ['inter-resistente', 'Inter-resistente'], ['interpotente', 'Interpotente']], (v) => {
  s.alavanca = { ...ARRANJOS[v] };
  mudar();
});
const exemplo = el('p', { class: 'explicacao' });
const EXEMPLOS: Record<Classe, string> = {
  interfixa: 'Apoio no meio. Exemplos: gangorra, tesoura, pé de cabra.',
  'inter-resistente': 'Carga no meio. Exemplos: carrinho de mão, quebra-nozes, abridor de garrafas.',
  interpotente: 'Força no meio. Exemplos: pinça, vara de pescar, antebraço.',
};
const escolhaRoldana = escolha<Roldana>('Montagem', 'roldana', [['fixa', 'Fixa'], ['movel', 'Móvel + fixa'], ['talha', 'Talha (4 trechos)']], (v) => {
  s.roldana = v;
  mudar();
});
const atrito = el('input', { type: 'checkbox' });
atrito.addEventListener('change', () => {
  s.atrito = atrito.checked;
  mudar();
});
const ctrlRampa = criar('Comprimento da rampa', { min: 2, max: 6, passo: 0.5 }, (v) => `${n(v, 1)} m`, (v) => (s.comprimento = v));

palco.painel('alavanca').append(escolhaClasse.grupo, massas.alavanca.caixa, forcas.alavanca.caixa, leituras.alavanca);
palco.painel('roldana').append(escolhaRoldana.grupo, massas.roldana.caixa, forcas.roldana.caixa, leituras.roldana);
palco.painel('rampa').append(ctrlRampa.caixa, el('label', { class: 'opcao' }, atrito, el('span', {}, 'Rampa com atrito')), massas.rampa.caixa, forcas.rampa.caixa, leituras.rampa);

/* ---------- Prever, observar, explicar ---------- */
function previsao(aba: Maquina, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    mudar();
    if (semMovimento()) palco.relogio.irPara(palco.relogio.duracao);
    else palco.relogio.tocar();
  });
  poe.definir(pergunta);
  palco.rodape(aba).append(secao('Investigar: prever e observar', false, poe.caixa));
  return { definir: () => poe.definir(pergunta) };
}
const previsoes = [
  previsao('alavanca', { pergunta: 'Numa alavanca interfixa, o apoio vai para perto da carga. A força necessária…', opcoes: ['diminui', 'aumenta', 'não muda'], certa: 0, explicacao: 'O braço da força fica maior que o da carga. Basta menos força, mas a mão precisa descer um caminho maior.' },
    () => Object.assign(s, { alavanca: { ...ARRANJOS.interfixa, apoio: 1 }, massa: 60, aplicada: 250 })),
  previsao('roldana', { pergunta: 'Com uma roldana móvel, para a caixa subir 1 m, quanto de corda se puxa?', opcoes: ['Meio metro', '1 metro', '2 metros'], certa: 2, explicacao: 'Dois trechos sustentam a carga: cada um precisa encurtar 1 m. A força cai à metade e a distância dobra.' },
    () => Object.assign(s, { roldana: 'movel', massa: 40, aplicada: 220 })),
  previsao('rampa', { pergunta: 'Sem atrito, dobrando o comprimento da rampa (mesma altura), a força…', opcoes: ['cai à metade', 'dobra', 'continua igual'], certa: 0, explicacao: 'Força × comprimento é o mesmo (peso × altura). Com o dobro do caminho, basta metade da força.' },
    () => Object.assign(s, { comprimento: 6, atrito: false, massa: 60, aplicada: 160 })),
];

/* ---------- Desafios ---------- */
const montar = (m: Maquina, extra: Partial<ReturnType<typeof inicial>>) => () => {
  s = { ...inicial(), maquina: m, ...extra };
  mudar();
};
const levanta = (necessaria: number) => resultado(s.aplicada, necessaria) >= 0;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Levante a caixa de 80 kg fazendo no máximo 200 N. Arraste o apoio e ajuste a força.', explicacao: 'Apoio perto da carga: braço da força bem maior que o da carga.', preparar: montar('alavanca', { massa: 80, aplicada: 100 }), conferir: () => s.massa === 80 && s.aplicada <= 200 && levanta(forcaEquilibrio(s.alavanca, s.massa)) },
  { enunciado: 'Um balde de 60 kg precisa subir e você só consegue fazer 160 N. Escolha a montagem e a força.', explicacao: 'A talha reparte o peso em 4 trechos: 600 N ÷ 4 = 150 N.', preparar: montar('roldana', { massa: 60, aplicada: 100 }), conferir: () => s.massa === 60 && s.aplicada <= 160 && levanta(forcaRoldana(s.roldana, s.massa)) },
  { enunciado: 'Suba a caixa de 100 kg pela rampa, com atrito, fazendo no máximo 500 N.', explicacao: 'Com rampa longa, a força necessária cai, mesmo com atrito.', preparar: montar('rampa', { massa: 100, aplicada: 300, atrito: true, comprimento: 2 }), conferir: () => s.massa === 100 && s.atrito && s.aplicada <= 500 && levanta(forcaRampa(s.massa, s.comprimento, s.atrito)) },
  { enunciado: 'O que uma máquina simples ideal NÃO faz?', opcoes: ['Diminuir o trabalho total', 'Diminuir a força necessária', 'Mudar o sentido da força'], certa: 0, explicacao: 'O que se ganha em força paga-se em distância. O trabalho não diminui.', preparar: montar('roldana', {}) },
  { enunciado: 'O carrinho de mão é uma alavanca de que tipo?', opcoes: ['Interfixa', 'Inter-resistente', 'Interpotente'], certa: 1, explicacao: 'A carga fica entre a roda (apoio) e as mãos (força).', preparar: montar('alavanca', {}) },
]));
const classeDesafio = escolha<Roldana>('Montagem', 'roldana-desafio', [['fixa', 'Fixa'], ['movel', 'Móvel + fixa'], ['talha', 'Talha (4 trechos)']], (v) => {
  s.roldana = v;
  mudar();
});
const rampaDesafio = criar('Comprimento da rampa', { min: 2, max: 6, passo: 0.5 }, (v) => `${n(v, 1)} m`, (v) => (s.comprimento = v));
palco.painel('desafio').append(trilha.caixa, classeDesafio.grupo, rampaDesafio.caixa, massas.desafio.caixa, forcas.desafio.caixa, leituras.desafio);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  if (aba !== 'desafio') s.maquina = aba;
  const m = s.maquina;
  const necessaria = m === 'alavanca' ? forcaEquilibrio(s.alavanca, s.massa) : m === 'roldana' ? forcaRoldana(s.roldana, s.massa) : forcaRampa(s.massa, s.comprimento, s.atrito);
  const sentido = resultado(s.aplicada, necessaria);
  const progresso = Math.min(1, tempo / 4);
  const comum = { massa: s.massa, aplicada: s.aplicada, progresso, mostrar: aba === 'desafio' && mostrar.has('bracos') ? new Set([...mostrar, 'medidas']) : mostrar };
  desenhoMundo.innerHTML = m === 'alavanca'
    ? cenaAlavanca({ ...comum, a: s.alavanca, sentido })
    : m === 'roldana'
      ? cenaRoldana({ ...comum, tipo: s.roldana, sobe: sentido > 0 })
      : cenaRampa({ ...comum, comprimento: s.comprimento, atrito: s.atrito, sobe: sentido > 0 });

  for (const a of alcas) {
    a.g.setAttribute('display', m === 'alavanca' ? 'inline' : 'none');
    a.g.setAttribute('transform', `translate(${xBarra(s.alavanca[a.qual])} ${a.qual === 'apoio' ? CHAO + 26 : a.qual === 'carga' ? 190 : 140})`);
    a.rotular(`Posição de ${a.nome}: ${n(s.alavanca[a.qual], 2)} metros. Setas para os lados.`);
  }
  peRampa.setAttribute('display', m === 'rampa' ? 'inline' : 'none');
  peRampa.setAttribute('transform', `translate(${Math.max(184, xPe(s.comprimento))} ${CHAO + 26})`);
  rotularRampa(`Pé da rampa. Comprimento ${n(s.comprimento, 1)} metros. Setas para os lados.`);

  for (const id of ['alavanca', 'roldana', 'rampa', 'desafio'] as const) {
    massas[id].definir(s.massa);
    forcas[id].definir(s.aplicada);
  }
  escolhaClasse.marcar(s.alavanca.classe);
  escolhaRoldana.marcar(s.roldana);
  classeDesafio.marcar(s.roldana);
  ctrlRampa.definir(s.comprimento);
  rampaDesafio.definir(s.comprimento);
  atrito.checked = s.atrito;
  classeDesafio.grupo.hidden = aba === 'desafio' && m !== 'roldana';
  rampaDesafio.caixa.hidden = m !== 'rampa';
  if (exemplo.textContent !== EXEMPLOS[s.alavanca.classe]) exemplo.textContent = EXEMPLOS[s.alavanca.classe];

  let frase = sentido > 0 ? '✔ A força é suficiente: toque ▶ para levantar.' : sentido === 0 ? 'Equilíbrio: a força só sustenta a carga.' : m === 'alavanca' ? '✘ Pouca força: a carga vence.' : '✘ Pouca força: a caixa não sobe.';
  if (mostrar.has('forcas')) {
    const extra = m === 'alavanca' ? `Equilíbrio com ${n(necessaria)} N.` : m === 'roldana' ? `Mínimo ${n(necessaria)} N; puxando ${n(cordaPuxada(s.roldana, 1))} m de corda por metro (${TRECHOS[s.roldana]} ${TRECHOS[s.roldana] === 1 ? 'trecho' : 'trechos'}).` : `Mínimo ${n(necessaria)} N. Trabalho: ${n(trabalho(necessaria, s.comprimento))} J.`;
    frase += ` ${extra}`;
  }
  if (leituras[aba].textContent !== frase) leituras[aba].textContent = frase;
}

palco.rodape('alavanca').append(exemplo, el('p', { class: 'explicacao' }, 'Alavancas são usadas desde a Antiguidade. No Egito, o shaduf (uma vara com contrapeso) já ajudava a tirar água do rio.'));
palco.iniciar();
palco.relogio.pausar();
