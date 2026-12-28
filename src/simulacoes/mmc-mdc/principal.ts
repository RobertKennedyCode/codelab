/** Divisores e múltiplos comuns (7º ano): sapos que saltam (MMC) e piso de azulejos (MDC). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { encaixa, mdc, mmc } from './calculos';
import { cenaPiso, cenaSaltos, LIMITE, medidasDoPiso } from './desenho';

type Id = 'saltos' | 'piso' | 'desafio';
const inicial = { a: 4, b: 6, largura: 24, altura: 18, lado: 5 };
let { a, b, largura, altura, lado } = inicial;
let abaAtual: Id = 'saltos';
/** Cena usada no desafio: a do desafio atual. */
let cenaDoDesafio: 'saltos' | 'piso' = 'saltos';

const tempo = { duracao: LIMITE, porSegundo: 5, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'saltos', rotulo: 'Saltos', relogio: tempo, mostrar: [['comuns', 'Pintar os encontros'], ['listas', 'Listas de múltiplos'], ['mmc', 'MMC']] },
  { id: 'piso', rotulo: 'Piso', mostrar: [['quantos', 'Quantidade de azulejos'], ['divisores', 'Divisores'], ['mdc', 'MDC']] },
  { id: 'desafio', rotulo: 'Desafio', relogio: tempo },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'mmc-mdc.html',
  titulo: 'Divisores e múltiplos comuns',
  descricao: 'Pedras numeradas com dois sapos saltadores, ou um piso coberto com azulejos quadrados',
  roteiro: {
    objetivo: 'Resolver problemas com múltiplos e divisores comuns, reconhecendo o mínimo múltiplo comum (MMC) e o máximo divisor comum (MDC).',
    perguntas: [
      'Em que pedras os dois sapos pousam? O que essas pedras têm em comum?',
      'O primeiro encontro é sempre no produto dos dois saltos? Testem com 4 e 6 e depois com 4 e 5.',
      'Que lados de azulejo cobrem o piso de 24 por 18 sem cortar? Por quê?',
      'Numa situação-problema, como decidir se devemos procurar um MMC ou um MDC?',
    ],
    atividade: 'Cada grupo inventa um problema de encontro (ônibus, remédios, luzes piscando) e um de divisão em partes iguais (fitas, kits). Trocam os problemas, resolvem e conferem na simulação.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    relogio.pausar();
    relogio.voltar();
    if (aba === 'saltos') novaPrevisaoSaltos();
    if (aba === 'piso') novaPrevisaoPiso();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    ({ a, b, largura, altura, lado } = inicial);
    cenaDoDesafio = 'saltos';
    relogio.pausar();
    relogio.voltar();
    novaPrevisaoSaltos();
    novaPrevisaoPiso();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** Piso sendo assentado ou cada lado sendo testado; `meta` é onde o relógio dos sapos para. */
let acao: 'assentar' | 'testar' | null = null;
let meta: number | null = null;
function parar() { acao = null; meta = null; anima.parar(); }
function assentar() { parar(); acao = 'assentar'; anima.tocar(2400, () => { acao = null; }); }
const ladosTestados = () => Math.min(largura, altura);
function testar() {
  parar();
  acao = 'testar';
  anima.tocar(ladosTestados() * 420, () => { acao = null; mudarPiso(largura, altura, mdc(largura, altura)); });
}
const fundo = svg('g');

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
function mudarSaltos(na: number, nb: number) {
  a = limitar(na, 2, 10);
  b = limitar(nb, 2, 10);
  parar();
  relogio.pausar();
  relogio.voltar();
  palco.atualizar();
}
function mudarPiso(l: number, h: number, s: number) {
  parar();
  largura = limitar(l, 6, 48);
  altura = limitar(h, 6, 36);
  lado = limitar(s, 1, Math.min(largura, altura));
  palco.atualizar();
}

/* ---------- Puxador do canto do primeiro azulejo ---------- */
const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 28 }), svg('circle', { r: 14, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }));
const rotular = arrastavel(cena, puxador, {
  rotulo: 'Lado do azulejo',
  aoArrastar: (p) => {
    const m = medidasDoPiso(largura, altura);
    mudarPiso(largura, altura, Math.max(p.x - m.x, p.y - m.y) / m.u);
  },
  aoMover: (dx, dy) => mudarPiso(largura, altura, lado + dx + dy),
});
mundo.append(fundo, puxador);

