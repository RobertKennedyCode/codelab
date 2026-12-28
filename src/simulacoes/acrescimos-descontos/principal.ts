/** Acréscimos e descontos (7º ano): etiqueta, barras de preço e mudanças seguidas. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { aplicar, arredondar, limitar, reais, sinal, total } from './calculos';
import { BARRA, cenaDupla, cenaPreco, PRODUTOS, type Produto } from './desenho';

type Id = 'preco' | 'dupla' | 'desafio';
const inicial = { preco: 80, p: 0, q: 0 };
let { preco, p, q } = inicial;
let produto: Produto = 'tenis';
let abaAtual: Id = 'preco';
let cenaDoDesafio: 'preco' | 'dupla' = 'preco';

const tempo = { duracao: 2, porSegundo: 0.8, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'preco', rotulo: 'Etiqueta', mostrar: [['reais', 'Mudança em reais'], ['final', 'Preço novo'], ['fator', 'Fator']] },
  { id: 'dupla', rotulo: 'Duas vezes', relogio: tempo, mostrar: [['valores', 'Preços'], ['fator', 'Fatores'], ['total', 'Mudança total']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'acrescimos-descontos.html',
  titulo: 'Acréscimos e descontos',
  descricao: 'Vitrine com um tênis, sua etiqueta de preço e barras que comparam o preço original com o novo',
  roteiro: {
    objetivo: 'Resolver e elaborar problemas de porcentagem com acréscimos e decréscimos simples, em situações de consumo e educação financeira.',
    perguntas: [
      'Dar 25% de desconto é o mesmo que multiplicar o preço por quanto?',
      'Um preço dobrou. Qual foi a porcentagem de acréscimo?',
      'Subir 20% e depois baixar 20% volta ao preço do começo? Por quê?',
      'Dois descontos seguidos de 10% dão o mesmo que um de 20%?',
    ],
    atividade: 'Cada grupo traz (ou inventa) um anúncio de promoção, calcula o preço final de dois jeitos (somando a porcentagem e usando o fator) e discute se a oferta é tão boa quanto parece.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    relogio.pausar();
    relogio.voltar();
    if (aba === 'preco') novaPrevisaoPreco();
    if (aba === 'dupla') novaPrevisaoDupla();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    produto = 'tenis';
    ({ preco, p, q } = inicial);
    cenaDoDesafio = 'preco';
    relogio.pausar();
    relogio.voltar();
    novaPrevisaoPreco();
    novaPrevisaoDupla();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
let pAntes = 0;
/** Muda o preço com a barra e a etiqueta se mexendo. */
function remarcar(novo: { preco?: number; p: number }) {
  const de = p;
  mudar(novo);
  pAntes = de;
  anima.tocar(1100);
}
const fundo = svg('g');

function mudar(novo: { preco?: number; p?: number; q?: number }) {
  anima.parar();
  preco = limitar(arredondar(novo.preco ?? preco, 10), 10, 500);
  p = limitar(arredondar(novo.p ?? p, 5), -90, 100);
  q = limitar(arredondar(novo.q ?? q, 5), -90, 100);
  if (novo.p !== undefined || novo.q !== undefined || novo.preco !== undefined) {
    relogio.pausar();
    relogio.voltar();
  }
  palco.atualizar();
}

