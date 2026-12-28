/** Equação e reta no plano (8º ano): pontos arrastáveis, soluções e sistemas de duas equações. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { criarEstado } from '../../base/estado';
import { arrastavel, escrito, preverObservarExplicar, trilhaDeDesafios, type Ponto } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { equacao, exemplo, explicita, limitar, mesmaReta, numero, pertence, resolver, retaPorPontos, type Reta } from './calculos';
import './estilo.css';

type Modo = 'uma' | 'sistema' | 'desafio';
type Nome = 'A' | 'B' | 'C' | 'D' | 'P';

const estado = criarEstado({
  modo: 'uma' as Modo,
  duas: false,
  pontos: { A: { x: -4, y: -2 }, B: { x: 2, y: 4 }, C: { x: -3, y: 4 }, D: { x: 5, y: -4 }, P: { x: 4, y: 1 } } as Record<Nome, Ponto>,
});

const { palco, controles, abas: barraAbas } = montarSimulacao(document.body, {
  pagina: 'reta-equacao.html',
  titulo: 'Equação e reta no plano',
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

const abas = escolha<Modo>('Atividade', 'abas', [['uma', 'Uma equação'], ['sistema', 'Sistema'], ['desafio', 'Desafio']], (modo) => {
  estado.mudar({ modo, duas: modo === 'sistema' ? true : modo === 'uma' ? false : estado.ler().duas });
  if (modo === 'desafio') trilha.abrir();
  else novaPrevisao();
});
barraAbas.append(abas.grupo);

/* ---------- Plano cartesiano ---------- */
const X = (x: number) => 300 + x * 34;
const Y = (y: number) => 300 - y * 34;
const plano = svg('svg', { viewBox: '0 0 940 600', class: 'cena plano', role: 'group', 'aria-label': 'Plano cartesiano de −8 a 8' }) as SVGSVGElement;
plano.append(svg('rect', { width: 940, height: 600, fill: '#fff' }));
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
    const g = svg('g', { class: 'marca' },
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
/** Ponto pedido na pergunta, marcado no plano ao conferir. */
let pedido: Ponto | null = null;
const poe = preverObservarExplicar('Conferir no plano', () => {
  mostrar = true;
  estado.mudar({});
});
const esconder = el('input', { type: 'checkbox', checked: '' });
esconder.addEventListener('change', () => novaPrevisao());
const opcaoEsconder = el('label', { class: 'opcao' }, esconder, el('span', {}, 'Prever antes de ver a reta'));

function novaPrevisao() {
  mostrar = false;
  pedido = null;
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
    const { A, B } = estado.ler().pontos;
    const e = exemplo(r, [A, B]);
    pedido = e;
    const y = e?.y ?? 0;
    poe.definir(
      e
        ? { pergunta: `Na equação ${equacao(r)}, se x = ${numero(e.x)}, quanto vale y?`, opcoes: [y - 2, y, y + 3].map(numero), certa: 1, explicacao: `Substituindo x = ${numero(e.x)}, obtemos y = ${numero(y)}. O par (${numero(e.x)}; ${numero(y)}) é um ponto da reta.` }
        : { pergunta: `A equação ${equacao(r)} é de que tipo de reta?`, opcoes: ['Horizontal', 'Vertical', 'Inclinada'], certa: r.b === 0 ? 1 : r.a === 0 ? 0 : 2, explicacao: 'Sem o termo em y a reta é vertical; sem o termo em x, horizontal.' },
    );
  }
  estado.mudar({});
}

/* ---------- Desafios ---------- */
/** As duas retas do plano são as equações pedidas, em qualquer ordem. */
const resolveEste = ([r, s]: Reta[]) => (mesmaReta(retaAB(), r) && mesmaReta(retaCD(), s)) || (mesmaReta(retaAB(), s) && mesmaReta(retaCD(), r));
const trilha = trilhaDeDesafios([
  { enunciado: 'Arraste A e B para montar a reta x + y = 4.', explicacao: 'Todo ponto em que a soma das coordenadas é 4 está nela: (0; 4), (4; 0), (1; 3)…', conferir: () => equacao(retaAB()) === 'x + y = 4', preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'O par (2; 1) é solução de 2x + y = 5?', opcoes: ['Sim', 'Não'], certa: 0, explicacao: '2·2 + 1 = 5: o ponto está na reta.', preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'Coloque o ponto P sobre a reta azul, fora dos pontos A e B.', explicacao: 'Qualquer ponto da reta é solução da equação: há infinitas soluções.', conferir: () => { const { pontos: p } = estado.ler(); return pertence(retaAB(), p.P) && ![p.A, p.B].some((q) => q.x === p.P.x && q.y === p.P.y); }, preparar: () => estado.mudar({ duas: false }) },
  { enunciado: 'Monte um sistema sem solução.', explicacao: 'Retas paralelas têm a mesma inclinação e não se cruzam.', conferir: () => resolver(retaAB(), retaCD()).tipo === 'nenhuma', preparar: () => estado.mudar({ duas: true }) },
  { enunciado: 'Monte um sistema cuja solução seja (1; 2).', explicacao: 'As duas retas passam por (1; 2): o par satisfaz as duas equações.', conferir: () => { const s = resolver(retaAB(), retaCD()); return s.tipo === 'uma' && s.ponto.x === 1 && s.ponto.y === 2; }, preparar: () => estado.mudar({ duas: true }) },
  { enunciado: 'Na cantina, um suco (x) e um salgado (y) custam juntos R$ 7, e o salgado custa R$ 1 a mais que o suco. Monte as duas equações com as retas.', explicacao: 'x + y = 7 e y − x = 1 se cruzam em (3; 4): o suco custa R$ 3 e o salgado, R$ 4.', conferir: () => resolveEste([{ a: 1, b: 1, c: 7 }, { a: 1, b: -1, c: -1 }]), preparar: () => estado.mudar({ duas: true }) },
  { enunciado: 'No estacionamento há 5 veículos, entre motos (x) e carros (y), e 14 rodas. Monte o sistema com as duas retas.', explicacao: 'x + y = 5 e 2x + 4y = 14 se cruzam em (3; 2): são 3 motos e 2 carros.', conferir: () => resolveEste([{ a: 1, b: 1, c: 5 }, { a: 1, b: 2, c: 7 }]), preparar: () => estado.mudar({ duas: true }) },
]);

