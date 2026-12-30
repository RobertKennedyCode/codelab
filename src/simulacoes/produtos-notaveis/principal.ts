/** Produtos notáveis (9º ano): áreas, peças de álgebra e equações do 2º grau por fatoração. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, num, pintar, previsao } from '../mat9/comum';
import { acertouRaizes, deRaizes, EQUACOES, expandir, fatorLinear } from './calculos';
import { cenaDiferenca, cenaEquacao, cenaPecas, cenaSoma, EIXO, quadro } from './desenho';

type Id = 'soma' | 'diferenca' | 'fatorar' | 'equacao' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicio = () => ({ a: 5, b: 2, c: 7, d: 3, m: 1, n: 1, alvo: expandir(2, 3), eq: 0, r: 0, t: 0, x: 0, aviso: '' });
let s = inicio();
let aba: Id = 'soma';
let cenaDesafio: Cena = 'soma';

const abas: Aba<Id>[] = [
  { id: 'soma', rotulo: '(a + b)²', mostrar: [['medidas', 'Medidas'], ['areas', 'Áreas'], ['formula', 'Fórmula']] },
  { id: 'diferenca', rotulo: 'a² − b²', relogio: { duracao: 1, porSegundo: 0.4, passo: 0.25 }, mostrar: [['medidas', 'Medidas'], ['areas', 'Áreas'], ['formula', 'Fórmula']] },
  { id: 'fatorar', rotulo: 'Fatorar', mostrar: [['lados', 'Lados'], ['contagem', 'Contagem'], ['formula', 'Fórmula']] },
  { id: 'equacao', rotulo: 'Equação', mostrar: [['grafico', 'Gráfico'], ['raizes', 'Raízes']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'produtos-notaveis.html',
  titulo: 'Produtos notáveis',
  descricao: 'Quadrados e retângulos que mostram produtos notáveis e a fatoração',
  roteiro: {
    objetivo: 'Relacionar produtos notáveis e fatoração a áreas e resolver equações do 2º grau usando a propriedade do produto nulo.',
    perguntas: [
      'Por que (a + b)² não é a² + b²? Onde estão os dois retângulos que faltam?',
      'Depois do recorte, quais são os lados do retângulo de área a² − b²?',
      'Para fatorar x² + 7x + 12, que dois números procuramos?',
      'Se o produto de dois números é zero, o que se pode afirmar sobre eles?',
    ],
    atividade: 'Cada grupo recorta peças de cartolina (um quadrado x², tiras x e quadradinhos 1), monta retângulos para três trinômios diferentes e registra a forma fatorada. Depois calcula 49 × 51 de cabeça usando a diferença de quadrados.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const cenaG = svg('g');
/** Move a divisão sem mudar o lado do quadrado grande. */
function dividir(a: number) {
  const total = s.a + s.b;
  s.a = limitar(Math.round(a), Math.max(1, total - 6), Math.min(6, total - 1));
  s.b = total - s.a;
  palco.atualizar();
}
const canto = alca(cena, 'Divisão entre a e b', (p) => dividir((p.x - quadro(s.a, s.b).x) / quadro(s.a, s.b).u), (dx, dy) => dividir(s.a + dx + dy));
const marca = alca(cena, 'Valor de x', (p) => mudarX((p.x - 500) / 42), (dx, dy) => mudarX(s.x + dx - dy), '#b197fc');
const mudarX = (v: number) => { s.x = limitar(Math.round(v), -6, 6); palco.atualizar(); };
mundo.append(cenaG, canto.g, marca.g);
const ligarMostrar = () => document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && c.click());

/* ---------- Soma ---------- */
const ctrlA = deslizante('a', { min: 1, max: 6 }, String, (v) => { s.a = v; palco.atualizar(); });
const ctrlB = deslizante('b', { min: 1, max: 6 }, String, (v) => { s.b = v; palco.atualizar(); });
const p1 = previsao({
  pergunta: '(3 + 2)² é igual a 3² + 2²?',
  opcoes: ['Sim, o quadrado se distribui', 'Não, fica maior que 3² + 2²', 'Não, fica menor que 3² + 2²'],
  certa: 1,
  explicacao: '(3 + 2)² = 25, mas 3² + 2² = 13. Faltam os dois retângulos 3 × 2: (a + b)² = a² + 2ab + b².',
}, () => { s.a = 3; s.b = 2; ligarMostrar(); palco.atualizar(); });
palco.painel('soma').append(ctrlA.caixa, ctrlB.caixa);
palco.rodape('soma').append(p1.secao);

