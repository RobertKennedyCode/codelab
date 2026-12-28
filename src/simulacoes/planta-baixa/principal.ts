/** Planta baixa (6º ano): arrumar um quarto, ler medidas e alternar com a vista aérea. */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Ponto } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { areaDaSala, caminhoAte, CATALOGO_MOVEIS, CELULA, conflitos, encaixar, encostado, ocupa, type Casa, type Movel, type Nome, type Sala } from './calculos';
import { andarilho, cenaPlanta, cenaVista, L, origem, simbolo, trena } from './desenho';
import './estilo.css';

type Id = 'montar' | 'vista' | 'desafio';
const salaInicial = (): Sala => ({ largura: 8, comprimento: 7 });
const moveisIniciais = (): Movel[] => [
  { nome: 'tapete', x: 3, y: 2, girado: false, na: false },
  { nome: 'cama', x: 5, y: 0, girado: false, na: true },
  { nome: 'guarda', x: 0, y: 0, girado: false, na: true },
  { nome: 'mesa', x: 0, y: 2, girado: false, na: true },
  { nome: 'cadeira', x: 2, y: 2, girado: false, na: true },
  { nome: 'sofa', x: 4, y: 5, girado: false, na: false },
];
let sala = salaInicial();
let moveis = moveisIniciais();
let escolhido: Nome = 'cama';
let aba: Id = 'montar';

