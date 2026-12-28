/** Racionais na reta (7º ano): localizar, comparar e operar com frações e decimais. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { escrever, operar, racional, saltos, type Operacao } from './calculos';
import { cenaComparar, cenaLocalizar, cenaSaltos, marVivo, vDe, xDe, Y } from './desenho';
import './estilo.css';

type Id = 'localizar' | 'comparar' | 'saltos' | 'desafio';
/** Posições em quarentaavos (servem para meios, quartos, quintos, oitavos e décimos). */
const inicial = { p: 20, partes: 4, a: -30, b: 20, op: 'soma' as Operacao, x: 2, y: 3, k: 3, r: 2 };
let s = { ...inicial };
let abaAtual: Id = 'localizar';
let cenaDoDesafio: 'localizar' | 'saltos' = 'localizar';

/** x e y em quartos; k inteiro; r em quartos. */
const operandos = () => ({
  a: s.op === 'vezes' ? racional(s.k) : racional(s.x, 4),
  b: s.op === 'vezes' ? racional(s.r, 4) : racional(s.y, 4),
});
const passos = () => {
  const { a, b } = operandos();
  const n = saltos(s.op, a, b).length || 1;
  return { duracao: n, porSegundo: n > 4 ? 1.6 : 0.7, passo: 1 };
};

