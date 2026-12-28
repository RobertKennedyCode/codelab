/** Ângulos e triângulos (7º ano): paralelas, condição de existência, soma 180° e rigidez. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { area2, METAS, oitoAngulos, type P, type Par } from './calculos';
import { cenaLados, cenaParalelas, cenaRigidez, cenaSoma, cruzamentos } from './desenho';
import './estilo.css';

type Id = 'paralelas' | 'lados' | 'soma' | 'rigidez' | 'desafio';
type Cena = Exclude<Id, 'desafio' | 'rigidez'>;
const inicial = () => ({
  t: 65, giro: 0, par: '' as Par | '',
  a: 8, b: 5, c: 4,
  v: [{ x: 260, y: 360 }, { x: 680, y: 360 }, { x: 400, y: 120 }] as P[],
  empurrao: 0, diagonal: false,
  cenaDesafio: 'paralelas' as Cena,
});
let e = inicial();
let aba: Id = 'paralelas';

const abas: Aba<Id>[] = [
  { id: 'paralelas', rotulo: 'Paralelas', mostrar: [['medidas', 'Medidas dos ângulos'], ['paralelas', 'São paralelas?']] },
  { id: 'lados', rotulo: '3 lados', relogio: { duracao: 1, porSegundo: 0.4, passo: 0.25 }, mostrar: [['arcos', 'Arcos do compasso'], ['angulos', 'Ângulos'], ['soma', 'Comparar lados'], ['resultado', 'Resultado']] },
  { id: 'soma', rotulo: 'Soma', relogio: { duracao: 1, porSegundo: 0.4, passo: 0.25 }, mostrar: [['medidas', 'Medidas'], ['soma', 'Soma'], ['externo', 'Ângulo externo']] },
  { id: 'rigidez', rotulo: 'Rigidez', mostrar: [['lados', 'Lados'], ['angulos', 'Ângulos']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'angulos-triangulos.html',
  titulo: 'Ângulos e triângulos',
  descricao: 'Retas paralelas, palitos que formam triângulos e armações articuladas',
  roteiro: {
    objetivo: 'Relacionar os ângulos formados por paralelas e uma transversal, decidir quando três medidas formam um triângulo, justificar a soma de 180° e reconhecer a rigidez do triângulo.',
    perguntas: [
      'Quais ângulos continuam iguais quando a transversal gira? E se as retas deixam de ser paralelas?',
      'Que três medidas não formam triângulo? Que regra explica?',
      'Os três cantos de qualquer triângulo, juntos, formam o quê?',
      'Por que telhados, pontes e portões usam peças em triângulo?',
    ],
    atividade: 'Com canudos e linha, cada grupo tenta montar triângulos com medidas sorteadas e anota quais fecham. Depois escreve um passo a passo (fluxograma) para construir um triângulo conhecendo os três lados e troca com outro grupo para testar.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    parar();
    e = inicial();
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** Um ângulo viajando até o outro, ou o quadrado balançando. */
let acao: 'levar' | 'balancar' | null = null;
function parar() { acao = null; anima.parar(); }
const fundo = svg('g');
const cenaAtual = (): Cena | 'rigidez' => (aba === 'desafio' ? e.cenaDesafio : aba);

function animar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}

/* ---------- Arrastáveis ---------- */
function mudarT(t: number) {
  parar();
  e.t = Math.min(140, Math.max(40, Math.round(t / 5) * 5));
  palco.atualizar();
}
const alcaT = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 28 }), svg('circle', { r: 12, fill: '#c92a2a', stroke: '#fff', 'stroke-width': 4 }));
const rotularT = arrastavel(cena, alcaT, {
  rotulo: 'Girar a transversal',
  aoArrastar: (p) => mudarT((Math.atan2(295 - p.y, p.x - 500) * 180) / Math.PI),
  aoMover: (dx, dy) => mudarT(e.t - (dx + dy) * 5),
});

