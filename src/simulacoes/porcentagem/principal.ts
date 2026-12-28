/** Porcentagem (6º ano): malha de 100, parte de uma quantidade, descontos e aumentos. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { celula, contar, limitar, preencher, type Tipo } from './calculos';
import { BARRA, cenaLoja, cenaMalha, cenaPomar, G, posicaoDaCelula, PRODUTOS, VOO } from './desenho';
import './estilo.css';

type Id = 'malha' | 'quantidade' | 'loja' | 'desafio';
const inicial = { total: 200, p: 35, produto: 0, desconto: 25, tipo: 'desconto' as Tipo };
let { total, p, produto, desconto, tipo } = inicial;
let malha = preencher(0);
let cursor = { c: 0, l: 0 };
let abaAtual: Id = 'malha';

const colheita = () => ({ duracao: p ? p + VOO : 1, porSegundo: 18, passo: 5 });
const abas: Aba<Id>[] = [
  { id: 'malha', rotulo: 'Malha', mostrar: [['porcentagem', 'Porcentagem'], ['fracao', 'Fração'], ['decimal', 'Decimal'], ['colunas', 'Contar colunas']] },
  { id: 'quantidade', rotulo: 'Quantidade', relogio: colheita(), mostrar: [['cem', 'Valor de cada 10%'], ['estrategia', 'Estratégia'], ['valor', 'Resultado']] },
  { id: 'loja', rotulo: 'Loja', relogio: { duracao: 1, porSegundo: 0.6, passo: 0.25 }, mostrar: [['pedacos', 'Valor de cada 10%'], ['variacao', 'Valor em reais'], ['final', 'Preço final']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['porcentagem', 'Porcentagem'], ['colunas', 'Contar colunas']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'porcentagem.html',
  titulo: 'Porcentagem',
  descricao: 'Cena de porcentagem',
  roteiro: {
    objetivo: 'Relacionar porcentagem, fração e decimal e resolver problemas de porcentagem, inclusive de educação financeira, sem usar regra de três.',
    perguntas: [
      'Quantos azulejos são 1/4 da parede? Que porcentagem é essa?',
      'Se você sabe quanto é 10% de um valor, como descobre 5%, 1% e 35%?',
      'Um desconto de 25% significa pagar que parte do preço?',
      'Um aumento de 10% seguido de um desconto de 10% volta ao mesmo preço? Testem com R$ 100.',
    ],
    atividade: 'Cada grupo monta uma "liquidação": escolhe produtos, preços e descontos, calcula de cabeça com 10% e 5% e confere na Loja. Discutam se a oferta vale a pena e se a compra é necessária.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    if (aba === 'malha') { pintarTudo(0); novaPrevisaoMalha(); }
    if (aba === 'quantidade') relogio.configurar(colheita());
    if (aba === 'loja') { novaPrevisaoLoja(); mudarLoja(); }
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    ({ total, p, produto, desconto, tipo } = inicial);
    malha = preencher(0);
    cursor = { c: 0, l: 0 };
    if (abaAtual === 'quantidade') relogio.configurar(colheita());
    novaPrevisaoMalha();
    novaPrevisaoLoja();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');

/* ---------- Pintar arrastando (ou setas + Enter) ---------- */
const anima = animador(() => palco.atualizar());
let tinhaAntes = 0;
/** Pinta (ou apaga) até n com o rolo passando de azulejo em azulejo. */
function rolar(n: number) {
  tinhaAntes = contar(malha);
  malha = preencher(limitar(n));
  anima.tocar(Math.min(2200, 260 + Math.abs(contar(malha) - tinhaAntes) * 45));
}
function pintarTudo(n: number) {
  anima.parar();
  malha = preencher(limitar(n));
  palco.atualizar();
}
let tinta = true;
const naMalha = (ponto: { x: number; y: number }) => ({
  c: Math.min(9, Math.max(0, Math.floor((ponto.x - G.x) / G.lado))),
  l: Math.min(9, Math.max(0, 9 - Math.floor((ponto.y - G.y) / G.lado))),
});
function pintarCelula(c: number, l: number, sim: boolean) {
  anima.parar();
  cursor = { c, l };
  malha[celula(c, l)] = sim;
  palco.atualizar();
}
const marcador = svg('rect', { class: 'cursor-malha', width: 44, height: 44, rx: 6 });
const pincel = svg('g', { class: 'alca' }, svg('rect', { class: 'area', x: G.x, y: G.y, width: 440, height: 440 }), marcador);
arrastavel(cena, pincel, {
  rotulo: 'Parede de 100 azulejos: arraste para pintar. No teclado, setas movem e Enter pinta ou apaga.',
  aoPegar: (ponto) => {
    const { c, l } = naMalha(ponto);
    tinta = !malha[celula(c, l)];
    pintarCelula(c, l, tinta);
  },
  aoArrastar: (ponto) => {
    const { c, l } = naMalha(ponto);
    pintarCelula(c, l, tinta);
  },
  aoMover: (dx, dy) => {
    cursor = { c: Math.min(9, Math.max(0, cursor.c + dx)), l: Math.min(9, Math.max(0, cursor.l - dy)) };
    palco.atualizar();
  },
});
pincel.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  pintarCelula(cursor.c, cursor.l, !malha[celula(cursor.c, cursor.l)]);
});

