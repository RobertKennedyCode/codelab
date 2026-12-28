/** Sequências e fluxogramas (8º ano). */
import { animador } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { ALVOS, formulaServe, FORMULAS, PADROES, reproduz, type Operacao, type Regra } from './calculos';
import { cenaFiguras, cenaRecursiva, execucao, TRILHO, xDoN } from './desenho';

type Id = 'figuras' | 'recursiva' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const regraInicial = (): Regra => ({ inicio: 1, op1: '+', k1: 1, op2: 'nada', k2: 1 });
const inicial = { padrao: 0, n: 4, formula: '', testou: false, alvo: 0, passos: 0, cena: 'figuras' as Cena };
let { padrao, n, formula, testou, alvo, passos, cena: cenaDoDesafio } = inicial;
let regra = regraInicial();
let abaAtual: Id = 'figuras';

const abas: Aba<Id>[] = [
  { id: 'figuras', rotulo: 'Figuras', mostrar: [['contagem', 'Contar quadradinhos']] },
  { id: 'recursiva', rotulo: 'Recursiva', mostrar: [['diferencas', 'Diferenças'], ['alvo', 'Últimos termos']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'sequencias-fluxograma.html',
  titulo: 'Sequências e fluxogramas',
  descricao: 'Sequências de figuras e de números com fluxograma',
  roteiro: {
    objetivo: 'Identificar regularidades em sequências não recursivas e recursivas e construir o fluxograma que indica os termos seguintes.',
    perguntas: [
      'Na figura em L, o que aumenta de uma figura para a outra? E como calcular a figura 100 sem passar pelas anteriores?',
      'Qual é a diferença entre calcular pelo número da figura e calcular pelo termo anterior?',
      'Se a diferença entre os termos não é constante, que outra operação vale testar?',
      'O que aconteceria com o fluxograma se não houvesse o losango de decisão?',
    ],
    atividade: 'Cada grupo desenha no caderno o fluxograma de uma sequência secreta. Outro grupo o executa passo a passo e depois tenta escrever a regra com o número da posição.',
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
    ({ padrao, n, formula, testou, alvo, passos, cena: cenaDoDesafio } = inicial);
    regra = regraInicial();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** A figura crescendo, a ficha descendo o fluxograma ou a regra sendo executada bloco a bloco. */
let acao: 'crescer' | 'testar' | 'executar' | null = null;
function parar() { acao = null; anima.parar(); }
/** Quantos passos até chegar ao fim. */
const PASSOS = Array.from({ length: 60 }, (_, i) => i).find((i) => execucao(i).atual === 5)!;
function executarTudo() { parar(); passos = 0; acao = 'executar'; anima.tocar(9000, () => { acao = null; passos = 40; }); }
const fundo = svg('g');
function mudarN(v: number) {
  if (acao !== 'testar') parar();
  n = limitar(Math.round(v), 1, 8);
  palco.atualizar();
}
const puxador = alca(cena, 'Número da figura', (p) => mudarN(1 + ((p.x - TRILHO.x0) / (TRILHO.x1 - TRILHO.x0)) * 7), (dx, dy) => mudarN(n + dx - dy));
mundo.append(fundo, puxador.g);

function escolherPadrao(i: number) {
  parar();
  [padrao, formula, testou] = [i, '', false];
  palco.atualizar();
}
const selPadrao = lista('Sequência de figuras', PADROES.map((p, i) => [String(i), p.nome] as [string, string]), (v) => escolherPadrao(Number(v)));
const selFormula = lista('Bloco de cálculo do fluxograma', [['', 'escolha…'], ...FORMULAS.map((f) => [f.id, `T ← ${f.texto}`] as [string, string])], (v) => { parar(); formula = v; testou = false; palco.atualizar(); });
const testar = fileira(['Testar o fluxograma', () => { parar(); testou = Boolean(formula); if (testou) { acao = 'testar'; anima.tocar(3000, () => { acao = null; }); } else palco.atualizar(); }]);
const ctrlN = deslizante('Figura número (n)', { min: 1, max: 8 }, (v) => `${v}`, mudarN);
palco.painel('figuras').append(selPadrao.caixa, fileira(['▶ Ver crescer', () => { parar(); acao = 'crescer'; anima.tocar(5600, () => { n = 8; acao = null; }); }]), selFormula.caixa, testar, ctrlN.caixa);

function mudarRegra(mudanca: Partial<Regra>) {
  parar();
  regra = { ...regra, ...mudanca };
  passos = 0;
  palco.atualizar();
}
function escolherAlvo(i: number) {
  parar();
  alvo = i;
  regra = regraInicial();
  passos = 0;
  palco.atualizar();
}
const selAlvo = lista('Sequência procurada', ALVOS.map((_, i) => [String(i), `Sequência ${i + 1}`] as [string, string]), (v) => escolherAlvo(Number(v)));
const ctrlInicio = deslizante('Primeiro termo', { min: 0, max: 60 }, (v) => `${v}`, (v) => mudarRegra({ inicio: v }));
const operacoes: Array<[Operacao, string]> = [['+', 'somar'], ['−', 'subtrair'], ['×', 'multiplicar por']];
const sel1 = lista<Operacao>('Primeira operação', operacoes, (v) => mudarRegra({ op1: v }));
const ctrlK1 = deslizante('Número da primeira', { min: 1, max: 10 }, (v) => `${v}`, (v) => mudarRegra({ k1: v }));
const sel2 = lista<Operacao>('Segunda operação', [['nada', 'nenhuma'], ...operacoes], (v) => mudarRegra({ op2: v }));
const ctrlK2 = deslizante('Número da segunda', { min: 1, max: 10 }, (v) => `${v}`, (v) => mudarRegra({ k2: v }));
const executar = fileira(
  ['Um passo', () => { parar(); passos++; palco.atualizar(); }],
  ['Executar tudo', executarTudo],
  ['Voltar ao início', () => { parar(); passos = 0; palco.atualizar(); }],
);
palco.painel('recursiva').append(selAlvo.caixa, executar, ctrlInicio.caixa, sel1.caixa, ctrlK1.caixa, sel2.caixa, ctrlK2.caixa);

const previsoes = [
  previsao({
    pergunta: 'Na figura em L, quantos quadradinhos terá a figura 10?',
    opcoes: ['20', '21', '30'],
    certa: 1,
    explicacao: 'Cada braço do L tem 10 quadradinhos, mais o do canto: 2 · 10 + 1 = 21.',
  }, () => { escolherPadrao(0); selPadrao.definir('0'); formula = 'a'; testou = true; mudarN(8); }),
  previsao({
    pergunta: 'Regra: começar em 1; multiplicar por 2 e somar 1. Qual é o 4º termo?',
    opcoes: ['9', '15', '16'],
    certa: 1,
    explicacao: '1 → 3 → 7 → 15. Cada termo usa o anterior: a sequência é recursiva.',
  }, () => { escolherAlvo(2); selAlvo.definir('2'); regra = { ...ALVOS[2] }; executarTudo(); }),
];
palco.rodape('figuras').append(previsoes[0].caixa, nota('Escolha o bloco de cálculo e teste: ele precisa acertar todas as figuras. Os quadradinhos mais escuros são os que entraram na figura atual.'));
palco.rodape('recursiva').append(previsoes[1].caixa);

const figura = (i: number) => () => { cenaDoDesafio = 'figuras'; escolherPadrao(i); selPadrao.definir(String(i)); selFormula.definir(''); mudarN(5); };
const sequencia = (i: number) => () => { cenaDoDesafio = 'recursiva'; escolherAlvo(i); selAlvo.definir(String(i)); };
const figuraCerta = (i: number) => () => padrao === i && testou && formulaServe(PADROES[i], formula);
const regraCerta = (i: number) => () => alvo === i && reproduz(regra, ALVOS[i]);
const trilha = trilhaDeDesafios([
  { enunciado: 'monte e teste o fluxograma da Escada.', explicacao: 'A escada de n degraus tem n(n + 1) ÷ 2 quadradinhos.', conferir: figuraCerta(2), preparar: figura(2) },
  { enunciado: 'descubra a regra da Sequência 1 (3, 7, 11, 15…).', explicacao: 'Começa em 3 e soma 4 a cada passo.', conferir: regraCerta(0), preparar: sequencia(0) },
  { enunciado: 'monte e teste o fluxograma da Moldura.', explicacao: 'Quatro lados de n quadradinhos mais 4 cantos: 4n + 4.', conferir: figuraCerta(3), preparar: figura(3) },
  { enunciado: 'descubra a regra da Sequência 5 (2, 5, 14, 41…).', explicacao: 'Multiplica por 3 e subtrai 1.', conferir: regraCerta(4), preparar: sequencia(4) },
  { enunciado: 'qual é o 50º número da sequência 5, 8, 11, 14…?', opcoes: ['150', '152', '155'], certa: 1, explicacao: 'O termo geral é 3n + 2: 3 · 50 + 2 = 152.' },
]);
palco.painel('desafio').append(trilha.caixa);

const controles: Record<Cena, HTMLElement[]> = {
  figuras: [selFormula.caixa, testar, ctrlN.caixa],
  recursiva: [executar, ctrlInicio.caixa, sel1.caixa, ctrlK1.caixa, sel2.caixa, ctrlK2.caixa],
};

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const vista = aba === 'desafio' ? cenaDoDesafio : aba;
  for (const [id, itens] of Object.entries(controles)) {
    const noDesafio = aba === 'desafio' && id === cenaDoDesafio;
    const destino = palco.painel(noDesafio ? 'desafio' : (id as Id));
    for (const item of itens) {
      if (item.parentElement !== destino) destino.append(item);
      item.hidden = aba === 'desafio' && !noDesafio;
    }
  }
  if (regra.op2 === 'nada') ctrlK2.caixa.hidden = true;
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  if (acao === 'crescer') n = 1 + Math.min(7, Math.floor(anima.f * 8));
  if (acao === 'executar') passos = Math.round(anima.f * PASSOS);
  pintar(fundo, vista === 'figuras' ? cenaFiguras(padrao, n, formula, testou, visiveis, acao === 'testar' ? anima.f : 1) : cenaRecursiva(alvo, regra, passos, visiveis));
  puxador.por(xDoN(n), TRILHO.y, vista === 'figuras');
  puxador.rotular(`Figura número ${n}. Arraste ou use as setas.`);
  if (passos && execucao(passos).atual === 5) passos = 40;
  selPadrao.definir(String(padrao));
  selAlvo.definir(String(alvo));
  selFormula.definir(formula);
  ctrlN.definir(n);
  ctrlInicio.definir(regra.inicio);
  sel1.definir(regra.op1);
  ctrlK1.definir(regra.k1);
  sel2.definir(regra.op2);
  ctrlK2.definir(regra.k2);
}

palco.iniciar();
