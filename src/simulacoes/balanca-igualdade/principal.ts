/** Balança da igualdade: operar nos dois lados e achar o valor desconhecido (6º ano). */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { equacao, equilibrada, nosDois, operar, resolvida, type Balanca, type Operacao } from './calculos';
import { cenaBalanca } from './desenho';
import { EQUACOES } from './equacoes';
import './estilo.css';

type Id = 'descobrir' | 'resolver' | 'desafio';
type Lado = 'esq' | 'dir';
const livre = (): Balanca => ({ esq: { caixas: 1, pesos: 0 }, dir: { caixas: 0, pesos: 0 }, x: 9 });
const copia = (b: Balanca): Balanca => ({ esq: { ...b.esq }, dir: { ...b.dir }, x: b.x });
const inicio = () => ({ descobrir: livre(), resolver: copia(EQUACOES[0]), qual: 0, passos: [] as string[], desafio: copia(EQUACOES[1]) });
let e = inicio();
let aba: Id = 'descobrir';
const atual = () => e[aba];

const abas: Aba<Id>[] = [
  { id: 'descobrir', rotulo: 'Descobrir', mostrar: [['equacao', 'Escrever em símbolos']] },
  { id: 'resolver', rotulo: 'Resolver', mostrar: [['equacao', 'Equação'], ['passos', 'Passos feitos']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'balanca-igualdade.html',
  titulo: 'Balança da igualdade',
  descricao: 'Balança de dois pratos com caixas e pesos',
  roteiro: {
    objetivo: 'Perceber que a igualdade se mantém quando se faz a mesma operação nos dois lados e usar isso para achar um valor desconhecido.',
    perguntas: [
      'O que acontece se tirarmos um peso de um prato só?',
      'Que operações mantêm a balança equilibrada?',
      'Por que é útil deixar uma caixa sozinha em um dos pratos?',
      'Como registrar no caderno cada passo feito na balança?',
    ],
    atividade: 'Cada grupo resolve uma equação na balança, registrando cada passo com símbolos, e cria uma nova para outro grupo resolver.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    palco.marcar('equacao');
    e = inicio();
    aviso.textContent = '';
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** O que está desenhado e o que havia antes, para mover só o que mudou. */
let naTela = copia(atual());
let antes = naTela;
let abaNaTela: Id = aba;
const iguais = (a: Balanca, b: Balanca) => a.x === b.x && (['esq', 'dir'] as const).every((l) => a[l].caixas === b[l].caixas && a[l].pesos === b[l].pesos);
const fundo = svg('g');
const aviso = el('p', { class: 'observacao', role: 'status' });

/* ---------- Descobrir: arrastar um peso de 1 kg até um prato ---------- */
function peso(lado: Lado, op: 'por-peso' | 'tirar-peso') {
  const b = e.descobrir;
  b[lado] = operar(b[lado], op) ?? b[lado];
  palco.atualizar();
}
const CASA = { x: 500, y: 580 };
const movel = svg('g', { class: 'alca' },
  svg('circle', { class: 'area', r: 30, cy: -10 }),
  svg('path', { d: 'M-18-24h36l9 34h-54z', fill: '#495057', stroke: '#fff', 'stroke-width': 3 }),
  svg('circle', { cy: -29, r: 7, fill: 'none', stroke: '#495057', 'stroke-width': 4 }),
  svg('text', { y: 4, 'text-anchor': 'middle', style: 'fill:#fff;font-size:17px' }));
movel.querySelector('text')!.textContent = '1 kg';
let arrastado: { x: number; y: number } | null = null;
const rotular = arrastavel(cena, movel, {
  rotulo: 'Peso de 1 kg: arraste até um prato. No teclado, seta para a esquerda ou para a direita coloca no prato.',
  aoPegar: (p) => (arrastado = p),
  aoArrastar: (p) => {
    arrastado = p;
    movel.setAttribute('transform', `translate(${p.x} ${p.y})`);
  },
  aoMover: (dx) => {
    if (dx) peso(dx < 0 ? 'esq' : 'dir', 'por-peso');
  },
});
const soltar = () => {
  if (arrastado && arrastado.y < 500 && Math.abs(arrastado.x - 500) > 40) peso(arrastado.x < 500 ? 'esq' : 'dir', 'por-peso');
  arrastado = null;
  movel.setAttribute('transform', `translate(${CASA.x} ${CASA.y})`);
};
movel.addEventListener('pointerup', soltar);
movel.addEventListener('pointercancel', () => { arrastado = null; soltar(); });
mundo.append(fundo, movel);

const nomeado = (texto: string, nome: string, f: () => void) => {
  const b = botao(texto, f);
  b.setAttribute('aria-label', `${texto}: ${nome}`);
  return b;
};
palco.painel('descobrir').append(
  el('p', { class: 'explicacao' }, 'Quanto pesa a caixa? Coloque pesos até equilibrar. Arraste o peso de 1 kg ou use os botões.'),
  el('div', { class: 'numeros' },
    nomeado('+1 esquerda', 'Pôr 1 kg no prato esquerdo', () => peso('esq', 'por-peso')),
    nomeado('+1 direita', 'Pôr 1 kg no prato direito', () => peso('dir', 'por-peso')),
    nomeado('−1 esquerda', 'Tirar 1 kg do prato esquerdo', () => peso('esq', 'tirar-peso')),
    nomeado('−1 direita', 'Tirar 1 kg do prato direito', () => peso('dir', 'tirar-peso'))),
  botao('Outra caixa', () => {
    e.descobrir = { ...livre(), x: 2 + Math.floor(Math.random() * 11) };
    palco.atualizar();
  }),
);

/* ---------- Resolver ---------- */
const OPERACOES: Array<[Operacao, string]> = [
  ['tirar-peso', '−1 kg'], ['tirar-caixa', '−1 caixa'], ['por-peso', '+1 kg'], ['dobrar', '× 2'], ['dividir2', '÷ 2'], ['dividir3', '÷ 3'], ['dividir4', '÷ 4'],
];
const NOMES: Record<Operacao, string> = { 'tirar-peso': '−1', 'tirar-caixa': '−x', 'por-peso': '+1', dobrar: '×2', dividir2: '÷2', dividir3: '÷3', dividir4: '÷4' };
function aplicar(op: Operacao) {
  const antes = resolvida(e.resolver);
  const novo = nosDois(e.resolver, op);
  aviso.textContent = novo ? '' : 'Não dá para fazer isso nos dois lados agora.';
  if (novo) {
    e.resolver = novo;
    e.passos.push(`${NOMES[op]}: ${equacao(novo)}`);
    if (!antes && resolvida(novo)) {
      aviso.textContent = `✔ Caixa sozinha! Cada caixa pesa ${novo.x} kg.`;
      confete();
    }
  }
  palco.atualizar();
}
function carregar(qual: number) {
  e.qual = qual % EQUACOES.length;
  e.resolver = copia(EQUACOES[e.qual]);
  e.passos = [];
  aviso.textContent = '';
  palco.atualizar();
}
palco.painel('resolver').append(
  el('p', { class: 'nota' }, 'Faça nos DOIS pratos:'),
  el('div', { class: 'numeros' }, ...OPERACOES.map(([op, t]) => botao(t, () => aplicar(op)))),
  aviso,
  el('div', { class: 'numeros' },
    botao('Só na esquerda: −1 kg', () => {
      e.resolver.esq = operar(e.resolver.esq, 'tirar-peso') ?? e.resolver.esq;
      aviso.textContent = equilibrada(e.resolver) ? '' : 'Mexeu em um lado só: a igualdade se perdeu.';
      palco.atualizar();
    }),
    botao('↶ Recomeçar', () => carregar(e.qual)),
    botao('Outra equação', () => carregar(e.qual + 1))),
);

const poes = {
  descobrir: preverObservarExplicar('▶ Dobrar e observar', () => {
    e.descobrir = { esq: { caixas: 2, pesos: 0 }, dir: { caixas: 0, pesos: 12 }, x: 6 };
    palco.atualizar();
  }),
  resolver: preverObservarExplicar('▶ Tirar de um lado e observar', () => {
    carregar(0);
    e.resolver.esq = operar(operar(e.resolver.esq, 'tirar-peso')!, 'tirar-peso')!;
    palco.atualizar();
  }),
};
function novasPrevisoes() {
  poes.descobrir.definir({ pergunta: 'Uma caixa equilibra 6 kg. Quantos quilos equilibram 2 caixas iguais a ela?', opcoes: ['8 kg', '12 kg', '6 kg'], certa: 1, explicacao: 'Dobrando os dois lados, o equilíbrio continua: 2 caixas pesam 2 × 6 = 12 kg.' });
  poes.resolver.definir({ pergunta: 'A balança mostra 3 caixas + 2 kg = 14 kg. Se tirarmos 2 kg só da esquerda, ela…', opcoes: ['continua equilibrada', 'desce do lado direito', 'desce do lado esquerdo'], certa: 1, explicacao: 'A esquerda ficou 2 kg mais leve, então o lado direito desce. Para manter a igualdade, é preciso tirar 2 kg dos dois lados.' });
}
palco.rodape('descobrir').append(secao('Prever e observar', false, poes.descobrir.caixa));
palco.rodape('resolver').append(secao('Prever e observar', false, poes.resolver.caixa));

/* ---------- Desafios ---------- */
const montar = (b: Balanca) => () => { e.desafio = copia(b); palco.atualizar(); };
const operarDesafio = (op: Operacao) => { e.desafio = nosDois(e.desafio, op) ?? e.desafio; palco.atualizar(); };
const botoesDesafio = el('div', { class: 'numeros' }, ...OPERACOES.map(([op, t]) => botao(t, () => operarDesafio(op))));
const isolar = (i: number, explicacao: string) => ({ enunciado: 'deixe uma caixa sozinha em um prato, sem perder o equilíbrio.', explicacao, conferir: () => resolvida(e.desafio), preparar: montar(EQUACOES[i]) });
const trilha = trilhaDeDesafios(misturar([
  isolar(1, '2x + 3 = 13 → tirando 3 dos dois lados, 2x = 10 → dividindo por 2, x = 5.'),
  isolar(2, '4x + 1 = 2x + 7 → tire 2 caixas e 1 kg: 2x = 6 → x = 3.'),
  isolar(4, '5x + 2 = 2x + 14 → tire 2 caixas e 2 kg: 3x = 12 → x = 4.'),
  { enunciado: 'se x + 9 = 15, quanto vale x?', opcoes: ['24', '6', '9'], certa: 1, explicacao: 'Tirando 9 dos dois lados: x = 6.', preparar: montar({ esq: { caixas: 1, pesos: 9 }, dir: { caixas: 0, pesos: 15 }, x: 6 }) },
  { enunciado: 'um número multiplicado por 4 dá 20. Que número é?', opcoes: ['5', '16', '80'], certa: 0, explicacao: 'Dividindo os dois lados por 4: 20 ÷ 4 = 5.', preparar: montar({ esq: { caixas: 4, pesos: 0 }, dir: { caixas: 0, pesos: 20 }, x: 5 }) },
]));
palco.painel('desafio').append(trilha.caixa, botoesDesafio);

function desenhar({ aba: nova, mostrar }: Quadro<Id>) {
  aba = nova;
  const b = atual();
  if (abaNaTela !== nova) { anima.parar(); abaNaTela = nova; antes = naTela = copia(b); }
  else if (!iguais(b, naTela)) { anima.parar(); antes = naTela; naTela = copia(b); queueMicrotask(() => anima.tocar(1300)); }
  const revelada = nova === 'resolver' && resolvida(b);
  pintar(fundo, cenaBalanca(b, mostrar, equacao(b), nova === 'resolver' ? e.passos : [], revelada, antes, anima.f));
  movel.setAttribute('display', nova === 'descobrir' ? 'inline' : 'none');
  if (!arrastado) movel.setAttribute('transform', `translate(${CASA.x} ${CASA.y})`);
  rotular(`Peso de 1 kg: arraste até um prato ou use as setas para os lados. Agora: ${b.esq.pesos} kg à esquerda e ${b.dir.pesos} kg à direita; ${equilibrada(b) ? 'equilibrada' : 'desequilibrada'}.`);
}

novasPrevisoes();
palco.marcar('equacao');
palco.iniciar();