const leitura = el('div', { class: 'leitura', 'aria-live': 'polite' });
const teste = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.append(el('div', {}, leitura, plano, teste), poe.caixa, trilha.caixa);
controles.append(
  opcaoEsconder,
  el('p', {}, 'Arraste os pontos ou selecione um deles e use as setas.'),
  el('p', {}, el('strong', { class: 'azul' }, 'A e B: '), 'reta azul, contínua.'),
  el('p', {}, el('strong', { class: 'laranja' }, 'C e D: '), 'reta laranja, tracejada (no sistema).'),
  el('p', {}, el('strong', { class: 'roxo' }, 'P: '), 'ponto de teste, para ver se é solução.'),
);

/* ---------- Tabela de soluções e passeio pela reta ---------- */
const tabela = svg('g', { 'aria-hidden': 'true' });
const andante = svg('g', { 'pointer-events': 'none' });
andante.innerHTML = '<circle r="20" fill="#ffd43b" opacity=".5"/><circle r="11" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><text class="onde" text-anchor="middle" font-size="19" font-weight="700" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke"></text>';
plano.append(tabela, andante);
// No celular a tabela sai para o plano ocupar a largura toda.
const estreita = matchMedia('(max-width: 48rem)');
const ajustarLargura = () => {
  plano.setAttribute('viewBox', estreita.matches ? '0 0 600 600' : '0 0 940 600');
  tabela.setAttribute('display', estreita.matches ? 'none' : 'inline');
};
estreita.addEventListener('change', ajustarLargura);
ajustarLargura();
let podeAndar = false;
const anima = animador(() => passear());
const passeio = botao('▶ Percorrer a reta azul', () => { if (podeAndar) anima.tocar(9000); });
controles.prepend(passeio);

/** Pontos da reta que aparecem no plano, de uma ponta à outra. */
function trechoVisivel(r: Reta): [Ponto, Ponto] | null {
  if (r.b === 0) return Math.abs(r.c / r.a) <= 8 ? [{ x: r.c / r.a, y: -8 }, { x: r.c / r.a, y: 8 }] : null;
  const dentro = Array.from({ length: 161 }, (_, i) => -8 + i / 10).filter((x) => Math.abs((r.c - r.a * x) / r.b) <= 8);
  return dentro.length ? [dentro[0], dentro[dentro.length - 1]].map((x) => ({ x, y: (r.c - r.a * x) / r.b })) as [Ponto, Ponto] : null;
}
/** Até nove pares inteiros da reta, em ordem. */
function pares(r: Reta): Ponto[] {
  const todos = Array.from({ length: 17 }, (_, i) => i - 8)
    .map((v) => (r.b === 0 ? { x: r.c / r.a, y: v } : { x: v, y: (r.c - r.a * v) / r.b + 0 }))
    .filter((p) => Number.isInteger(p.y) && Number.isInteger(p.x) && Math.abs(p.y) <= 8);
  const salto = Math.ceil(todos.length / 9);
  return todos.filter((_, i) => i % salto === 0);
}
function passear() {
  const { duas } = estado.ler();
  const r = retaAB();
  const s = retaCD();
  const texto = (t: string, x: number, y: number, cor = '#14182b', peso = 400) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${cor}" font-weight="${peso}" font-size="20">${t}</text>`;
  let html = `<rect x="618" y="14" width="308" height="572" rx="16" fill="#f4f6ff" stroke="#c5cee8" stroke-width="2"/>${texto('pares da reta azul', 772, 50, '#2b3fb8', 700)}`;
  const trecho = podeAndar ? trechoVisivel(r) : null;
  andante.setAttribute('display', trecho && anima.ativo ? 'inline' : 'none');
  if (!podeAndar) html += texto('faça a previsão', 772, 270) + texto('para ver a tabela', 772, 300);
  else {
    const onde = trecho && anima.ativo ? { x: trecho[0].x + (trecho[1].x - trecho[0].x) * anima.f, y: trecho[0].y + (trecho[1].y - trecho[0].y) * anima.f } : null;
    html += `<path d="M640 98h264M772 68v${40 + pares(r).length * 38}" stroke="#8a94b8" stroke-width="2"/>${texto('x', 706, 88, '#14182b', 700)}${texto('y', 838, 88, '#14182b', 700)}`;
    pares(r).forEach((p, i) => {
      if (onde && (r.b === 0 ? p.y > onde.y + 0.05 : p.x > onde.x + 0.05)) return;
      const vale = duas && pertence(s, p);
      html += `${vale ? `<rect x="640" y="${104 + i * 38}" width="264" height="34" rx="8" fill="#ffe066"/>` : ''}${texto(numero(p.x), 706, 128 + i * 38)}${texto(numero(p.y), 838, 128 + i * 38)}`;
    });
    if (onde) {
      andante.setAttribute('transform', `translate(${X(onde.x)} ${Y(onde.y)})`);
      const perto = Math.abs(s.a * onde.x + s.b * onde.y - s.c) < 0.25;
      const par = `(${onde.x.toFixed(1).replace('.', ',').replace('-', '−')}; ${onde.y.toFixed(1).replace('.', ',').replace('-', '−')})`;
      const rotulo = andante.querySelector('.onde')!;
      rotulo.textContent = par;
      // O rótulo fica do lado de dentro do plano.
      rotulo.setAttribute('x', String(onde.x > 5 ? -46 : onde.x < -5 ? 46 : 0));
      rotulo.setAttribute('y', onde.y > 6 ? '48' : '-30');
      html += texto(par, 772, 506, '#14182b', 700)
        + texto(duas ? (perto ? '✔ vale nas duas!' : 'só vale na azul') : '✔ é solução', 772, 544, duas && !perto ? '#a33407' : '#146c2e', 700);
    } else html += texto(duas ? 'amarelo: vale nas duas' : 'todos são soluções', 772, 526, '#3d4566');
  }
  tabela.innerHTML = html;
}

