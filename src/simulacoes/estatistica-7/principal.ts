/** Média e gráficos de setores (7º ano): nivelar, equilibrar, montar setores e sortear amostras. */
import { animador } from '../../base/animar';
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { amostra, media, METAS, populacao, tombo, TOTAL } from './calculos';
import { cenaAmostra, cenaEquilibrio, cenaNivelar, cenaSetores, COL, ESPORTES, naReta, NOMES, RETA } from './desenho';
import './estilo.css';

type Id = 'nivelar' | 'equilibrio' | 'setores' | 'amostra' | 'desafio';
type Cena = 'nivelar' | 'setores';
const inicial = () => ({
  v: [7, 3, 9, 2, 4], apoio: 3, votos: [12, 9, 6, 3],
  n: 20, semente: 0, noPonto: false, escolhidos: [] as number[], historico: [] as number[],
  cenaDesafio: 'nivelar' as Cena,
});
let e = inicial();
let aba: Id = 'nivelar';
const pop = populacao();

const abas: Aba<Id>[] = [
  { id: 'nivelar', rotulo: 'Nivelar', relogio: { duracao: 1, porSegundo: 0.16, passo: 0.125 }, mostrar: [['valores', 'Valores'], ['linha', 'Linha da média'], ['conta', 'Conta']] },
  { id: 'equilibrio', rotulo: 'Balança', mostrar: [['media', 'Média'], ['amplitude', 'Amplitude']] },
  { id: 'setores', rotulo: 'Setores', mostrar: [['porcento', 'Porcentagens'], ['graus', 'Ângulos'], ['barras', 'Gráfico de barras']] },
  { id: 'amostra', rotulo: 'Amostra', relogio: { duracao: 1, porSegundo: 0.5, passo: 0.25 }, mostrar: [['censo', 'Censo (perguntar a todos)']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'estatistica-7.html',
  titulo: 'Média e gráficos de setores',
  descricao: 'Pilhas de livros, balança de pontos, gráfico de setores e uma escola para pesquisar',
  roteiro: {
    objetivo: 'Entender a média como divisão igual e ponto de equilíbrio, relacioná-la com a amplitude, montar gráficos de setores e planejar pesquisas censitárias e por amostra.',
    perguntas: [
      'A média precisa ser um dos valores da turma?',
      'Duas turmas com a mesma média podem ser muito diferentes? Como a amplitude ajuda?',
      'Que ângulo do círculo corresponde a 25% dos votos?',
      'Por que perguntar só no ponto de ônibus dá um resultado enganoso?',
    ],
    atividade: 'A turma escolhe uma pergunta de pesquisa, decide se fará censo ou amostra e como sorteará as pessoas, coleta os dados e apresenta um gráfico de setores com um parágrafo de conclusão.',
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
    noPonto.checked = false;
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** Votação chegando ou tábua mudando de inclinação. */
let acao: 'votar' | 'tombo' | null = null;
let cedulas: number[] = [];
let tomboAntes = 0;
function parar() {
  if (acao === 'votar') e.votos = apurar(cedulas.length);
  acao = null;
  anima.parar();
}
const apurar = (n: number) => ESPORTES.map((_, i) => cedulas.slice(0, n).filter((v) => v === i).length);
function inclinar(mudar: () => void) { const de = tombo(e.v, e.apoio); mudar(); tomboAntes = de; acao = 'tombo'; anima.tocar(900, () => { acao = null; }); }
/** Trinta estudantes votam, um por vez, e o círculo se redivide. */
function votar() {
  parar();
  const pesos = ESPORTES.map(() => 0.5 + Math.random());
  const total = pesos.reduce((a, b) => a + b, 0);
  cedulas = Array.from({ length: 30 }, () => { let r = Math.random() * total; const i = pesos.findIndex((p) => (r -= p) < 0); return Math.max(0, i); });
  acao = 'votar';
  anima.tocar(9000, () => { e.votos = apurar(30); acao = null; });
}
const fundo = svg('g');
const cenaAtual = () => (aba === 'desafio' ? e.cenaDesafio : aba);

function animar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}
function mudarValor(i: number, valor: number) {
  parar();
  e.v = e.v.map((x, j) => (j === i ? Math.min(10, Math.max(0, Math.round(valor))) : x));
  if (aba === 'nivelar') relogio.voltar();
  palco.atualizar();
}
function mudarApoio(x: number) {
  parar();
  inclinar(() => { e.apoio = Math.min(10, Math.max(0, Math.round(x * 5) / 5)); });
}

/* ---------- Arrastáveis ---------- */
const alca = () => svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30 }), svg('circle', { r: 12, fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M0-8v16m-5-11l5-6 5 6m-10 6l5 6 5-6', fill: 'none', stroke: '#14182b', 'stroke-width': 2 }));
const alcas = NOMES.map((nome, i) => {
  const g = alca();
  const rotular = arrastavel(cena, g, {
    rotulo: `Livros de ${nome}`,
    aoArrastar: (p) => mudarValor(i, (COL.chao - p.y) / COL.u),
    aoMover: (dx, dy) => mudarValor(i, e.v[i] + dx - dy),
  });
  return { g, rotular };
});
const apoio = svg('g', { class: 'alca' }, svg('rect', { class: 'area', x: -40, y: -30, width: 80, height: 60 }), svg('path', { d: 'M-26 0H26M-14-12l-14 12 14 12M14-12l14 12-14 12', fill: 'none', stroke: '#fff', 'stroke-width': 5 }));
const rotularApoio = arrastavel(cena, apoio, {
  rotulo: 'Apoio da balança',
  aoArrastar: (p) => mudarApoio((p.x - RETA.x0) / RETA.u),
  aoMover: (dx) => mudarApoio(e.apoio + dx / 5),
});
mundo.append(fundo, ...alcas.map((a) => a.g), apoio);

/* ---------- Painéis ---------- */
palco.painel('nivelar').append(el('p', { class: 'explicacao' }, 'Arraste o alto de cada pilha (ou use as setas). Depois reparta os livros para todos ficarem iguais.'), botao('Repartir igualmente', animar, 'observar'));

const valores = () => NOMES.map((nome, i) => deslizante(nome, { min: 0, max: 10 }, (v) => `${v}`, (v) => mudarValor(i, v)));
const pontos = valores();
const ctrlApoio = deslizante('Posição do apoio', { min: 0, max: 10, passo: 0.2 }, (v) => String(v).replace('.', ','), mudarApoio);
palco.painel('equilibrio').append(ctrlApoio.caixa);
palco.rodape('equilibrio').append(secao('Mudar os pontos', false, el('div', { class: 'tela-painel' }, ...pontos.map((p) => p.caixa))));

const controlesVotos = () => ESPORTES.map((nome, i) => deslizante(nome, { min: 0, max: 20 }, (v) => `${v} votos`, (v) => {
  parar();
  e.votos = e.votos.map((x, j) => (j === i ? v : x));
  palco.atualizar();
}));
const votos = controlesVotos();
palco.painel('setores').append(botao('Fazer a votação', votar), ...votos.map((v) => v.caixa));

const ctrlN = deslizante('Tamanho da amostra', { min: 10, max: TOTAL, passo: 10 }, (v) => (v === TOTAL ? 'todos (censo)' : `${v} estudantes`), (v) => { e.n = v; e.escolhidos = []; e.historico = []; relogio.voltar(); palco.atualizar(); });
const noPonto = el('input', { type: 'checkbox' });
noPonto.addEventListener('change', () => { e.noPonto = noPonto.checked; e.escolhidos = []; e.historico = []; relogio.voltar(); palco.atualizar(); });
function sortear() {
  e.escolhidos = amostra(e.n, ++e.semente, e.noPonto);
  e.historico = [...e.historico, (e.escolhidos.filter((i) => pop[i]).length / e.escolhidos.length) * 100].slice(-20);
  animar();
}
palco.painel('amostra').append(ctrlN.caixa, el('label', { class: 'opcao' }, noPonto, el('span', {}, 'Entrevistar só no ponto de ônibus (até 60)')), botao('Sortear amostra', sortear, 'observar'));

const previsoes = {
  nivelar: { botao: 'Repartir e observar', fazer: () => { e.v = [7, 3, 9, 2, 4]; animar(); }, p: { pergunta: 'Ana leu 7 livros, Bia 3, Caio 9, Davi 2 e Edu 4. Repartindo igualmente, com quantos fica cada um?', opcoes: ['5', '4', '7'], certa: 0, explicacao: 'São 7 + 3 + 9 + 2 + 4 = 25 livros para 5 pessoas: 25 ÷ 5 = 5. Esse é o valor médio. O do meio da lista (4) é outra medida.' } },
  equilibrio: { botao: 'Apoiar e observar', fazer: () => { e.v = [2, 3, 4, 7, 9]; mudarApoio(5); }, p: { pergunta: 'Pontos em 2, 3, 4, 7 e 9. Onde colocar o apoio para a tábua equilibrar?', opcoes: ['No 5', 'No 4', 'No meio da tábua, quaisquer que sejam os pontos'], certa: 0, explicacao: 'A tábua equilibra na média: 25 ÷ 5 = 5. As distâncias à esquerda (3 + 2 + 1 = 6) se igualam às da direita (2 + 4 = 6).' } },
  setores: { botao: 'Observar', fazer: () => { parar(); e.votos = [10, 5, 3, 2]; palco.atualizar(); }, p: { pergunta: 'De 20 estudantes, 5 preferem vôlei. Que ângulo terá o setor do vôlei?', opcoes: ['90°', '5°', '25°'], certa: 0, explicacao: '5 de 20 é um quarto, ou 25%. Um quarto da volta de 360° é 90°.' } },
  amostra: { botao: 'Sortear e observar', fazer: () => { e.n = 60; e.noPonto = true; noPonto.checked = true; e.historico = []; sortear(); }, p: { pergunta: 'Para saber quantos estudantes vão de ônibus, alguém entrevista só quem está no ponto de ônibus. O resultado tende a ficar…', opcoes: ['acima do verdadeiro', 'igual ao verdadeiro', 'abaixo do verdadeiro'], certa: 0, explicacao: 'No ponto há muito mais usuários de ônibus que na escola toda. A amostra fica viciada, mesmo sendo grande. Ligue “Censo” e compare; depois desmarque o ponto e sorteie de novo.' } },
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
const valoresD = valores();
const votosD = controlesVotos();
const caixaV = el('div', { class: 'tela-painel' }, ...valoresD.map((c) => c.caixa));
const caixaS = el('div', { class: 'tela-painel' }, ...votosD.map((c) => c.caixa));
function controlesDesafio() {
  caixaV.hidden = e.cenaDesafio !== 'nivelar';
  caixaS.hidden = e.cenaDesafio !== 'setores';
}
const preparar = (cenaDesafio: Cena) => () => {
  Object.assign(e, { v: [7, 3, 9, 2, 4], votos: [12, 9, 6, 3], cenaDesafio });
  relogio.voltar();
  controlesDesafio();
  palco.atualizar();
};
const ajustar = (enunciado: string, c: Cena, conferir: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir, preparar: preparar(c) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar('nivelar') });
const trilha = trilhaDeDesafios(misturar([
  ajustar('mude as pilhas para a média ficar em 6.', 'nivelar', () => METAS.media6(e.v), 'Com 5 pessoas, média 6 pede um total de 5 × 6 = 30 livros.'),
  ajustar('faça a média ser 5 e a amplitude ser 8.', 'nivelar', () => METAS.media5amplitude8(e.v), 'O total deve ser 25 e a diferença entre a maior e a menor pilha, 8. Exemplo: 1, 9, 5, 5, 5.'),
  ajustar('faça o setor do futebol medir exatamente 90°.', 'setores', () => METAS.noventa(e.votos), '90° é um quarto do círculo: o futebol precisa ter 1/4 de todos os votos.'),
  ajustar('faça o vôlei ocupar metade do círculo.', 'setores', () => METAS.metade(e.votos), 'Metade do círculo, 180°: o vôlei tem tantos votos quanto os outros três juntos.'),
  perguntar('as notas 4, 6, 8 e 10 têm média…', ['7', '8', '6'], '(4 + 6 + 8 + 10) ÷ 4 = 28 ÷ 4 = 7.'),
  perguntar('duas cidades têm média de 25 °C. Numa a amplitude é 2 °C, na outra 20 °C. O que isso indica?', ['Na segunda a temperatura varia muito mais', 'A segunda é sempre mais quente', 'As duas têm o mesmo clima'], 'A amplitude mostra o quanto os valores se espalham; a média sozinha não conta isso.'),
  perguntar('qual é a melhor forma de escolher uma amostra da escola?', ['Sortear estudantes de todas as turmas', 'Perguntar aos amigos', 'Perguntar só ao 7º ano'], 'No sorteio entre todas as turmas, cada estudante tem chance de participar.'),
]));
palco.painel('desafio').append(trilha.caixa, caixaV, caixaS);
controlesDesafio();

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  if (acao === 'votar') e.votos = apurar(Math.floor(anima.f * 30));
  const qual = cenaAtual();
  const ver = atual === 'desafio' ? new Set(qual === 'nivelar' ? ['valores'] : []) : mostrar;
  pintar(fundo,
    qual === 'nivelar' ? cenaNivelar(e.v, atual === 'desafio' ? 0 : tempo, ver)
    : qual === 'equilibrio' ? cenaEquilibrio(e.v, e.apoio, ver, acao === 'tombo' ? { de: tomboAntes, f: anima.f } : undefined)
    : qual === 'setores' ? cenaSetores(e.votos, ver)
    : cenaAmostra(pop, e.escolhidos, tempo, e.historico, ver));
  alcas.forEach(({ g, rotular }, i) => {
    // A alça acompanha o alto da pilha, mesmo durante a repartição.
    const alto = e.v[i] + (media(e.v) - e.v[i]) * (atual === 'desafio' ? 0 : tempo);
    g.setAttribute('display', qual === 'nivelar' && !(tempo > 0 && tempo < 1 && atual !== 'desafio') ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${COL.x0 + i * COL.passo + 46} ${COL.chao - alto * COL.u})`);
    rotular(`Livros de ${NOMES[i]}: ${e.v[i]}. Arraste ou use as setas.`);
  });
  apoio.setAttribute('display', qual === 'equilibrio' ? 'inline' : 'none');
  apoio.setAttribute('transform', `translate(${naReta(e.apoio)} ${RETA.y + 98})`);
  rotularApoio(`Apoio da balança no número ${String(e.apoio).replace('.', ',')}. Arraste ou use as setas.`);
  for (const g of [pontos, valoresD]) g.forEach((c, i) => c.definir(e.v[i]));
  for (const g of [votos, votosD]) g.forEach((c, i) => c.definir(e.votos[i]));
  ctrlApoio.definir(e.apoio);
  ctrlN.definir(e.n);
}

novaPrevisao();
palco.iniciar();
relogio.pausar();