function moverVertice(i: number, x: number, y: number) {
  const grade = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n / 20) * 20));
  const nova = e.v.map((p, j) => (j === i ? { x: grade(x, 200, 800), y: grade(y, 100, 400) } : p));
  // Triângulo achatado demais não vale.
  if (area2(nova) < 8000) return;
  e.v = nova;
  if (aba === 'soma') relogio.voltar();
  palco.atualizar();
}
const vertices = [0, 1, 2].map((i) => {
  const g = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30 }), svg('circle', { r: 11, fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }));
  const rotular = arrastavel(cena, g, {
    rotulo: `Vértice ${'ABC'[i]}`,
    aoArrastar: (p) => moverVertice(i, p.x, p.y),
    aoMover: (dx, dy) => moverVertice(i, e.v[i].x + dx * 20, e.v[i].y + dy * 20),
  });
  return { g, rotular };
});

function empurrar(g: number) {
  parar();
  e.empurrao = Math.min(35, Math.max(-35, Math.round(g)));
  palco.atualizar();
}
const alcaQ = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 34 }), svg('path', { d: 'M-24 0H24M-14-10l-12 10 12 10M14-10l12 10-12 10', fill: 'none', stroke: '#14182b', 'stroke-width': 5 }));
const rotularQ = arrastavel(cena, alcaQ, {
  rotulo: 'Empurrar o quadrado',
  aoArrastar: (p) => empurrar((Math.asin(Math.min(1, Math.max(-1, (p.x - 300) / 220))) * 180) / Math.PI),
  aoMover: (dx) => empurrar(e.empurrao + dx * 5),
});
mundo.append(fundo, alcaT, ...vertices.map((v) => v.g), alcaQ);

/* ---------- Painéis ---------- */
const ctrlT = deslizante('Inclinação da transversal', { min: 40, max: 140, passo: 5 }, (v) => `${v}°`, mudarT);
const ctrlGiro = deslizante('Girar a reta s (0° = paralela a r)', { min: -15, max: 15, passo: 5 }, (v) => `${v}°`, (v) => { parar(); e.giro = v; palco.atualizar(); });
const pares = escolha<Par | ''>('Destacar um par', 'par', [['', 'Nenhum'], ['correspondentes', 'Correspondentes'], ['alternos', 'Alternos internos'], ['colaterais', 'Colaterais internos'], ['opostos', 'Opostos pelo vértice']], (v) => { e.par = v; palco.atualizar(); });
pares.grupo.classList.add('pares');
palco.painel('paralelas').append(ctrlT.caixa, ctrlGiro.caixa, pares.grupo, botao('Levar um ângulo até o outro', () => { parar(); e.par ||= 'correspondentes'; acao = 'levar'; anima.tocar(2600); }));

const ladoDe = (rotulo: string, k: 'a' | 'b' | 'c') => deslizante(rotulo, { min: 2, max: k === 'a' ? 10 : 9 }, (v) => `${v} cm`, (v) => {
  e[k] = v;
  if (aba === 'lados') relogio.voltar();
  palco.atualizar();
});
const lados = [ladoDe('Lado a (base, vermelho)', 'a'), ladoDe('Lado b (azul)', 'b'), ladoDe('Lado c (verde)', 'c')];
palco.painel('lados').append(...lados.map((l) => l.caixa), botao('Montar', animar, 'observar'));
palco.rodape('lados').append(secao('Passo a passo da construção', false, el('ol', { class: 'passos' },
  el('li', {}, 'Some os dois lados menores. A soma passa do maior? Se não, pare: não existe triângulo.'),
  el('li', {}, 'Com a régua, trace o lado a e marque as pontas A e B.'),
  el('li', {}, 'Abra o compasso na medida b e, com a ponta em A, trace um arco.'),
  el('li', {}, 'Abra o compasso na medida c e, com a ponta em B, trace outro arco.'),
  el('li', {}, 'Onde os arcos se cruzam está o vértice C. Ligue C a A e a B.'))));

palco.painel('soma').append(botao('Juntar os cantos', animar, 'observar'), el('p', { class: 'explicacao' }, 'Arraste os vértices A, B e C (ou use as setas) e junte os cantos de novo.'));

