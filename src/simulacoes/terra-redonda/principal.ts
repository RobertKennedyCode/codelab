/** Terra redonda (6º ano): navio no horizonte, eclipse da Lua e sombras em duas cidades. */
import { animador, suave } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { achatamentoDaSombra, escondido, type Forma } from './calculos';
import { ALTURA_NAVIO, cenaEclipse, cenaNavio, cenaSombras, KM_MAX, kmDaCidade, kmDoX, marY, xDaCidade, xDoKm, yDaCidade } from './desenho';
import './estilo.css';

type Id = 'navio' | 'eclipse' | 'sombras' | 'desafio';
const INICIO = { forma: 'esfera' as Forma, km: 4, olho: 2, inclinacao: 0, cidade: 800 };
let { forma, km, olho, inclinacao, cidade } = INICIO;
let navegando = false;
let abaAtual: Id = 'navio';
let desafioVista: 'navio' | 'eclipse' | 'sombras' = 'navio';

const VIAGEM = 10;
const relogio3 = { duracao: VIAGEM, porSegundo: 1, passo: 1 };
const palco = montarPalco<Id>(document.body, {
  pagina: 'terra-redonda.html',
  titulo: 'Terra redonda',
  descricao: 'Navio no horizonte, eclipse da Lua e sombras em duas cidades',
  roteiro: {
    objetivo: 'Selecionar argumentos e evidências que mostram que a Terra é aproximadamente esférica.',
    perguntas: [
      'Por que o casco do navio some antes das velas? O que aconteceria se o mar fosse plano?',
      'Por que subir em um farol permite ver mais longe?',
      'Que forma precisa ter um objeto para fazer sombra redonda em qualquer posição?',
      'Por que as sombras de duas estacas, ao meio-dia, podem ter tamanhos diferentes em cidades distantes?',
    ],
    atividade: 'Os grupos escolhem duas evidências e montam um argumento: o que se observa, o que se esperaria em uma Terra plana e o que se esperaria em uma Terra esférica. Ressalvas: a curvatura do desenho é exagerada; a atmosfera curva um pouco a luz e muda a distância em que o navio some; a Terra é levemente achatada nos polos; duas sombras sozinhas também poderiam ser explicadas por um Sol próximo, por isso os cientistas juntam várias evidências (inclusive fotos do espaço).',
  },
  abas: [
    { id: 'navio', rotulo: 'Navio', relogio: relogio3, mostrar: [['comparar', 'Comparar as duas Terras'], ['visao', 'Linha de visão'], ['medidas', 'Medidas']] },
    { id: 'eclipse', rotulo: 'Eclipse', relogio: relogio3, mostrar: [['nomes', 'Nomes'], ['contorno', 'Contorno da sombra']] },
    { id: 'sombras', rotulo: 'Sombras', mostrar: [['nomes', 'Nomes'], ['medidas', 'Medidas']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relogio3, mostrar: [['nomes', 'Nomes'], ['medidas', 'Medidas']] },
  ] satisfies Aba<Id>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    navegando = false;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    ({ forma, km, olho, inclinacao, cidade } = INICIO);
    navegando = false;
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
/** Disco girando ou a conta de Eratóstenes, que continua à vista depois de pronta. */
let acao: 'girar' | 'conta' | null = null;
function parar() { acao = null; anima.parar(); }

/* ---------- Arrastáveis ---------- */
const desenhoMundo = svg('g');
const barco = svg('g', {}, svg('rect', { class: 'pega', x: -36, y: -60, width: 72, height: 76, rx: 10 }));
const estacaB = svg('g');
estacaB.innerHTML = '<rect class="pega" x="-30" y="-100" width="60" height="140" rx="10"/><circle cy="24" r="15" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><path d="M-9 24h18M-4 19l-5 5 5 5M4 19l5 5-5 5" fill="none" stroke="#14182b" stroke-width="2"/>';
mundo.append(desenhoMundo, barco, estacaB);
function moverNavio(d: number) {
  navegando = false;
  km = Math.round(Math.min(KM_MAX, Math.max(2, d)) * 10) / 10;
  relogio.voltar();
}
const rotularNavio = arrastavel(palco.cena, barco, { rotulo: 'Navio', aoArrastar: (p) => moverNavio(kmDoX(p.x)), aoMover: (dx, dy) => moverNavio(km + (dx - dy)) });
function moverCidade(d: number) {
  parar();
  cidade = Math.min(900, Math.max(200, Math.round(d / 50) * 50));
  palco.atualizar();
}
const rotularCidade = arrastavel(palco.cena, estacaB, { rotulo: 'Cidade B', aoArrastar: (p) => moverCidade(kmDaCidade(p.x)), aoMover: (dx, dy) => moverCidade(cidade + (dx - dy) * 100) });

/* ---------- Controles ---------- */
const menus: Array<{ marcar: (f: Forma) => void }> = [];
const menuForma = (aba: Id) => {
  const m = escolha<Forma>('Modelo de Terra', `forma-${aba}`, [['esfera', 'Redonda'], ['disco', 'Plana']], (f) => {
    parar();
    forma = f;
    palco.atualizar();
  });
  menus.push(m);
  return m.grupo;
};
function zarpar() {
  navegando = !semMovimento();
  km = navegando ? 3 : 24;
  relogio.voltar();
  if (navegando) relogio.tocar();
}
const botaoZarpar = el('button', { type: 'button' }, 'Zarpar');
botaoZarpar.addEventListener('click', zarpar);
const ctrlKm = deslizante('Distância do navio', { min: 2, max: KM_MAX, passo: 0.5 }, (v) => `${String(v).replace('.', ',')} km`, moverNavio);
const ctrlOlho = deslizante('Altura dos olhos', { min: 2, max: 60, passo: 1 }, (v) => `${v} m${v > 20 ? ' (farol)' : ''}`, (v) => {
  olho = v;
  palco.atualizar();
});
const notaNavio = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('navio').append(menuForma('navio'), ctrlKm.caixa, ctrlOlho.caixa, botaoZarpar, notaNavio);
const poeNavio = preverObservarExplicar('▶ Zarpar e observar', () => {
  forma = 'esfera';
  olho = 2;
  zarpar();
});
const P_NAVIO: Pergunta = { pergunta: 'Um navio se afasta. Na Terra redonda, o que a luneta mostra sumir primeiro?', opcoes: ['O casco (parte de baixo)', 'As velas (parte de cima)', 'Tudo de uma vez'], certa: 0, explicacao: 'A curva do mar esconde primeiro a parte de baixo. No modelo plano, o navio só ficaria menor.' };
palco.rodape('navio').append(secao('Investigar: prever e observar', false, poeNavio.caixa));

function eclipsar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(VIAGEM / 2);
  else relogio.tocar();
}
const novaInclinacao = () => deslizante('Girar a Terra', { min: 0, max: 85, passo: 5 }, (v) => `${v}°`, (v) => {
  parar();
  inclinacao = v;
  palco.atualizar();
});
const ctrlGiro = novaInclinacao();
const ctrlGiroDesafio = novaInclinacao();
const botaoEclipse = el('button', { type: 'button' }, 'Passar a Lua na sombra');
botaoEclipse.addEventListener('click', eclipsar);
const notaEclipse = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const botaoGirar = el('button', { type: 'button' }, 'Girar o disco sozinho');
botaoGirar.addEventListener('click', () => { parar(); inclinacao = 0; relogio.irPara(VIAGEM / 2); acao = 'girar'; anima.tocar(6000, () => { acao = null; }); });
palco.painel('eclipse').append(menuForma('eclipse'), ctrlGiro.caixa, botaoGirar, botaoEclipse, notaEclipse);
const poeEclipse = preverObservarExplicar('▶ Girar o disco e observar', () => {
  parar();
  forma = 'disco';
  inclinacao = 75;
  relogio.irPara(VIAGEM / 2);
});
const P_ECLIPSE: Pergunta = { pergunta: 'Se a Terra fosse um disco virado de lado para o Sol, a sombra na Lua seria…', opcoes: ['redonda', 'uma faixa estreita', 'igual à de uma bola'], certa: 1, explicacao: 'Um disco muda de sombra conforme a posição. Nos eclipses, a borda da sombra da Terra é sempre curva como a de um círculo: isso combina com uma esfera.' };
palco.rodape('eclipse').append(secao('Investigar: prever e observar', false, poeEclipse.caixa));

const ctrlCidade = deslizante('Distância entre A e B', { min: 200, max: 900, passo: 50 }, (v) => `${v} km`, moverCidade);
const botaoConta = el('button', { type: 'button' }, '▶ Dar a volta na Terra');
botaoConta.addEventListener('click', () => { parar(); forma = 'esfera'; acao = 'conta'; anima.tocar(7000); });
const notaSombras = el('p', { class: 'explicacao' }, 'Meio-dia nas duas cidades. Os raios do Sol chegam praticamente paralelos. Há mais de 2 mil anos, Eratóstenes usou essa ideia para calcular o tamanho da Terra.');
palco.painel('sombras').append(menuForma('sombras'), ctrlCidade.caixa, botaoConta, notaSombras);
const poeSombras = preverObservarExplicar('▶ Medir e observar', () => {
  forma = 'esfera';
  const caixa = [...document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')][1];
  if (caixa && !caixa.checked) caixa.click();
  palco.atualizar();
});
const P_SOMBRAS: Pergunta = { pergunta: 'Na Terra redonda, se a cidade B ficar mais longe de A, o ângulo da sombra em B…', opcoes: ['aumenta', 'diminui', 'não muda'], certa: 0, explicacao: 'Quanto mais longe, mais a vertical de B se inclina em relação aos raios do Sol. Cerca de 800 km dão 7°.' };
palco.rodape('sombras').append(secao('Investigar: prever e observar', false, poeSombras.caixa));
function novasPrevisoes() {
  poeNavio.definir(P_NAVIO);
  poeEclipse.definir(P_ECLIPSE);
  poeSombras.definir(P_SOMBRAS);
}

/* ---------- Desafios ---------- */
const vista = (v: typeof desafioVista, f: Forma = 'esfera') => () => {
  parar();
  desafioVista = v;
  forma = f;
  km = 4;
  olho = 2;
  inclinacao = 0;
  cidade = 400;
  navegando = false;
  relogio.irPara(v === 'eclipse' ? VIAGEM / 2 : 0);
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Afaste o navio até o casco sumir, mas ainda aparecer parte das velas.', explicacao: 'A curva da Terra esconde primeiro a parte de baixo.', conferir: () => { const m = escondido(km, olho); return forma === 'esfera' && m >= 8 && m < ALTURA_NAVIO; }, preparar: vista('navio') },
  { enunciado: 'Gire o disco até a sombra na Lua deixar de ser redonda.', explicacao: 'Um disco só faz sombra redonda de frente. A esfera faz sombra redonda sempre.', conferir: () => forma === 'disco' && achatamentoDaSombra(forma, inclinacao) < 0.6, preparar: vista('eclipse', 'disco') },
  { enunciado: 'Qual observação é uma evidência de que a Terra é redonda?', opcoes: ['A sombra curva da Terra na Lua', 'O céu ser azul', 'A chuva cair'], certa: 0, explicacao: 'Nos eclipses lunares, a borda da sombra é sempre arredondada.', preparar: vista('eclipse') },
  { enunciado: 'Para ver o navio por mais tempo, o que fazer?', opcoes: ['Deitar na areia', 'Subir no farol', 'Fechar um olho'], certa: 1, explicacao: 'Mais alto, o horizonte fica mais distante.', preparar: vista('navio') },
]));
const desafioKm = deslizante('Distância do navio', { min: 2, max: KM_MAX, passo: 0.5 }, (v) => `${String(v).replace('.', ',')} km`, moverNavio);
palco.painel('desafio').append(trilha.caixa, desafioKm.caixa, ctrlGiroDesafio.caixa);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const v = aba === 'desafio' ? desafioVista : aba;
  if (navegando && v === 'navio') km = Math.round((3 + (21 * tempo) / VIAGEM) * 10) / 10;
  // A sombra atravessa a Lua conforme o tempo.
  const passagem = tempo / VIAGEM;
  const giroAgora = acao === 'girar' ? 85 * suave(1 - Math.abs(1 - 2 * anima.f)) : inclinacao;
  desenhoMundo.innerHTML = v === 'navio' ? cenaNavio(forma, km, olho, tempo, mostrar) : v === 'eclipse' ? cenaEclipse(forma, giroAgora, passagem, mostrar) : cenaSombras(forma, cidade, mostrar, acao === 'conta' && v === 'sombras' ? anima.f : undefined);
  barco.setAttribute('display', v === 'navio' ? 'inline' : 'none');
  barco.setAttribute('transform', `translate(${xDoKm(km)} ${marY(xDoKm(km), forma)})`);
  estacaB.setAttribute('display', v === 'sombras' ? 'inline' : 'none');
  estacaB.setAttribute('transform', `translate(${xDaCidade(cidade)} ${yDaCidade(cidade, forma)})`);
  rotularNavio(`Navio a ${String(km).replace('.', ',')} quilômetros. Setas para os lados.`);
  rotularCidade(`Cidade B a ${cidade} quilômetros da cidade A. Setas para os lados.`);
  menus.forEach((m) => m.marcar(forma));
  ctrlKm.definir(km);
  desafioKm.definir(km);
  desafioKm.caixa.hidden = desafioVista !== 'navio';
  ctrlGiroDesafio.caixa.hidden = desafioVista !== 'eclipse';
  ctrlOlho.definir(olho);
  ctrlGiro.definir(Math.round(giroAgora / 5) * 5);
  ctrlGiroDesafio.definir(inclinacao);
  ctrlGiro.caixa.hidden = botaoGirar.hidden = forma === 'esfera';
  ctrlCidade.definir(cidade);
  const some = forma === 'esfera' ? escondido(km, olho) : 0;
  escrever(notaNavio, some <= 0 ? 'O navio aparece inteiro.' : some < ALTURA_NAVIO ? 'A parte de baixo do navio está escondida.' : 'O navio sumiu atrás da curva do mar.');
  escrever(notaEclipse, forma === 'esfera' ? 'Observe o contorno da sombra na Lua.' : achatamentoDaSombra(forma, giroAgora) > 0.95 ? 'De frente, o disco também faz sombra redonda. Gire-o!' : 'Girado, o disco faz sombra achatada.');
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