const abas: Aba<Id>[] = [
  { id: 'montar', rotulo: 'Planta', mostrar: [['nomes', 'Porta e janela'], ['cotas', 'Medidas das paredes'], ['metro', 'Quadrados de 1 m²'], ['area', 'Área e perímetro']] },
  { id: 'vista', rotulo: 'Vista aérea', relogio: { duracao: 1, porSegundo: 0.35, passo: 0.25 }, mostrar: [['nomes', 'Nomes dos móveis']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['nomes', 'Porta e janela']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'planta-baixa.html',
  titulo: 'Planta baixa',
  descricao: 'Planta de um quarto com móveis que podem ser arrumados',
  roteiro: {
    objetivo: 'Interpretar, descrever e desenhar plantas baixas simples e relacioná-las com a vista aérea, usando escala.',
    perguntas: [
      'Cada quadradinho vale 0,5 m. Quanto mede a parede de cima?',
      'O que a planta mostra que uma fotografia tirada de dentro do quarto não mostra?',
      'O que se perde quando olhamos de cima?',
      'Onde colocar o guarda-roupa para não atrapalhar a porta nem a janela?',
    ],
    atividade: 'Cada dupla desenha em papel quadriculado a planta da sala de aula ou de um cômodo de casa (1 quadradinho = 0,5 m), marca portas e janelas e troca com outra dupla, que tenta descrever o lugar só pela planta.',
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
    recado.textContent = '';
    sala = salaInicial();
    moveis = moveisIniciais();
    escolhido = 'cama';
    novas();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
mundo.append(fundo);
const anima = animador(() => palco.atualizar());
/** Trena esticando ou alguém andando pela planta. */
let acao: 'medir' | 'andar' | null = null;
let rota: Casa[] = [];
function parar() { acao = null; rota = []; anima.parar(); }
const recado = el('p', { class: 'observacao', role: 'status' });
function medir() { parar(); acao = 'medir'; anima.tocar((sala.largura + sala.comprimento) * 260, () => { acao = null; palco.marcar('cotas'); }); }
/** Testa se dá para chegar ao móvel escolhido sem esbarrar em nada. */
function andar() {
  parar();
  const movel = CATALOGO_MOVEIS[escolhido].rotulo;
  const achada = caminhoAte(escolhido, moveis, sala);
  if (!achada) { recado.textContent = achar(escolhido).na ? `Não há passagem da porta até: ${movel}. Mude a arrumação.` : `${movel} não está no quarto.`; palco.atualizar(); return; }
  rota = achada;
  acao = 'andar';
  recado.textContent = 'Andando…';
  // A rota continua desenhada depois de chegar.
  anima.tocar(500 + achada.length * 330, () => { recado.textContent = `Dá para passar: ${((achada.length - 1) * CELULA).toLocaleString('pt-BR')} m da porta até: ${movel}.`; });
}

/* ---------- Móveis arrastáveis ---------- */
const achar = (n: Nome) => moveis.find((m) => m.nome === n)!;
function mudar(nome: Nome, novo: Partial<Movel>) {
  parar();
  moveis = moveis.map((m) => (m.nome === nome ? encaixar({ ...m, ...novo }, sala) : m));
  palco.atualizar();
}
// O tapete vem primeiro: fica embaixo dos outros.
const pecas = moveis.map(({ nome }) => {
  const g = svg('g', { class: 'alca' });
  const desenhoPeca = svg('g');
  const borda = svg('rect', { class: 'area' });
  g.append(desenhoPeca, borda);
  let pega: Ponto = { x: 0, y: 0 };
  const rotular = arrastavel(cena, g, {
    rotulo: CATALOGO_MOVEIS[nome].rotulo,
    aoPegar: (p) => {
      parar();
      escolhido = nome;
      const o = origem(sala);
      const m = achar(nome);
      pega = { x: p.x - o.x - m.x * L, y: p.y - o.y - m.y * L };
      palco.atualizar();
    },
    aoArrastar: (p) => {
      const o = origem(sala);
      mudar(nome, { x: (p.x - o.x - pega.x) / L, y: (p.y - o.y - pega.y) / L });
    },
    aoMover: (dx, dy) => {
      escolhido = nome;
      mudar(nome, { x: achar(nome).x + dx, y: achar(nome).y + dy });
    },
  });
  g.addEventListener('focus', () => { escolhido = nome; palco.atualizar(); });
  mundo.append(g);
  return { nome, g, desenhoPeca, borda, rotular };
});

const frente = svg('g', { 'pointer-events': 'none' });
mundo.append(frente);

/* ---------- Painel ---------- */
const nomeEscolhido = el('p', { class: 'observacao', 'aria-live': 'polite' });
const girar = () => mudar(escolhido, { girado: !achar(escolhido).girado });
function controlesDaSala() {
  const largura = deslizante('Largura do quarto', { min: 6, max: 12 }, (v) => `${v} quadradinhos`, (v) => { parar(); sala = { ...sala, largura: v }; moveis = moveis.map((m) => encaixar(m, sala)); palco.atualizar(); });
  const comprimento = deslizante('Comprimento do quarto', { min: 6, max: 9 }, (v) => `${v} quadradinhos`, (v) => { parar(); sala = { ...sala, comprimento: v }; moveis = moveis.map((m) => encaixar(m, sala)); palco.atualizar(); });
  return { largura, comprimento };
}
const controles = controlesDaSala();
const caixas = moveisIniciais().map(({ nome }) => {
  const caixa = el('input', { type: 'checkbox' });
  caixa.addEventListener('change', () => { escolhido = nome; mudar(nome, { na: caixa.checked }); });
  return { nome, caixa, rotulo: el('label', { class: 'opcao' }, caixa, el('span', {}, CATALOGO_MOVEIS[nome].rotulo)) };
});
palco.painel('montar').append(
  el('fieldset', { class: 'duas' }, el('legend', {}, 'Móveis no quarto'), ...caixas.map((c) => c.rotulo)),
  nomeEscolhido,
  el('div', { class: 'numeros' }, botao('⟳ Girar', girar, 'opcional'), botao('Andar da porta até ele', andar)),
  recado,
  botao('Medir com a trena', medir),
  controles.largura.caixa, controles.comprimento.caixa,
);
const poe = preverObservarExplicar('Medir e observar', () => {
  sala = { ...sala, largura: 8 };
  medir();
});
const poeVista = preverObservarExplicar('Subir e observar', () => { relogio.voltar(); if (semMovimento()) relogio.irPara(1); else relogio.tocar(); });
function novas() {
  poe.definir({ pergunta: 'Cada quadradinho vale 0,5 m. Uma parede com 8 quadradinhos mede quanto?', opcoes: ['8 m', '4 m', '16 m'], certa: 1, explicacao: '8 × 0,5 m = 4 m. Dois quadradinhos formam 1 metro.' });
  poeVista.definir({ pergunta: 'Olhando o quarto exatamente de cima, o que NÃO dá para saber?', opcoes: ['A altura do guarda-roupa', 'A largura da cama', 'Onde fica a mesa'], certa: 0, explicacao: 'Na vista aérea vemos comprimentos e larguras, além das posições. As alturas somem: o guarda-roupa vira um retângulo.' });
}
palco.rodape('montar').append(secao('Prever e observar', false, poe.caixa), el('p', { class: 'explicacao' }, 'Arraste os móveis (ou Tab e setas). O arco mostra por onde a porta abre.'));
palco.painel('vista').append(el('p', { class: 'explicacao' }, 'Toque ▶ para subir de drone e ver o quarto de cima.'));
palco.rodape('vista').append(secao('Prever e observar', false, poeVista.caixa));

/* ---------- Desafios ---------- */
const arrumar = () => { parar(); sala = salaInicial(); moveis = moveisIniciais(); palco.atualizar(); };
const livre = () => { const c = conflitos(moveis, sala); return !c.batem && !c.naPorta; };
const montar = (enunciado: string, certo: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir: certo, preparar: arrumar });
const trilha = trilhaDeDesafios(misturar([
  montar('faça um quarto de 20 m².', () => areaDaSala(sala) === 20, 'Por exemplo, 5 m × 4 m: 10 quadradinhos por 8.'),
  montar('encoste a mesa na parede da janela, sem nada batendo.', () => achar('mesa').na && achar('mesa').y === 0 && livre(), 'Na planta, a parede da janela é a de cima.'),
  montar('ponha o sofá encostado em uma parede, com a porta livre e nada batendo.', () => achar('sofa').na && encostado(achar('sofa'), sala) && livre(), 'Sofá de 2 m por 1 m: 4 por 2 quadradinhos.'),
  { enunciado: 'a cama ocupa 3 por 4 quadradinhos. Quais são as medidas reais?', opcoes: ['3 m por 4 m', '1,5 m por 2 m', '6 m por 8 m'], certa: 1, explicacao: '3 × 0,5 = 1,5 m e 4 × 0,5 = 2 m.', preparar: arrumar },
  { enunciado: 'uma sala de 4 m por 3 m tem que área?', opcoes: ['7 m²', '14 m²', '12 m²'], certa: 2, explicacao: 'São 3 fileiras de 4 quadrados de 1 m²: 12 m². 14 m é o contorno.', preparar: arrumar },
]));
const controlesD = controlesDaSala();
const sofaD = botao('Colocar o sofá', () => { escolhido = 'sofa'; mudar('sofa', { na: true }); }, 'opcional');
palco.painel('desafio').append(trilha.caixa, sofaD, botao('⟳ Girar o móvel escolhido', girar, 'opcional'), controlesD.largura.caixa, controlesD.comprimento.caixa);

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const c = conflitos(moveis, sala);
  const avisos = atual === 'montar' ? [...(c.batem ? ['Atenção: há móveis um sobre o outro.'] : []), ...(c.naPorta ? ['Atenção: a porta está bloqueada.'] : [])] : [];
  pintar(fundo, atual === 'vista' ? cenaVista(sala, moveis, tempo, mostrar) : cenaPlanta(sala, atual === 'desafio' ? new Set(mostrar.has('nomes') ? ['nomes'] : []) : acao === 'medir' ? new Set([...mostrar].filter((m) => m !== 'cotas')) : mostrar, avisos));
  pintar(frente, atual === 'vista' || !acao ? '' : acao === 'medir' ? trena(sala, anima.f) : andarilho(sala, rota, anima.f));
  const o = origem(sala);
  for (const { nome, g, desenhoPeca, borda, rotular } of pecas) {
    const m = achar(nome);
    const { c: w, l: h } = ocupa(m);
    g.setAttribute('display', atual !== 'vista' && m.na ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${o.x + m.x * L} ${o.y + m.y * L})`);
    pintar(desenhoPeca, simbolo(m));
    borda.setAttribute('width', String(w * L));
    borda.setAttribute('height', String(h * L));
    borda.style.stroke = nome === escolhido ? '#e8590c' : '';
    borda.style.strokeWidth = nome === escolhido ? '5' : '';
    rotular(`${CATALOGO_MOVEIS[nome].rotulo}: ${m.x} quadradinhos da esquerda, ${m.y} de cima. Setas movem.`);
  }
  for (const { nome, caixa } of caixas) caixa.checked = achar(nome).na;
  nomeEscolhido.textContent = `Móvel escolhido: ${CATALOGO_MOVEIS[escolhido].rotulo}`;
  for (const k of [controles, controlesD]) { k.largura.definir(sala.largura); k.comprimento.definir(sala.comprimento); }
}

novas();
palco.iniciar();
relogio.pausar();