const diagonal = el('input', { type: 'checkbox' });
diagonal.addEventListener('change', () => { e.diagonal = diagonal.checked; palco.atualizar(); });
const ctrlEmpurrao = deslizante('Empurrão no canto de cima', { min: -35, max: 35, passo: 5 }, (v) => (v === 0 ? 'sem força' : v > 0 ? 'para a direita' : 'para a esquerda'), empurrar);
palco.painel('rigidez').append(ctrlEmpurrao.caixa, botao('Balançar as armações', () => { parar(); e.empurrao = 0; acao = 'balancar'; anima.tocar(4500, () => { acao = null; }); }), el('label', { class: 'opcao' }, diagonal, el('span', {}, 'Colocar uma barra na diagonal')));

const previsoes = {
  paralelas: { botao: 'Observar', fazer: () => { e.t = 70; e.giro = 0; e.par = 'correspondentes'; palco.atualizar(); }, p: { pergunta: 'r e s são paralelas e o ângulo 2 mede 70°. Quanto mede o ângulo 6, na mesma posição na reta s?', opcoes: ['70°', '110°', '90°'], certa: 0, explicacao: '2 e 6 são correspondentes: como r e s são paralelas, a transversal chega às duas com a mesma inclinação. Ligue “Medidas” e gire a transversal.' } },
  lados: { botao: 'Montar e observar', fazer: () => { e.a = 8; e.b = 3; e.c = 4; animar(); }, p: { pergunta: 'Palitos de 8 cm, 3 cm e 4 cm formam um triângulo?', opcoes: ['Não', 'Sim', 'Só se o de 8 cm ficar na base'], certa: 0, explicacao: '3 + 4 = 7, menor que 8: os dois palitos menores não se alcançam, em qualquer posição. Cada lado precisa ser menor que a soma dos outros dois.' } },
  soma: { botao: 'Juntar e observar', fazer: animar, p: { pergunta: 'Se juntarmos os três cantos do triângulo num mesmo ponto, o que eles formam?', opcoes: ['Meia volta (180°)', 'Uma volta inteira (360°)', 'Um ângulo reto (90°)'], certa: 0, explicacao: 'Encostados, os cantos completam uma linha reta: a soma dos ângulos internos é 180°. Mude os vértices: continua valendo.' } },
  rigidez: { botao: 'Empurrar e observar', fazer: () => { e.diagonal = false; diagonal.checked = false; empurrar(30); }, p: { pergunta: 'As barras giram livres nos pinos. Empurrando o alto do quadrado e do triângulo, qual muda de forma?', opcoes: ['Só o quadrado', 'Só o triângulo', 'Os dois'], certa: 0, explicacao: 'Com quatro lados fixos, os ângulos do quadrado ainda podem mudar. Três lados fixos só permitem um triângulo: ele é rígido. Coloque a diagonal e empurre de novo.' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).prepend(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios ---------- */
const preparar = (cenaDesafio: Cena) => () => {
  const novo = inicial();
  Object.assign(e, { t: novo.t, giro: 0, par: '', a: cenaDesafio === 'lados' ? 9 : 8, b: 3, c: 4, v: novo.v, cenaDesafio });
  relogio.voltar();
  controlesDesafio();
  palco.atualizar();
};
const ajustar = (enunciado: string, c: Cena, conferir: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir, preparar: preparar(c) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar('soma') });
const tD = deslizante('Inclinação da transversal', { min: 40, max: 140, passo: 5 }, (v) => `${v}°`, mudarT);
const ladosD = [ladoDe('Lado a', 'a'), ladoDe('Lado b', 'b'), ladoDe('Lado c', 'c')];
const caixaT = el('div', { class: 'tela-painel' }, tD.caixa);
const caixaL = el('div', { class: 'tela-painel' }, ...ladosD.map((l) => l.caixa));
function controlesDesafio() {
  caixaT.hidden = e.cenaDesafio !== 'paralelas';
  caixaL.hidden = e.cenaDesafio !== 'lados';
}
const trilha = trilhaDeDesafios(misturar([
  ajustar('gire a transversal até o ângulo 5 medir 130°.', 'paralelas', () => METAS.angulo5(e.t), '5 e 6 formam meia volta: se 5 = 130°, então 6 = 50°. E o 2, correspondente do 6, também mede 50°.'),
  ajustar('com a base de 9 cm, escolha b e c para os palitos só se encostarem, deitados.', 'lados', () => METAS.deitado(e.a, e.b, e.c), 'Quando b + c = a, os palitos se encontram sobre a base: ainda não é triângulo.'),
  ajustar('monte um triângulo equilátero de 6 cm de lado.', 'lados', () => METAS.equilatero(e.a, e.b, e.c), 'Três lados iguais dão três ângulos iguais: 180° ÷ 3 = 60°.'),
  ajustar('arraste os vértices até formar um triângulo com um ângulo de 90°.', 'soma', () => METAS.retangulo(e.v), 'Com um ângulo reto, os outros dois somam 90°.'),
  ajustar('forme um triângulo com um ângulo maior que 100°.', 'soma', () => METAS.obtuso(e.v), 'Só cabe um ângulo obtuso: os outros dois dividem o que falta para 180°.'),
  perguntar('um triângulo tem ângulos de 50° e 60°. Quanto mede o terceiro?', ['70°', '110°', '80°'], '180 − 50 − 60 = 70.'),
  perguntar('qual destas medidas forma um triângulo?', ['5 cm, 6 cm e 10 cm', '2 cm, 3 cm e 6 cm', '4 cm, 4 cm e 9 cm'], '5 + 6 = 11 é maior que 10. Nas outras, a soma dos menores não passa do maior.'),
]));
palco.painel('desafio').append(trilha.caixa, caixaT, caixaL);
controlesDesafio();

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  const empurraoAgora = acao === 'balancar' ? 32 * Math.sin(anima.f * 8 * Math.PI) * (1 - anima.f) : e.empurrao;
  const qual = cenaAtual();
  const desafio = atual === 'desafio';
  const ver = desafio ? new Set<string>() : mostrar;
  if (qual === 'paralelas') pintar(fundo, cenaParalelas(e.t, e.giro, e.par || null, ver, acao === 'levar' ? suave(anima.f) : undefined));
  else if (qual === 'lados') pintar(fundo, cenaLados(e.a, e.b, e.c, desafio ? 1 : tempo, ver));
  else if (qual === 'soma') pintar(fundo, cenaSoma(e.v, desafio ? 0 : tempo, ver));
  else pintar(fundo, cenaRigidez(empurraoAgora, e.diagonal, ver));
  alcaT.setAttribute('display', qual === 'paralelas' ? 'inline' : 'none');
  const [topo] = cruzamentos(e.t, e.giro);
  const rad = (e.t * Math.PI) / 180;
  alcaT.setAttribute('transform', `translate(${topo.x + Math.cos(rad) * 130} ${topo.y - Math.sin(rad) * 130})`);
  rotularT(`Girar a transversal: ${e.t} graus; o ângulo 2 mede ${oitoAngulos(e.t)[1]}. Arraste ou use as setas.`);
  vertices.forEach(({ g, rotular }, i) => {
    g.setAttribute('display', qual === 'soma' ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${e.v[i].x} ${e.v[i].y})`);
    rotular(`Vértice ${'ABC'[i]} do triângulo. Arraste ou use as setas.`);
  });
  alcaQ.setAttribute('display', qual === 'rigidez' ? 'inline' : 'none');
  const g = ((e.diagonal ? 0 : empurraoAgora) * Math.PI) / 180;
  alcaQ.setAttribute('transform', `translate(${300 + 220 * Math.sin(g)} ${470 - 220 * Math.cos(g)})`);
  rotularQ(`Empurrar o quadrado: inclinação de ${e.diagonal ? 0 : e.empurrao} graus. Arraste ou use as setas.`);
  ctrlT.definir(e.t);
  tD.definir(e.t);
  ctrlGiro.definir(e.giro);
  pares.marcar(e.par);
  lados.forEach((l, i) => l.definir([e.a, e.b, e.c][i]));
  ladosD.forEach((l, i) => l.definir([e.a, e.b, e.c][i]));
  ctrlEmpurrao.definir(e.empurrao);
  diagonal.checked = e.diagonal;
}

novaPrevisao();
palco.iniciar();
