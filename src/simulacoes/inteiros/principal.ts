/** Inteiros (7º ano): subir e mergulhar na reta vertical, fichas de sinal e desafios. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete, semMovimento } from '../../base/efeitos';
import { criarEstado } from '../../base/estado';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { alternativas, anularPares, calcular, comSinal, conta, deslocamento, explicar, LIMITE, limitar, type Operacao } from './calculos';
import './estilo.css';

type Modo = 'reta' | 'fichas' | 'desafio';

const estado = criarEstado({
  modo: 'reta' as Modo,
  a: -3,
  b: 5,
  op: '+' as Operacao,
  andou: false,
  positivas: 4,
  negativas: 6,
});

const { palco, controles, abas: barraAbas } = montarSimulacao(document.body, {
  pagina: 'inteiros.html',
  titulo: 'Inteiros: céu e mar',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Comparar, ordenar, somar e subtrair números inteiros usando a reta numérica e fichas de sinal.',
    perguntas: [
      'O que o zero representa nesta cena?',
      'Quem está mais alto: −2 ou −7? Qual é o maior número?',
      'Por que subtrair um número negativo faz o explorador subir?',
      'Quanto vale um par formado por uma ficha +1 e uma ficha −1?',
    ],
    atividade: 'Em duplas, prevejam onde o explorador vai parar, registrem a conta no caderno e confiram. Depois conquistem as estrelas.',
  },
});

let guardada: { a: number; b: number; op: Operacao };
const abas = escolha<Modo>('Atividade', 'abas', [['reta', 'Subir e mergulhar'], ['fichas', 'Fichas'], ['desafio', 'Desafio']], (modo) => {
  const antes = estado.ler();
  // Os desafios mexem na conta: ao sair, ela volta a ser a que a turma tinha montado.
  if (modo === 'desafio') guardada = { a: antes.a, b: antes.b, op: antes.op };
  estado.mudar({ modo, andou: false, ...(antes.modo === 'desafio' ? guardada : {}) });
  if (modo === 'desafio') trilha.abrir();
  else novaPrevisao();
});
barraAbas.append(abas.grupo);

/* ---------- Cena: altitude e profundidade ---------- */
const ALCANCE = 2 * LIMITE;
const Y = (n: number) => 300 - n * 16;

const cena = svg('svg', { viewBox: '0 0 940 600', class: 'cena', role: 'group', 'aria-label': 'Reta numérica vertical: acima do zero é céu, abaixo é mar' }) as SVGSVGElement;
cena.innerHTML = `<defs>
  <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa9e6"/><stop offset="1" stop-color="#e3f4ff"/></linearGradient>
  <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2bb3c0"/><stop offset="1" stop-color="#06304f"/></linearGradient>
  <marker id="ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#e11d48"/></marker>
</defs>
<rect width="940" height="300" fill="url(#ceu)"/>
<circle cx="560" cy="80" r="38" fill="#ffd34d"/><circle cx="560" cy="80" r="52" fill="#ffd34d" opacity=".3"/>
<g fill="#fff" opacity=".92"><path d="M300 90q8-30 40-22 14-28 46-10 34-6 34 26 26 2 22 24H296q-22-10 4-18z"/><path d="M180 180q6-20 28-16 12-18 32-6 24-2 22 18 16 2 14 14h-96q-14-6 0-10z" opacity=".8"/></g>
<path d="M600 300l90-96 40 40 34-24 90 80z" fill="#6b9a72"/><path d="M360 300 470 140l40 58 30-36 100 138z" fill="#4c7a57"/><path d="M470 140l-24 35 16-6 10 14 12-14 14 10z" fill="#fff"/>
<rect y="300" width="940" height="300" fill="url(#mar)"/>
<path d="M0 300q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#fff" stroke-width="3" class="onda"/>
<g class="gaivotas" fill="none" stroke="#14182b" stroke-width="3" stroke-linecap="round"><path d="M250 60q9-9 16 0 7-9 16 0"/><path d="M284 82q8-8 14 0 6-8 14 0"/></g>
<g fill="none" stroke="#fff" stroke-width="2"><circle class="bolha" cx="330" cy="560" r="6"/><circle class="bolha b2" cx="470" cy="570" r="9"/><circle class="bolha b3" cx="600" cy="560" r="5"/></g>
<path d="M0 600v-60q60-30 110 6t120 4 120 14 130-24 160-8 150 20 150-14v62z" fill="#d9b77a"/>
<g stroke-linecap="round" fill="none"><path d="M520 560v-46m0 26-18-22m18 8 17-20" stroke="#ff6b6b" stroke-width="9"/><path d="M580 556q-14-24 0-46t-2-40" stroke="#2f9e44" stroke-width="8"/><path d="M370 570v-34m0 18 14-18" stroke="#c084fc" stroke-width="8"/></g>
<g fill="#ffb454"><path class="peixe" d="M420 420q24-20 50 0-26 20-50 0zm50 0 18-13v26z"/><path class="peixe lento" d="M250 500q18-15 38 0-20 15-38 0zm38 0 13-10v20z" fill="#ff8fab"/></g>`;

