/** Equações do 1º grau (7º ano): balança com x nos dois lados e máquina de desfazer. */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { acrescentar, escrever, limitar, nosDois, resolver, resolvida, type Equacao, type Maquina, type Passo } from './calculos';
import { cenaBalanca, cenaMaquina, peso, PRATOS, xDaFicha } from './desenho';

type Id = 'balanca' | 'maquina' | 'desafio';
const equacaoInicial: Equacao = { esq: { caixas: 3, pesos: 2 }, dir: { caixas: 1, pesos: 8 }, x: 3 };
const maquinaInicial: Maquina = { a: 3, b: 5, c: 20 };
let equacao = equacaoInicial;
/** Ponto de partida de "desfazer tudo". */
let partida = equacaoInicial;
let historico: Equacao[] = [];
let passos: string[] = [];
let maquina = { ...maquinaInicial };
let abaAtual: Id = 'balanca';
let cenaDoDesafio: 'balanca' | 'maquina' = 'balanca';

const viagem = { duracao: 6, porSegundo: 0.9, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'balanca', rotulo: 'Balança', mostrar: [['equacao', 'Equação'], ['passos', 'Passos'], ['massas', 'Massa dos pratos']] },
  { id: 'maquina', rotulo: 'Máquina', relogio: viagem, mostrar: [['equacao', 'Equação'], ['inversas', 'Operações da volta'], ['solucao', 'Valor de x']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'equacao-1-grau.html',
  titulo: 'Equações do 1º grau',
  descricao: 'Balança com caixas de massa desconhecida e pesos, ou máquina que multiplica e soma',
  roteiro: {
    objetivo: 'Resolver e elaborar problemas representados por equações do 1º grau da forma ax + b = c, usando as propriedades da igualdade.',
    perguntas: [
      'O que acontece com a balança quando se tira um peso só de um lado?',
      'Que operações feitas nos dois lados deixam uma caixa sozinha?',
      'Na máquina, por que na volta começamos pela última operação?',
      'Como conferir se um valor é mesmo a solução da equação?',
    ],
    atividade: 'Cada dupla inventa uma situação ("pensei em um número…"), escreve a equação, troca com outra dupla e resolve. Conferem substituindo o valor de x e montando na Máquina.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    relogio.pausar();
    relogio.voltar();
    if (aba === 'balanca') { montar(equacaoInicial); novaPrevisaoBalanca(); }
    if (aba === 'maquina') { maquina = { ...maquinaInicial }; novaPrevisaoMaquina(); }
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    cenaDoDesafio = 'balanca';
    maquina = { ...maquinaInicial };
    montar(equacaoInicial);
    relogio.pausar();
    relogio.voltar();
    novaPrevisaoBalanca();
    novaPrevisaoMaquina();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
/** Peças saindo dos pratos; `fila` guarda os próximos passos da resolução automática. */
const anima = animador(() => palco.atualizar());
let antes = equacaoInicial;
let fila: Array<[Passo, string]> = [];
function parar() { fila = []; anima.parar(); }
function seguir() {
  const proximo = fila.shift();
  if (proximo) nos2(...proximo);
}
const fundo = svg('g');

/* ---------- Balança ---------- */
const aviso = () => el('p', { class: 'nota', 'aria-live': 'polite' });
const avisos = [aviso(), aviso()];
const avisar = (t: string) => avisos.forEach((a) => (a.textContent = t));
function montar(nova: Equacao) {
  parar();
  equacao = partida = nova;
  historico = [];
  passos = [];
  avisar('');
  palco.atualizar();
}
function fazer(nova: Equacao, nome: string) {
  historico.push(equacao);
  passos.push(nome);
  antes = equacao;
  equacao = nova;
  avisar(resolvida(nova) ? `A caixa ficou sozinha: ${escrever(nova)}.` : '');
  anima.tocar(fila.length ? 1100 : 800, seguir);
}
function nos2(p: Passo, nome: string) {
  const nova = nosDois(equacao, p);
  if (nova) fazer(nova, nome);
  else avisar('Não dá para fazer isso com as peças dos dois pratos.');
}
function porEm(lado: 'esq' | 'dir', o: 'caixas' | 'pesos') {
  const novo = acrescentar(equacao[lado], o);
  if (novo[o] === equacao[lado][o]) return avisar('O prato está cheio.');
  fazer({ ...equacao, [lado]: novo }, `+1 ${o === 'caixas' ? 'caixa' : 'peso'} ${lado === 'esq' ? 'à esquerda' : 'à direita'}`);
}

/* Peças soltas que se arrastam até um prato (setas: esquerda ou direita). */
function pecaSolta(x: number, o: 'caixas' | 'pesos', desenhoDaPeca: string, nome: string) {
  const g = svg('g', { class: 'alca' });
  g.innerHTML = `<rect class="area" x="-10" y="-10" width="70" height="70" rx="10"/>${desenhoDaPeca}`;
  let ponto = { x, y: 0 };
  arrastavel(cena, g, {
    rotulo: `${nome} solto: arraste até um prato. No teclado, seta para a esquerda ou para a direita põe no prato desse lado.`,
    aoPegar: (p) => (ponto = p),
    aoArrastar: (p) => {
      ponto = p;
      g.setAttribute('transform', `translate(${p.x - 25} ${p.y - 25})`);
    },
    aoMover: (dx) => { if (dx) porEm(dx < 0 ? 'esq' : 'dir', o); },
  });
  const voltar = () => g.setAttribute('transform', `translate(${x} 470)`);
  const soltar = () => {
    voltar();
    const lado = PRATOS.findIndex((cx) => Math.abs(ponto.x - cx) < 150 && ponto.y < 430);
    ponto = { x, y: 510 };
    if (lado >= 0) porEm(lado ? 'dir' : 'esq', o);
  };
  g.addEventListener('pointerup', soltar);
  g.addEventListener('pointercancel', voltar);
  voltar();
  return g;
}
const soltas = [
  pecaSolta(175, 'caixas', '<rect width="50" height="50" rx="7" fill="#7048e8" stroke="#3b2a8a" stroke-width="3"/><text x="25" y="34" text-anchor="middle" fill="#fff">x</text>', 'Caixa'),
  pecaSolta(775, 'pesos', `<g transform="translate(9 12)">${peso(0, 0)}</g>`, 'Peso'),
];

/* ---------- Ficha da máquina ---------- */
const ficha = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 40 }));
const rotularFicha = arrastavel(cena, ficha, {
  rotulo: 'Ficha na esteira',
  aoArrastar: (p) => {
    relogio.pausar();
    const ida = Math.min(3, Math.max(0, ((p.x - xDaFicha(0)) / (xDaFicha(3) - xDaFicha(0))) * 3));
    relogio.irPara(relogio.tempo > 3 ? 6 - ida : ida);
  },
  aoMover: (dx) => { relogio.pausar(); relogio.irPara(Math.min(6, Math.max(0, relogio.tempo + dx))); },
});
mundo.append(fundo, ...soltas, ficha);