/* ---------- Puxador da barra do pomar ---------- */
function mudarP(novo: number) {
  p = limitar(Math.round(novo / 5) * 5);
  relogio.configurar(colheita());
}
const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30 }));
const rotularPuxador = arrastavel(cena, puxador, {
  rotulo: 'Porcentagem na barra',
  aoArrastar: (ponto) => mudarP(((ponto.x - BARRA.x0) / (BARRA.x1 - BARRA.x0)) * 100),
  aoMover: (dx, dy) => mudarP(p + (dx - dy) * 5),
});
mundo.append(fundo, pincel, puxador);

/* ---------- Painel: malha ---------- */
const ctrlMalha = deslizante('Azulejos pintados', { min: 0, max: 100 }, (v) => `${v} de 100`, pintarTudo);
const poeMalha = preverObservarExplicar('Pintar e observar', () => { malha = preencher(0); rolar(25); });
function novaPrevisaoMalha() {
  poeMalha.definir({
    pergunta: 'Para pintar 1/4 da parede, quantos dos 100 azulejos são necessários?',
    opcoes: ['4', '25', '40'],
    certa: 1,
    explicacao: '1/4 quer dizer dividir os 100 em 4 partes iguais: 100 ÷ 4 = 25. Por isso 1/4 = 25/100 = 25% = 0,25.',
  });
}
palco.painel('malha').append(ctrlMalha.caixa, el('div', { class: 'numeros' }, botao('Limpar', () => pintarTudo(0), 'opcional'), botao('+10', () => rolar(contar(malha) + 10), 'opcional'), botao('+1', () => rolar(contar(malha) + 1), 'opcional')));
palco.rodape('malha').append(secao('Prever e observar', false, poeMalha.caixa), el('p', { class: 'explicacao' }, 'Arraste sobre a parede para pintar. Cada azulejo é 1 em 100, ou seja, 1%.'));

/* ---------- Painel: quantidade ---------- */
const ctrlTotal = deslizante('Total de laranjas (100%)', { min: 20, max: 500, passo: 20 }, (v) => `${v}`, (v) => { total = v; palco.atualizar(); });
const ctrlP = deslizante('Porcentagem a colher', { min: 0, max: 100, passo: 5 }, (v) => `${v}%`, mudarP);
palco.painel('quantidade').append(ctrlTotal.caixa, ctrlP.caixa);
palco.rodape('quantidade').append(el('p', { class: 'explicacao' }, 'Toque ▶ para colher. Marque Estratégia para ver a conta em cima da barra. Cada caixa guarda 10% do total e cada laranja desenhada vale 1%. Para achar 10%, divida o total por 10.'));