const escala = svg('g', {}, svg('rect', { x: 42, y: 20, width: 66, height: 560, rx: 12, fill: '#fff', opacity: 0.92 }), svg('line', { x1: 100, y1: 30, x2: 100, y2: 570, stroke: '#14182b', 'stroke-width': 3 }));
for (let n = -ALCANCE; n <= ALCANCE; n++) {
  const marcado = n % 2 === 0;
  escala.append(svg('line', { x1: marcado ? 90 : 95, x2: 108, y1: Y(n), y2: Y(n), stroke: '#14182b', 'stroke-width': n === 0 ? 4 : 1.5 }));
  if (marcado) escala.append(escrito(comSinal(n), 86, Y(n) + 5, { 'font-size': 14, fill: '#14182b', 'text-anchor': 'end', class: n % 4 ? 'intermediario' : 'principal' }));
}
escala.append(escrito('nível do mar (0)', 220, 292, { 'font-size': 14, fill: '#06304f' }));

/** Explorador: meio drone, meio submarino. */
const explorador = (classe: string) => {
  const g = svg('g', { class: classe });
  g.innerHTML = `<g transform="translate(230 0)"><line x1="-122" x2="-48" stroke="#14182b" stroke-width="2" stroke-dasharray="4 4"/>
    <rect x="-48" y="-24" width="100" height="48" rx="24" fill="#ffc53d" stroke="#7a4a00" stroke-width="2.5"/>
    <rect x="-8" y="-38" width="24" height="16" rx="6" fill="#ffc53d" stroke="#7a4a00" stroke-width="2.5"/><path d="M4-38v-10h12" fill="none" stroke="#7a4a00" stroke-width="3"/>
    <circle cx="22" cy="0" r="15" fill="#bfeaff" stroke="#7a4a00" stroke-width="3"/><circle cx="22" cy="2" r="7" fill="#8d5524"/><circle cx="20" cy="1" r="1.4"/><circle cx="25" cy="1" r="1.4"/>
    <circle cx="-8" cy="0" r="7" fill="#bfeaff" stroke="#7a4a00" stroke-width="2"/><path d="M-48 0l-20-14v28z" fill="#e8590c"/></g>`;
  return g;
};
const partida = explorador('explorador');
const chegada = explorador('explorador fantasma');
const seta = svg('line', { x1: 340, x2: 340, stroke: '#e11d48', 'stroke-width': 7, 'marker-end': 'url(#ponta)' });
const placaSeta = svg('g', {}, svg('rect', { x: 356, y: -18, width: 120, height: 36, rx: 18, fill: '#fff' }), escrito('', 416, 6, { 'font-size': 18, fill: '#9f1239' }));
const pegadas = svg('g');
/** O mesmo número em outras situações: temperatura e dinheiro. */
const outros = svg('g', { 'aria-hidden': 'true' });
outros.innerHTML = `<rect x="690" y="18" width="232" height="564" rx="16" fill="#fff" opacity=".93" stroke="#14182b" stroke-width="3"/>
  <g class="outros-textos" text-anchor="middle" fill="#14182b"><text x="806" y="50">o mesmo número</text><text class="graus" x="848" y="190" style="font-size:30px;font-weight:700"></text><text class="clima" x="846" y="226"></text><text x="806" y="424">saldo na conta</text><text class="saldo" x="806" y="470" style="font-size:30px;font-weight:700"></text><text class="aviso" x="806" y="504"></text></g>
  <rect x="722" y="70" width="30" height="270" rx="15" fill="#e9ecef" stroke="#14182b" stroke-width="3"/><rect class="coluna" x="729" y="70" width="16" height="270" rx="8" fill="#e03131"/><circle cx="737" cy="350" r="24" fill="#e03131" stroke="#14182b" stroke-width="3"/><path d="M752 205h16" stroke="#14182b" stroke-width="3"/><text x="774" y="211" fill="#14182b">0</text>
  <path d="M706 392h200" stroke="#adb5bd" stroke-width="2"/><g class="moedas"></g>`;
