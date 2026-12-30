/** Grandezas proporcionais (7º ano): direta, inversa e um caso que não é proporcional. */
import { animador, suave } from '../../base/animar';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, escrito, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { feira, horas, limitar, reais, taxi } from './calculos';
import { cenaDireta, cenaInversa, cenaTaxi, G, gx } from './desenho';

type Id = 'direta' | 'inversa' | 'taxi' | 'desafio';
type Chave = 'kg' | 'preco' | 'pintores' | 'km';
const inicial: Record<Chave, number> = { kg: 2, preco: 4, pintores: 2, km: 2 };
const LIMITES: Record<Chave, [number, number]> = { kg: [0, 10], preco: [2, 8], pintores: [1, 12], km: [0, 16] };
let v = { ...inicial };
let abaAtual: Id = 'direta';
let cenaDoDesafio: Exclude<Id, 'desafio'> = 'direta';

const pintura = () => ({ duracao: horas(v.pintores), porSegundo: 3, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'direta', rotulo: 'Feira', mostrar: [['total', 'Preço total'], ['tabela', 'Tabela'], ['grafico', 'Gráfico'], ['razao', 'Razão']] },
  { id: 'inversa', rotulo: 'Pintura', relogio: pintura(), mostrar: [['tabela', 'Tabela'], ['grafico', 'Gráfico'], ['produto', 'Produto']] },
  { id: 'taxi', rotulo: 'Táxi', mostrar: [['total', 'Preço total'], ['tabela', 'Tabela'], ['grafico', 'Gráfico'], ['razao', 'Razão']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'proporcionalidade.html',
  titulo: 'Grandezas proporcionais',
  descricao: 'Barraca de laranjas, muro com pintores ou corrida de táxi, com tabela e gráfico',
  roteiro: {
    objetivo: 'Resolver problemas de proporcionalidade direta e inversa, descrevendo a relação entre as grandezas, e reconhecer relações que não são proporcionais.',
    perguntas: [
      'Se a massa de laranjas dobra, o que acontece com o preço?',
      'Se o número de pintores dobra, o que acontece com o tempo? O que não muda?',
      'No táxi, por que dobrar a distância não dobra o preço?',
      'Como o gráfico ajuda a distinguir cada tipo de relação?',
    ],
    atividade: 'Em grupos, listem situações do dia a dia e classifiquem em direta, inversa ou nenhuma das duas, montando uma tabela com três valores para justificar. Discutam os limites do modelo da pintura (pintores trabalhando no mesmo ritmo).',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    relogio.pausar();
    if (aba === 'inversa') relogio.configurar(pintura());
    relogio.voltar();
    if (aba === 'direta') previsoes.direta();
    if (aba === 'inversa') previsoes.inversa();
    if (aba === 'taxi') previsoes.taxi();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    limparVistos();
    v = { ...inicial };
    cenaDoDesafio = 'direta';
    relogio.pausar();
    if (abaAtual === 'inversa') relogio.configurar(pintura());
    relogio.voltar();
    Object.values(previsoes).forEach((p) => p());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
let kmAntes = 0;
/** Pontos já descobertos em cada situação: o gráfico vai se formando. */
const vistos = { direta: new Set<number>(), inversa: new Set<number>(), taxi: new Set<number>() };
const limparVistos = () => Object.values(vistos).forEach((c) => c.clear());
const fundo = svg('g');

function mudar(novo: Partial<Record<Chave, number>>) {
  const antes = { ...v };
  anima.parar();
  for (const [k, n] of Object.entries(novo) as Array<[Chave, number]>) v[k] = limitar(n, ...LIMITES[k]);
  if (v.preco !== antes.preco) vistos.direta.clear();
  relogio.pausar();
  if (abaAtual === 'inversa') relogio.configurar(pintura());
  relogio.voltar();
  palco.atualizar();
  if (v.kg > antes.kg) anima.tocar(500);
  if (v.km !== antes.km) { kmAntes = antes.km; anima.tocar(400 + Math.abs(v.km - antes.km) * 220); }
}

/* ---------- Alça sob o gráfico (ou sob a cena): muda a primeira grandeza ---------- */
const puxador = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 28 }), svg('circle', { r: 15, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-9 0h18M-9 0l5-5M-9 0l5 5M9 0l-5-5M9 0l-5 5', stroke: '#14182b', 'stroke-width': 3, fill: 'none' }));
const qualCena = () => (abaAtual === 'desafio' ? cenaDoDesafio : abaAtual);
const TRILHO = { x: 520, l: 300 };
const ALCA = { direta: ['kg', 10], inversa: ['pintores', 12], taxi: ['km', 16] } as const;
const rotular = arrastavel(cena, puxador, {
  rotulo: 'Grandeza do eixo horizontal',
  aoArrastar: (p) => {
    const [k, max] = ALCA[qualCena()];
    // Sem gráfico, a alça corre no trilho sob a cena, com outra origem e largura.
    const [x0, largura] = palco.cena.querySelector('[data-trilho]')?.getAttribute('display') === 'none' ? [G.x, G.l] : [TRILHO.x, TRILHO.l];
    mudar({ [k]: ((p.x - x0) / largura) * max });
  },
  aoMover: (dx, dy) => {
    const [k] = ALCA[qualCena()];
    mudar({ [k]: v[k] + dx - dy });
  },
});
// Sem gráfico, um trilho mostra por onde a alça corre.
const trilhoNome = escrito('', TRILHO.x + TRILHO.l / 2, 262);
const trilhoFim = escrito('', TRILHO.x + TRILHO.l, 342);
const trilho = svg('g', { 'data-trilho': '' }, svg('path', { d: `M${TRILHO.x} 300h${TRILHO.l}`, stroke: '#495057', 'stroke-width': 8, 'stroke-linecap': 'round' }), trilhoNome, escrito('0', TRILHO.x, 342), trilhoFim);
mundo.append(fundo, trilho, puxador);

const controles: Array<[Chave, ReturnType<typeof deslizante>]> = [];
const controle = (k: Chave, rotulo: string, formatar: (n: number) => string) => {
  const c = deslizante(rotulo, { min: LIMITES[k][0], max: LIMITES[k][1] }, formatar, (n) => mudar({ [k]: n }));
  controles.push([k, c]);
  return c.caixa;
};
const kg = () => controle('kg', 'Massa de laranjas', (n) => `${n} kg`);
const pintores = () => controle('pintores', 'Número de pintores', String);
const km = () => controle('km', 'Distância da corrida', (n) => `${n} km`);

const poeDireta = preverObservarExplicar('Pesar e observar', () => mudar({ preco: 4, kg: 6 }));
const poeInversa = preverObservarExplicar('Pintar e observar', () => {
  mudar({ pintores: 6 });
  if (semMovimento()) relogio.irPara(4);
  else relogio.tocar();
});
const poeTaxi = preverObservarExplicar('Rodar e observar', () => mudar({ km: 8 }));
const previsoes = {
  direta: () => poeDireta.definir({
    pergunta: '2 kg de laranja custam R$ 8,00. Quanto custam 6 kg, no mesmo preço por quilo?',
    opcoes: ['R$ 12,00', 'R$ 24,00', 'R$ 48,00'],
    certa: 1,
    explicacao: '6 kg é o triplo de 2 kg, então o preço também triplica: 3 × 8 = 24. A massa e o preço são diretamente proporcionais.',
  }),
  inversa: () => poeInversa.definir({
    pergunta: '2 pintores levam 12 horas para pintar o muro. No mesmo ritmo, quanto tempo levam 6 pintores?',
    opcoes: ['36 horas', '8 horas', '4 horas'],
    certa: 2,
    explicacao: 'Com o triplo de pintores, o tempo cai para a terça parte: 12 ÷ 3 = 4 horas. O produto pintores × horas continua 24: são grandezas inversamente proporcionais.',
  }),
  taxi: () => poeTaxi.definir({
    pergunta: 'Uma corrida de 4 km custa R$ 17,00 (R$ 5,00 fixos mais R$ 3,00 por km). Quanto custa uma de 8 km?',
    opcoes: ['R$ 34,00', 'R$ 29,00', 'R$ 24,00'],
    certa: 1,
    explicacao: 'São 5 + 3 × 8 = 29 reais. A distância dobrou, mas o preço não: a parte fixa não dobra. Não é proporcional.',
  }),
};
palco.painel('direta').append(kg(), controle('preco', 'Preço de 1 kg', reais));
palco.rodape('direta').append(secao('Prever e observar', false, poeDireta.caixa));
palco.painel('inversa').append(pintores());
palco.rodape('inversa').append(secao('Prever e observar', false, poeInversa.caixa));
palco.painel('taxi').append(km());
palco.rodape('taxi').append(secao('Prever e observar', false, poeTaxi.caixa));

/* ---------- Desafios ---------- */
function preparar(qual: Exclude<Id, 'desafio'>, novo: Partial<Record<Chave, number>>) {
  cenaDoDesafio = qual;
  mudar(novo);
}
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'com 1 kg a R$ 4,00, quantos quilos dá para comprar com exatamente R$ 28,00? Ajuste a balança.', explicacao: '28 ÷ 4 = 7 kg.', preparar: () => preparar('direta', { preco: 4, kg: 1 }), conferir: () => feira(v.kg, v.preco) === 28 && v.preco === 4 },
  { enunciado: 'o muro precisa ficar pronto em 3 horas. Quantos pintores são necessários? Ajuste a equipe.', explicacao: '24 ÷ 3 = 8 pintores.', preparar: () => preparar('inversa', { pintores: 1 }), conferir: () => horas(v.pintores) === 3 },
  { enunciado: 'uma corrida de táxi custou R$ 32,00. Ajuste a distância percorrida.', explicacao: 'Tirando os R$ 5,00 fixos sobram 27, e 27 ÷ 3 = 9 km.', preparar: () => preparar('taxi', { km: 0 }), conferir: () => taxi(v.km) === 32 },
  { enunciado: 'uma torneira enche um balde em 12 minutos. Duas torneiras iguais, juntas, levam:', opcoes: ['24 minutos', '6 minutos', '12 minutos'], certa: 1, explicacao: 'O dobro de torneiras leva a metade do tempo: inversamente proporcional.', preparar: () => preparar('inversa', { pintores: 2 }) },
  { enunciado: 'a tabela tem os pares (2; 10), (3; 15) e (5; 25). Que relação é essa?', opcoes: ['Diretamente proporcional', 'Inversamente proporcional', 'Não é proporcional'], certa: 0, explicacao: 'A razão é sempre 5: 10 ÷ 2 = 15 ÷ 3 = 25 ÷ 5.', preparar: () => preparar('direta', { preco: 5, kg: 2 }) },
]));
palco.painel('desafio').append(trilha.caixa);
const extras = { direta: kg(), inversa: pintores(), taxi: km() };
palco.rodape('desafio').append(extras.direta, extras.inversa, extras.taxi);

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const qual = qualCena();
  const ver = aba === 'desafio' ? new Set<string>() : mostrar;
  const livre = aba !== 'desafio';
  if (livre && qual === 'inversa' ? tempo >= horas(v.pintores) : livre && ver.has('total') && !anima.ativo) vistos[qual].add(qual === 'inversa' ? v.pintores : qual === 'direta' ? v.kg : v.km);
  pintar(fundo, qual === 'direta' ? cenaDireta(v.kg, v.preco, ver, livre ? vistos.direta : undefined, anima.f) : qual === 'inversa' ? cenaInversa(v.pintores, aba === 'desafio' ? 0 : tempo, ver, livre ? vistos.inversa : undefined)
    : cenaTaxi(v.km, ver, livre ? vistos.taxi : undefined, anima.ativo ? kmAntes + (v.km - kmAntes) * suave(anima.f) : v.km));
  const [k, max] = ALCA[qual];
  // Com o gráfico escondido, a alça fica embaixo da cena.
  const comGrafico = livre || ver.has('grafico');
  trilho.setAttribute('display', comGrafico ? 'none' : 'inline');
  trilhoNome.textContent = { kg: 'quilos de laranja', pintores: 'pintores', km: 'quilômetros' }[k];
  trilhoFim.textContent = String(max);
  puxador.setAttribute('transform', `translate(${comGrafico ? gx(v[k], max) : TRILHO.x + (v[k] / max) * TRILHO.l} ${comGrafico ? G.y + G.a : 300})`);
  rotular(`${{ kg: 'Massa em quilos', pintores: 'Número de pintores', km: 'Distância em quilômetros' }[k]}: ${v[k]}. Arraste ou use as setas.`);
  for (const [chave, c] of controles) c.definir(v[chave]);
  for (const nome of ['direta', 'inversa', 'taxi'] as const) extras[nome].hidden = cenaDoDesafio !== nome;
}

Object.values(previsoes).forEach((p) => p());
palco.iniciar();
relogio.pausar();
