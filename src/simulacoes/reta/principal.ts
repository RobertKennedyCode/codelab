/** Equação e reta no plano (8º ano): pontos arrastáveis, soluções e sistemas de duas equações. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { criarEstado } from '../../base/estado';
import { arrastavel, escrito, preverObservarExplicar, trilhaDeDesafios, type Ponto } from '../../base/interacao';
import { montarSimulacao } from '../../base/simulacao';
import { equacao, explicita, limitar, numero, pertence, resolver, retaPorPontos, type Reta } from './calculos';
import './estilo.css';

type Modo = 'uma' | 'sistema' | 'desafio';
type Nome = 'A' | 'B' | 'C' | 'D' | 'P';

const estado = criarEstado({
  modo: 'uma' as Modo,
  duas: false,
  pontos: { A: { x: -4, y: -2 }, B: { x: 2, y: 4 }, C: { x: -3, y: 4 }, D: { x: 5, y: -4 }, P: { x: 4, y: 1 } } as Record<Nome, Ponto>,
});

const { palco, controles } = montarSimulacao(document.body, {
  pagina: 'reta-equacao.html',
  titulo: '📈 Equação e reta no plano',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Associar uma equação do 1º grau com duas incógnitas a uma reta e interpretar o cruzamento de duas retas como solução de um sistema.',
    perguntas: [
      'Quantas soluções tem a equação x + y = 4? Onde elas aparecem no plano?',
      'Como saber, sem olhar o desenho, se um ponto pertence à reta?',
      'Quando duas retas nunca se cruzam, o que isso diz sobre o sistema?',
      'O que muda na equação quando você desloca a reta sem girá-la?',
    ],
    atividade: 'Cada dupla monta uma reta, testa três pontos com o ponto P e registra quais são soluções da equação.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['uma', '📏 Uma equação'], ['sistema', '✖️ Sistema'], ['desafio', '⭐ Desafio']], (modo) => {
  estado.mudar({ modo, duas: modo === 'sistema' ? true : modo === 'uma' ? false : estado.ler().duas });
  if (modo === 'desafio') trilha.abrir();
  else novaPrevisao();
});
palco.parentElement!.before(abas.grupo);

/* ---------- Plano cartesiano ---------- */
const X = (x: number) => 300 + x * 34;
const Y = (y: number) => 300 - y * 34;
const plano = svg('svg', { viewBox: '0 0 600 600', class: 'cena plano', role: 'group', 'aria-label': 'Plano cartesiano de −8 a 8' }) as SVGSVGElement;
plano.append(svg('rect', { width: 600, height: 600, fill: '#fff' }));
for (let i = -8; i <= 8; i++) {
  plano.append(
    svg('line', { x1: X(i), x2: X(i), y1: Y(8.4), y2: Y(-8.4), stroke: '#d6deef' }),
    svg('line', { y1: Y(i), y2: Y(i), x1: X(-8.4), x2: X(8.4), stroke: '#d6deef' }),
  );
  if (i && i % 2 === 0) plano.append(escrito(numero(i), X(i), Y(0) + 18, { 'font-size': 13, fill: '#4a5070' }), escrito(numero(i), X(0) - 14, Y(i) + 5, { 'font-size': 13, fill: '#4a5070' }));
}
plano.append(
  svg('path', { d: `M${X(-8.6)} 300H${X(8.6)}M300 ${Y(-8.6)}V${Y(8.6)}`, stroke: '#14182b', 'stroke-width': 2.5 }),
  escrito('x', 592, 292, { 'font-size': 18, fill: '#14182b' }),
  escrito('y', 314, 16, { 'font-size': 18, fill: '#14182b' }),
);
const corte = svg('clipPath', { id: 'quadro' }, svg('rect', { x: X(-8.4), y: Y(8.4), width: X(8.4) - X(-8.4), height: Y(-8.4) - Y(8.4) }));
const retas = svg('g', { 'clip-path': 'url(#quadro)' });
const linha1 = svg('line', { stroke: '#2b3fb8', 'stroke-width': 5 });
const linha2 = svg('line', { stroke: '#c2410c', 'stroke-width': 5, 'stroke-dasharray': '16 7' });
retas.append(linha1, linha2);
const encontro = svg('g', {}, svg('circle', { r: 13, fill: 'none', stroke: '#14182b', 'stroke-width': 4, class: 'pulsa' }), svg('circle', { r: 5, fill: '#14182b' }), escrito('', 0, -20, { 'font-size': 17, fill: '#14182b', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }));
plano.append(corte, retas, encontro);