function mostrarOutros(n: number) {
  const achar = <T extends SVGElement>(c: string) => outros.querySelector<T>(c)!;
  achar('.graus').textContent = `${comSinal(n)} °C`;
  achar('.clima').textContent = n < 0 ? 'abaixo de zero' : n ? 'acima de zero' : 'zero grau';
  const topo = 205 - n * 7.6;
  achar<SVGElement>('.coluna').setAttribute('y', String(topo));
  achar('.coluna').setAttribute('height', String(345 - topo));
  achar('.saldo').textContent = `${n < 0 ? '−' : ''}R$ ${Math.abs(n)},00`;
  achar('.saldo').setAttribute('fill', n < 0 ? '#c92a2a' : '#146c2e');
  achar('.aviso').textContent = n < 0 ? 'está devendo' : n ? 'tem dinheiro' : 'nem deve, nem tem';
  achar('.moedas').innerHTML = Array.from({ length: Math.abs(n) }, (_, i) => `<circle cx="${806 - (Math.min(8, Math.abs(n)) - 1) * 12 + (i % 8) * 24}" cy="${532 + Math.floor(i / 8) * 26}" r="10" fill="${n < 0 ? '#ffe3e3' : '#ffd43b'}" stroke="${n < 0 ? '#c92a2a' : '#8a5a00'}" stroke-width="2.5" ${n < 0 ? 'stroke-dasharray="4 3"' : ''}/>`).join('');
}
cena.append(escala, outros, pegadas, seta, placaSeta, chegada, partida);

const leitura = el('p', { class: 'leitura', 'aria-live': 'polite' });
const rotular = arrastavel(cena, partida, {
  rotulo: 'Explorador',
  aoArrastar: (p) => mudarPartida(Math.round((300 - p.y) / 16)),
  aoMover: (dx, dy) => mudarPartida(estado.ler().a - dy + dx),
});

function mudarPartida(valor: number) {
  const a = limitar(valor);
  if (a === estado.ler().a) return;
  estado.mudar({ a, andou: false });
  novaPrevisao();
}

