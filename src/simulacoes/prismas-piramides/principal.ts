/** Prismas e pirâmides (6º ano): girar, planificar, contar e achar o padrão. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { contagem, nomeDoSolido, type Tipo } from './calculos';
import { cenaPadrao, cenaSolido } from './desenho';
import './estilo.css';

type Id = 'girar' | 'planificar' | 'padrao' | 'desafio';
const inicial = () => ({ tipo: 'prisma' as Tipo, n: 4, giro: 0.5, inclinacao: 0.5 });
let e = inicial();
let aba: Id = 'girar';

const CONTAR: Array<[string, string]> = [['nome', 'Nome do sólido'], ['vertices', 'Vértices numerados'], ['faces', 'Faces numeradas'], ['arestas', 'Arestas numeradas'], ['formas', 'Formas das faces']];
const abas: Aba<Id>[] = [
  { id: 'girar', rotulo: 'Girar', mostrar: CONTAR },
  { id: 'planificar', rotulo: 'Planificar', relogio: { duracao: 1, porSegundo: 0.35, passo: 0.25 }, mostrar: [['nome', 'Nome do sólido'], ['faces', 'Faces numeradas'], ['formas', 'Formas das faces']] },
  { id: 'padrao', rotulo: 'Padrão', mostrar: [['linha', 'Linha do escolhido'], ['tabela', 'Tabela inteira']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'prismas-piramides.html',
  titulo: 'Prismas e pirâmides',
  descricao: 'Sólido geométrico sobre uma mesa, que pode ser girado e aberto',
  roteiro: {
    objetivo: 'Reconhecer prismas e pirâmides, relacionar vértices, faces e arestas com o número de lados da base e identificar os polígonos das faces.',
    perguntas: [
      'O que é igual e o que muda entre um prisma e uma pirâmide de mesma base?',
      'Se a base ganha mais um lado, quantos vértices, faces e arestas o prisma ganha? E a pirâmide?',
      'Que polígonos aparecem na planificação? Quais são regulares?',
      'A conta V − A + F muda de um sólido para outro?',
    ],
    atividade: 'Cada grupo escolhe uma base, prevê V, F e A, confere na tela e monta o sólido com palitos e massinha (arestas e vértices). Depois registra a tabela da turma e escreve a regra para uma base de n lados.',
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
    e = inicial();
    novaPrevisao();
    novaPrevisaoNet();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
const anima = animador(() => palco.atualizar());
type Contavel = 'vertices' | 'faces' | 'arestas';
/** O que está sendo contado, ou se o sólido está dando uma volta sozinho. */
let acao: Contavel | 'volta' | null = null;
let giroInicial = 0;
function parar() { acao = null; anima.parar(); }
const quantos = (o: Contavel) => contagem(e.tipo, e.n)[o === 'vertices' ? 'v' : o === 'faces' ? 'f' : 'a'];
function contar(o: Contavel) {
  parar();
  giroInicial = e.giro;
  acao = o;
  anima.tocar(500 + quantos(o) * 420, () => { acao = null; e.giro = giroInicial + 0.9; palco.marcar(o); });
}
function darVolta() { parar(); giroInicial = e.giro; acao = 'volta'; anima.tocar(6500, () => { acao = null; e.giro = giroInicial; }); }
const girarPara = (giro: number, inclinacao: number) => {
  parar();
  e.giro = giro;
  e.inclinacao = Math.min(1.3, Math.max(0.15, inclinacao));
  palco.atualizar();
};
const alca = svg('g', { class: 'alca' }, svg('rect', { class: 'area', x: 160, y: 80, width: 680, height: 480, rx: 20 }));
let pega = { x: 0, y: 0, giro: 0, inclinacao: 0 };
arrastavel(cena, alca, {
  rotulo: 'Sólido: arraste ou use as setas para girar',
  aoPegar: (p) => (pega = { ...p, giro: e.giro, inclinacao: e.inclinacao }),
  aoArrastar: (p) => girarPara(pega.giro + (p.x - pega.x) / 120, pega.inclinacao + (p.y - pega.y) / 200),
  aoMover: (dx, dy) => girarPara(e.giro + dx * 0.2, e.inclinacao + dy * 0.1),
});
mundo.append(fundo, alca);

/* ---------- Controles repetidos em cada aba ---------- */
let numero = 0;
function escolhaSolido() {
  const tipos = escolha<Tipo>('Sólido', `duas tipo${++numero}`, [['prisma', 'Prisma'], ['piramide', 'Pirâmide']], (t) => { parar(); e.tipo = t; palco.atualizar(); });
  const lados = deslizante('Lados da base', { min: 3, max: 8 }, String, (v) => { parar(); e.n = v; palco.atualizar(); });
  return { nos: [tipos.grupo, lados.caixa], atualizar: () => { tipos.marcar(e.tipo); lados.definir(e.n); } };
}
const controles = (['girar', 'planificar', 'padrao'] as const).map((id) => {
  const c = escolhaSolido();
  palco.painel(id).append(...c.nos);
  return c;
});

