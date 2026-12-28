/** Razão e fração (7º ano): receita de suco, comparar misturas e repartir pizzas. */
import { animador } from '../../base/animar';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { comparar, limitar } from './calculos';
import { BASE, cenaComparar, cenaRepartir, cenaSuco, COPO } from './desenho';

type Id = 'suco' | 'comparar' | 'repartir' | 'desafio';
const inicial = { suco: 1, agua: 3, s1: 1, a1: 2, s2: 1, a2: 4, pizzas: 3, pessoas: 4 };
let v = { ...inicial };
let abaAtual: Id = 'suco';
let cenaDoDesafio: Exclude<Id, 'desafio'> = 'suco';

const bater = { duracao: 1, porSegundo: 0.4, passo: 0.25 };
const entrega = () => ({ duracao: v.pizzas * v.pessoas, porSegundo: 1.8, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'suco', rotulo: 'Receita', relogio: bater, mostrar: [['razao', 'Razão'], ['fracao', 'Fração'], ['decimal', 'Decimal e %']] },
  { id: 'comparar', rotulo: 'Comparar', relogio: bater, mostrar: [['fracoes', 'Frações'], ['mesmo', 'Mesmo denominador'], ['veredito', 'Qual é mais forte']] },
  { id: 'repartir', rotulo: 'Repartir', relogio: entrega(), mostrar: [['cada', 'Quanto cada um recebe']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'razao-fracao.html',
  titulo: 'Razão e fração',
  descricao: 'Jarras de suco montadas copo a copo, ou pizzas repartidas entre pessoas',
  roteiro: {
    objetivo: 'Usar a fração como parte de um todo, como razão entre partes e como resultado de uma divisão, e comparar razões em problemas.',
    perguntas: [
      'Numa receita de 2 copos de concentrado para 3 de água, que fração da jarra é concentrado?',
      'A razão 2 : 3 e a fração 2/5 falam da mesma jarra. O que cada uma compara?',
      'Se dobrarmos todos os copos, o sabor muda? Por quê?',
      'Repartir 3 pizzas entre 4 pessoas dá a cada uma que fração de pizza?',
    ],
    atividade: 'Em grupos, inventem duas receitas diferentes e prevejam qual tem gosto mais forte. Justifiquem com frações de mesmo denominador e confiram na aba Comparar.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    relogio.pausar();
    if (aba === 'repartir') relogio.configurar(entrega());
    relogio.voltar();
    if (aba === 'suco') novaPrevisaoSuco();
    if (aba === 'comparar') novaPrevisaoComparar();
    if (aba === 'repartir') novaPrevisaoRepartir();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    v = { ...inicial };
    cenaDoDesafio = 'suco';
    relogio.pausar();
    if (abaAtual === 'repartir') relogio.configurar(entrega());
    relogio.voltar();
    novaPrevisaoSuco();
    novaPrevisaoComparar();
    novaPrevisaoRepartir();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
/** Um copo a mais sendo despejado. */
const anima = animador(() => palco.atualizar());
let copoNovo: 'suco' | 'agua' | 's1' | 'a1' | 's2' | 'a2' = 'agua';
const fundo = svg('g');

const MAXIMOS: Record<keyof typeof inicial, [number, number]> = { suco: [1, 6], agua: [1, 6], s1: [1, 6], a1: [1, 6], s2: [1, 6], a2: [1, 6], pizzas: [1, 5], pessoas: [2, 8] };
function mudar(novo: Partial<typeof inicial>) {
  anima.parar();
  const antes = { ...v };
  for (const [k, valor] of Object.entries(novo) as Array<[keyof typeof inicial, number]>) v[k] = limitar(valor, ...MAXIMOS[k]);
  relogio.pausar();
  if (abaAtual === 'repartir') relogio.configurar(entrega());
  relogio.voltar();
  palco.atualizar();
  const [k] = Object.keys(novo) as Array<keyof typeof inicial>;
  if (Object.keys(novo).length === 1 && k !== 'pizzas' && k !== 'pessoas' && v[k] > antes[k]) { copoNovo = k; anima.tocar(650); }
}
function animar() {
  if (semMovimento()) relogio.irPara(Number.MAX_SAFE_INTEGER);
  else relogio.tocar();
}

/* ---------- Puxador: nível da água na jarra ---------- */
const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 28 }), svg('circle', { r: 15, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-6 -3l6-6 6 6M-6 3l6 6 6-6', fill: 'none', stroke: '#14182b', 'stroke-width': 3 }));
const rotular = arrastavel(cena, puxador, {
  rotulo: 'Copos de água na jarra',
  aoArrastar: (p) => mudar({ agua: (BASE - p.y) / COPO - v.suco }),
  aoMover: (dx, dy) => mudar({ agua: v.agua + dx - dy }),
});
mundo.append(fundo, puxador);

const controles: Array<[keyof typeof inicial, ReturnType<typeof deslizante>]> = [];
const controle = (k: keyof typeof inicial, rotulo: string, unidade: (n: number) => string) => {
  const c = deslizante(rotulo, { min: MAXIMOS[k][0], max: MAXIMOS[k][1] }, unidade, (n) => mudar({ [k]: n }));
  controles.push([k, c]);
  return c.caixa;
};
const copos = (n: number) => `${n} ${n === 1 ? 'copo' : 'copos'}`;

const poeSuco = preverObservarExplicar('Bater a receita', () => { mudar({ suco: 2, agua: 3 }); animar(); });
function novaPrevisaoSuco() {
  poeSuco.definir({
    pergunta: 'Uma receita leva 2 copos de concentrado e 3 de água. Que fração da jarra é concentrado?',
    opcoes: ['2/3', '2/5', '3/5'],
    certa: 1,
    explicacao: 'A jarra tem 2 + 3 = 5 copos, e 2 deles são de concentrado: 2/5. Já 2/3 compara o concentrado com a água (razão 2 : 3).',
  });
}
palco.painel('suco').append(controle('suco', 'Concentrado', copos), controle('agua', 'Água', copos));
palco.rodape('suco').append(secao('Prever e observar', false, poeSuco.caixa), el('p', { class: 'explicacao' }, 'Arraste a bolinha na jarra para pôr ou tirar água. Toque ▶ para misturar.'));

const poeComparar = preverObservarExplicar('Bater as duas', () => { mudar({ s1: 2, a1: 3, s2: 3, a2: 5 }); animar(); });
function novaPrevisaoComparar() {
  poeComparar.definir({
    pergunta: 'Jarra A: 2 de concentrado e 3 de água. Jarra B: 3 de concentrado e 5 de água. Qual tem gosto mais forte?',
    opcoes: ['A jarra A', 'A jarra B', 'As duas são iguais'],
    certa: 0,
    explicacao: 'A tem 2/5 = 16/40 de concentrado; B tem 3/8 = 15/40. A é um pouco mais forte. Ter mais copos de concentrado não basta: conta a fração.',
  });
}
palco.painel('comparar').append(controle('s1', 'Concentrado em A', copos), controle('a1', 'Água em A', copos), controle('s2', 'Concentrado em B', copos), controle('a2', 'Água em B', copos));
palco.rodape('comparar').append(secao('Prever e observar', false, poeComparar.caixa));

const poeRepartir = preverObservarExplicar('Repartir', () => { mudar({ pizzas: 3, pessoas: 4 }); animar(); });
function novaPrevisaoRepartir() {
  poeRepartir.definir({
    pergunta: '3 pizzas iguais são repartidas entre 4 pessoas. Quanto de uma pizza cada pessoa recebe?',
    opcoes: ['4/3', '1/4', '3/4'],
    certa: 2,
    explicacao: 'Cortando cada pizza em 4, cada pessoa ganha 1 fatia de cada uma: 3 fatias de 1/4. Assim, 3 ÷ 4 = 3/4.',
  });
}
palco.painel('repartir').append(controle('pizzas', 'Pizzas', String), controle('pessoas', 'Pessoas', String));
palco.rodape('repartir').append(secao('Prever e observar', false, poeRepartir.caixa));

/* ---------- Desafios ---------- */
function preparar(qual: Exclude<Id, 'desafio'>, novo: Partial<typeof inicial>) {
  cenaDoDesafio = qual;
  mudar(novo);
}
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'faça uma jarra em que 3/4 sejam concentrado.', explicacao: 'Por exemplo, 3 copos de concentrado e 1 de água, ou 6 e 2.', preparar: () => preparar('suco', { suco: 1, agua: 1 }), conferir: () => v.suco === 3 * v.agua },
  { enunciado: 'a jarra A tem 1 de concentrado e 2 de água. Monte a jarra B com o mesmo sabor, usando mais copos.', explicacao: 'Multiplicando os dois números pela mesma quantidade (2 : 4, 3 : 6), a razão não muda.', preparar: () => preparar('comparar', { s1: 1, a1: 2, s2: 1, a2: 1 }), conferir: () => v.s1 === 1 && v.a1 === 2 && v.s2 > 1 && comparar(v.s1, v.a1, v.s2, v.a2) === 0 },
  { enunciado: 'numa turma há 12 meninas para 18 meninos. Qual é a razão entre meninas e meninos?', opcoes: ['2/3', '2/5', '3/2'], certa: 0, explicacao: '12/18 = 2/3: para cada 2 meninas há 3 meninos.', preparar: () => preparar('suco', { suco: 2, agua: 3 }) },
  { enunciado: 'quanto é 3/4 de 24 figurinhas?', opcoes: ['8', '18', '32'], certa: 1, explicacao: '24 ÷ 4 = 6 e 3 × 6 = 18.', preparar: () => preparar('suco', { suco: 3, agua: 1 }) },
  { enunciado: 'qual é a maior: 5/8 ou 2/3?', opcoes: ['5/8', '2/3', 'São iguais'], certa: 1, explicacao: 'Com denominador 24: 5/8 = 15/24 e 2/3 = 16/24.', preparar: () => preparar('comparar', { s1: 5, a1: 3, s2: 2, a2: 1 }) },
]));
palco.painel('desafio').append(trilha.caixa);
const extraSuco = el('div', { class: 'tela-painel' }, controle('suco', 'Concentrado', copos), controle('agua', 'Água', copos));
const extraComparar = el('div', { class: 'tela-painel' }, controle('s2', 'Concentrado em B', copos), controle('a2', 'Água em B', copos));
palco.rodape('desafio').append(extraSuco, extraComparar);

function desenhar({ aba, tempo: t, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  const ver = aba === 'desafio' ? new Set<string>() : mostrar;
  const copo = anima.ativo ? { suco: copoNovo.startsWith('s'), f: anima.f } : undefined;
  pintar(fundo, qual === 'suco' ? cenaSuco(v.suco, v.agua, t, ver, copo) : qual === 'comparar' ? cenaComparar(v.s1, v.a1, v.s2, v.a2, Math.min(1, t), ver, copo && { ...copo, b: copoNovo.endsWith('2') }) : cenaRepartir(v.pizzas, v.pessoas, t, ver));
  puxador.setAttribute('display', qual === 'suco' ? 'inline' : 'none');
  puxador.setAttribute('transform', `translate(330 ${BASE - (v.suco + v.agua) * COPO})`);
  rotular(`Nível da jarra: ${v.agua} de água. Arraste ou use as setas.`);
  for (const [k, c] of controles) c.definir(v[k]);
  extraSuco.hidden = cenaDoDesafio !== 'suco';
  extraComparar.hidden = cenaDoDesafio !== 'comparar';
}

novaPrevisaoSuco();
novaPrevisaoComparar();
novaPrevisaoRepartir();
palco.iniciar();
relogio.pausar();