/* ---------- Painel: loja ---------- */
const produtos = escolha<string>('Produto', 'produto', PRODUTOS.map((x, i) => [String(i), x.nome]), (v) => { produto = Number(v); mudarLoja(); });
const tipos = escolha<Tipo>('Mudança no preço', 'tipo', [['desconto', 'Desconto'], ['aumento', 'Aumento']], (v) => { tipo = v; mudarLoja(); });
const ctrlDesconto = deslizante('Porcentagem', { min: 0, max: 90, passo: 5 }, (v) => `${v}%`, (v) => { desconto = v; mudarLoja(); });
function mudarLoja() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
}
const poeLoja = preverObservarExplicar('Aplicar e observar', () => {
  produto = 0;
  desconto = 25;
  tipo = 'desconto';
  mudarLoja();
  const final = document.querySelector<HTMLInputElement>('.tela-mostrar label:last-child input');
  if (final && !final.checked) final.click();
});
function novaPrevisaoLoja() {
  poeLoja.definir({
    pergunta: 'A mochila de R$ 80,00 está com 25% de desconto. Quanto se paga?',
    opcoes: ['R$ 55,00', 'R$ 60,00', 'R$ 20,00'],
    certa: 1,
    explicacao: '25% é um quarto: 80 ÷ 4 = 20. Paga-se 80 − 20 = 60 reais. R$ 20,00 é o desconto, não o preço.',
  });
}
palco.painel('loja').append(produtos.grupo, tipos.grupo, ctrlDesconto.caixa);
palco.rodape('loja').append(secao('Prever e observar', false, poeLoja.caixa));

/* ---------- Desafios ---------- */
const pintarMeta = (enunciado: string, meta: number, explicacao: string) => ({ enunciado, explicacao, conferir: () => contar(malha) === meta, preparar: () => pintarTudo(0) });
const escolher = (enunciado: string, opcoes: string[], certa: number, explicacao: string) => ({ enunciado, opcoes, certa, explicacao, preparar: () => pintarTudo(0) });
const trilha = trilhaDeDesafios(misturar([
  pintarMeta('pinte 30% da parede.', 30, '30% = 30 em cada 100: três colunas inteiras.'),
  pintarMeta('pinte 3/5 da parede.', 60, '100 ÷ 5 = 20 e 3 × 20 = 60. Então 3/5 = 60%.'),
  pintarMeta('pinte 0,07 da parede.', 7, '0,07 são 7 centésimos: 7%. Não confunda com 70%.'),
  escolher('quanto é 15% de 60?', ['9', '15', '4'], 0, '10% de 60 é 6; 5% é a metade, 3. Juntos: 9.'),
  escolher('um jogo de R$ 50,00 subiu 10%. Qual é o novo preço?', ['R$ 60,00', 'R$ 55,00', 'R$ 50,10'], 1, '10% de 50 é 5: 50 + 5 = 55.'),
  escolher('em uma turma de 40 estudantes, 30 vão de ônibus. Que porcentagem é essa?', ['30%', '75%', '70%'], 1, '30 de 40 é 3/4, e 3/4 = 75%.'),
]));
palco.painel('desafio').append(trilha.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  const n = Math.round(tinhaAntes + (contar(malha) - tinhaAntes) * anima.f);
  const vista = anima.ativo ? preencher(n) : malha;
  const parede = aba === 'malha' || aba === 'desafio';
  pintar(fundo, parede ? cenaMalha(vista, aba === 'desafio' ? new Set([...mostrar].filter((m) => m === 'porcentagem' || m === 'colunas')) : mostrar, anima.ativo ? Math.max(0, n - 1) : undefined) : aba === 'quantidade' ? cenaPomar(total, p, tempo, mostrar) : cenaLoja(produto, desconto, tipo, Math.min(1, tempo), mostrar));
  pincel.setAttribute('display', parede ? 'inline' : 'none');
  const onde = posicaoDaCelula(cursor.c, cursor.l);
  marcador.setAttribute('x', String(onde.x));
  marcador.setAttribute('y', String(onde.y));
  puxador.setAttribute('display', aba === 'quantidade' ? 'inline' : 'none');
  puxador.setAttribute('transform', `translate(${BARRA.x0 + (p / 100) * (BARRA.x1 - BARRA.x0)} ${BARRA.y})`);
  rotularPuxador(`Porcentagem na barra: ${p}%. Arraste ou use as setas.`);
  ctrlMalha.definir(contar(malha));
  ctrlTotal.definir(total);
  ctrlP.definir(p);
  ctrlDesconto.definir(desconto);
  produtos.marcar(String(produto));
  tipos.marcar(tipo);
}

novaPrevisaoMalha();
novaPrevisaoLoja();
palco.iniciar();
