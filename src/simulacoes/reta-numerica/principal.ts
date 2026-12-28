/** Reta numérica (6º ano): naturais e decimais com zoom, saltos, comparação e desafios. */
import { animador, suave } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { cenarioVivo, pintar } from '../mat6/svg';
import { decimal, encaixar, fracao, leitura, limitar, MAXIMO, saltos, valorNoX } from './calculos';
import { cenaComparar, cenaExplorar, cenaSaltos, inicioDaReta, POLEIRO, RETAS, X0, X1 } from './desenho';

type Id = 'explorar' | 'saltos' | 'comparar' | 'desafio';
const inicial = { valor: 250, alvo: 347, a: 250, b: 245 };
let { valor, alvo, a, b } = inicial;
let abaAtual: Id = 'explorar';

const relogioSaltos = () => ({ duracao: saltos(alvo).length || 1, porSegundo: 1.4, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'explorar', rotulo: 'Zoom', mostrar: [['valor', 'Número decimal'], ['fracao', 'Fração'], ['leitura', 'Como se lê']] },
  { id: 'saltos', rotulo: 'Saltos', relogio: relogioSaltos(), mostrar: [['soma', 'Soma dos saltos']] },
  { id: 'comparar', rotulo: 'Comparar', mostrar: [['zoom', 'Ampliar o trecho'], ['casas', 'Quadro de casas'], ['sinal', 'Sinal < > =']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['leitura', 'Como se lê']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'reta-numerica.html',
  titulo: 'Reta numérica',
  descricao: 'Réguas da reta numérica de 0 a 10, com ampliação em décimos e centésimos',
  roteiro: {
    objetivo: 'Ler, escrever, comparar e ordenar números naturais e decimais na reta numérica, relacionando-os com frações.',
    perguntas: [
      'Quantos números existem entre 2 e 3? E entre 2,4 e 2,5?',
      'Qual é maior: 2,5 ou 2,45? Como a reta mostra isso?',
      'O que muda na posição do sapo quando escrevemos 2,5 como 2,50?',
      'Que fração representa 0,75? Onde ela fica entre 0 e 1?',
    ],
    atividade: 'Em duplas, um colega dita um número com duas casas e o outro o posiciona usando as três réguas, sem ligar o "Número decimal". Depois conferem, escrevem a fração e trocam de papel.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    if (aba === 'saltos') relogio.configurar(relogioSaltos());
    if (aba === 'comparar') novaPrevisao();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    palco.marcar('zoom');
    ({ valor, alvo, a, b } = inicial);
    if (abaAtual === 'saltos') relogio.configurar(relogioSaltos());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
    novaPrevisao();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
mundo.append(cenarioVivo(150), fundo);
const anima = animador(() => palco.atualizar());
let vinhaDe = valor;
/** Muda o número com um pulo do sapo. */
function pular(v: number) {
  vinhaDe = valor;
  valor = limitar(v);
  if (valor !== vinhaDe) anima.tocar(520);
  else palco.atualizar();
}
const correr = () => anima.tocar(2600);

/* ---------- Arraste: uma alça permanente por régua ---------- */
let inicioPego = 0;
const alcas = RETAS.map((r, i) => {
  const g = svg('g', { class: 'alca' }, svg('rect', { class: 'area', x: X0 - 30, y: r.y - 56, width: X1 - X0 + 60, height: 108, rx: 10 }));
  const mover = (x: number) => mudar(encaixar(valorNoX(x, inicioPego, inicioPego + r.tamanho, X0, X1), r.passo, inicioPego, inicioPego + r.tamanho));
  const rotular = arrastavel(cena, g, {
    rotulo: `Régua ${r.nome}`,
    aoPegar: (p) => {
      inicioPego = inicioDaReta(i, valor);
      mover(p.x);
    },
    aoArrastar: (p) => mover(p.x),
    // Setas para os lados: um passo; para cima e para baixo: dez passos.
    aoMover: (dx, dy) => mudar(valor + (dx - dy * 10) * r.passo),
  });
  mundo.append(g);
  return { g, rotular };
});

/** Na aba Comparar, os dois sapos se arrastam na régua de cima. */
const alcaComparar = (letra: 'A' | 'B') => {
  const g = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 26, cy: -24 }));
  const definir = (v: number) => {
    if (letra === 'A') a = limitar(v);
    else b = limitar(v);
    anima.parar();
    novaPrevisao();
    palco.atualizar();
  };
  const rotular = arrastavel(cena, g, {
    rotulo: `Sapo ${letra}`,
    aoArrastar: (p) => definir(encaixar(valorNoX(p.x, 0, MAXIMO, X0, X1), 5)),
    aoMover: (dx, dy) => definir((letra === 'A' ? a : b) + dx * 5 - dy),
  });
  mundo.append(g);
  return { g, rotular };
};
const sapoA = alcaComparar('A');
const sapoB = alcaComparar('B');

function mudar(v: number) {
  anima.parar();
  valor = limitar(v);
  palco.atualizar();
}

/* ---------- Painel: zoom ---------- */
const ctrlValor = deslizante('Posição do sapo', { min: 0, max: MAXIMO }, () => 'arraste', (v) => mudar(v));
const ajustes = (aoSomar: (d: number) => void) =>
  el('div', { class: 'numeros', role: 'group', 'aria-label': 'Ajuste fino' }, ...[-100, -10, -1, 1, 10, 100].map((d) => botao(`${d > 0 ? '+' : '−'}${decimal(Math.abs(d))}`, () => aoSomar(d), 'opcional')));
palco.painel('explorar').append(ctrlValor.caixa, ajustes((d) => pular(valor + d)));
palco.rodape('explorar').append(
  el('p', { class: 'explicacao' }, 'Arraste o sapo em qualquer régua (ou use as setas). Cada régua amplia 10 vezes um pedaço da de cima.'),
);

/* ---------- Painel: saltos ---------- */
const ctrlAlvo = deslizante('Destino (bandeira)', { min: 1, max: MAXIMO }, (v) => decimal(v, 2), (v) => novoAlvo(v));
function novoAlvo(v: number) {
  alvo = Math.max(1, limitar(v));
  relogio.configurar(relogioSaltos());
}
const contagem = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('saltos').append(ctrlAlvo.caixa, ajustes((d) => novoAlvo(alvo + d)), botao('Outro destino', () => novoAlvo(101 + Math.floor(Math.random() * 899))));
palco.rodape('saltos').append(contagem, el('p', { class: 'explicacao' }, 'Toque ▶ ou ⏭: o sapo salta primeiro de 1 em 1, depois de 0,1 em 0,1 e por fim de 0,01 em 0,01.'));

/* ---------- Painel: comparar ---------- */
const poe = preverObservarExplicar('Ampliar e observar', () => {
  // A observação liga as três ajudas do "Mostrar".
  for (const caixa of document.querySelectorAll<HTMLInputElement>('.tela-mostrar input'))
    if (!caixa.checked) caixa.click();
});
function novaPrevisao() {
  const maior = a > b ? 0 : a < b ? 1 : 2;
  const casa = a === b ? '' : Math.floor(a / 100) !== Math.floor(b / 100) ? 'nas unidades' : Math.floor(a / 10) !== Math.floor(b / 10) ? 'nos décimos' : 'nos centésimos';
  poe.definir({
    pergunta: `Qual número é maior: A = ${decimal(a)} ou B = ${decimal(b)}?`,
    opcoes: [`A (${decimal(a)})`, `B (${decimal(b)})`, 'São iguais'],
    certa: maior,
    explicacao: a === b
      ? 'Os dois sapos estão no mesmo ponto: é o mesmo número.'
      : `Quem está mais à direita é o maior. Comparando casa por casa, a primeira diferença está ${casa}. Ter mais algarismos não torna um número maior.`,
  });
}
const PARES: [number, number][] = [[250, 245], [30, 300], [105, 150], [709, 790], [480, 48], [60, 600], [325, 332]];
let par = 0;
palco.painel('comparar').append(
  botao('Outro par', () => {
    [a, b] = PARES[++par % PARES.length];
    novaPrevisao();
    correr();
  }),
  botao('Correr de novo', correr, 'opcional'),
);
palco.rodape('comparar').append(secao('Prever e observar', true, poe.caixa));

/* ---------- Desafios ---------- */
const posicionar = (enunciado: string, meta: number, explicacao: string) => ({
  enunciado,
  explicacao,
  conferir: () => valor === meta,
  preparar: () => mudar(0),
});
const trilha = trilhaDeDesafios(misturar([
  posicionar('leve o sapo até três inteiros e sete décimos.', 370, '3,7 fica depois do 3: são 7 das 10 partes iguais entre 3 e 4.'),
  posicionar('leve o sapo até 5,25.', 525, '5,25 = 5 + 0,2 + 0,05. Fica bem no meio entre 5,2 e 5,3.'),
  posicionar('leve o sapo até a fração 3/4.', 75, '3 ÷ 4 = 0,75: a fração e o decimal marcam o mesmo ponto.'),
  posicionar('leve o sapo até 8,05.', 805, 'O zero dos décimos importa: 8,05 está muito mais perto de 8 do que 8,5.'),
  { enunciado: 'qual destes números fica entre 2,4 e 2,5?', opcoes: ['2,39', '2,45', '2,54'], certa: 1, explicacao: 'Ampliando o trecho entre 2,4 e 2,5 aparecem 2,41, 2,42, … 2,49.' },
  { enunciado: 'qual lista está em ordem crescente?', opcoes: ['0,5 · 0,45 · 0,405', '0,405 · 0,45 · 0,5', '0,45 · 0,5 · 0,405'], certa: 1, explicacao: '0,405 < 0,450 < 0,500.' },
]));
palco.painel('desafio').append(trilha.caixa, ajustes((d) => pular(valor + d)));

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  const zoom = aba === 'explorar' || aba === 'desafio';
  pintar(fundo, zoom ? cenaExplorar(valor, aba === 'desafio' ? new Set([...mostrar].filter((m) => m === 'leitura')) : mostrar, anima.ativo ? { de: vinhaDe, f: suave(anima.f) } : undefined) : aba === 'saltos' ? cenaSaltos(alvo, tempo, mostrar, semMovimento()) : cenaComparar(a, b, mostrar, anima.f));
  alcas.forEach(({ g, rotular }, i) => {
    g.setAttribute('display', zoom ? 'inline' : 'none');
    // Na aba Desafio o rótulo não entrega o número.
    rotular(aba === 'desafio' ? `Régua ${RETAS[i].nome}: arraste ou use as setas` : `Régua ${RETAS[i].nome}: sapo em ${decimal(valor)}`);
  });
  for (const [s, v] of [[sapoA, a], [sapoB, b]] as const) {
    s.g.setAttribute('display', aba === 'comparar' ? 'inline' : 'none');
    s.g.setAttribute('transform', `translate(${X0 + (v / MAXIMO) * (X1 - X0)} ${RETAS[0].y - (s === sapoB ? POLEIRO : 0)})`);
    s.rotular(`Sapo ${s === sapoA ? 'A' : 'B'} em ${decimal(v)}: arraste ou use as setas`);
  }
  ctrlValor.definir(valor);
  ctrlAlvo.definir(alvo);
  const [n, d] = fracao(valor);
  ctrlValor.caixa.querySelector('output')!.textContent = mostrar.has('valor') ? decimal(valor) : mostrar.has('fracao') ? (d === 1 ? `${n}` : `${n}/${d}`) : mostrar.has('leitura') ? leitura(valor) : '?';
  ctrlValor.caixa.querySelector('input')!.setAttribute('aria-valuetext', decimal(valor));
  const total = saltos(alvo).length;
  const texto = `Saltos: ${Math.min(total, Math.floor(tempo + 1e-6))} de ${total}`;
  if (contagem.textContent !== texto) contagem.textContent = texto;
}

novaPrevisao();
palco.marcar('zoom');
palco.iniciar();