/* ---------- Diferença ---------- */
const ctrlC = deslizante('a (quadrado grande)', { min: 4, max: 9 }, String, (v) => { s.c = v; s.d = Math.min(s.d, v - 1); relogio.voltar(); });
const ctrlD = deslizante('b (quadrado retirado)', { min: 1, max: 6 }, String, (v) => { s.d = Math.min(v, s.c - 1); relogio.voltar(); });
const recortar = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
};
const p2 = previsao({
  pergunta: 'De um quadrado de lado 7 tiramos um quadrado de lado 3. O que sobra cabe em qual retângulo?',
  opcoes: ['4 × 4', '10 × 4', '7 × 4'],
  certa: 1,
  explicacao: 'Cortando a tira de baixo e encostando ao lado, os lados ficam 7 + 3 = 10 e 7 − 3 = 4. A área 40 = 49 − 9.',
}, () => { s.c = 7; s.d = 3; ligarMostrar(); recortar(); }, 'Recortar e observar');
palco.painel('diferenca').append(ctrlC.caixa, ctrlD.caixa, botao('Recortar e encaixar', recortar, 'observar'));
palco.rodape('diferenca').append(p2.secao);

/* ---------- Fatorar ---------- */
const ctrlM = deslizante('Tiras de um lado (m)', { min: 0, max: 6 }, String, (v) => { s.m = v; palco.atualizar(); });
const ctrlN = deslizante('Tiras do outro (n)', { min: 0, max: 6 }, String, (v) => { s.n = v; palco.atualizar(); });
const ALVOS: Array<[number, number]> = [[2, 3], [1, 4], [3, 3], [2, 6], [4, 5], [1, 1], [3, 4]];
let alvoAtual = 0;
const p3 = previsao({
  pergunta: 'Para montar um retângulo com x² + 7x + 12, como repartir as 7 tiras?',
  opcoes: ['6 e 1', '3 e 4', '5 e 2'],
  certa: 1,
  explicacao: 'O canto precisa de m × n quadradinhos. Com 3 e 4: soma 7 e produto 12. Então x² + 7x + 12 = (x + 3)(x + 4).',
}, () => { s.alvo = expandir(3, 4); s.m = 3; s.n = 4; ligarMostrar(); palco.atualizar(); });
palco.painel('fatorar').append(ctrlM.caixa, ctrlN.caixa, botao('Outro trinômio', () => { alvoAtual = (alvoAtual + 1) % ALVOS.length; s.alvo = expandir(...ALVOS[alvoAtual]); s.m = s.n = 0; palco.atualizar(); }, 'opcional'));
palco.rodape('fatorar').append(p3.secao);

