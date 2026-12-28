/** Estimativa de quantidades e arredondamento (6º ano). */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { cenarioVivo, pintar } from '../mat6/svg';
import { avaliar, vizinhos } from './calculos';
import { cenaFeira, cenaPote, cenaReta, FEIRA, ladeira, RETA } from './desenho';

type Id = 'pote' | 'reta' | 'feira' | 'desafio';
type Ordem = '10' | '100' | '1000';
const inicio = () => ({ total: 173, semente: 11, palpite: 100, conferido: false, n: 347, ordem: '10' as Ordem, qtd: [2, 1, 3] });
let e = inicio();
let aba: Id = 'pote';

const abas: Aba<Id>[] = [
  { id: 'pote', rotulo: 'Quantos?', mostrar: [['grade', 'Dividir em 8 partes']] },
  { id: 'reta', rotulo: 'Arredondar', mostrar: [['meio', 'Meio do caminho'], ['resposta', 'Resposta']] },
  { id: 'feira', rotulo: 'Compras', mostrar: [['arredondado', 'Preços arredondados'], ['estimativa', 'Estimativa'], ['exato', 'Valor exato']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'estimativa.html',
  titulo: 'Estimativa e arredondamento',
  descricao: 'Pote de sementes, reta numérica e compras',
  roteiro: {
    objetivo: 'Estimar quantidades, arredondar para dezena, centena ou milhar e usar estimativas para conferir se um resultado faz sentido.',
    perguntas: [
      'Contar uma parte do pote ajuda a estimar o todo? Como?',
      'O que fazer quando o número está bem no meio do caminho? Na ladeira, ele está no ponto mais alto.',
      'Quando uma estimativa basta e quando é preciso o valor exato?',
      'Arredondando os preços para cima, o dinheiro separado sempre vai dar?',
    ],
    atividade: 'Encham um pote com tampinhas. Cada grupo registra o palpite e a estratégia, conta de verdade e compara os erros.',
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
    e = inicio();
    retorno.textContent = '';
    novasPrevisoes();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
const cenarios = { pote: cenarioVivo(500), reta: cenarioVivo(408), feira: cenarioVivo(430) };
const anima = animador(() => palco.atualizar());
/** A bolinha já foi solta na ladeira? */
let solta = false;
function parar() { solta = false; anima.parar(); }
function soltarBola() { anima.parar(); solta = true; anima.tocar(1300); }
const prender = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

/* ---------- Pote ---------- */
const retorno = el('p', { class: 'explicacao', role: 'status' });
const palpite = deslizante('Meu palpite', { min: 10, max: 400, passo: 10 }, (v) => `${v}`, (v) => {
  anima.parar();
  e.palpite = v;
  e.conferido = false;
  retorno.textContent = '';
  palco.atualizar();
});
palco.painel('pote').append(
  palpite.caixa,
  botao('✔ Conferir palpite', () => {
    e.conferido = true;
    retorno.textContent = 'Contando de 10 em 10…';
    anima.tocar(3200, () => { retorno.textContent = `Há ${e.total} sementes. Seu palpite ficou ${avaliar(e.palpite, e.total)}.`; });
  }, 'observar'),
  botao('Novo pote', () => {
    anima.parar();
    e.semente += 1;
    e.total = 60 + Math.floor(Math.random() * 320);
    e.conferido = false;
    retorno.textContent = '';
    palco.atualizar();
  }),
  retorno,
);
palco.rodape('pote').append(el('p', { class: 'observacao' }, 'Dica: conte as sementes de 1 das 8 partes e multiplique por 8.'));

/* ---------- Reta ---------- */
function irPara(n: number) {
  parar();
  e.n = prender(n, 0, 9999);
  palco.atualizar();
}
/** Faixa visível enquanto se arrasta; fica presa até soltar. */
let faixa = 340;
const marca = svg('g', { class: 'alca' },
  svg('circle', { class: 'area', r: 34 }),
  svg('circle', { r: 18, fill: '#c92a2a', stroke: '#fff', 'stroke-width': 4 }));
const rotular = arrastavel(cena, marca, {
  rotulo: 'Número na reta',
  aoPegar: () => (faixa = vizinhos(e.n, Number(e.ordem)).antes),
  aoArrastar: (p) => {
    const o = Number(e.ordem);
    irPara(faixa + prender(((p.x - RETA.x0) / (RETA.x1 - RETA.x0)) * o, 0, o - 1));
  },
  aoMover: (dx, dy) => irPara(e.n + dx - dy),
});
mundo.append(...Object.values(cenarios), fundo, marca);
const numero = deslizante('Número', { min: 0, max: 9999 }, (v) => `${v}`, irPara);
const ordens = escolha<Ordem>('Arredondar para', 'ordem', [['10', 'Dezena'], ['100', 'Centena'], ['1000', 'Milhar']], (v) => { parar(); e.ordem = v; palco.atualizar(); });
const passos = (d: number) => botao(d > 0 ? `+${d}` : `−${-d}`, () => irPara(e.n + d));
palco.painel('reta').append(botao('Soltar a bolinha', soltarBola), ordens.grupo, numero.caixa, el('div', { class: 'numeros' }, passos(-1), passos(1), passos(-100), passos(100)));

/* ---------- Feira ---------- */
const quantos = FEIRA.map((p, i) => deslizante(p.nome, { min: 0, max: 6 }, (v) => `${v}`, (v) => { anima.parar(); e.qtd[i] = v; palco.atualizar(); }));
palco.painel('feira').append(botao('Passar no caixa', () => anima.tocar(2400)), ...quantos.map((q) => q.caixa));

const poes = {
  reta: preverObservarExplicar('▶ Marcar e observar', () => { e.ordem = '100'; irPara(2650); soltarBola(); }),
  feira: preverObservarExplicar('▶ Somar e observar', () => { e.qtd = [3, 2, 0]; palco.marcar('estimativa'); anima.tocar(2400); }),
};
function novasPrevisoes() {
  poes.reta.definir({ pergunta: 'Arredondando 2.650 para a centena, o resultado é…', opcoes: ['2.600', '2.700', '3.000'], certa: 1, explicacao: '2.650 está bem no meio entre 2.600 e 2.700. Pela regra combinada, no meio arredonda-se para cima: 2.700.' });
  poes.feira.definir({ pergunta: '3 cadernos de R$ 12,90 e 2 estojos de R$ 18,85. Qual estimativa é a melhor?', opcoes: ['cerca de R$ 77', 'cerca de R$ 50', 'cerca de R$ 110'], certa: 0, explicacao: '3 × 13 = 39 e 2 × 19 = 38: cerca de 77 reais. O valor exato é 38,70 + 37,70 = R$ 76,40.' });
}
palco.rodape('reta').append(secao('Prever e observar', false, poes.reta.caixa));
palco.rodape('feira').append(secao('Prever e observar', false, poes.feira.caixa));

/* ---------- Desafios ---------- */
const marcar = (n: number, ordem: Ordem) => () => { parar(); e.n = n; e.ordem = ordem; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'coloque na reta um número que arredondado para a centena dê 500.', explicacao: 'Servem todos de 450 a 549.', conferir: () => e.n >= 450 && e.n < 550, preparar: marcar(420, '100') },
  { enunciado: 'arraste até o meio do caminho entre 70 e 80.', explicacao: '75 é o meio; pela regra combinada, arredonda para 80.', conferir: () => e.n === 75, preparar: marcar(72, '10') },
  { enunciado: 'quanto é, aproximadamente, 49 × 21?', opcoes: ['100', '1.000', '10.000'], certa: 1, explicacao: '49 ≈ 50 e 21 ≈ 20: 50 × 20 = 1.000.', preparar: marcar(0, '10') },
  { enunciado: 'uma calculadora mostrou 3,9 + 5,2 = 91. Qual é o resultado correto?', opcoes: ['9,1', '0,91', '91'], certa: 0, explicacao: '4 + 5 = 9, então a resposta deve estar perto de 9: é 9,1.', preparar: marcar(0, '10') },
  { enunciado: 'uma escola tem 1.487 estudantes. Arredondando para o milhar, são cerca de…', opcoes: ['1.000', '1.500', '2.000'], certa: 0, explicacao: '1.487 está antes do meio (1.500), então fica 1.000.', preparar: marcar(1487, '1000') },
]));
palco.painel('desafio').append(trilha.caixa);

function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const reta = atual === 'reta' || atual === 'desafio';
  const ordem = Number(e.ordem);
  cenarios.pote.setAttribute('display', atual === 'pote' ? 'inline' : 'none');
  cenarios.reta.setAttribute('display', reta ? 'inline' : 'none');
  cenarios.feira.setAttribute('display', atual === 'feira' ? 'inline' : 'none');
  pintar(fundo, atual === 'pote' ? cenaPote(e.total, e.semente, e.palpite, mostrar, e.conferido, anima.f)
    : atual === 'feira' ? cenaFeira(e.qtd, mostrar, anima.f)
    : cenaReta(e.n, ordem, atual === 'desafio' ? new Set() : mostrar, solta ? anima.f : null));
  const onde = (e.n - vizinhos(e.n, ordem).antes) / ordem;
  marca.setAttribute('display', reta && !solta ? 'inline' : 'none');
  marca.setAttribute('transform', `translate(${RETA.x0 + onde * (RETA.x1 - RETA.x0)} ${ladeira(onde)})`);
  rotular(`Número na reta: ${e.n}. Arraste ou use as setas.`);
  palpite.definir(e.palpite);
  numero.definir(e.n);
  ordens.marcar(e.ordem);
  quantos.forEach((q, i) => q.definir(e.qtd[i]));
}

novasPrevisoes();
palco.iniciar();
