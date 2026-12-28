/** Partilha em duas partes desiguais (6º ano). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { cenarioVivo, pintar } from '../mat6/svg';
import { porDiferenca, porRazao } from './calculos';
import { cenaPartilha, FILA, NOMES } from './desenho';

type Id = 'livre' | 'razao' | 'diferenca' | 'desafio';
const inicio = () => ({ total: 20, a: 7, ra: 1, rb: 3, grupos: 4, totalD: 18, dif: 4 });
let e = inicio();
let aba: Id = 'livre';

const comuns: Array<[string, string]> = [['quantidades', 'Quantidades'], ['partes', 'Razão entre as partes'], ['todo', 'Parte do todo']];
const abas: Aba<Id>[] = [
  { id: 'livre', rotulo: 'Repartir', mostrar: comuns },
  { id: 'razao', rotulo: 'Na razão', mostrar: comuns },
  { id: 'diferenca', rotulo: 'A mais', mostrar: comuns },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'partilha.html',
  titulo: 'Partilha em duas partes',
  descricao: 'Mesa com adesivos repartidos entre Bia e Davi',
  roteiro: {
    objetivo: 'Repartir uma quantidade em duas partes desiguais e relacionar a razão entre as partes com a razão entre uma parte e o todo.',
    perguntas: [
      'Na razão 1 para 3, a primeira criança fica com 1/3 ou com 1/4 do total?',
      'Que totais podem ser repartidos na razão 2 para 3 sem cortar nenhum adesivo?',
      'Se Bia tem 4 a mais que Davi, por onde começar a conta?',
      'Dobrando o total e mantendo a razão, o que acontece com cada parte?',
    ],
    atividade: 'Em grupos, repartam tampinhas em uma razão sorteada. Registrem em uma tabela o total, cada parte, a razão entre as partes e a fração do todo.',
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
const prender = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

/* ---------- Divisória arrastável ---------- */
const fundo = svg('g');
const divisoria = svg('g', { class: 'alca' },
  svg('circle', { class: 'area', r: 34 }),
  svg('circle', { r: 20, fill: '#c92a2a', stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M-4-7l-7 7 7 7M4-7l7 7-7 7', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const anima = animador(() => palco.atualizar());
/** Distribui os adesivos aos poucos, na ordem em que se faria na mesa. */
const distribuir = () => anima.tocar(5200);
function cortar(a: number) {
  anima.parar();
  e.a = prender(a, 0, e.total);
  palco.atualizar();
}
const rotular = arrastavel(cena, divisoria, {
  rotulo: 'Divisória',
  aoArrastar: (p) => cortar(((p.x - FILA.x0) / (FILA.x1 - FILA.x0)) * e.total),
  aoMover: (dx, dy) => cortar(e.a + dx - dy),
});
mundo.append(cenarioVivo(250), fundo, divisoria);

/* ---------- Painéis ---------- */
const total = deslizante('Total de adesivos', { min: 4, max: 40 }, (v) => `${v}`, (v) => {
  e.total = v;
  cortar(Math.min(e.a, v));
});
palco.painel('livre').append(total.caixa);
palco.rodape('livre').append(el('p', { class: 'explicacao' }, 'Arraste a bolinha vermelha (ou use as setas) para mudar quem fica com quanto.'));

const de = (rotulo: string, max: number, aoMudar: (v: number) => void, formatar = (v: number) => `${v}`) =>
  deslizante(rotulo, { min: 1, max }, formatar, (v) => { anima.parar(); aoMudar(v); palco.atualizar(); });
const ra = de(`Partes de ${NOMES[0]}`, 5, (v) => (e.ra = v));
const rb = de(`Partes de ${NOMES[1]}`, 5, (v) => (e.rb = v));
const grupos = de('Quantos grupos iguais', 6, (v) => (e.grupos = v));
palco.painel('razao').append(botao('Repartir em rodadas', distribuir), ra.caixa, rb.caixa, grupos.caixa);

const totalD = deslizante('Total de adesivos', { min: 4, max: 40 }, (v) => `${v}`, (v) => { anima.parar(); e.totalD = v; palco.atualizar(); });
const dif = deslizante(`${NOMES[0]} tem a mais`, { min: 0, max: 20 }, (v) => `${v}`, (v) => { anima.parar(); e.dif = v; palco.atualizar(); });
const aviso = el('p', { class: 'observacao', role: 'status' });
const repartirDif = botao('Repartir passo a passo', distribuir);
palco.painel('diferenca').append(repartirDif, totalD.caixa, dif.caixa, aviso);

const poes = {
  livre: preverObservarExplicar('▶ Repartir e observar', () => {
    e.total = 24;
    cortar(6);
  }),
  razao: preverObservarExplicar('▶ Montar os grupos', () => {
    [e.ra, e.rb, e.grupos] = [2, 3, 6];
    distribuir();
  }),
  diferenca: preverObservarExplicar('▶ Repartir e observar', () => {
    [e.totalD, e.dif] = [26, 6];
    distribuir();
  }),
};
function novasPrevisoes() {
  poes.livre.definir({ pergunta: 'Bia ficou com 6 de 24 adesivos e Davi com o resto. A razão Bia : Davi é…', opcoes: ['1 : 4', '1 : 3', '6 : 24'], certa: 1, explicacao: 'Davi fica com 18. A razão entre as partes é 6 : 18 = 1 : 3. Já a parte de Bia no todo é 6/24 = 1/4.' });
  poes.razao.definir({ pergunta: '30 adesivos na razão 2 : 3 (Bia : Davi). Quanto fica para cada um?', opcoes: ['12 e 18', '10 e 20', '14 e 16'], certa: 0, explicacao: 'Cada grupo tem 2 + 3 = 5 adesivos. Cabem 6 grupos em 30: Bia 6 × 2 = 12 e Davi 6 × 3 = 18.' });
  poes.diferenca.definir({ pergunta: '26 adesivos, e Bia deve ficar com 6 a mais que Davi. Como fica?', opcoes: ['19 e 7', '16 e 10', '20 e 6'], certa: 1, explicacao: 'Separe os 6 a mais: 26 − 6 = 20. Metade de 20 é 10. Davi fica com 10 e Bia com 10 + 6 = 16.' });
}
for (const id of ['livre', 'razao', 'diferenca'] as const) palco.rodape(id).append(secao('Prever e observar', false, poes[id].caixa));

/* ---------- Desafios ---------- */
const preparar = (t: number) => () => {
  e.total = t;
  cortar(t);
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'reparta 20 adesivos na razão 1 : 4 (Bia : Davi).', explicacao: 'Cada grupo tem 1 + 4 = 5 adesivos; em 20 cabem 4 grupos. Bia 4 e Davi 16.', conferir: () => e.a === 4, preparar: preparar(20) },
  { enunciado: 'faça Bia ficar com 2/3 dos 18 adesivos.', explicacao: '18 ÷ 3 = 6, e dois terços são 12. Davi fica com 6.', conferir: () => e.a === 12, preparar: preparar(18) },
  { enunciado: 'dos 22 adesivos, Bia deve ter 8 a mais que Davi.', explicacao: '22 − 8 = 14 e 14 ÷ 2 = 7. Davi 7 e Bia 15.', conferir: () => e.a === porDiferenca(22, 8)![0], preparar: preparar(22) },
  { enunciado: 'a razão entre as partes é 3 : 5. Que fração do todo é a parte menor?', opcoes: ['3/5', '3/8', '5/8'], certa: 1, explicacao: 'O todo tem 3 + 5 = 8 partes. A menor é 3 delas: 3/8.', preparar: preparar(16) },
  { enunciado: 'R$ 45 são divididos na razão 4 : 5. Quanto é a parte maior?', opcoes: ['R$ 20', 'R$ 25', 'R$ 36'], certa: 1, explicacao: `45 ÷ 9 = 5. A parte maior é 5 × 5 = ${porRazao(45, 4, 5)[1]} reais.`, preparar: preparar(18) },
]));
palco.painel('desafio').append(trilha.caixa);
palco.rodape('desafio').append(botao('↔ Dar tudo para Bia', () => cortar(e.total)));

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const arrasta = atual === 'livre' || atual === 'desafio';
  let vista = { total: e.total, a: e.a, mostrar: atual === 'desafio' ? new Set<string>() : mostrar } as Parameters<typeof cenaPartilha>[0];
  aviso.textContent = '';
  if (atual === 'razao') {
    const t = e.grupos * (e.ra + e.rb);
    vista = { total: t, a: porRazao(t, e.ra, e.rb)[0], mostrar, grupo: [e.ra, e.rb], f: anima.f };
  } else if (atual === 'diferenca') {
    const r = porDiferenca(e.totalD, e.dif);
    if (!r) aviso.textContent = e.dif > e.totalD ? 'A diferença é maior que o total.' : 'Assim sobraria 1 adesivo sem dono. Mude o total ou a diferença.';
    repartirDif.disabled = !r;
    vista = { extra: e.dif, f: r ? anima.f : 1, total: e.totalD, a: r ? r[0] : Math.min(e.totalD, e.dif), mostrar: r ? mostrar : new Set() };
  }
  pintar(fundo, cenaPartilha(vista));
  divisoria.setAttribute('display', arrasta ? 'inline' : 'none');
  divisoria.setAttribute('transform', `translate(${FILA.x0 + (e.a / e.total) * (FILA.x1 - FILA.x0)} 404)`);
  rotular(`Divisória: ${NOMES[0]} com ${e.a}, ${NOMES[1]} com ${e.total - e.a}. Arraste ou use as setas.`);
  total.definir(e.total);
  ra.definir(e.ra);
  rb.definir(e.rb);
  grupos.definir(e.grupos);
  totalD.definir(e.totalD);
  dif.definir(e.dif);
}

novasPrevisoes();
palco.iniciar();