/* ---------- Fichas ---------- */
const mesa = svg('svg', { viewBox: '0 0 640 260', class: 'cena fichas', role: 'group', 'aria-label': 'Mesa de fichas' }) as SVGSVGElement;
const resumoFichas = el('p', { class: 'leitura', 'aria-live': 'polite', tabindex: '-1' });
let anulando = false;
const anular = botao('Anular um par', () => {
  const { positivas, negativas } = estado.ler();
  if (!positivas || !negativas || anulando) return;
  const tirar = () => { anulando = false; estado.mudar({ positivas: positivas - 1, negativas: negativas - 1 }); };
  const par = [...mesa.querySelectorAll<SVGElement>('.par')].at(-1);
  if (!par || semMovimento()) return tirar();
  // As duas fichas se encontram no meio e somem: juntas, valem zero.
  anulando = true;
  const [mais, menos] = par.querySelectorAll<SVGElement>('.ficha');
  mais.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(50px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  menos.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-50px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  const antes = `${positivas},${negativas}`;
  par.animate([{ opacity: 1 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }], { duration: 640, fill: 'forwards' }).finished.catch(() => {}).then(() => {
    const agora = estado.ler();
    if (`${agora.positivas},${agora.negativas}` === antes) tirar();
    else anulando = false;
  });
}, 'grande');
const telaFichas = el('div', {}, resumoFichas, mesa, el('p', { class: 'observacao' }, 'Toque em um par circulado para anulá-lo: +1 e −1 juntos valem zero.'), anular);

function desenharFichas(positivas: number, negativas: number) {
  const tinhaFoco = mesa.contains(document.activeElement) || document.activeElement === anular;
  const { pares, valor } = anularPares(positivas, negativas);
  mesa.replaceChildren(svg('rect', { width: 640, height: 260, rx: 16, fill: '#155e4b' }));
  const ficha = (i: number, y: number, sinal: number) =>
    svg('g', { class: 'ficha' },
      svg('circle', { cx: 50 + i * 60, cy: y, r: 25, fill: sinal > 0 ? '#ffd43b' : '#e03131', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '9 6' }),
      escrito(sinal > 0 ? '+1' : '−1', 50 + i * 60, y + 7, { 'font-size': 20, fill: sinal > 0 ? '#14182b' : '#ffffff' }));
  for (let i = 0; i < pares; i++) {
    const par = svg('g', { class: 'par', role: 'button', tabindex: 0, 'aria-label': `Anular o par ${i + 1}` },
      svg('rect', { x: 20 + i * 60, y: 40, width: 60, height: 180, rx: 30, fill: '#ffffff18', stroke: '#fff', 'stroke-width': 2 }));
    const tirar = () => anular.click();
    par.addEventListener('click', tirar);
    par.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); tirar(); }
    });
    mesa.append(par);
    par.append(ficha(i, 80, 1), ficha(i, 180, -1));
  }
  for (let i = pares; i < positivas; i++) mesa.append(ficha(i, 80, 1));
  for (let i = pares; i < negativas; i++) mesa.append(ficha(i, 180, -1));
  resumoFichas.textContent = `${positivas} fichas +1 e ${negativas} fichas −1: valor ${comSinal(valor)}`;
  anular.disabled = pares === 0;
  // O par anulado some (e o botão desliga no último): o foco vai para o próximo passo possível.
  if (tinhaFoco) (mesa.querySelector<SVGElement>('.par') ?? resumoFichas).focus();
}

/* ---------- Prever, observar, explicar e desafios ---------- */
const poe = preverObservarExplicar('Mover o explorador', () => estado.mudar({ andou: true }));

let opcoesAtuais: number[] = [];
function novaPrevisao() {
  const { a, op, b } = estado.ler();
  opcoesAtuais = alternativas(a, op, b);
  poe.definir({
    pergunta: `${conta(a, op, b)}: onde o explorador vai parar?`,
    opcoes: opcoesAtuais.map(comSinal),
    certa: opcoesAtuais.indexOf(calcular(a, op, b)),
    explicacao: explicar(a, op, b),
  });
}

const trilha = trilhaDeDesafios([
  { enunciado: 'Leve o explorador até o oposto de −6.', explicacao: 'O oposto de −6 é +6: mesma distância do zero, do outro lado.', conferir: () => estado.ler().a === 6, preparar: () => estado.mudar({ a: -6, b: 0, andou: false }) },
  { enunciado: 'Qual número é maior: −8 ou −3?', opcoes: ['−8', '−3'], certa: 1, explicacao: 'Na reta vertical, o maior fica mais alto: −3 está acima de −8.' },
  { enunciado: 'O termômetro marca −4 °C e a temperatura sobe 9 °C. Quanto passa a marcar?', opcoes: ['−13 °C', '+5 °C', '+13 °C'], certa: 1, explicacao: '(−4) + (+9) = +5.' },
  { enunciado: 'Quanto é (−2) − (−7)?', opcoes: ['−9', '−5', '+5'], certa: 2, explicacao: 'Subtrair −7 é somar +7: (−2) + (+7) = +5.' },
  { enunciado: 'Comece 5 abaixo do nível do mar e monte uma operação cujo resultado seja +3.', explicacao: 'Partindo de −5, é preciso subir 8 unidades.', conferir: () => { const { a, op, b } = estado.ler(); return a === -5 && calcular(a, op, b) === 3; } },
]);

