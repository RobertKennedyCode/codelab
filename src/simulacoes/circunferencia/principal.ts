/** Circunferência e pi (7º ano): compasso, roda que rola e medidas de objetos. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { distancia, limitarRaio, medir, METAS, naCircunferencia, num, OBJETOS } from './calculos';
import { C, cenaCompasso, cenaMedir, cenaRolar, cenaRosacea, CM } from './desenho';
import './estilo.css';

type Id = 'compasso' | 'rolar' | 'medir' | 'desafio';
type Linha = ReturnType<typeof medir> & { nome: string };
const inicial = () => ({ r: 3, d: 3, objeto: 0, linhas: [] as Linha[], ponto: false });
let e = inicial();
let aba: Id = 'compasso';

const abas: Aba<Id>[] = [
  { id: 'compasso', rotulo: 'Compasso', relogio: { duracao: 360, porSegundo: 90, passo: 30 }, mostrar: [['raio', 'Raio'], ['diametro', 'Diâmetro'], ['pontos', 'Pontos e distâncias'], ['comprimento', 'Comprimento']] },
  { id: 'rolar', rotulo: 'Rolar', relogio: { duracao: 1, porSegundo: 0.2, passo: 0.125 }, mostrar: [['diametros', 'Diâmetros no chão'], ['medida', 'Medida']] },
  { id: 'medir', rotulo: 'Medir', relogio: { duracao: 1, porSegundo: 0.3, passo: 0.25 }, mostrar: [['razao', 'Razão C ÷ d'], ['media', 'Média das razões']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['raio', 'Raio'], ['diametro', 'Diâmetro']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'circunferencia.html',
  titulo: 'Circunferência e pi',
  descricao: 'Compasso, roda sobre uma régua e objetos redondos',
  roteiro: {
    objetivo: 'Construir circunferências com o compasso, entendê-las como os pontos à mesma distância do centro e perceber que o comprimento dividido pelo diâmetro dá sempre o mesmo número, pi.',
    perguntas: [
      'O que todos os pontos de uma circunferência têm em comum?',
      'Quantos diâmetros cabem em uma volta da roda? Muda se a roda for maior?',
      'Por que as medidas feitas com barbante não dão exatamente o mesmo número?',
      'Uma roda de 60 cm de diâmetro dá 100 voltas. Quanto a bicicleta andou?',
    ],
    atividade: 'Cada grupo traz objetos redondos, mede o contorno com barbante e o diâmetro com régua, calcula C ÷ d e monta um cartaz comparando com os valores da turma.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    limparRosacea();
    aba = nova;
    e.ponto = false;
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    limparRosacea();
    e = inicial();
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** A rosácea fica na folha até a próxima mudança. */
let rosacea = false;
function limparRosacea() { rosacea = false; anima.parar(); }
const fundo = svg('g');

/** Toca a animação; quem pede menos movimento vê direto o resultado. */
function animar() {
  limparRosacea();
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}
function mudarRaio(r: number) {
  limparRosacea();
  e.r = limitarRaio(r);
  if (aba === 'compasso') relogio.voltar();
  palco.atualizar();
}

/* ---------- Alça do lápis: arrastar muda o raio ---------- */
const alca = svg('g', { class: 'alca' }, svg('circle', { class: 'area', r: 30 }), svg('circle', { r: 11, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }));
const rotular = arrastavel(cena, alca, {
  rotulo: 'Abertura do compasso',
  aoArrastar: (p) => mudarRaio(distancia(p.x, p.y, C.x, C.y) / CM),
  aoMover: (dx, dy) => mudarRaio(e.r + (dx - dy) / 2),
});
mundo.append(fundo, alca);

/* ---------- Painéis ---------- */
const ctrlR = deslizante('Raio (abertura do compasso)', { min: 1, max: 5, passo: 0.5 }, (v) => `${num(v)} cm`, mudarRaio);
palco.painel('compasso').append(ctrlR.caixa, botao('Traçar', animar, 'observar'), botao('Desenhar uma rosácea', () => { relogio.voltar(); rosacea = true; anima.tocar(11_000); }));

const ctrlD = deslizante('Diâmetro da roda', { min: 1, max: 4, passo: 0.5 }, (v) => `${num(v)} cm`, (v) => { e.d = v; relogio.voltar(); palco.atualizar(); });
palco.painel('rolar').append(ctrlD.caixa, botao('Rolar uma volta', animar, 'observar'));

const objetos = escolha<string>('Objeto', 'objeto', OBJETOS.map((o, i) => [String(i), o.nome]), (v) => { e.objeto = Number(v); relogio.voltar(); palco.atualizar(); });
objetos.grupo.classList.add('objetos');
function anotar() {
  const { nome, d } = OBJETOS[e.objeto];
  e.linhas = [...e.linhas.filter((l) => l.nome !== nome), { nome, ...medir(d) }];
  animar();
}
palco.painel('medir').append(objetos.grupo, botao('Medir com barbante', anotar, 'observar'), botao('Apagar a tabela', () => { e.linhas = []; palco.atualizar(); }, 'opcional'));

