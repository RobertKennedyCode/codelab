/** Somar e subtrair frações e calcular a fração de uma quantidade (6º ano). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { DENOMINADORES, deQuantidade, maiorOuIgual, somar, type Fracao } from './calculos';
import { BANDEJAS, cenaBolinhas, cenaOperacao, larguraBandeja, TIRA, Y } from './desenho';

type Id = 'juntar' | 'tirar' | 'quantidade' | 'desafio';
const inicio = () => ({
  juntar: { a: { n: 1, d: 4 }, b: { n: 1, d: 3 } },
  tirar: { a: { n: 5, d: 6 }, b: { n: 1, d: 4 } },
  q: { n: 3, d: 4 } as Fracao,
  total: 24,
  revelado: { juntar: false, tirar: false, quantidade: false, desafio: false } as Record<Id, boolean>,
});
let e = inicio();
let aba: Id = 'juntar';
/** A aba de desafio usa as tiras de juntar. */
const par = () => (aba === 'tirar' ? e.tirar : e.juntar);

const opcoes: Array<[string, string]> = [['pedacos', 'Pedaços iguais'], ['total', 'Tira do resultado'], ['conta', 'Conta']];
const abas: Aba<Id>[] = [
  { id: 'juntar', rotulo: 'Juntar', mostrar: opcoes },
  { id: 'tirar', rotulo: 'Tirar', mostrar: opcoes },
  { id: 'quantidade', rotulo: 'Quantidade', mostrar: [['cada', 'Bolinhas por bandeja'], ['total', 'Resultado']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'operacoes-fracoes.html',
  titulo: 'Somar e subtrair frações',
  descricao: 'Bancada com barras de chocolate e bandejas de bolinhas de gude',
  roteiro: {
    objetivo: 'Somar e subtrair frações usando pedaços do mesmo tamanho e calcular a fração de uma quantidade.',
    perguntas: [
      'Por que não dá para somar 1/2 e 1/3 contando os pedaços de cada tira?',
      'Que tamanho de pedaço serve para as duas tiras ao mesmo tempo?',
      'Quando a soma passa de 1 inteiro, como isso aparece na tira?',
      'Para achar 3/4 de 24, o que o 4 manda fazer? E o 3?',
    ],
    atividade: 'Cada dupla dobra tiras de papel em meios, quartos e oitavos, monta três somas e três subtrações, faz a previsão e confere na simulação.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    e = inicio();
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Mostra a conta acontecendo com os pedaços; no fim, revela o resultado. */
function passoAPasso() {
  const qual = aba;
  e.revelado[qual] = false;
  anima.tocar(qual === 'quantidade' ? 3600 : 6600, () => { if (qual !== 'quantidade') e.revelado[qual] = true; });
}

/* ---------- Ajustar as frações ---------- */
const prender = (v: number, max: number, min = 0) => Math.min(max, Math.max(min, Math.round(v)));
function mudar(qual: 'a' | 'b', n: number, d?: number) {
  const p = par();
  const f = p[qual];
  if (d) {
    // Ao trocar o denominador, mantém o tamanho aproximado da parte.
    p[qual] = { n: prender((f.n * d) / f.d, d), d };
  } else p[qual] = { n: prender(n, f.d), d: f.d };
  // Na subtração não se tira mais do que se tem.
  if (aba === 'tirar' && !maiorOuIgual(p.a, p.b)) {
    p.b = { n: Math.floor((p.a.n * p.b.d) / p.a.d), d: p.b.d };
  }
  anima.parar();
  e.revelado[aba] = false;
  palco.atualizar();
}
const alca = (cor: string) => svg('g', { class: 'alca' },
  svg('circle', { class: 'area', r: 34 }),
  svg('circle', { r: 19, fill: cor, stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M-4-7l-7 7 7 7M4-7l7 7-7 7', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const puxadores = (['a', 'b'] as const).map((qual) => {
  const g = alca(qual === 'a' ? '#0b4f8a' : '#a84300');
  const rotular = arrastavel(cena, g, {
    rotulo: 'Puxador da tira',
    aoArrastar: (p) => mudar(qual, ((p.x - TIRA.x) / TIRA.inteiro) * par()[qual].d),
    aoMover: (dx, dy) => mudar(qual, par()[qual].n + dx - dy),
  });
  return { qual, g, rotular };
});
const separar = alca('#6b21a8');
function mudarGrupos(n: number) {
  anima.parar();
  e.q = { n: prender(n, e.q.d), d: e.q.d };
  e.revelado.quantidade = false;
  palco.atualizar();
}
const rotularSeparar = arrastavel(cena, separar, {
  rotulo: 'Quantas bandejas separar',
  aoArrastar: (p) => mudarGrupos((p.x - BANDEJAS.x0) / larguraBandeja(e.q.d)),
  aoMover: (dx, dy) => mudarGrupos(e.q.n + dx - dy),
});
const fundo = svg('g');
mundo.append(fundo, ...puxadores.map((p) => p.g), separar);

/* ---------- Painéis ---------- */
const denom = (rotulo: string, aoMudar: (d: number) => void) =>
  deslizante(rotulo, { min: 0, max: DENOMINADORES.length - 1 }, (i) => `${DENOMINADORES[i]} pedaços`, (i) => aoMudar(DENOMINADORES[i]));
palco.painel('juntar').append(botao('Juntar passo a passo', passoAPasso));
palco.painel('tirar').append(botao('Tirar passo a passo', passoAPasso));
palco.painel('quantidade').append(botao('Repartir as bolinhas', passoAPasso));
const controles = (['juntar', 'tirar'] as const).map((id) => {
  const lista = (['a', 'b'] as const).map((qual) => {
    const nome = qual === 'a' ? 'Primeira tira' : 'Segunda tira';
    const d = denom(`${nome}: dividir em`, (v) => mudar(qual, 0, v));
    const n = deslizante(`${nome}: pegar`, { min: 0, max: 12 }, (v) => `${v}`, (v) => mudar(qual, v));
    palco.painel(id).append(d.caixa, n.caixa);
    return { qual, d, n };
  });
  return { id, lista };
});
const qDenom = denom('Bandejas', (d) => {
  e.q = { n: prender((e.q.n * d) / e.q.d, d), d };
  e.total = d * prender(e.total / d, Math.floor(48 / d), 2);
  e.revelado.quantidade = false;
  palco.atualizar();
});
const qNum = deslizante('Bandejas separadas', { min: 0, max: 12 }, (v) => `${v}`, mudarGrupos);
const qCada = deslizante('Total de bolinhas', { min: 2, max: 24 }, () => `${e.total}`, (v) => {
  e.total = v * e.q.d;
  e.revelado.quantidade = false;
  palco.atualizar();
});
palco.painel('quantidade').append(qDenom.caixa, qNum.caixa, qCada.caixa);

const poes = {
  juntar: preverObservarExplicar('▶ Juntar e observar', () => {
    e.juntar = { a: { n: 1, d: 2 }, b: { n: 1, d: 3 } };
    passoAPasso();
  }),
  tirar: preverObservarExplicar('▶ Tirar e observar', () => {
    e.tirar = { a: { n: 3, d: 4 }, b: { n: 1, d: 8 } };
    passoAPasso();
  }),
  quantidade: preverObservarExplicar('▶ Separar e observar', () => {
    e.q = { n: 2, d: 3 };
    e.total = 18;
    passoAPasso();
    e.revelado.quantidade = true;
  }),
};
function novasPrevisoes() {
  poes.juntar.definir({ pergunta: 'Quanto é 1/2 + 1/3?', opcoes: ['2/5', '5/6', '2/6'], certa: 1, explicacao: 'Meios e terços têm tamanhos diferentes. Em sextos, 1/2 = 3/6 e 1/3 = 2/6. Juntando: 5/6.' });
  poes.tirar.definir({ pergunta: 'Você tem 3/4 de uma barra e dá 1/8 dela. Quanto sobra?', opcoes: ['2/4', '5/8', '2/8'], certa: 1, explicacao: '3/4 é o mesmo que 6/8. Tirando 1/8, sobram 5/8.' });
  poes.quantidade.definir({ pergunta: 'Quanto é 2/3 de 18 bolinhas?', opcoes: ['6', '12', '9'], certa: 1, explicacao: '18 ÷ 3 = 6 bolinhas em cada terço. Dois terços são 2 × 6 = 12.' });
}
for (const id of ['juntar', 'tirar', 'quantidade'] as const) palco.rodape(id).append(secao('Prever e observar', false, poes[id].caixa));

/* ---------- Desafios ---------- */
const preparar = (a: Fracao, b: Fracao) => () => {
  e.juntar = { a: { ...a }, b: { ...b } };
  e.revelado.desafio = false;
  palco.atualizar();
};
const zero = preparar({ n: 0, d: 4 }, { n: 0, d: 8 });
const somaIgual = (n: number, d: number) => () => {
  const s = somar(e.juntar.a, e.juntar.b);
  return s.n * d === n * s.d && e.juntar.a.n > 0 && e.juntar.b.n > 0;
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'monte duas partes que juntas formem exatamente 1 inteiro. (Arraste os puxadores redondos ou use as setas.)', explicacao: 'Qualquer par que encha uma tira inteira vale: 1/4 + 6/8, por exemplo.', conferir: somaIgual(1, 1), preparar: zero },
  { enunciado: 'com quartos e oitavos, faça a soma dar 5/8.', explicacao: '1/4 = 2/8. Com 1/4 + 3/8 ou 2/4 + 1/8 chega-se a 5/8.', conferir: somaIgual(5, 8), preparar: zero },
  { enunciado: 'quanto é 2/5 + 1/5?', opcoes: ['3/10', '3/5', '2/5'], certa: 1, explicacao: 'Os pedaços já têm o mesmo tamanho: 2 quintos mais 1 quinto são 3 quintos.', preparar: zero },
  { enunciado: 'Lia leu 2/3 de um gibi de 36 páginas. Quantas páginas faltam?', opcoes: ['24', '12', '18'], certa: 1, explicacao: `2/3 de 36 = ${deQuantidade({ n: 2, d: 3 }, 36)} páginas lidas. Faltam 36 − 24 = 12.`, preparar: zero },
  { enunciado: 'quanto é 5/6 − 1/3?', opcoes: ['4/3', '1/2', '2/3'], certa: 1, explicacao: '1/3 = 2/6, então 5/6 − 2/6 = 3/6, que é 1/2.', preparar: zero },
]));
palco.painel('desafio').append(trilha.caixa);
palco.rodape('desafio').append(el('p', { class: 'observacao' }, 'Arraste os puxadores redondos ou use as setas do teclado.'));

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const bolinhas = atual === 'quantidade';
  const p = par();
  pintar(fundo, bolinhas
    ? cenaBolinhas(e.q, e.total, mostrar, e.revelado.quantidade && !anima.ativo, anima.f)
    : cenaOperacao(p.a, p.b, atual === 'tirar', mostrar, e.revelado[atual], anima.ativo ? anima.f * 3 : null));
  for (const { qual, g, rotular } of puxadores) {
    const f = p[qual];
    g.setAttribute('display', bolinhas || anima.ativo ? 'none' : 'inline');
    g.setAttribute('transform', `translate(${TIRA.x + (f.n / f.d) * TIRA.inteiro} ${Y[qual] + TIRA.altura})`);
    rotular(`${qual === 'a' ? 'Primeira' : 'Segunda'} tira: ${f.n} de ${f.d} pedaços. Arraste ou use as setas.`);
  }
  separar.setAttribute('display', bolinhas ? 'inline' : 'none');
  separar.setAttribute('transform', `translate(${BANDEJAS.x0 + e.q.n * larguraBandeja(e.q.d)} ${BANDEJAS.y + 260})`);
  rotularSeparar(`Separadas ${e.q.n} de ${e.q.d} bandejas. Arraste ou use as setas.`);
  for (const { id, lista } of controles)
    for (const { qual, d, n } of lista) {
      const f = e[id][qual];
      d.definir(DENOMINADORES.indexOf(f.d));
      n.caixa.querySelector('input')!.max = String(f.d);
      n.definir(f.n);
    }
  qDenom.definir(DENOMINADORES.indexOf(e.q.d));
  qNum.caixa.querySelector('input')!.max = String(e.q.d);
  qNum.definir(e.q.n);
  qCada.caixa.querySelector('input')!.max = String(Math.floor(48 / e.q.d));
  qCada.definir(e.total / e.q.d);
}

novasPrevisoes();
palco.iniciar();