const nomes: Nome[] = ['A', 'B', 'C', 'D', 'P'];
const CORES: Record<Nome, string> = { A: '#2b3fb8', B: '#2b3fb8', C: '#c2410c', D: '#c2410c', P: '#7b1fa2' };
const marcas = Object.fromEntries(
  nomes.map((nome) => {
    const g = svg('g', {},
      svg('circle', { r: 24, fill: 'transparent' }),
      svg(nome === 'P' ? 'rect' : 'circle', nome === 'P' ? { x: -13, y: -13, width: 26, height: 26, rx: 4, fill: CORES[nome], stroke: '#fff', 'stroke-width': 3 } : { r: 14, fill: CORES[nome], stroke: '#fff', 'stroke-width': 3 }),
      escrito(nome, 0, 5, { 'font-size': 15, fill: '#fff' }));
    plano.append(g);
    const rotular = arrastavel(plano, g, {
      rotulo: `Ponto ${nome}`,
      aoArrastar: (p) => moverPonto(nome, (p.x - 300) / 34, (300 - p.y) / 34),
      aoMover: (dx, dy) => moverPonto(nome, estado.ler().pontos[nome].x + dx, estado.ler().pontos[nome].y - dy),
    });
    return [nome, { g, rotular }];
  }),
) as Record<Nome, { g: SVGElement; rotular: (t: string) => void }>;

function moverPonto(nome: Nome, x: number, y: number) {
  const { pontos } = estado.ler();
  const novo = { x: limitar(x), y: limitar(y) };
  const par = { A: 'B', B: 'A', C: 'D', D: 'C', P: null }[nome] as Nome | null;
  // Dois pontos no mesmo lugar não definem uma reta.
  if (par && pontos[par].x === novo.x && pontos[par].y === novo.y) return;
  if (pontos[nome].x === novo.x && pontos[nome].y === novo.y) return;
  estado.mudar({ pontos: { ...pontos, [nome]: novo } });
  if (nome !== 'P') novaPrevisao();
}

function tracar(linha: SVGElement, p: Ponto, q: Ponto) {
  const [dx, dy] = [q.x - p.x, q.y - p.y];
  linha.setAttribute('x1', String(X(p.x - 20 * dx)));
  linha.setAttribute('y1', String(Y(p.y - 20 * dy)));
  linha.setAttribute('x2', String(X(p.x + 20 * dx)));
  linha.setAttribute('y2', String(Y(p.y + 20 * dy)));
}

const retaAB = () => retaPorPontos(estado.ler().pontos.A, estado.ler().pontos.B);
const retaCD = () => retaPorPontos(estado.ler().pontos.C, estado.ler().pontos.D);

/* ---------- Prever, observar, explicar ---------- */
let mostrar = false;
const poe = preverObservarExplicar('👀 Conferir no plano', () => {
  mostrar = true;
  estado.mudar({});
});

/** Um valor de x em que y fica inteiro e dentro do plano, quando existe. */
function exemplo({ a, b, c }: Reta) {
  if (b === 0) return null;
  for (const x of [3, 1, -2, 2, -1, 4, 0, 5, -3, 6, -4]) {
    const y = (c - a * x) / b;
    if (Number.isInteger(y) && Math.abs(y) <= 8) return { x, y };
  }
  return null;
}

function novaPrevisao() {
  mostrar = false;
  const r = retaAB();
  if (estado.ler().duas) {
    const s = resolver(r, retaCD());
    poe.definir({
      pergunta: `Quantas soluções tem o sistema ${equacao(r)} e ${equacao(retaCD())}?`,
      opcoes: ['Uma', 'Nenhuma', 'Infinitas'],
      certa: ['uma', 'nenhuma', 'infinitas'].indexOf(s.tipo),
      explicacao: s.tipo === 'uma' ? `As retas se cruzam em (${numero(s.ponto.x)}; ${numero(s.ponto.y)}), o único par que satisfaz as duas equações.` : s.tipo === 'nenhuma' ? 'As retas são paralelas: nenhum ponto está nas duas (sistema impossível).' : 'As duas equações descrevem a mesma reta (sistema indeterminado).',
    });
  } else {
    const e = exemplo(r);
    const y = e?.y ?? 0;
    poe.definir(
      e
        ? { pergunta: `Na equação ${equacao(r)}, se x = ${numero(e.x)}, quanto vale y?`, opcoes: [y - 2, y, y + 3].map(numero), certa: 1, explicacao: `Substituindo x = ${numero(e.x)}, obtemos y = ${numero(y)}. O par (${numero(e.x)}; ${numero(y)}) é um ponto da reta.` }
        : { pergunta: `A equação ${equacao(r)} é de que tipo de reta?`, opcoes: ['Horizontal', 'Vertical', 'Inclinada'], certa: r.b === 0 ? 1 : r.a === 0 ? 0 : 2, explicacao: 'Sem o termo em y a reta é vertical; sem o termo em x, horizontal.' },
    );
  }
}