const botoes = () => el('div', { class: 'numeros', role: 'group', 'aria-label': 'Operações nos dois pratos' },
  botao('Tirar 1 peso dos dois', () => { parar(); nos2('peso', '−1'); }, 'opcional'),
  botao('Tirar 1 caixa dos dois', () => { parar(); nos2('caixa', '−x'); }, 'opcional'),
  botao('Dividir os dois por 2', () => { parar(); nos2('dividir2', '÷2'); }, 'opcional'),
  botao('Dividir os dois por 3', () => { parar(); nos2('dividir3', '÷3'); }, 'opcional'),
  botao('Dividir os dois por 4', () => { parar(); nos2('dividir4', '÷4'); }, 'opcional'),
  botao('Desfazer', () => {
    parar();
    const anterior = historico.pop();
    if (anterior) { equacao = anterior; passos.pop(); avisar(''); palco.atualizar(); }
  }, 'opcional'),
  botao('Começar de novo', () => montar(partida), 'opcional'));

const poeBalanca = preverObservarExplicar('Resolver na balança', () => {
  montar(equacaoInicial);
  palco.marcar('equacao');
  fila = [['caixa', '−x'], ['peso', '−1'], ['peso', '−1'], ['dividir2', '÷2']];
  seguir();
});
function novaPrevisaoBalanca() {
  poeBalanca.definir({
    pergunta: 'Três caixas iguais e 2 kg equilibram uma caixa e 8 kg. Quanto pesa cada caixa?',
    opcoes: ['2 kg', '3 kg', '5 kg'],
    certa: 1,
    explicacao: '3x + 2 = x + 8. Tirando 1 caixa dos dois lados: 2x + 2 = 8. Tirando 2 kg: 2x = 6. Dividindo por 2: x = 3.',
  });
}
palco.painel('balanca').append(botoes(), avisos[0]);
palco.rodape('balanca').append(secao('Prever e observar', false, poeBalanca.caixa), el('p', { class: 'explicacao' }, 'Para pôr peças em um prato, arraste a caixa ou o peso solto. Para manter o equilíbrio, faça o mesmo nos dois lados.'));