const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 28 }), svg('circle', { r: 15, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-6 -5v10M0 -7v14M6 -5v10', stroke: '#14182b', 'stroke-width': 2 }));
const rotular = arrastavel(cena, puxador, {
  rotulo: 'Fim da barra do preço novo',
  aoArrastar: (ponto) => mudar({ p: (ponto.x - BARRA.x0) / BARRA.por - 100 }),
  aoMover: (dx, dy) => mudar({ p: p + (dx - dy) * 5 }),
});
mundo.append(fundo, puxador);

const controles = () => ({
  preco: deslizante('Preço original', { min: 10, max: 500, passo: 10 }, (v) => reais(v * 100), (v) => mudar({ preco: v })),
  p: deslizante('Mudança (− desconto, + acréscimo)', { min: -90, max: 100, passo: 5 }, sinal, (v) => mudar({ p: v })),
  q: deslizante('2ª mudança', { min: -90, max: 100, passo: 5 }, sinal, (v) => mudar({ q: v })),
});
const um = controles();
const dois = controles();
const tres = controles();

const menuProduto = escolha<Produto>('Produto', 'duas produto', PRODUTOS.map(([id, nome]) => [id, nome]), (v) => { produto = v; mudar({ preco: PRODUTOS.find(([id]) => id === v)![2] }); });
const poePreco = preverObservarExplicar('Remarcar e observar', () => { mudar({ p: 0 }); remarcar({ preco: 120, p: 15 }); });
function novaPrevisaoPreco() {
  poePreco.definir({
    pergunta: 'Um tênis de R$ 120,00 teve acréscimo de 15%. Quanto passou a custar?',
    opcoes: ['R$ 135,00', 'R$ 138,00', 'R$ 18,00'],
    certa: 1,
    explicacao: '10% de 120 é 12 e 5% é 6: o acréscimo é R$ 18,00. O preço novo é 120 + 18 = 138, o mesmo que 120 × 1,15.',
  });
}
palco.painel('preco').append(menuProduto.grupo, um.preco.caixa, um.p.caixa, el('div', { class: 'numeros', role: 'group', 'aria-label': 'Ofertas' }, ...[-50, -25, -10, 10, 100].map((v) => botao(sinal(v), () => remarcar({ p: v }), 'opcional'))));
palco.rodape('preco').append(secao('Prever e observar', false, poePreco.caixa), el('p', { class: 'explicacao' }, 'Arraste a bolinha amarela no fim da barra para mudar o preço, ou use as setas.'));

const poeDupla = preverObservarExplicar('Remarcar duas vezes', () => {
  mudar({ preco: 100, p: 20, q: -20 });
  if (semMovimento()) relogio.irPara(2);
  else relogio.tocar();
});
function novaPrevisaoDupla() {
  poeDupla.definir({
    pergunta: 'Um produto de R$ 100,00 sobe 20% e depois tem 20% de desconto. Qual é o preço no fim?',
    opcoes: ['R$ 100,00', 'R$ 96,00', 'R$ 104,00'],
    certa: 1,
    explicacao: 'O desconto é calculado sobre R$ 120,00, não sobre R$ 100,00: 20% de 120 é 24, e 120 − 24 = 96. Em fatores, 1,2 × 0,8 = 0,96.',
  });
}
palco.painel('dupla').append(dois.preco.caixa, dois.p.caixa, dois.q.caixa);
palco.rodape('dupla').append(secao('Prever e observar', false, poeDupla.caixa));
dois.p.caixa.querySelector('label')!.textContent = '1ª mudança';

/* ---------- Desafios ---------- */
function preparar(qual: 'preco' | 'dupla', novoPreco: number) {
  cenaDoDesafio = qual;
  produto = novoPreco === 200 ? 'mochila' : novoPreco === 80 ? 'jogo' : 'tenis';
  mudar({ preco: novoPreco, p: 0, q: 0 });
}
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'uma mochila de R$ 200,00 está por R$ 130,00. Ajuste a etiqueta com o desconto certo.', explicacao: 'O desconto é de R$ 70,00 em 200, ou seja, 35%. Fator: 0,65.', preparar: () => preparar('preco', 200), conferir: () => aplicar(preco * 100, p) === 13000 && preco === 200 },
  { enunciado: 'um jogo de R$ 80,00 passou a custar R$ 116,00. Ajuste o acréscimo na etiqueta.', explicacao: '116 − 80 = 36, e 36 em 80 é 45%. Fator: 1,45.', preparar: () => preparar('preco', 80), conferir: () => aplicar(preco * 100, p) === 11600 && preco === 80 },
  { enunciado: 'um preço sobe 50%. Escolha uma 2ª mudança para que o total fique em +5%.', explicacao: '1,5 × 0,7 = 1,05: a segunda mudança é um desconto de 30%.', preparar: () => { preparar('dupla', 100); mudar({ p: 50 }); }, conferir: () => total(p, q) === 5 && p === 50 },
  { enunciado: 'qual fator representa um desconto de 8%?', opcoes: ['0,92', '0,8', '1,08'], certa: 0, explicacao: '100% − 8% = 92% = 0,92.', preparar: () => preparar('preco', 100) },
  { enunciado: 'dois descontos seguidos de 10% equivalem a um único desconto de:', opcoes: ['20%', '19%', '21%'], certa: 1, explicacao: '0,9 × 0,9 = 0,81: paga-se 81%, ou seja, o desconto total é de 19%.', preparar: () => preparar('dupla', 100) },
]));
palco.painel('desafio').append(trilha.caixa);
const extras = el('div', { class: 'tela-painel' }, tres.p.caixa, tres.q.caixa);
palco.rodape('desafio').append(extras);

function desenhar({ aba, tempo: t, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  // No desafio nada do "Mostrar" vale: entregaria a resposta.
  const ver = aba === 'desafio' ? new Set<string>() : mostrar;
  const pAgora = anima.ativo ? Math.round(pAntes + (p - pAntes) * suave(anima.f)) : p;
  menuProduto.marcar(produto);
  pintar(fundo, qual === 'preco' ? cenaPreco(preco, pAgora, ver, produto, anima.f) : cenaDupla(preco, p, q, aba === 'desafio' ? 2 : t, ver));
  puxador.setAttribute('display', qual === 'preco' ? 'inline' : 'none');
  puxador.setAttribute('transform', `translate(${BARRA.x0 + (100 + pAgora) * BARRA.por} 465)`);
  rotular(`Preço novo: ${100 + p}% do original (${sinal(p)}). Arraste ou use as setas.`);
  for (const c of [um, dois, tres]) {
    c.preco.definir(preco);
    c.p.definir(p);
    c.q.definir(q);
  }
  tres.q.caixa.hidden = cenaDoDesafio !== 'dupla';
  tres.p.caixa.hidden = cenaDoDesafio === 'dupla';
}

novaPrevisaoPreco();
novaPrevisaoDupla();
palco.iniciar();
relogio.pausar();