const ctrlA = deslizante('Salto do sapo azul', { min: 2, max: 10 }, String, (v) => mudarSaltos(v, b));
const ctrlB = deslizante('Salto do sapo laranja', { min: 2, max: 10 }, String, (v) => mudarSaltos(a, v));
const poeSaltos = preverObservarExplicar('Soltar os sapos', () => {
  mudarSaltos(4, 6);
  if (semMovimento()) relogio.irPara(24);
  else { meta = 24; relogio.tocar(); }
});
function novaPrevisaoSaltos() {
  poeSaltos.definir({
    pergunta: 'Um sapo salta de 4 em 4 e o outro de 6 em 6, partindo do zero. Em que pedra eles se encontram pela primeira vez?',
    opcoes: ['10', '12', '24'],
    certa: 1,
    explicacao: '12 é o menor número que é múltiplo de 4 e de 6 ao mesmo tempo: o MMC(4, 6). 24 também é encontro, mas não é o primeiro.',
  });
}
palco.painel('saltos').append(ctrlA.caixa, ctrlB.caixa);
palco.rodape('saltos').append(secao('Prever e observar', false, poeSaltos.caixa), el('p', { class: 'explicacao' }, 'Toque ▶ ou ⏭ para os sapos avançarem. Círculo marca o azul e quadrado marca o laranja.'));

const ctrlL = deslizante('Largura do piso', { min: 6, max: 48 }, (v) => `${v} dm`, (v) => mudarPiso(v, altura, lado));
const ctrlH = deslizante('Comprimento do piso', { min: 6, max: 36 }, (v) => `${v} dm`, (v) => mudarPiso(largura, v, lado));
const ctrlS = deslizante('Lado do azulejo quadrado', { min: 1, max: 36 }, (v) => `${v} dm`, (v) => mudarPiso(largura, altura, v));
const poePiso = preverObservarExplicar('Assentar os azulejos', () => { mudarPiso(24, 18, 6); assentar(); });
function novaPrevisaoPiso() {
  poePiso.definir({
    pergunta: 'Qual é o maior azulejo quadrado que cobre um piso de 24 dm por 18 dm sem cortar nenhum?',
    opcoes: ['3 dm', '6 dm', '9 dm'],
    certa: 1,
    explicacao: 'O lado precisa ser divisor de 24 e de 18. Os divisores comuns são 1, 2, 3 e 6; o maior, 6, é o MDC(24, 18).',
  });
}
palco.painel('piso').append(ctrlS.caixa, el('div', { class: 'numeros' }, botao('Assentar', assentar), botao('Testar lado por lado', testar)), ctrlL.caixa, ctrlH.caixa);
palco.rodape('piso').append(secao('Prever e observar', false, poePiso.caixa), el('p', { class: 'explicacao' }, 'Arraste a bolinha amarela no canto do primeiro azulejo, ou use as setas.'));

