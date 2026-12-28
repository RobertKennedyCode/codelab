/** Ângulos (6º ano): abrir, medir com o transferidor, ângulo de visão e desafios. */
import { animador, suave, trecho } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { sorteio } from '../genes/calculos';
import { anguloDeVisao, anguloDosPonteiros, centroNoVertice, chutes, classificar, conferirMedicao, continuar, direcao, normalizar, polar, sortearAngulo, zeroNumLado, type Ponto, type Veredito } from './calculos';
import { cenaAbrir, cenaGol, cenaMedir, JOGADOR, RAIO, TRAVES, transferidor, VERTICE, type Bola, type Objeto } from './desenho';
import './estilo.css';

type Id = 'abrir' | 'medir' | 'visao' | 'desafio';
const inicio = () => ({
  abertura: 50,
  lado: 240,
  objeto: 'hastes' as Objeto,
  angulo: { inicio: 20, abertura: 55 },
  centro: { x: 415, y: 555 } as Ponto,
  giro: 0,
  resposta: 90,
  jogador: { x: 500, y: 340 } as Ponto,
});
let e = inicio();
let aba: Id = 'abrir';

const abas: Aba<Id>[] = [
  { id: 'abrir', rotulo: 'Abrir', mostrar: [['medida', 'Medida'], ['tipo', 'Nome do ângulo'], ['nomes', 'Vértice e lados']] },
  { id: 'medir', rotulo: 'Transferidor', mostrar: [['resposta', 'Resposta']] },
  { id: 'visao', rotulo: 'Ângulo de visão', mostrar: [['medida', 'Medida'], ['distancia', 'Distância']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'angulos.html',
  titulo: 'Ângulos',
  descricao: 'Mesa de ângulos com transferidor e campo de futebol',
  roteiro: {
    objetivo: 'Entender o ângulo como medida de abertura, medir com o transferidor e usar a ideia de ângulo de visão.',
    perguntas: [
      'Se os lados do ângulo ficarem mais compridos, a medida muda? Por quê?',
      'O transferidor tem duas escalas. Como saber em qual delas ler?',
      'No campo, de onde se vê o gol com a maior abertura? E com a menor?',
      'Onde há ângulos retos, agudos e obtusos na sala de aula?',
    ],
    atividade: 'Cada dupla sorteia três ângulos na aba Transferidor: antes de medir, diz se é agudo ou obtuso e faz uma estimativa; depois mede e compara. Em seguida, repete a medição com um transferidor de verdade no caderno.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    e = inicio();
    retorno.textContent = '';
    novaPrevisaoLados();
    novaPrevisaoGol();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Animação em curso: abrir até um ângulo, demonstrar a medição ou chutar. */
let acao: 'abrir' | 'medir' | null = null;
let deAbertura = 0;
let partida = { centro: e.centro, giro: 0 };
let bolas: Bola[] = [];
let rodada = 1;
function parar() { acao = null; bolas = []; anima.parar(); }
/** Abre (ou fecha) aos poucos até a medida pedida. */
function abrirAte(g: number) { parar(); deAbertura = e.abertura; e.abertura = g; acao = 'abrir'; anima.tocar(500 + Math.abs(g - deAbertura) * 9, () => (acao = null)); }
/** Mostra os três passos da medição com o transferidor. */
function demonstrar() {
  parar();
  retorno.textContent = '';
  partida = { centro: e.centro, giro: e.giro };
  acao = 'medir';
  anima.tocar(7000, () => {
    acao = null;
    e.centro = { ...VERTICE };
    e.giro = normalizar(e.angulo.inicio);
    e.resposta = e.angulo.abertura;
    retorno.textContent = `Do zero até o outro lado: ${e.angulo.abertura}°. Toque em “Novo ângulo” e meça sozinho.`;
  });
}
function chutar() {
  parar();
  bolas = chutes(e.jogador, ...TRAVES, sorteio(rodada++ * 77)).map((c) => ({ ...c, f: 0 }));
  anima.tocar(4200);
}

/* ---------- Peças arrastáveis (criadas uma vez) ---------- */
const desenhoMundo = svg('g');

const ponta = svg('g', { class: 'alca' },
  svg('circle', { r: 34, class: 'foco' }),
  svg('circle', { r: 22, fill: '#c2255c', stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M-9 5A11 11 0 0 1 5-9M-2-11L6-9L4-1', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const abrir = (g: number) => {
  parar();
  e.abertura = Math.min(360, Math.max(0, Math.round(g)));
  palco.atualizar();
};
const rotularPonta = arrastavel(cena, ponta, {
  rotulo: 'Lado móvel do ângulo',
  aoArrastar: (p) => abrir(continuar(e.abertura, direcao(VERTICE, p))),
  aoMover: (dx, dy) => abrir(e.abertura - (dx || 0) - (dy || 0)),
});

const corpo = svg('g', { class: 'alca' });
corpo.innerHTML = `${transferidor()}<circle cy="-90" r="30" class="foco"/><g transform="translate(0 -90)"><circle r="20" fill="#fff" fill-opacity=".85" stroke="#1864ab" stroke-width="3"/><path d="M-13 0H13M0-13V13M-13 0l5-5m-5 5l5 5M13 0l-5-5m5 5l-5 5M0-13l-5 5m5-5l5 5M0 13l-5-5m5 5l5-5" stroke="#1864ab" stroke-width="2.5" fill="none"/></g>`;
const girador = svg('g', { class: 'alca' },
  svg('circle', { r: 32, class: 'foco' }),
  svg('circle', { r: 20, fill: '#1864ab', stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M8-4A9 9 0 1 0 8 5M9-11V-3H1', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const moverCentro = (p: Ponto) => {
  parar();
  const c = { x: Math.min(860, Math.max(140, p.x)), y: Math.min(580, Math.max(40, p.y)) };
  // Ímã discreto: perto do vértice, o centro encaixa.
  e.centro = Math.hypot(c.x - VERTICE.x, c.y - VERTICE.y) < 12 ? { ...VERTICE } : c;
  retorno.textContent = '';
  palco.atualizar();
};
const girar = (g: number) => {
  parar();
  e.giro = normalizar(Math.round(g));
  retorno.textContent = '';
  palco.atualizar();
};
let pega = { x: 0, y: 0 };
const rotularCorpo = arrastavel(cena, corpo, {
  rotulo: 'Transferidor',
  aoPegar: (p) => (pega = { x: p.x - e.centro.x, y: p.y - e.centro.y }),
  aoArrastar: (p) => moverCentro({ x: p.x - pega.x, y: p.y - pega.y }),
  aoMover: (dx, dy) => moverCentro({ x: e.centro.x + dx * 5, y: e.centro.y + dy * 5 }),
});
const rotularGirador = arrastavel(cena, girador, {
  rotulo: 'Girar o transferidor',
  aoArrastar: (p) => {
    // Gruda no lado do ângulo quando chega a 2° dele.
    const g = direcao(e.centro, p);
    const lados = [e.angulo.inicio, e.angulo.inicio + e.angulo.abertura - 180].map(normalizar);
    girar(lados.find((l) => Math.abs(((g - l + 540) % 360) - 180) <= 2) ?? g);
  },
  aoMover: (dx, dy) => girar(e.giro - dx - dy),
});

const jogador = svg('g', { class: 'alca' });
jogador.innerHTML = `<circle r="42" class="foco"/>${JOGADOR}`;
const moverJogador = (p: Ponto) => {
  parar();
  e.jogador = { x: Math.min(830, Math.max(170, Math.round(p.x))), y: Math.min(550, Math.max(160, Math.round(p.y))) };
  palco.atualizar();
};
const rotularJogador = arrastavel(cena, jogador, {
  rotulo: 'Jogador',
  aoArrastar: moverJogador,
  aoMover: (dx, dy) => moverJogador({ x: e.jogador.x + dx * 12, y: e.jogador.y + dy * 12 }),
});
mundo.append(desenhoMundo, corpo, girador, ponta, jogador);

/* ---------- Aba Abrir ---------- */
let ver: ReadonlySet<string> = new Set();
const ctrlAbertura = deslizante('Abertura', { min: 0, max: 360 }, (v) => (ver.has('medida') ? `${v}°` : 'marque "Medida" para ver'), abrir);
const ctrlLado = deslizante('Comprimento dos lados', { min: 150, max: 270, passo: 10 }, (v) => (v < 190 ? 'curtos' : v < 250 ? 'médios' : 'compridos'), (v) => {
  e.lado = v;
  palco.atualizar();
});
const objetos = escolha<Objeto>('Objeto', 'grade objeto', [['hastes', 'Hastes'], ['tesoura', 'Tesoura'], ['porta', 'Porta vista de cima'], ['jacare', 'Jacaré'], ['relogio', 'Relógio']], (o) => {
  e.objeto = o;
  palco.atualizar();
});

const poeLados = preverObservarExplicar('▶ Esticar os lados e observar', () => {
  e.lado = 270;
  palco.atualizar();
});
const novaPrevisaoLados = () => poeLados.definir({
  pergunta: 'Se os lados do ângulo ficarem mais compridos, a medida dele…',
  opcoes: ['aumenta', 'não muda', 'diminui'],
  certa: 1,
  explicacao: 'O ângulo mede o giro de um lado até o outro. Desenhar lados mais compridos não muda esse giro. Marque "Medida" e confira.',
});
palco.painel('abrir').append(objetos.grupo, el('div', { class: 'botoes abrir-ate', role: 'group', 'aria-label': 'Abrir até' }, ...([['Agudo', 40], ['Reto', 90], ['Obtuso', 130], ['Raso', 180], ['Volta', 360]] as const).map(([t, g]) => botao(t, () => abrirAte(g), 'opcional'))), ctrlAbertura.caixa, ctrlLado.caixa);
palco.rodape('abrir').append(
  secao('Investigar: prever e observar', false, poeLados.caixa),
  el('p', { class: 'explicacao' }, 'Arraste a bolinha vermelha (ou use as setas). Agudo: menor que 90°. Reto: 90°. Obtuso: entre 90° e 180°. Raso: 180°. Uma volta: 360°.'),
);

/* ---------- Aba Transferidor ---------- */
const retorno = el('p', { class: 'explicacao', role: 'status' });
const ctrlResposta = deslizante('Sua medida', { min: 0, max: 180 }, (v) => `${v}°`, (v) => {
  e.resposta = v;
  retorno.textContent = '';
  palco.atualizar();
});
const ajuste = (rotulo: string, nome: string, quanto: () => void) => {
  const b = botao(rotulo, quanto);
  b.setAttribute('aria-label', nome);
  return b;
};
const somar = (d: number) => () => {
  e.resposta = Math.min(180, Math.max(0, e.resposta + d));
  retorno.textContent = '';
  palco.atualizar();
};
const MENSAGENS: Record<Veredito, string> = {
  certo: '✔ Medida certa!',
  outraEscala: '✘ Você leu a outra escala. Comece a contar no zero que está sobre um lado do ângulo. O ângulo é agudo ou obtuso?',
  centro: '✘ O centro do transferidor precisa ficar sobre o vértice.',
  alinhamento: '✘ O zero precisa ficar sobre um dos lados: gire o transferidor.',
  leitura: '✘ Transferidor bem colocado. Leia de novo onde o outro lado cruza a escala.',
};
palco.painel('medir').append(
  botao('Mostrar como se mede', demonstrar),
  el('p', { class: 'observacao' }, '1. Leve o centro ao vértice. 2. Gire até o zero ficar sobre um lado. 3. Leia onde passa o outro lado.'),
  el('div', { class: 'botoes', role: 'group', 'aria-label': 'Girar o transferidor' },
    ajuste('⟲10°', 'Girar 10 graus no sentido anti-horário', () => girar(e.giro + 10)),
    ajuste('⟲1°', 'Girar 1 grau no sentido anti-horário', () => girar(e.giro + 1)),
    ajuste('⟳1°', 'Girar 1 grau no sentido horário', () => girar(e.giro - 1)),
    ajuste('⟳10°', 'Girar 10 graus no sentido horário', () => girar(e.giro - 10))),
  ctrlResposta.caixa,
  el('div', { class: 'botoes' }, ajuste('−1', 'Diminuir a resposta em 1 grau', somar(-1)), ajuste('+1', 'Aumentar a resposta em 1 grau', somar(1))),
  botao('✔ Conferir medida', () => {
    const v = conferirMedicao({ vertice: VERTICE, centro: e.centro, inicio: e.angulo.inicio, abertura: e.angulo.abertura, giro: e.giro, resposta: e.resposta });
    retorno.textContent = v === 'certo' ? `${MENSAGENS[v]} É um ângulo ${classificar(e.angulo.abertura)}.` : MENSAGENS[v];
    if (v === 'certo') confete();
  }, 'observar'),
  retorno,
);
const situacao = el('p', { class: 'observacao', 'aria-live': 'polite' });
palco.rodape('medir').append(
  situacao,
  botao('Novo ângulo', () => {
    parar();
    e.angulo = sortearAngulo();
    retorno.textContent = '';
    palco.atualizar();
  }),
);

/* ---------- Aba Visão ---------- */
const poeGol = preverObservarExplicar('▶ Recuar e observar', () => moverJogador({ x: 500, y: 540 }));
const novaPrevisaoGol = () => poeGol.definir({
  pergunta: 'Se o jogador recuar em linha reta, afastando-se do gol, o ângulo de visão do gol…',
  opcoes: ['aumenta', 'fica igual', 'diminui'],
  certa: 2,
  explicacao: 'O gol tem sempre 7,32 m, mas, visto de mais longe, ocupa uma abertura menor. Marque "Medida" e compare.',
});
palco.painel('visao').append(
  el('p', { class: 'explicacao' }, 'Arraste o jogador (ou use as setas). O ângulo de visão vai de uma trave até a outra, com o vértice no jogador.'),
  botao('Chutar 10 bolas', chutar),
);
palco.rodape('visao').append(secao('Investigar: prever e observar', true, poeGol.caixa));

/* ---------- Desafios ---------- */
const preparar = (abertura: number) => () => {
  e.objeto = 'hastes';
  e.lado = 240;
  parar();
  e.abertura = abertura;
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Abra um ângulo reto.', explicacao: 'O ângulo reto mede 90°: um quarto de volta.', conferir: () => e.abertura === 90, preparar: preparar(20) },
  { enunciado: 'Abra um ângulo obtuso.', explicacao: 'Obtuso é maior que 90° e menor que 180°.', conferir: () => classificar(e.abertura) === 'obtuso', preparar: preparar(30) },
  { enunciado: 'Abra o ângulo de meia volta.', explicacao: 'Meia volta são 180°: o ângulo raso.', conferir: () => e.abertura === 180, preparar: preparar(45) },
  { enunciado: 'Que ângulo os ponteiros de um relógio formam às 4 horas?', opcoes: ['90°', `${anguloDosPonteiros(4, 0)}°`, '160°'], certa: 1, explicacao: 'O mostrador tem 12 partes de 30°. De 12 até 4 são 4 partes: 120°.', preparar: preparar(anguloDosPonteiros(4, 0)) },
  { enunciado: 'Sem transferidor: quanto mede, aproximadamente, este ângulo?', opcoes: ['45°', '90°', '135°'], certa: 2, explicacao: 'É um ângulo reto mais meio reto: 90° + 45° = 135°.', preparar: preparar(135) },
]));
palco.painel('desafio').append(trilha.caixa);
palco.rodape('desafio').append(el('p', { class: 'observacao' }, 'Arraste a bolinha vermelha ou use as setas do teclado.'));

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  ver = mostrar;
  const abrindo = atual === 'abrir' || atual === 'desafio';
  const medindo = atual === 'medir';
  const q = anima.f;
  const abertura = acao === 'abrir' ? Math.round(deAbertura + (e.abertura - deAbertura) * suave(q)) : e.abertura;
  // Na demonstração: levar o centro, girar a base e ler do zero ao outro lado.
  let [centro, giro] = [e.centro, e.giro];
  let lendo: number | undefined;
  if (acao === 'medir') {
    const [m, g] = [suave(trecho(q, 0.03, 0.28)), suave(trecho(q, 0.33, 0.58))];
    centro = { x: partida.centro.x + (VERTICE.x - partida.centro.x) * m, y: partida.centro.y + (VERTICE.y - partida.centro.y) * m };
    giro = partida.giro + (((e.angulo.inicio - partida.giro + 540) % 360) - 180) * g;
    lendo = e.angulo.abertura * trecho(q, 0.63, 0.93);
    const passo = q < 0.3 ? '1. O centro vai para o vértice.' : q < 0.6 ? '2. O zero vai para cima de um lado.' : '3. Leia do zero até o outro lado.';
    if (retorno.textContent !== passo) retorno.textContent = passo;
  }
  const voando = bolas.map((b, i) => ({ ...b, f: suave(trecho(q, i * 0.085, i * 0.085 + 0.2)) }));
  desenhoMundo.innerHTML = medindo
    ? cenaMedir({ vertice: VERTICE, ...e.angulo, mostrar, lendo })
    : atual === 'visao' ? cenaGol({ jogador: e.jogador, mostrar, bolas: voando })
    : cenaAbrir({ abertura, lado: e.lado, objeto: e.objeto, mostrar: atual === 'desafio' ? new Set() : mostrar });

  const exibir = (alvo: SVGElement, sim: boolean) => alvo.setAttribute('display', sim ? 'inline' : 'none');
  exibir(ponta, abrindo);
  exibir(corpo, medindo);
  exibir(girador, medindo);
  exibir(jogador, atual === 'visao');

  const p = polar(VERTICE, e.lado, abertura);
  ponta.setAttribute('transform', `translate(${p.x} ${p.y})`);
  // O leitor de tela precisa do valor para usar as setas.
  rotularPonta(`Lado móvel do ângulo. Abertura atual: ${e.abertura} graus. Setas para a esquerda ou para cima abrem.`);

  corpo.setAttribute('transform', `translate(${centro.x} ${centro.y}) rotate(${-giro})`);
  const g = polar(centro, RAIO + 34, giro);
  girador.setAttribute('transform', `translate(${Math.min(860, Math.max(140, g.x))} ${Math.min(580, Math.max(30, g.y))})`);
  const noVertice = centroNoVertice(e.centro, VERTICE);
  const comZero = zeroNumLado(e.giro, e.angulo.inicio, e.angulo.abertura);
  const estado = `Centro ${noVertice ? 'no vértice ✔' : 'fora do vértice'} · zero ${comZero ? 'sobre um lado ✔' : 'fora dos lados'}`;
  if (situacao.textContent !== estado) situacao.textContent = estado;
  rotularCorpo(`Transferidor: arraste ou use as setas. ${estado}.`);
  rotularGirador(`Girar o transferidor com as setas. Base em ${e.giro} graus.`);

  jogador.setAttribute('transform', `translate(${e.jogador.x} ${e.jogador.y})`);
  rotularJogador(`Jogador: arraste ou use as setas. Vê o gol sob ${Math.round(anguloDeVisao(e.jogador, ...TRAVES))} graus.`);

  ctrlAbertura.definir(abertura);
  ctrlLado.definir(e.lado);
  objetos.marcar(e.objeto);
  ctrlResposta.definir(e.resposta);
}

novaPrevisaoLados();
novaPrevisaoGol();
palco.iniciar();