palco.painel('girar').append(el('div', { class: 'numeros' }, botao('Contar vértices', () => contar('vertices')), botao('Contar faces', () => contar('faces')), botao('Contar arestas', () => contar('arestas')), botao('Dar uma volta', darVolta, 'opcional')));
const poe = preverObservarExplicar('Contar e observar', () => {
  e = { ...e, tipo: 'prisma', n: 6 };
  contar('vertices');
});
const novaPrevisao = () => poe.definir({
  pergunta: 'Quantos vértices tem um prisma de base hexagonal?',
  opcoes: ['6', '7', '12'],
  certa: 2,
  explicacao: 'O prisma tem duas bases iguais: 6 vértices em cima e 6 embaixo, 12 no total. Tem ainda 8 faces e 18 arestas.',
});
palco.rodape('girar').append(secao('Prever e observar', false, poe.caixa), el('p', { class: 'explicacao' }, 'Arraste o sólido (ou use as setas). Aresta pontilhada está atrás.'));

const poeNet = preverObservarExplicar('Abrir e observar', () => {
  e = { ...e, tipo: 'piramide', n: 5 };
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
});
const novaPrevisaoNet = () => poeNet.definir({
  pergunta: 'Ao abrir uma pirâmide de base pentagonal, que figuras aparecem?',
  opcoes: ['1 pentágono e 5 triângulos', '2 pentágonos e 5 retângulos', '5 pentágonos e 1 triângulo'],
  certa: 0,
  explicacao: 'A pirâmide tem uma só base (o pentágono) e uma face triangular para cada lado da base. Duas bases e retângulos são do prisma.',
});
palco.rodape('planificar').append(secao('Prever e observar', false, poeNet.caixa), el('p', { class: 'explicacao' }, 'Toque ▶ para abrir o sólido. Toque de novo para recomeçar fechado.'));
palco.rodape('padrao').append(el('p', { class: 'explicacao' }, 'Complete de cabeça antes de marcar a tabela. V = vértices, F = faces, A = arestas.'));

/* ---------- Desafios ---------- */
const preparar = (tipo: Tipo, n: number) => () => { e = { ...e, tipo, n }; palco.atualizar(); };
const montar = (enunciado: string, certo: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir: certo, preparar: preparar('prisma', 3) });
const trilha = trilhaDeDesafios(misturar([
  montar('monte um sólido com 7 faces e 7 vértices.', () => e.tipo === 'piramide' && e.n === 6, 'Na pirâmide, F = V = n + 1. Com n = 6, é a pirâmide hexagonal.'),
  montar('monte um sólido com 15 arestas.', () => contagem(e.tipo, e.n).a === 15, `No prisma, A = 3n: 3 × 5 = 15 (${nomeDoSolido('prisma', 5)}). A pirâmide tem 2n arestas, sempre um número par.`),
  { enunciado: 'uma pirâmide tem 9 vértices. Quantos lados tem a base?', opcoes: ['9', '8', '4'], certa: 1, explicacao: 'Um vértice é o do topo; os outros 8 são da base.', preparar: preparar('piramide', 3) },
  { enunciado: 'quantas arestas tem um prisma triangular?', opcoes: ['6', '9', '12'], certa: 1, explicacao: '3 em cada base e 3 ligando as bases: 9.', preparar: preparar('piramide', 4) },
  { enunciado: 'qual destes sólidos tem só triângulos como faces?', opcoes: ['Prisma triangular', 'Pirâmide triangular', 'Pirâmide quadrangular'], certa: 1, explicacao: 'A pirâmide triangular tem base triangular e 3 faces triangulares.', preparar: preparar('prisma', 6) },
]));
palco.painel('desafio').append(escolhaSolidoDesafio(), trilha.caixa);
function escolhaSolidoDesafio() {
  const c = escolhaSolido();
  controles.push(c);
  return el('div', { class: 'tela-painel' }, ...c.nos);
}

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const aberto = atual === 'planificar' ? tempo : 0;
  pintar(fundo, atual === 'padrao' ? cenaPadrao(e.tipo, e.n, mostrar) : cenaSolido({ ...e, giro: acao === 'volta' ? giroInicial + anima.f * 2 * Math.PI : acao ? giroInicial + anima.f * 0.9 : e.giro, contando: acao && acao !== 'volta' ? { o: acao, ate: Math.min(quantos(acao), Math.ceil(anima.f * quantos(acao) * 1.02)) } : undefined, aberto, mostrar: atual === 'desafio' ? new Set<string>() : mostrar }));
  alca.setAttribute('display', atual === 'padrao' ? 'none' : 'inline');
  controles.forEach((c) => c.atualizar());
}

novaPrevisao();
novaPrevisaoNet();
palco.iniciar();
relogio.pausar();