/* ---------- Desafios ---------- */
function desafioSaltos(na = 3, nb = 3) {
  cenaDoDesafio = 'saltos';
  mudarSaltos(na, nb);
}
function desafioPiso(l: number, h: number) {
  cenaDoDesafio = 'piso';
  mudarPiso(l, h, 1);
}
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'escolha dois saltos diferentes que façam o primeiro encontro na pedra 20.', explicacao: 'Por exemplo 4 e 5, ou 4 e 10: o MMC dos dois é 20.', preparar: () => desafioSaltos(), conferir: () => a !== b && mmc(a, b) === 20 },
  { enunciado: 'cubra o piso de 42 dm por 30 dm com o maior azulejo quadrado possível.', explicacao: 'MDC(30, 42) = 6: é o maior número que divide os dois.', preparar: () => desafioPiso(42, 30), conferir: () => encaixa(largura, altura, lado) && lado === mdc(largura, altura) },
  { enunciado: 'uma luz pisca a cada 6 segundos e outra a cada 8. Se piscaram juntas agora, daqui a quantos segundos piscam juntas de novo?', opcoes: ['14 segundos', '24 segundos', '48 segundos'], certa: 1, explicacao: 'MMC(6, 8) = 24.', preparar: () => desafioSaltos(6, 8) },
  { enunciado: 'com 36 lápis e 48 borrachas, quantos kits iguais, no máximo, dá para montar sem sobrar nada?', opcoes: ['6 kits', '12 kits', '84 kits'], certa: 1, explicacao: 'MDC(36, 48) = 12: cada kit leva 3 lápis e 4 borrachas.', preparar: () => desafioPiso(48, 36) },
  { enunciado: 'qual destes pares tem o MMC igual ao produto dos dois números?', opcoes: ['6 e 8', '5 e 9', '4 e 10'], certa: 1, explicacao: '5 e 9 só têm o 1 como divisor comum, por isso MMC = 5 × 9 = 45.', preparar: () => desafioSaltos(5, 9) },
]));
palco.painel('desafio').append(trilha.caixa);
const extrasDesafio = el('div', { class: 'tela-painel' });
const dA = deslizante('Salto do sapo azul', { min: 2, max: 10 }, String, (v) => mudarSaltos(v, b));
const dB = deslizante('Salto do sapo laranja', { min: 2, max: 10 }, String, (v) => mudarSaltos(a, v));
const dS = deslizante('Lado do azulejo quadrado', { min: 1, max: 36 }, (v) => `${v} dm`, (v) => mudarPiso(largura, altura, v));
extrasDesafio.append(dA.caixa, dB.caixa, dS.caixa);
palco.rodape('desafio').append(extrasDesafio);

function desenhar({ aba, tempo: t, tocando, mostrar }: Quadro<Id>) {
  if (meta !== null && t >= meta) { const fim = meta; meta = null; queueMicrotask(() => { relogio.pausar(); relogio.irPara(fim); }); }
  const testando = acao === 'testar' ? Math.min(ladosTestados(), 1 + Math.floor(anima.f * ladosTestados())) : 0;
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  // No desafio nada do "Mostrar" vale: as marcas de outra aba entregariam a resposta.
  const ver = aba === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundo, qual === 'saltos' ? cenaSaltos(a, b, t, ver, tocando) : cenaPiso(largura, altura, testando || lado, ver, acao === 'assentar' ? anima.f : 1, testando ? Array.from({ length: testando }, (_, i) => i + 1).filter((l) => encaixa(largura, altura, l)) : undefined));
  puxador.setAttribute('display', qual === 'piso' && !acao ? 'inline' : 'none');
  const m = medidasDoPiso(largura, altura);
  puxador.setAttribute('transform', `translate(${m.x + lado * m.u} ${m.y + lado * m.u})`);
  rotular(`Lado do azulejo: ${lado} dm. Arraste ou use as setas.`);
  for (const [c, v] of [[ctrlA, a], [dA, a], [ctrlB, b], [dB, b], [ctrlL, largura], [ctrlH, altura], [ctrlS, lado], [dS, lado]] as const) c.definir(v);
  dA.caixa.hidden = dB.caixa.hidden = cenaDoDesafio !== 'saltos';
  dS.caixa.hidden = cenaDoDesafio !== 'piso';
}

novaPrevisaoSaltos();
novaPrevisaoPiso();
palco.iniciar();
relogio.pausar();