/* ---------- Equação ---------- */
const ctrlX = deslizante('Testar o valor x', { min: -6, max: 6 }, (v) => num(v), mudarX);
const ctrlR = deslizante('1º fator: raiz', { min: -6, max: 6 }, (v) => fatorLinear(v), (v) => { s.r = v; s.aviso = ''; palco.atualizar(); });
const ctrlT = deslizante('2º fator: raiz', { min: -6, max: 6 }, (v) => fatorLinear(v), (v) => { s.t = v; s.aviso = ''; palco.atualizar(); });
const retorno = el('p', { class: 'explicacao', role: 'status' });
const conferirRaizes = () => {
  const par = EQUACOES[s.eq];
  const { b, c } = deRaizes(...par);
  const tentativa = deRaizes(s.r, s.t);
  s.aviso = acertouRaizes(par, s.r, s.t) ? `Certo! As soluções são x = ${num(s.r)} e x = ${num(s.t)}.`
    : tentativa.b !== b && tentativa.c !== c ? 'Ainda não: nem a soma nem o produto das raízes batem.'
    : tentativa.b !== b ? 'O produto bate, mas a soma das raízes não.' : 'A soma bate, mas o produto não.';
  palco.atualizar();
};
const p4 = previsao({
  pergunta: 'Quantos valores de x resolvem (x − 2)(x + 5) = 0?',
  opcoes: ['Um: x = 2', 'Dois: x = 2 e x = −5', 'Dois: x = −2 e x = 5'],
  certa: 1,
  explicacao: 'O produto é zero quando x − 2 = 0 (x = 2) ou quando x + 5 = 0 (x = −5).',
}, () => { s.eq = EQUACOES.length - 1; s.r = 2; s.t = -5; s.x = 2; ligarMostrar(); palco.atualizar(); });
palco.painel('equacao').append(ctrlR.caixa, ctrlT.caixa, ctrlX.caixa, botao('Conferir fatoração', conferirRaizes, 'observar'), retorno, botao('Outra equação', () => { s.eq = (s.eq + 1) % EQUACOES.length; s.r = s.t = s.x = 0; s.aviso = ''; palco.atualizar(); }, 'opcional'));
palco.rodape('equacao').append(p4.secao);
const previsoes = [p1, p2, p3, p4];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; relogio.voltar(); preparar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'faça um quadrado (a + b)² com área 64 em que a seja o triplo de b.', explicacao: 'a + b = 8 e a = 3b dão a = 6 e b = 2: 36 + 2·12 + 4 = 64.', conferir: () => s.a === 6 && s.b === 2, preparar: em('soma', () => { s.a = 3; s.b = 3; }) },
  { enunciado: 'monte o retângulo de x² + 8x + 12.', explicacao: 'Soma 8 e produto 12: 2 e 6. (x + 2)(x + 6).', conferir: () => s.m + s.n === 8 && s.m * s.n === 12, preparar: em('fatorar', () => { s.alvo = expandir(2, 6); s.m = s.n = 0; }) },
  { enunciado: 'escolha as duas raízes de x² − x − 6 = 0.', explicacao: '(x − 3)(x + 2) = 0: soma das raízes 1, produto −6.', conferir: () => acertouRaizes([3, -2], s.r, s.t), preparar: em('equacao', () => { s.eq = 1; s.r = s.t = s.x = 0; }) },
  { enunciado: 'quanto é 101² − 99²?', opcoes: ['4', '400', '200'], certa: 1, explicacao: '(101 + 99)(101 − 99) = 200 × 2 = 400.', preparar: em('diferenca', () => {}) },
  { enunciado: 'qual é a forma fatorada de x² − 25?', opcoes: ['(x − 5)²', '(x + 5)(x − 5)', '(x − 25)(x + 1)'], certa: 1, explicacao: 'É uma diferença de quadrados: x² − 5².', preparar: em('diferenca', () => {}) },
  { enunciado: 'desenvolva (x − 4)².', opcoes: ['x² − 16', 'x² − 8x + 16', 'x² − 8x − 16'], certa: 1, explicacao: '(x − 4)² = x² − 2·4·x + 4².', preparar: em('soma', () => {}) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const CONTROLES: Record<Cena, HTMLElement[]> = { soma: [ctrlA.caixa, ctrlB.caixa], diferenca: [], fatorar: [ctrlM.caixa, ctrlN.caixa], equacao: [ctrlR.caixa, ctrlT.caixa, ctrlX.caixa] };
const casas = new Map(Object.values(CONTROLES).flat().map((c) => [c, { pai: c.parentNode!, antes: c.nextSibling }]));
function posicionar() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casas].reverse()) if (!querem.includes(c) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const tela: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>(tela === 'soma' ? ['medidas'] : []) : mostrar;
  const [p, q] = EQUACOES[s.eq];
  const { b, c } = deRaizes(p, q);
  pintar(cenaG, tela === 'soma' ? cenaSoma(s.a, s.b, ver)
    : tela === 'diferenca' ? cenaDiferenca(s.c, s.d, atual === 'desafio' ? 0 : tempo, ver)
    : tela === 'fatorar' ? cenaPecas(s.m, s.n, s.alvo, ver)
    : cenaEquacao(p, q, b, c, s.x, s.r, s.t, ver));
  canto.visivel(tela === 'soma');
  const lugar = quadro(s.a, s.b);
  canto.em(lugar.x + s.a * lugar.u, lugar.y + s.a * lugar.u, `Divisão: a igual a ${s.a}, b igual a ${s.b}`);
  marca.visivel(tela === 'equacao');
  marca.em(EIXO.x(s.x), EIXO.y, `Valor de x: ${num(s.x)}`);
  posicionar();
  ctrlA.definir(s.a);
  ctrlB.definir(s.b);
  ctrlC.definir(s.c);
  ctrlD.definir(s.d);
  ctrlM.definir(s.m);
  ctrlN.definir(s.n);
  ctrlR.definir(s.r);
  ctrlT.definir(s.t);
  ctrlX.definir(s.x);
  if (retorno.textContent !== s.aviso) retorno.textContent = s.aviso;
}

palco.iniciar();
relogio.pausar();