/* ---------- Controles ---------- */
const operacao = escolha<Operacao>('Operação', 'operacao', [['+', 'Somar'], ['-', 'Subtrair']], (op) => mudarConta({ op }));
const ctrlA = deslizante('Partida (a)', { min: -LIMITE, max: LIMITE }, comSinal, (a) => mudarConta({ a }));
const ctrlB = deslizante('Número da operação (b)', { min: -LIMITE, max: LIMITE }, comSinal, (b) => mudarConta({ b }));
function mudarConta(parte: Partial<{ a: number; b: number; op: Operacao }>) {
  estado.mudar({ ...parte, andou: false });
  novaPrevisao();
}
const painelReta = el('div', {}, ctrlA.caixa, operacao.grupo, ctrlB.caixa);
const ctrlP = deslizante('Fichas +1', { min: 0, max: 10 }, String, (positivas) => estado.mudar({ positivas }));
const ctrlN = deslizante('Fichas −1', { min: 0, max: 10 }, String, (negativas) => estado.mudar({ negativas }));
const painelFichas = el('div', {}, ctrlP.caixa, ctrlN.caixa);

const telaReta = el('div', {}, leitura, cena);
palco.append(telaReta, poe.caixa, trilha.caixa, telaFichas);
controles.append(painelReta, painelFichas);
acomodar(palco, controles, poe.caixa, trilha.caixa);

let paresAntes = 0;
estado.observar(({ modo, a, b, op, andou, positivas, negativas }) => {
  abas.marcar(modo);
  operacao.marcar(op);
  ctrlA.definir(a);
  ctrlB.definir(b);
  ctrlP.definir(positivas);
  ctrlN.definir(negativas);
  telaReta.hidden = painelReta.hidden = modo === 'fichas';
  telaFichas.hidden = painelFichas.hidden = modo !== 'fichas';
  poe.caixa.hidden = modo !== 'reta';
  trilha.caixa.hidden = modo !== 'desafio';

  const fim = calcular(a, op, b);
  const d = deslocamento(op, b);
  // No desafio o resultado fica à vista; ao explorar, só depois de observar.
  const revelado = andou || modo === 'desafio';
  partida.style.transform = `translateY(${Y(andou ? fim : a)}px)`;
  chegada.style.transform = `translateY(${Y(a)}px)`;
  chegada.style.display = andou && d !== 0 ? '' : 'none';
  seta.style.display = placaSeta.style.display = revelado && d !== 0 ? '' : 'none';
  seta.setAttribute('y1', String(Y(a)));
  seta.setAttribute('y2', String(Y(fim) + (d > 0 ? 8 : -8)));
  placaSeta.setAttribute('transform', `translate(0 ${(Y(a) + Y(fim)) / 2})`);
  placaSeta.querySelector('text')!.textContent = `${d > 0 ? 'sobe' : 'desce'} ${Math.abs(d)}`;
  mostrarOutros(andou ? fim : a);
  // Uma marca por unidade percorrida, uma depois da outra.
  pegadas.innerHTML = revelado ? Array.from({ length: Math.abs(d) }, (_, i) => `<g class="pegada" style="animation-delay:${(i * 0.9) / Math.abs(d)}s"><circle cx="312" cy="${Y(a + Math.sign(d) * (i + 1))}" r="7" fill="#ffd43b" stroke="#14182b" stroke-width="2"/></g>`).join('') : '';
  leitura.textContent = `${conta(a, op, b)} = ${revelado ? comSinal(fim) : '?'}`;
  rotular(`Explorador na posição ${comSinal(andou ? fim : a)}. Setas para cima e para baixo mudam a partida.`);

  const { pares } = anularPares(positivas, negativas);
  desenharFichas(positivas, negativas);
  if (modo === 'fichas' && pares === 0 && paresAntes === 1) confete();
  paresAntes = pares;
});

function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
  trilha.reiniciar();
  if (modo === 'desafio') trilha.abrir();
  novaPrevisao();
}
novaPrevisao();