/* ---------- Máquina ---------- */
function mudarMaquina(novo: Partial<Maquina>) {
  maquina = { ...maquina, ...novo };
  maquina.a = limitar(maquina.a, -5, 6) || 1;
  maquina.b = limitar(maquina.b, -20, 20);
  maquina.c = limitar(maquina.c, -40, 60);
  relogio.pausar();
  relogio.voltar();
  palco.atualizar();
}
function controlesDaMaquina() {
  const a = deslizante('Multiplica por (a)', { min: -5, max: 6 }, String, (v) => mudarMaquina({ a: v || (maquina.a > 0 ? -1 : 1) }));
  const b = deslizante('Depois soma (b)', { min: -20, max: 20 }, String, (v) => mudarMaquina({ b: v }));
  const c = deslizante('Resultado (c)', { min: -40, max: 60 }, String, (v) => mudarMaquina({ c: v }));
  return { caixas: [a.caixa, b.caixa, c.caixa], definir: () => { a.definir(maquina.a); b.definir(maquina.b); c.definir(maquina.c); } };
}
const painelMaquina = controlesDaMaquina();
const poeMaquina = preverObservarExplicar('Ligar a máquina', () => {
  mudarMaquina({ a: 4, b: -6, c: 22 });
  if (semMovimento()) relogio.irPara(6);
  else relogio.tocar();
});
function novaPrevisaoMaquina() {
  poeMaquina.definir({
    pergunta: 'Pensei em um número, multipliquei por 4, tirei 6 e deu 22. Qual era o número?',
    opcoes: ['4', '7', '82'],
    certa: 1,
    explicacao: '4x − 6 = 22. Desfazendo de trás para a frente: 22 + 6 = 28 e 28 ÷ 4 = 7. Conferindo: 4 · 7 − 6 = 22.',
  });
}
palco.painel('maquina').append(...painelMaquina.caixas);
palco.rodape('maquina').append(secao('Prever e observar', false, poeMaquina.caixa), el('p', { class: 'explicacao' }, 'Toque ▶: a ficha vai até o resultado e volta desfazendo as operações.'));

/* ---------- Desafios ---------- */
const naBalanca = (e: Equacao) => () => {
  cenaDoDesafio = 'balanca';
  montar(e);
};
const naMaquina = () => {
  cenaDoDesafio = 'maquina';
  mudarMaquina({ a: 1, b: 0, c: 0 });
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'deixe uma caixa sozinha em um prato, mantendo o equilíbrio: 2x + 5 = 13.', explicacao: 'Tire 5 kg dos dois lados e divida por 2: x = 4.', preparar: naBalanca({ esq: { caixas: 2, pesos: 5 }, dir: { caixas: 0, pesos: 13 }, x: 4 }), conferir: () => resolvida(equacao) },
  { enunciado: 'agora há caixas nos dois lados: 4x + 3 = x + 15. Isole uma caixa.', explicacao: 'Tire 1 caixa e 3 kg dos dois lados: 3x = 12. Divida por 3: x = 4.', preparar: naBalanca({ esq: { caixas: 4, pesos: 3 }, dir: { caixas: 1, pesos: 15 }, x: 4 }), conferir: () => resolvida(equacao) },
  { enunciado: 'monte na máquina: "o dobro de um número, mais 7, é igual a 1".', explicacao: '2x + 7 = 1. A solução é negativa: x = (1 − 7) ÷ 2 = −3.', preparar: naMaquina, conferir: () => maquina.a === 2 && maquina.b === 7 && maquina.c === 1 && resolver(maquina) === -3 },
  { enunciado: 'Lia comprou 3 cadernos iguais e uma caneta de R$ 4,00 e pagou R$ 19,00. Qual equação representa a compra?', opcoes: ['3x + 4 = 19', '3x − 4 = 19', 'x + 3 = 19 + 4'], certa: 0, explicacao: 'x é o preço de um caderno: 3x + 4 = 19, e x = 5.', preparar: naBalanca({ esq: { caixas: 3, pesos: 4 }, dir: { caixas: 0, pesos: 19 }, x: 5 }) },
  { enunciado: 'qual número é solução de 5x − 8 = 27?', opcoes: ['5', '7', '35'], certa: 1, explicacao: '5x = 35, então x = 7. Conferindo: 5 · 7 − 8 = 27.', preparar: naMaquina },
]));
palco.painel('desafio').append(trilha.caixa);
const desafioMaquina = controlesDaMaquina();
const extraBalanca = el('div', { class: 'tela-painel' }, botoes(), avisos[1]);
const extraMaquina = el('div', { class: 'tela-painel' }, ...desafioMaquina.caixas);
palco.rodape('desafio').append(extraBalanca, extraMaquina);

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  const ver = aba === 'desafio' ? new Set(qual === 'maquina' ? ['equacao'] : []) : mostrar;
  pintar(fundo, qual === 'balanca' ? cenaBalanca(equacao, ver, passos, anima.ativo ? { antes, f: anima.f } : undefined) : cenaMaquina(maquina, aba === 'desafio' ? 0 : tempo, ver));
  soltas.forEach((g) => g.setAttribute('display', qual === 'balanca' ? 'inline' : 'none'));
  ficha.setAttribute('display', aba === 'maquina' ? 'inline' : 'none');
  ficha.setAttribute('transform', `translate(${xDaFicha(tempo)} 324)`);
  rotularFicha(`Ficha na esteira, ${tempo <= 3 ? 'indo' : 'voltando'}. Arraste ou use as setas para os lados.`);
  painelMaquina.definir();
  desafioMaquina.definir();
  extraBalanca.hidden = cenaDoDesafio !== 'balanca';
  extraMaquina.hidden = cenaDoDesafio !== 'maquina';
}

novaPrevisaoBalanca();
novaPrevisaoMaquina();
palco.iniciar();
relogio.pausar();