/* ---------- Desafios ---------- */
const trilha = trilhaDeDesafios([
  { enunciado: 'Arraste A e B para montar a reta x + y = 4.', explicacao: 'Todo ponto em que a soma das coordenadas é 4 está nela: (0; 4), (4; 0), (1; 3)…', conferir: () => equacao(retaAB()) === 'x + y = 4', preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'O par (2; 1) é solução de 2x + y = 5?', opcoes: ['Sim', 'Não'], certa: 0, explicacao: '2·2 + 1 = 5: o ponto está na reta.', preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'Coloque o ponto P sobre a reta azul, fora dos pontos A e B.', explicacao: 'Qualquer ponto da reta é solução da equação: há infinitas soluções.', conferir: () => { const { pontos: p } = estado.ler(); return pertence(retaAB(), p.P) && ![p.A, p.B].some((q) => q.x === p.P.x && q.y === p.P.y); }, preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'Monte um sistema sem solução.', explicacao: 'Retas paralelas têm a mesma inclinação e não se cruzam.', conferir: () => resolver(retaAB(), retaCD()).tipo === 'nenhuma', preparar: () => estado.mudar({ duas: true }) },
  { enunciado: 'Monte um sistema cuja solução seja (1; 2).', explicacao: 'As duas retas passam por (1; 2): o par satisfaz as duas equações.', conferir: () => { const s = resolver(retaAB(), retaCD()); return s.tipo === 'uma' && s.ponto.x === 1 && s.ponto.y === 2; }, preparar: () => estado.mudar({ duas: true }) },
]);

const leitura = el('div', { class: 'leitura', 'aria-live': 'polite' });
const teste = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.append(el('div', {}, leitura, plano, teste), poe.caixa, trilha.caixa);
controles.append(
  el('p', {}, 'Arraste os pontos ou selecione um deles e use as setas.'),
  el('p', {}, el('strong', { class: 'azul' }, 'A e B: '), 'reta azul, contínua.'),
  el('p', {}, el('strong', { class: 'laranja' }, 'C e D: '), 'reta laranja, tracejada (no sistema).'),
  el('p', {}, el('strong', { class: 'roxo' }, 'P: '), 'ponto de teste, para ver se é solução.'),
);

estado.observar(({ modo, duas, pontos }) => {
  abas.marcar(modo);
  poe.caixa.hidden = modo === 'desafio';
  trilha.caixa.hidden = modo !== 'desafio';
  const r = retaAB();
  const s = retaCD();
  tracar(linha1, pontos.A, pontos.B);
  tracar(linha2, pontos.C, pontos.D);
  linha2.style.display = marcas.C.g.style.display = marcas.D.g.style.display = duas ? '' : 'none';
  marcas.P.g.style.display = duas ? 'none' : '';
  for (const nome of nomes) {
    const { x, y } = pontos[nome];
    marcas[nome].g.setAttribute('transform', `translate(${X(x)} ${Y(y)})`);
    marcas[nome].rotular(`Ponto ${nome} em x = ${x}, y = ${y}. Use as setas.`);
  }
  const sistema = resolver(r, s);
  const revelar = duas && sistema.tipo === 'uma' && (mostrar || modo === 'desafio') && Math.abs(sistema.ponto.x) <= 8.4 && Math.abs(sistema.ponto.y) <= 8.4;
  encontro.style.display = revelar ? '' : 'none';
  if (revelar && sistema.tipo === 'uma') {
    encontro.setAttribute('transform', `translate(${X(sistema.ponto.x)} ${Y(sistema.ponto.y)})`);
    encontro.querySelector('text')!.textContent = `(${numero(sistema.ponto.x)}; ${numero(sistema.ponto.y)})`;
  }
  leitura.replaceChildren(
    el('div', { class: 'azul' }, `${equacao(r)}   (${explicita(r)})`),
    ...(duas ? [el('div', { class: 'laranja' }, `${equacao(s)}   (${explicita(s)})`)] : []),
  );
  teste.hidden = duas;
  const { x, y } = pontos.P;
  teste.textContent = `P(${numero(x)}; ${numero(y)}): ${numero(r.a)}·(${numero(x)}) + (${numero(r.b)})·(${numero(y)}) = ${numero(r.a * x + r.b * y)}. ${pertence(r, pontos.P) ? `✔ É igual a ${numero(r.c)}: P é solução.` : `✘ É diferente de ${numero(r.c)}: P não é solução.`}`;
});

function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo, duas: modo === 'sistema' });
  trilha.reiniciar();
  novaPrevisao();
}
novaPrevisao();
