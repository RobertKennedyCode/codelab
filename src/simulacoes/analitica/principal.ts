/** Geometria analítica (Ensino Médio): reta, circunferência e posições relativas. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { angulo, distancia, encontros, geral, inclinacao, intercepto, posicao, retaPor, type P, type Reta } from './calculos';
import './estilo.css';

type Cena = 'reta' | 'circunferencia' | 'posicao';
type Tela = Cena | 'desafio';
const inicial = () => ({ A: { x: -3, y: -2 } as P, B: { x: 3, y: 2 } as P, C: { x: 1, y: 1 } as P, r: 3 });
let e = inicial();
let aba: Tela = 'reta';
let bancada: Cena = 'reta';
const palco = montarPalco<Tela>(document.body, {
  pagina: 'geometria-analitica.html',
  titulo: 'Reta e circunferência no plano',
  descricao: 'Plano cartesiano com pontos que se arrastam, reta e circunferência',
  roteiro: {
    objetivo: 'Escrever as equações da reta e da circunferência e decidir a posição entre elas pela distância do centro à reta.',
    perguntas: ['O que acontece com a inclinação quando a reta fica vertical?', 'Por que a equação da circunferência é o teorema de Pitágoras disfarçado?', 'Como descobrir o centro e o raio a partir da equação geral?', 'Que conta mostra que uma reta é tangente?'],
    atividade: 'Cada dupla recebe dois pontos e uma circunferência, escreve as equações no caderno, calcula a distância do centro à reta e decide se ela é secante, tangente ou exterior. Só então monta na tela e confere. Um desafio extra: achar a tangente à circunferência de centro na origem e raio 5 que passa por (3, 4). Os pontos andam em coordenadas inteiras, para facilitar as contas.',
  },
  abas: [
    { id: 'reta', rotulo: 'Reta', mostrar: [['reduzida', 'Equação reduzida'], ['geral', 'Equação geral'], ['angulo', 'Inclinação']] },
    { id: 'circunferencia', rotulo: 'Circunferência', mostrar: [['reduzida', 'Equação reduzida'], ['geral', 'Equação geral'], ['triangulo', 'Triângulo do raio']] },
    { id: 'posicao', rotulo: 'Posição', mostrar: [['distancia', 'Distância do centro à reta'], ['encontros', 'Pontos de encontro'], ['tipo', 'Nome da posição']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [['reduzida', 'Equação reduzida'], ['geral', 'Equação geral'], ['distancia', 'Distância do centro à reta']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'reta';
    palco.marcar('reduzida');
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const K = 46;
const O = { x: 500, y: 300 };
const [LX, LY] = [7, 5];
const tela = (p: P): [number, number] => [O.x + p.x * K, O.y - p.y * K];
const cena = (): Cena => (aba === 'desafio' ? bancada : aba);
type Nome = 'A' | 'B' | 'C';
function mover(n: Nome, x: number, y: number) {
  const p = { x: limitar(Math.round(x), -LX, LX), y: limitar(Math.round(y), -LY, LY) };
  const outro = n === 'A' ? e.B : n === 'B' ? e.A : undefined;
  if (outro && outro.x === p.x && outro.y === p.y) return; // dois pontos iguais não definem reta
  e[n] = p;
  palco.atualizar();
}
const m = (v: number, casas = 2) => num(v, casas).replace('-', '−');
const fundo = svg('g');
palco.mundo.append(fundo);
const alcas = (['C', 'A', 'B'] as const).map((n) => {
  const no = svg('g', {}, svg('circle', { r: 13, fill: n === 'C' ? '#69db7c' : '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 28 }));
  palco.mundo.append(no);
  const rotular = arrastavel(palco.cena, no, { rotulo: n === 'C' ? 'Centro' : `Ponto ${n}`, aoArrastar: (p) => mover(n, (p.x - O.x) / K, (O.y - p.y) / K), aoMover: (dx, dy) => mover(n, e[n].x + dx, e[n].y - dy) });
  return { n, no, rotular };
});

/** Soma com sinais: termo('x', −1) → "− x". */
function soma(termos: Array<[number, string]>) {
  const l = termos.filter(([v]) => Math.abs(v) > 1e-9).map(([v, x], i) => `${v < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(v) === 1 && x ? '' : num(Math.abs(v), 2)}${x}`);
  return l.length ? l.join('') : '0';
}
const eqGeral = (r: Reta) => `${soma([[r.a, 'x'], [r.b, 'y'], [r.c, '']])} = 0`;
const eqReduzida = (r: Reta) => (r.b === 0 ? `x = ${m(-r.c / r.a)} (vertical)` : `y = ${soma([[inclinacao(r), 'x'], [intercepto(r), '']])}`);
const quad = (v: number, x: string) => (v === 0 ? `${x}²` : `(${x} ${v > 0 ? '−' : '+'} ${Math.abs(v)})²`);
const eqCirc = () => `${quad(e.C.x, 'x')} + ${quad(e.C.y, 'y')} = ${e.r ** 2}`;
const eqCircGeral = () => { const g = geral(e.C, e.r); return `x² + y²${soma([[1, ''], [g.D, 'x'], [g.E, 'y'], [g.F, '']]).slice(1)} = 0`; };
const plano = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="126" y="14" width="748" height="572" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/><path d="${Array.from({ length: 15 }, (_, i) => `M${O.x + (i - 7) * K} 18V582`).join('')}${Array.from({ length: 13 }, (_, i) => `M130 ${O.y + (i - 6) * K}H870`).join('')}" stroke="#e9ecef" stroke-width="2"/><path d="M130 ${O.y}H870M${O.x} 18V582" stroke="#495057" stroke-width="3"/>${[-6, -4, -2, 2, 4, 6].map((v) => letra(m(v), O.x + v * K, O.y + 24, 18, '#495057')).join('')}${[-4, -2, 2, 4].map((v) => letra(m(v), O.x - 16, O.y - v * K + 6, 18, '#495057')).join('')}`;
function reta(r: Reta) {
  // Corta a reta nas bordas do quadro.
  const [xm, ym] = [370 / K, 282 / K];
  const pts: P[] = [];
  if (r.b !== 0) for (const x of [-xm, xm]) { const y = -(r.a * x + r.c) / r.b; if (Math.abs(y) <= ym) pts.push({ x, y }); }
  if (r.a !== 0) for (const y of [-ym, ym]) { const x = -(r.b * y + r.c) / r.a; if (Math.abs(x) <= xm) pts.push({ x, y }); }
  if (pts.length < 2) return '';
  const longe = pts.reduce((a, b) => (Math.hypot(b.x - pts[0].x, b.y - pts[0].y) > Math.hypot(a.x - pts[0].x, a.y - pts[0].y) ? b : a), pts[0]);
  return `<path d="M${tela(pts[0]).join(' ')}L${tela(longe).join(' ')}" stroke="#c92a2a" stroke-width="6" stroke-linecap="round"/>`;
}
const caixa = (linhas: Array<[string, string]>) => (linhas.length ? placa(140, 572 - linhas.length * 32 - 12, 380, linhas.length * 32 + 12) + linhas.map(([t, c], i) => letra(t, 330, 572 - linhas.length * 32 + 16 + i * 32, 21, c)).join('') : '');
/** Contorno branco, para o texto se ler por cima das linhas. */
const contorno = (t: string) => `<g stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${t}</g>`;
const marca = (n: string, p: P) => { const [x, y] = tela(p); return contorno(letra(`${n}(${m(p.x)}; ${m(p.y)})`, x + (p.x > 4 ? -14 : 14), y - 18, 20, '#14182b', p.x > 4 ? 'end' : 'start')); };
const circ = () => { const [x, y] = tela(e.C); return `<clipPath id="quadro"><rect x="128" y="16" width="744" height="568"/></clipPath><circle cx="${x}" cy="${y}" r="${e.r * K}" fill="#d3f9d8" fill-opacity=".45" stroke="#2b8a3e" stroke-width="6" clip-path="url(#quadro)"/>`; };

function cenaReta(ver: ReadonlySet<string>) {
  const r = retaPor(e.A, e.B);
  let s = plano() + reta(r);
  if (ver.has('angulo')) {
    const [esq, dir] = e.A.x <= e.B.x ? [e.A, e.B] : [e.B, e.A];
    const [x1, y1] = tela(esq);
    const [x2, y2] = tela(dir);
    if (x1 !== x2 && y1 !== y2) s += `<path d="M${x1} ${y1}H${x2}V${y2}" fill="none" stroke="#5f3dc4" stroke-width="4" stroke-dasharray="8 6"/>${contorno(letra(`Δx = ${dir.x - esq.x}`, (x1 + x2) / 2, y1 + (y2 < y1 ? 26 : -12), 20, '#5f3dc4') + letra(`Δy = ${m(dir.y - esq.y)}`, x2 + 10, (y1 + y2) / 2 + 6, 20, '#5f3dc4', 'start'))}`;
  }
  s += marca('A', e.A) + marca('B', e.B);
  const l: Array<[string, string]> = [];
  if (ver.has('reduzida')) l.push([eqReduzida(r), '#c92a2a']);
  if (ver.has('geral')) l.push([eqGeral(r), '#1864ab']);
  if (ver.has('angulo')) l.push([Number.isFinite(inclinacao(r)) ? `inclinação ${m(inclinacao(r))}, ângulo ${num(angulo(r), 1)}°` : 'sem inclinação: ângulo de 90°', '#5f3dc4']);
  return s + caixa(l);
}
function cenaCirc(ver: ReadonlySet<string>) {
  const [cx, cy] = tela(e.C);
  let s = plano() + circ();
  if (ver.has('triangulo')) { const a = 0.93; const [dx, dy] = [e.r * K * Math.cos(a), -e.r * K * Math.sin(a)]; s += `<path d="M${cx} ${cy}h${dx}v${dy}z" fill="#ffe066" fill-opacity=".5" stroke="#5f3dc4" stroke-width="4" stroke-linejoin="round"/><circle cx="${cx + dx}" cy="${cy + dy}" r="7" fill="#5f3dc4"/>${letra(`r = ${e.r}`, cx + dx / 2 - 12, cy + dy / 2 - 6, 21, '#5f3dc4', 'end')}`; }
  const l: Array<[string, string]> = [];
  if (ver.has('reduzida')) l.push([eqCirc(), '#1b6b2c']);
  if (ver.has('geral')) l.push([eqCircGeral(), '#1864ab']);
  return s + marca('C', e.C) + caixa(l);
}
function cenaPosicao(ver: ReadonlySet<string>) {
  const r = retaPor(e.A, e.B);
  const d = distancia(r, e.C);
  const tipo = posicao(r, e.C, e.r);
  const q = encontros(r, e.C, e.r);
  let s = plano() + circ() + reta(r);
  if (ver.has('distancia') && d > 0) { const n = r.a ** 2 + r.b ** 2; const k = (r.a * e.C.x + r.b * e.C.y + r.c) / n; const [x1, y1] = tela(e.C); const [x2, y2] = tela({ x: e.C.x - r.a * k, y: e.C.y - r.b * k }); s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#5f3dc4" stroke-width="5" stroke-dasharray="8 6"/>`; }
  if (ver.has('encontros')) s += q.map((p) => { const [x, y] = tela(p); return Math.abs(y - O.y) < 280 && Math.abs(x - O.x) < 368 ? `<circle cx="${x}" cy="${y}" r="9" fill="#5f3dc4" stroke="#fff" stroke-width="3"/>` : ''; }).join('');
  const l: Array<[string, string]> = [];
  if (ver.has('distancia')) l.push([`d = ${num(d, 2)} ${tipo === 'tangente' ? '=' : d < e.r ? '<' : '>'} r = ${e.r}`, '#5f3dc4']);
  if (ver.has('encontros')) l.push([q.length ? q.map((p) => `(${m(p.x, 1)}; ${m(p.y, 1)})`).join(' e ') : 'nenhum ponto em comum', '#14182b']);
  if (ver.has('tipo')) l.push([{ secante: 'reta secante', tangente: 'reta tangente', exterior: 'reta exterior' }[tipo], '#a33407']);
  return s + marca('C', e.C) + caixa(l);
}

