/** Contagem e probabilidade (8º ano). */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, nota, pintar, previsao } from '../mat8/ui';
import { FACES, lancar, somas, total, type Experimento } from './calculos';
import { cenaArvore, cenaChances, FOLHAS, yFolha } from './desenho';

type Id = 'arvore' | 'chances' | 'desafio';
const inicial = { camisetas: 2, calcas: 2, tenis: 1, folha: 0, exp: 'dados' as Experimento, evento: 7, cena: 'arvore' as 'arvore' | 'chances' };
let { camisetas, calcas, tenis, folha, exp, evento, cena: cenaDoDesafio } = inicial;
let feitos: number[] = [];
let abaAtual: Id = 'arvore';

const abas: Aba<Id>[] = [
  { id: 'arvore', rotulo: 'Árvore', mostrar: [['nomes', 'Nomes'], ['produto', 'Multiplicação'], ['total', 'Total']] },
  { id: 'chances', rotulo: 'Chances', mostrar: [['evento', 'Marcar o evento'], ['probabilidade', 'Probabilidade'], ['teorica', 'Valor teórico'], ['soma', 'Soma de todas']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'contagem.html',
  titulo: 'Contagem e probabilidade',
  descricao: 'Árvore de possibilidades e tabela de resultados de dois dados ou duas moedas',
  roteiro: {
    objetivo: 'Usar o princípio multiplicativo para contar possibilidades e calcular probabilidades construindo o espaço amostral, reconhecendo que as probabilidades somam 1.',
    perguntas: [
      'Se entrar mais uma camiseta, quantas combinações novas aparecem? Por quê?',
      'Com dois dados, por que a soma 7 aparece mais que a soma 2?',
      'Depois de 10 lançamentos as colunas batem com o valor teórico? E depois de 1000?',
      'Sair cara e coroa em duas moedas tem probabilidade 1/3 ou 1/2?',
    ],
    atividade: 'Cada dupla inventa um cardápio (entrada, prato, sobremesa), prevê o total de refeições com uma multiplicação e desenha a árvore para conferir. Depois sorteia uma refeição e calcula a chance de ter uma sobremesa específica.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    ({ camisetas, calcas, tenis, folha, exp, evento, cena: cenaDoDesafio } = inicial);
    feitos = [];
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Vestindo todas as combinações, um lançamento rolando ou muitos entrando aos poucos. */
let acao: 'vestir' | 'rolar' | 'muitos' | null = null;
let dupla: [number, number] = [1, 6];
let desde = 0;
function parar() { acao = null; anima.parar(); }
const fundo = svg('g');
const opcoes = () => (tenis > 1 ? [camisetas, calcas, tenis] : [camisetas, calcas]);
function mudarFolha(i: number) {
  if (acao === 'vestir') parar();
  folha = limitar(Math.round(i), 0, total(opcoes()) - 1);
  palco.atualizar();
}
const marcador = alca(cena, 'Combinação', (p) => mudarFolha(((p.y - FOLHAS.y0) / FOLHAS.alt) * total(opcoes()) - 0.5), (dx, dy) => mudarFolha(folha + dx + dy), '#e8590c');
mundo.append(fundo, marcador.g);

const roupas = (rotulo: string, max: number, por: (v: number) => void) =>
  deslizante(rotulo, { min: 1, max }, (v) => `${v}`, (v) => { por(v); mudarFolha(0); });
const ctrlCam = roupas('Camisetas', 4, (v) => (camisetas = v));
const ctrlCal = roupas('Calças', 3, (v) => (calcas = v));
const ctrlTen = roupas('Pares de tênis (1 = sempre o mesmo)', 2, (v) => (tenis = v));
const botaoVestir = botao('▶ Vestir todas as combinações', () => { parar(); acao = 'vestir'; anima.tocar(total(opcoes()) * 750, () => { folha = total(opcoes()) - 1; acao = null; }); });
palco.painel('arvore').append(ctrlCam.caixa, ctrlCal.caixa, ctrlTen.caixa, botaoVestir);

const exps = escolha<Experimento>('Experimento', 'experimento', [['dados', 'Dois dados'], ['moedas', 'Duas moedas']], (v) => mudarExp(v));
const ctrlEvento = deslizante('Evento: soma igual a', { min: 0, max: 12 }, (v) => `${v}`, (v) => mudarEvento(v));
function mudarExp(v: Experimento) {
  parar();
  exp = v;
  feitos = [];
  evento = v === 'dados' ? 7 : 1;
  palco.atualizar();
}
function mudarEvento(v: number) {
  const chaves = [...somas(exp).keys()];
  evento = limitar(v, chaves[0], chaves.at(-1)!);
  palco.atualizar();
}
function jogar(n: number) {
  parar();
  desde = feitos.length;
  if (n === 1) {
    dupla = [0, 1].map(() => FACES[exp][Math.floor(Math.random() * FACES[exp].length)]) as [number, number];
    feitos = [...feitos, dupla[0] + dupla[1]];
    acao = 'rolar';
    anima.tocar(1000);
  } else {
    feitos = [...feitos, ...lancar(exp, n)];
    acao = 'muitos';
    anima.tocar(n > 100 ? 2600 : 1500, () => { acao = null; });
  }
}
const botoes = fileira(['Lançar 1', () => jogar(1)], ['Lançar 10', () => jogar(10)], ['Lançar 1000', () => jogar(1000)], ['Apagar', () => { parar(); feitos = []; palco.atualizar(); }]);
palco.painel('chances').append(exps.grupo, ctrlEvento.caixa, botoes);

const previsoes = [
  previsao({
    pergunta: 'Com 3 camisetas e 3 calças, quantas combinações diferentes existem?',
    opcoes: ['6', '9', '12'],
    certa: 1,
    explicacao: 'Para cada uma das 3 camisetas há 3 calças: 3 × 3 = 9. É o princípio multiplicativo.',
  }, () => { camisetas = 3; calcas = 3; tenis = 1; mudarFolha(0); }),
  previsao({
    pergunta: 'Com duas moedas, qual é a probabilidade de sair exatamente uma cara?',
    opcoes: ['1/3', '1/2', '1/4'],
    certa: 1,
    explicacao: 'O espaço amostral tem 4 resultados: CC, CK, KC e KK. Uma cara aparece em CK e KC: 2/4 = 1/2.',
  }, () => { mudarExp('moedas'); }),
];
palco.rodape('arvore').append(previsoes[0].caixa, nota('Cada ramo que chega ao fim é uma combinação. Arraste o ponto laranja para vestir o boneco.'));
palco.rodape('chances').append(previsoes[1].caixa);

const naArvore = () => { cenaDoDesafio = 'arvore'; camisetas = 2; calcas = 2; tenis = 1; folha = 0; palco.atualizar(); };
const nosDados = () => { cenaDoDesafio = 'chances'; mudarExp('dados'); mudarEvento(2); };
const trilha = trilhaDeDesafios([
  { enunciado: 'monte a árvore com exatamente 12 combinações usando os três tipos de roupa.', explicacao: '12 = 3 × 2 × 2 ou 2 × 3 × 2: basta que o produto dê 12.', conferir: () => tenis === 2 && total(opcoes()) === 12, preparar: naArvore },
  { enunciado: 'escolha a soma de dois dados com probabilidade 1/9.', explicacao: '1/9 = 4/36. As somas 5 e 9 aparecem em 4 dos 36 resultados.', conferir: () => somas('dados').get(evento) === 4, preparar: nosDados },
  { enunciado: 'uma senha tem 1 letra (A, B ou C) seguida de 2 algarismos de 0 a 9. Quantas senhas existem?', opcoes: ['23', '300', '270'], certa: 1, explicacao: '3 × 10 × 10 = 300. Os algarismos podem repetir.' },
  { enunciado: 'a probabilidade de chover é 0,35. Qual é a de não chover?', opcoes: ['0,35', '0,65', '1,35'], certa: 1, explicacao: 'As probabilidades de todos os resultados somam 1: 1 − 0,35 = 0,65.' },
  { enunciado: 'escolha a soma menos provável que seja maior que 7.', explicacao: 'A soma 12 só aparece em (6, 6): 1/36.', conferir: () => evento === 12, preparar: nosDados },
]);
palco.painel('desafio').append(trilha.caixa);

const controles = { arvore: [ctrlCam.caixa, ctrlCal.caixa, ctrlTen.caixa], chances: [ctrlEvento.caixa] };

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  for (const [id, itens] of Object.entries(controles)) {
    const noDesafio = aba === 'desafio' && id === cenaDoDesafio;
    const destino = palco.painel(noDesafio ? 'desafio' : (id as Id));
    for (const item of itens) {
      if (item.parentElement !== destino) id === 'chances' && !noDesafio ? destino.insertBefore(item, botoes) : destino.append(item);
      item.hidden = aba === 'desafio' && !noDesafio;
    }
  }
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  folha = Math.min(folha, total(opcoes()) - 1);
  if (acao === 'vestir') folha = Math.min(total(opcoes()) - 1, Math.floor(anima.f * total(opcoes())));
  const vistos = acao === 'muitos' ? feitos.slice(0, desde + Math.round((feitos.length - desde) * anima.f)) : acao === 'rolar' && anima.ativo ? feitos.slice(0, desde) : feitos;
  pintar(fundo, qual === 'arvore' ? cenaArvore(opcoes(), folha, visiveis, acao === 'vestir') : cenaChances(exp, evento, vistos, visiveis, acao === 'rolar' ? { dupla, f: anima.f } : undefined));
  marcador.por(FOLHAS.x, yFolha(folha, total(opcoes())), qual === 'arvore');
  marcador.rotular(`Combinação ${folha + 1}. Arraste ou use as setas.`);
  ctrlCam.definir(camisetas);
  ctrlCal.definir(calcas);
  ctrlTen.definir(tenis);
  ctrlEvento.definir(evento);
  exps.marcar(exp);
}

palco.iniciar();