acomodar(palco, controles, poe.caixa, trilha.caixa);

estado.observar(({ modo, duas, pontos }) => {
  abas.marcar(modo);
  // Explorando livre, ou nos desafios, a reta fica sempre à vista.
  const prevendo = modo !== 'desafio' && esconder.checked;
  const oculta = prevendo && !mostrar;
  poe.caixa.hidden = !prevendo;
  podeAndar = !oculta;
  passeio.disabled = oculta;
  anima.parar();
  passear();
  opcaoEsconder.hidden = modo === 'desafio';
  trilha.caixa.hidden = modo !== 'desafio';
  const r = retaAB();
  const s = retaCD();
  tracar(linha1, pontos.A, pontos.B);
  tracar(linha2, pontos.C, pontos.D);
  linha1.style.display = oculta ? 'none' : '';
  linha2.style.display = duas && !oculta ? '' : 'none';
  marcas.C.g.style.display = marcas.D.g.style.display = duas ? '' : 'none';
  marcas.P.g.style.display = duas || oculta ? 'none' : '';
  for (const nome of nomes) {
    const { x, y } = pontos[nome];
    marcas[nome].g.setAttribute('transform', `translate(${X(x)} ${Y(y)})`);
    marcas[nome].rotular(`Ponto ${nome} em x = ${x}, y = ${y}. Use as setas.`);
  }
  const sistema = resolver(r, s);
  let destaque: Ponto | null = null;
  if (duas && sistema.tipo === 'uma' && (mostrar || modo === 'desafio' || !esconder.checked)) destaque = sistema.ponto;
  else if (!duas && prevendo && mostrar) destaque = pedido;
  const cabe = destaque && Math.abs(destaque.x) <= 8.4 && Math.abs(destaque.y) <= 8.4;
  encontro.style.display = cabe ? '' : 'none';
  if (destaque && cabe) {
    encontro.setAttribute('transform', `translate(${X(destaque.x)} ${Y(destaque.y)})`);
    encontro.querySelector('text')!.textContent = `(${numero(destaque.x)}; ${numero(destaque.y)})`;
  }
  leitura.replaceChildren(
    el('div', { class: 'azul' }, oculta ? equacao(r) : `${equacao(r)}   (${explicita(r)})`),
    ...(duas ? [el('div', { class: 'laranja' }, oculta ? equacao(s) : `${equacao(s)}   (${explicita(s)})`)] : []),
  );
  teste.hidden = duas || oculta;
  const { x, y } = pontos.P;
  teste.textContent = `P(${numero(x)}; ${numero(y)}): ${numero(r.a)}·(${numero(x)}) + (${numero(r.b)})·(${numero(y)}) = ${numero(r.a * x + r.b * y)}. ${pertence(r, pontos.P) ? `✔ É igual a ${numero(r.c)}: P é solução.` : `✘ É diferente de ${numero(r.c)}: P não é solução.`}`;
});

function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo, duas: modo === 'sistema' });
  esconder.checked = true;
  trilha.reiniciar();
  if (modo === 'desafio') trilha.abrir();
  novaPrevisao();
}
novaPrevisao();