/* ---------- Controles ---------- */
const eixo = (n: Nome, q: 'x' | 'y') => { const lim = q === 'x' ? LX : LY; const rot = `${n === 'C' ? 'Centro' : `Ponto ${n}`}: ${q}`; return { c: deslizante(rot, { min: -lim, max: lim }, (v) => m(v), (v) => (q === 'x' ? mover(n, v, e[n].y) : mover(n, e[n].x, v))), n, q }; };
const grupo = (nomes: Nome[], raio: boolean) => {
  const l = nomes.flatMap((n) => [eixo(n, 'x'), eixo(n, 'y')]);
  const r = deslizante('Raio', { min: 1, max: 5 }, String, (v) => { e.r = v; palco.atualizar(); });
  return { nos: [...l.map((x) => x.c.caixa), ...(raio ? [r.caixa] : [])], atualizar() { l.forEach((x) => x.c.definir(e[x.n][x.q])); r.definir(e.r); } };
};
const [r1, r2, c1, c2, s1] = [grupo(['A', 'B'], false), grupo(['A', 'B'], false), grupo(['C'], true), grupo(['C'], true), grupo(['A', 'B'], true)];
palco.painel('reta').append(...r1.nos);
palco.painel('circunferencia').append(...c1.nos);
palco.painel('posicao').append(...s1.nos);
const previsoes = [
  previsao({ pergunta: 'A reta passa por A(0; 1) e B(2; 5). Qual é a inclinação?', opcoes: ['2', '4', '1/2'], certa: 0, explicacao: 'Δy ÷ Δx = (5 − 1) ÷ (2 − 0) = 2. Como corta o eixo y em 1, a equação é y = 2x + 1.' }, () => { e.A = { x: 0, y: 1 }; e.B = { x: 2, y: 5 }; for (const o of ['reduzida', 'angulo']) palco.marcar(o); palco.atualizar(); }),
  previsao({ pergunta: 'Qual é o centro de (x + 2)² + (y − 1)² = 9?', opcoes: ['(2; −1)', '(−2; 1)', '(−2; 1), com raio 9'], certa: 1, explicacao: 'Os sinais aparecem trocados na equação, e o raio é a raiz de 9, ou seja, 3.' }, () => { e.C = { x: -2, y: 1 }; e.r = 3; for (const o of ['reduzida', 'triangulo']) palco.marcar(o); palco.atualizar(); }),
  previsao({ pergunta: 'A distância do centro à reta é igual ao raio. A reta é…', opcoes: ['secante', 'tangente', 'exterior'], certa: 1, explicacao: 'Ela toca a circunferência em um só ponto. Se a distância fosse menor, cortaria em dois; se fosse maior, não encostaria.' }, () => { e.C = { x: 0, y: 0 }; e.r = 5; e.A = { x: -2, y: 5 }; e.B = { x: 3, y: 5 }; for (const o of ['distancia', 'tipo', 'encontros']) palco.marcar(o); palco.atualizar(); }),
];
(['reta', 'circunferencia', 'posicao'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const ehReta = (a: number, b: number, c: number) => { const r = retaPor(e.A, e.B); return r.a === a && r.b === b && r.c === c; };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Construa a reta y = −x + 3.', explicacao: 'Bastam dois pontos dela, como (0; 3) e (3; 0).', conferir: () => ehReta(1, 1, -3), preparar: em('reta') },
  { enunciado: 'Construa uma reta perpendicular a y = 2x que passe pela origem.', explicacao: 'O produto das inclinações é −1: a perpendicular tem inclinação −1/2, por (0; 0) e (2; −1).', conferir: () => ehReta(1, 2, 0), preparar: em('reta') },
  { enunciado: 'Monte a circunferência x² + y² − 4x + 6y + 9 = 0.', explicacao: 'Completando quadrados: (x − 2)² + (y + 3)² = 4. Centro (2; −3) e raio 2.', conferir: () => e.C.x === 2 && e.C.y === -3 && e.r === 2, preparar: em('circunferencia', { C: { x: 0, y: 0 } }) },
  { enunciado: 'Com centro (0; 0) e raio 3, deixe a reta tangente à circunferência.', explicacao: 'O jeito mais simples: a reta horizontal y = 3, com A e B nessa altura.', conferir: () => e.C.x === 0 && e.C.y === 0 && e.r === 3 && posicao(retaPor(e.A, e.B), e.C, 3) === 'tangente', preparar: em('posicao', { C: { x: 0, y: 0 }, r: 3 }) },
  { enunciado: 'A reta 3x + 4y − 10 = 0 está a que distância da origem?', opcoes: ['2', '10', '5'], certa: 0, explicacao: 'd = |−10| ÷ √(3² + 4²) = 10 ÷ 5 = 2.', preparar: em('posicao', { A: { x: 2, y: 1 }, B: { x: -2, y: 4 }, C: { x: 0, y: 0 }, r: 1 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...r2.nos, ...c2.nos);

function desenhar({ aba: atual, mostrar }: Quadro<Tela>) {
  aba = atual;
  const qual = cena();
  fundo.innerHTML = qual === 'reta' ? cenaReta(mostrar) : qual === 'circunferencia' ? cenaCirc(mostrar) : cenaPosicao(mostrar);
  for (const { n, no, rotular } of alcas) {
    no.setAttribute('display', (n === 'C' ? qual !== 'reta' : qual !== 'circunferencia') ? 'inline' : 'none');
    no.setAttribute('transform', `translate(${tela(e[n]).join(' ')})`);
    rotular(`${n === 'C' ? 'Centro' : `Ponto ${n}`} em ${m(e[n].x)}; ${m(e[n].y)}. Setas movem.`);
  }
  for (const c of [r1, r2, c1, c2, s1]) c.atualizar();
  r2.nos.forEach((n) => (n.hidden = bancada === 'circunferencia'));
  c2.nos.forEach((n) => (n.hidden = bancada !== 'circunferencia'));
}
palco.marcar('reduzida');
palco.iniciar();