const abas: Aba<Id>[] = [
  { id: 'localizar', rotulo: 'Localizar', mostrar: [['contar', 'Contar as partes'], ['fracao', 'Fração'], ['decimal', 'Decimal'], ['oposto', 'Número oposto']] },
  { id: 'comparar', rotulo: 'Comparar', mostrar: [['valores', 'Valores'], ['sinal', 'Sinal < > ='], ['distancia', 'Distância']] },
  { id: 'saltos', rotulo: 'Operar', relogio: passos(), mostrar: [['resultado', 'Resultado'], ['leitura', 'Como pensar'], ['decimais', 'Em decimais']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'racionais-reta.html',
  titulo: 'Racionais na reta',
  descricao: 'Reta numérica sobre o mar, com boias nos números e saltos que representam operações',
  roteiro: {
    objetivo: 'Representar, comparar e ordenar números racionais, positivos e negativos, na reta numérica e compreender as quatro operações com eles.',
    perguntas: [
      'Qual é maior: −3/4 ou −1/2? Como a reta mostra isso?',
      'Onde fica o oposto de 1,25? O que os dois têm em comum?',
      'Por que subtrair um número negativo leva para a direita?',
      'O que significa dividir 3/2 por 1/4?',
    ],
    atividade: 'Em duplas, uma pessoa escreve um número em fração e a outra o localiza sem usar "Mostrar", depois escreve o mesmo número em decimal. Ao final, ordenem todos os números sorteados.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    relogio.pausar();
    if (aba === 'saltos') relogio.configurar(passos());
    relogio.voltar();
    if (aba === 'comparar') novaPrevisaoComparar();
    if (aba === 'saltos') novaPrevisaoSaltos();
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = { ...inicial };
    cenaDoDesafio = 'localizar';
    relogio.pausar();
    if (abaAtual === 'saltos') relogio.configurar(passos());
    relogio.voltar();
    novaPrevisaoComparar();
    novaPrevisaoSaltos();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const vivo = svg('g');
vivo.innerHTML = marVivo();
const fundo = svg('g');
mundo.append(vivo, fundo);

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
function mudar(novo: Partial<typeof inicial>) {
  Object.assign(s, novo);
  s.p = limitar(s.p, -120, 120);
  s.a = limitar(s.a, -120, 120);
  s.b = limitar(s.b, -120, 120);
  relogio.pausar();
  if (abaAtual === 'saltos') relogio.configurar(passos());
  relogio.voltar();
  palco.atualizar();
}
/** Encaixa uma posição (em unidades) no traço mais próximo. */
const encaixar = (v: number, partes: number) => Math.round(v * partes) * (40 / partes);

/* ---------- Boias arrastáveis ---------- */
function alca(rotulo: string, chave: 'p' | 'a' | 'b', alto: number, partes: () => number) {
  const g = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30, cy: -alto - 18 }));
  const rotular = arrastavel(cena, g, {
    rotulo,
    aoArrastar: (ponto) => mudar({ [chave]: encaixar(vDe(ponto.x, 3), partes()) }),
    aoMover: (dx, dy) => mudar({ [chave]: s[chave] + (dx - dy) * (40 / partes()) }),
  });
  mundo.append(g);
  return { g, rotular, chave, rotulo };
}
const alcas = [alca('Boia P', 'p', 70, () => s.partes), alca('Boia A', 'a', 56, () => 4), alca('Boia B', 'b', 116, () => 4)];

const fracaoEm = (d: number) => (v: number) => escrever(racional(v, d));

/* ---------- Painel: localizar ---------- */
const partes = escolha<string>('Dividir cada unidade em', 'partes', [['2', '2'], ['4', '4'], ['5', '5'], ['8', '8'], ['10', '10']], (v) => {
  const n = Number(v);
  mudar({ partes: n, p: encaixar(s.p / 40, n) });
});
const boiaP = deslizante('Traço da boia P', { min: -30, max: 30 }, () => '', (v) => mudar({ p: v * (40 / s.partes) }));
palco.painel('localizar').append(partes.grupo, boiaP.caixa);
palco.rodape('localizar').append(el('p', { class: 'explicacao' }, 'Arraste a boia ou use as setas. Antes de ligar o "Mostrar", diga que número ela marca.'));

/* ---------- Painel: comparar ---------- */
const quartos = (rotulo: string, chave: 'a' | 'b') => deslizante(rotulo, { min: -12, max: 12 }, fracaoEm(4), (v) => mudar({ [chave]: v * 10 }));
const ctrlA = quartos('Boia A', 'a');
const ctrlB = quartos('Boia B', 'b');
const poeComparar = preverObservarExplicar('Posicionar as boias', () => mudar({ a: -30, b: -20 }));
function novaPrevisaoComparar() {
  poeComparar.definir({
    pergunta: 'Qual número é maior: −3/4 ou −1/2?',
    opcoes: ['−3/4', '−1/2', 'São iguais'],
    certa: 1,
    explicacao: '−1/2 fica à direita de −3/4, ou seja, mais perto do zero. Entre negativos, é maior quem está mais perto do zero.',
  });
}
palco.painel('comparar').append(ctrlA.caixa, ctrlB.caixa);
palco.rodape('comparar').append(secao('Prever e observar', false, poeComparar.caixa));

/* ---------- Painel: operar ---------- */
function controlesDeOperacao(nome: string) {
  const ops = escolha<Operacao>('Operação', nome, [['soma', 'Somar'], ['subtracao', 'Subtrair'], ['vezes', 'Multiplicar'], ['divisao', 'Dividir']], (op) => mudar({ op, y: op === 'divisao' && !s.y ? 1 : s.y }));
  ops.grupo.classList.add('operacao');
  const x = deslizante('1º número', { min: -12, max: 12 }, fracaoEm(4), (v) => mudar({ x: v }));
  const y = deslizante('2º número', { min: -12, max: 12 }, fracaoEm(4), (v) => mudar({ y: s.op === 'divisao' && !v ? 1 : v }));
  const k = deslizante('Quantos saltos (inteiro)', { min: -4, max: 4 }, fracaoEm(1), (v) => mudar({ k: v }));
  const r = deslizante('Tamanho do salto', { min: -6, max: 6 }, fracaoEm(4), (v) => mudar({ r: v }));
  return {
    caixas: [ops.grupo, k.caixa, r.caixa, x.caixa, y.caixa],
    definir() {
      ops.marcar(s.op);
      const vezes = s.op === 'vezes';
      k.caixa.hidden = r.caixa.hidden = !vezes;
      x.caixa.hidden = y.caixa.hidden = vezes;
      x.definir(s.x);
      y.definir(s.y);
      k.definir(s.k);
      r.definir(s.r);
    },
  };
}
const painelOp = controlesDeOperacao('operacao');
const desafioOp = controlesDeOperacao('operacao-desafio');
const poeSaltos = preverObservarExplicar('Saltar e observar', () => {
  mudar({ op: 'subtracao', x: 2, y: -4 });
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
});
function novaPrevisaoSaltos() {
  poeSaltos.definir({
    pergunta: 'Quanto é 1/2 − (−1)?',
    opcoes: ['−1/2', '1/2', '3/2'],
    certa: 2,
    explicacao: 'Subtrair −1 é o mesmo que somar o oposto, +1: 1/2 + 1 = 3/2. Na reta, o salto vai para a direita.',
  });
}
palco.painel('saltos').append(...painelOp.caixas);
palco.rodape('saltos').append(secao('Prever e observar', false, poeSaltos.caixa));

/* ---------- Desafios ---------- */
function preparar(qual: 'localizar' | 'saltos', novo: Partial<typeof inicial>) {
  cenaDoDesafio = qual;
  mudar(novo);
  relogio.irPara(0);
}
const resultado = () => {
  const { a, b } = operandos();
  return operar(s.op, a, b);
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'leve a boia P até −7/4.', explicacao: '−7/4 = −1 e 3/4 = −1,75: fica entre −2 e −1.', preparar: () => preparar('localizar', { p: 0, partes: 4 }), conferir: () => s.p === -70 },
  { enunciado: 'leve a boia P até 0,6.', explicacao: '0,6 = 6/10 = 3/5. Dividindo a unidade em 5 ou 10 partes, o traço aparece.', preparar: () => preparar('localizar', { p: 0, partes: 4 }), conferir: () => s.p === 24 },
  { enunciado: 'monte uma multiplicação cujo resultado seja −3/2.', explicacao: 'Por exemplo, 3 × (−1/2): três saltos de meio para a esquerda.', preparar: () => preparar('saltos', { op: 'vezes', k: 1, r: 2 }), conferir: () => s.op === 'vezes' && resultado()[0] === -3 && resultado()[1] === 2 },
  { enunciado: 'quantos quartos cabem em 3/2? Quanto é (3/2) ÷ (1/4)?', opcoes: ['3/8', '6', '4'], certa: 1, explicacao: '3/2 = 6/4: cabem 6 saltos de 1/4.', preparar: () => preparar('saltos', { op: 'divisao', x: 6, y: 1 }) },
  { enunciado: 'em uma cidade, fazia 0,5 °C e a temperatura caiu 2 graus. Que temperatura ficou?', opcoes: ['−1,5 °C', '2,5 °C', '−2,5 °C'], certa: 0, explicacao: '0,5 − 2 = −1,5.', preparar: () => preparar('saltos', { op: 'subtracao', x: 2, y: 8 }) },
]));
palco.painel('desafio').append(trilha.caixa);
const extraBoia = deslizante('Traço da boia P', { min: -30, max: 30 }, () => '', (v) => mudar({ p: v * (40 / s.partes) }));
const extraPartes = escolha<string>('Dividir cada unidade em', 'partes-desafio', [['4', '4'], ['5', '5'], ['10', '10']], (v) => {
  const n = Number(v);
  mudar({ partes: n, p: encaixar(s.p / 40, n) });
});
extraPartes.grupo.classList.add('partes');
const extraLocalizar = el('div', { class: 'tela-painel' }, extraPartes.grupo, extraBoia.caixa);
const extraSaltos = el('div', { class: 'tela-painel' }, ...desafioOp.caixas);
palco.rodape('desafio').append(extraLocalizar, extraSaltos);

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  const ver = aba === 'desafio' ? new Set<string>() : mostrar;
  const { a, b } = operandos();
  pintar(fundo, qual === 'localizar' ? cenaLocalizar(s.p, s.partes, ver) : qual === 'comparar' ? cenaComparar(s.a, s.b, ver) : cenaSaltos(s.op, a, b, 4, tempo, ver));
  for (const h of alcas) {
    h.g.setAttribute('display', (h.chave === 'p') === (qual === 'localizar') && qual !== 'saltos' ? 'inline' : 'none');
    h.g.setAttribute('transform', `translate(${xDe(s[h.chave] / 40, 3)} ${Y})`);
    // O nome acessível diz o traço, não o valor: quem descobre o número é a turma.
    const tracos = h.chave === 'p' ? s.partes : 4;
    h.rotular(`${h.rotulo}: ${Math.abs(s[h.chave] / (40 / tracos))} traços ${s[h.chave] < 0 ? 'à esquerda' : 'à direita'} do zero. Use as setas.`);
  }
  partes.marcar(String(s.partes));
  extraPartes.marcar(String(s.partes));
  for (const c of [boiaP, extraBoia]) {
    const entrada = c.caixa.querySelector('input')!;
    entrada.min = String(-3 * s.partes);
    entrada.max = String(3 * s.partes);
    c.definir(s.p / (40 / s.partes));
  }
  ctrlA.definir(s.a / 10);
  ctrlB.definir(s.b / 10);
  painelOp.definir();
  desafioOp.definir();
  extraLocalizar.hidden = cenaDoDesafio !== 'localizar';
  extraSaltos.hidden = cenaDoDesafio !== 'saltos';
}

novaPrevisaoComparar();
novaPrevisaoSaltos();
palco.iniciar();
relogio.pausar();