const previsoes = {
  compasso: { botao: 'Traçar e observar', fazer: () => { e.r = 3; animar(); }, p: { pergunta: 'Com o compasso aberto em 3 cm, qual é a maior distância entre dois pontos da circunferência?', opcoes: ['6 cm', '3 cm', 'Cerca de 9 cm'], certa: 0, explicacao: 'A maior distância passa pelo centro: é o diâmetro, igual a dois raios, 3 + 3 = 6 cm.' } },
  rolar: { botao: 'Rolar e observar', fazer: () => { e.d = 3; animar(); }, p: { pergunta: 'Numa volta completa, quantos diâmetros a roda avança no chão?', opcoes: ['Um pouco mais de 3', 'Exatamente 2', 'Exatamente 4'], certa: 0, explicacao: 'Uma volta deixa no chão o comprimento da roda: 3 diâmetros e mais um pedaço, perto de 0,14 d. Esse número, 3,14159…, é o pi (π). Ligue “Diâmetros no chão” para contar.' } },
  medir: { botao: 'Medir os extremos', fazer: () => { e.objeto = 0; anotar(); e.objeto = 4; anotar(); }, p: { pergunta: 'A roda de bicicleta é muito maior que a moeda. O que acontece com C ÷ d?', opcoes: ['Fica praticamente igual', 'Fica muito maior na roda', 'Fica maior na moeda'], certa: 0, explicacao: 'O contorno cresce na mesma proporção que o diâmetro. Nos dois casos C ÷ d fica perto de 3,14. Ligue “Razão C ÷ d” para conferir.' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).append(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios ---------- */
const preparar = (ponto = false) => () => {
  e.r = 2;
  e.ponto = ponto;
  palco.atualizar();
};
const ajustar = (enunciado: string, meta: (r: number) => boolean, explicacao: string, ponto = false) => ({ enunciado, explicacao, conferir: () => meta(e.r), preparar: preparar(ponto) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar() });
const trilha = trilhaDeDesafios(misturar([
  ajustar('abra o compasso para traçar uma circunferência de 7 cm de diâmetro.', METAS.diametro, 'O raio é a metade do diâmetro: 7 ÷ 2 = 3,5 cm.'),
  ajustar('faça uma circunferência com cerca de 25 cm de comprimento.', METAS.comprimento, 'd ≈ 25 ÷ 3,14 ≈ 8 cm, então o raio é 4 cm.'),
  ajustar('faça a circunferência passar pelo ponto P. Cada quadradinho tem 1 cm de lado.', METAS.ponto, 'P está a 4,5 cm do centro. A circunferência reúne todos os pontos a essa mesma distância.', true),
  perguntar('uma roda tem 50 cm de diâmetro. Quanto ela avança em 10 voltas?', ['cerca de 15,7 m', 'cerca de 5 m', 'cerca de 31,4 m'], 'Uma volta: 3,14 × 50 = 157 cm. Dez voltas: 1570 cm, ou 15,7 m.'),
  perguntar('o contorno de uma mesa redonda mede 314 cm. Qual é o diâmetro?', ['cerca de 100 cm', 'cerca de 157 cm', 'cerca de 50 cm'], 'd = C ÷ π ≈ 314 ÷ 3,14 = 100 cm.'),
  perguntar('todos os pontos de um plano a 2 cm de um ponto O formam…', ['uma circunferência de raio 2 cm', 'um quadrado de lado 2 cm', 'um segmento de 2 cm'], 'É a definição: o conjunto dos pontos à mesma distância do centro.'),
]));
palco.painel('desafio').append(trilha.caixa);
const ctrlDesafio = deslizante('Raio', { min: 1, max: 5, passo: 0.5 }, (v) => `${num(v)} cm`, mudarRaio);
palco.painel('desafio').append(ctrlDesafio.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  const compasso = atual === 'compasso' || atual === 'desafio';
  if (atual === 'compasso' && rosacea) pintar(fundo, cenaRosacea(anima.f));
  else if (atual === 'compasso') pintar(fundo, cenaCompasso(e.r, tempo, mostrar));
  else if (atual === 'desafio') pintar(fundo, cenaCompasso(e.r, 360, new Set([...mostrar].filter((m) => m === 'raio' || m === 'diametro')), e.ponto ? { d: 4.5, graus: 140 } : undefined));
  else if (atual === 'rolar') pintar(fundo, cenaRolar(e.d, tempo, mostrar));
  else pintar(fundo, cenaMedir(e.objeto, e.linhas.some((l) => l.nome === OBJETOS[e.objeto].nome) && !relogio.tocando && tempo === 0 ? 1 : tempo, e.linhas, mostrar));
  alca.setAttribute('display', compasso && !(rosacea && atual === 'compasso') ? 'inline' : 'none');
  const lapis = naCircunferencia(C.x, C.y, e.r * CM, atual === 'compasso' ? tempo : 0);
  alca.setAttribute('transform', `translate(${lapis.x} ${lapis.y})`);
  rotular(`Ponta do lápis: raio de ${num(e.r)} cm. Arraste ou use as setas.`);
  ctrlR.definir(e.r);
  ctrlDesafio.definir(e.r);
  ctrlD.definir(e.d);
  objetos.marcar(String(e.objeto));
}

novaPrevisao();
palco.iniciar();
relogio.pausar();
