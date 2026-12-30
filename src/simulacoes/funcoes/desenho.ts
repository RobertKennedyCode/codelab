/** Cenas: a máquina de funções, o plano com tabela e o teste da reta vertical. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { formula, JANELA, RELACOES, valor, type Familia, type IdRelacao } from './calculos';

export const PLANO = { cx: 500, cy: 289, ux: 45, uy: 23 };
export const X = (x: number) => PLANO.cx + x * PLANO.ux;
export const Y = (y: number) => PLANO.cy - y * PLANO.uy;
// Os dois cartões de baixo acompanham as bordas do plano.
const ESQ = X(-JANELA.x) - 14;
const CARTAO = JANELA.x * PLANO.ux + 14 - 8;
const DIR = X(0) + 8;

function plano() {
  let s = fundo('#e7f5ff') + `<rect x="${X(-JANELA.x) - 14}" y="${Y(JANELA.y) - 16}" width="${2 * JANELA.x * PLANO.ux + 28}" height="${2 * JANELA.y * PLANO.uy + 32}" rx="12" fill="#fff" stroke="#1864ab" stroke-width="3"/>`;
  for (let x = -JANELA.x; x <= JANELA.x; x++) s += `<path d="M${X(x)} ${Y(JANELA.y)}V${Y(-JANELA.y)}" stroke="#dee2e6" stroke-width="1.5"/>`;
  for (let y = -JANELA.y; y <= JANELA.y; y += 2) s += `<path d="M${X(-JANELA.x)} ${Y(y)}H${X(JANELA.x)}" stroke="#dee2e6" stroke-width="1.5"/>`;
  s += `<path d="M${X(-JANELA.x)} ${Y(0)}H${X(JANELA.x)}M${X(0)} ${Y(JANELA.y)}V${Y(-JANELA.y)}" stroke="#14182b" stroke-width="3"/>`;
  for (let x = -JANELA.x; x <= JANELA.x; x += 2) if (x) s += tx(num(x), X(x), Y(0) + 28, 'p halo', '#495057');
  for (let y = -8; y <= 8; y += 4) if (y) s += tx(num(y), X(0) - 10, Y(y) + 7, 'p halo', '#495057', 'end');
  s += tx('x', X(JANELA.x) - 6, Y(0) - 12) + tx('y', X(0) + 16, Y(JANELA.y) + 14);
  return s;
}

/** Caminho de uma função, cortado onde sai da janela. */
function curva(f: (x: number) => number, cor: string) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 240; i++) {
    const x = -JANELA.x + (i / 240) * 2 * JANELA.x;
    const y = f(x);
    if (Math.abs(y) > JANELA.y) { dentro = false; continue; }
    d += `${dentro ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
    dentro = true;
  }
  return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="5" stroke-linecap="round"/>`;
}

export function cenaGrafico(fam: Familia, a: number, b: number, px: number, mostrar: ReadonlySet<string>) {
  let s = plano();
  if (mostrar.has('curva')) s += curva((x) => valor(fam, a, b, x), '#e8590c');
  if (mostrar.has('pontos'))
    for (let x = -JANELA.x; x <= JANELA.x; x++) {
      const y = valor(fam, a, b, x);
      if (Math.abs(y) <= JANELA.y) s += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#1864ab" stroke="#fff" stroke-width="2"/>`;
    }
  const py = valor(fam, a, b, px);
  if (Math.abs(py) <= JANELA.y)
    s += `<path d="M${X(px)} ${Y(0)}V${Y(py)}H${X(0)}" fill="none" stroke="#6b21a8" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${X(px)}" cy="${Y(py)}" r="10" fill="#6b21a8" stroke="#fff" stroke-width="3"/>`;
  s += cartao(ESQ, 540, CARTAO, 54, '#1864ab') + tx(mostrar.has('formula') ? formula(fam, a, b) : 'y = ?', ESQ + CARTAO / 2, 577, 'g');
  s += cartao(DIR, 540, CARTAO, 54, '#6b21a8') + tx(`x = ${num(px)}  →  y = ${num(py)}`, DIR + CARTAO / 2, 576);
  return s;
}

const engrenagem = (x: number, y: number, r: number, giro: number, cor: string) =>
  `<g transform="translate(${x} ${y}) rotate(${giro})">${Array.from({ length: 8 }, (_, i) => `<rect x="${-r / 5}" y="${-r - 10}" width="${(2 * r) / 5}" height="16" rx="3" fill="${cor}" transform="rotate(${i * 45})"/>`).join('')}<circle r="${r}" fill="${cor}"/><circle r="${r / 3}" fill="#343a40"/></g>`;

/** `t` de 0 a 1: a ficha com x entra, a máquina trabalha e a ficha com y sai. */
export function cenaMaquina(x: number | null, y: number, t: number, texto: string, historico: Array<[number, number]>, mostrar: ReadonlySet<string>) {
  let s = fundo('#2b2d42') + `<rect x="-2000" y="330" width="5000" height="3000" fill="#3d405b"/>`;
  s += `<rect x="150" y="250" width="700" height="30" rx="15" fill="#868e96"/>${Array.from({ length: 15 }, (_, i) => `<circle cx="${170 + i * 47}" cy="265" r="10" fill="#495057"/>`).join('')}`;
  const ficha = (cx: number, t2: string, cor: string) => `<circle cx="${cx}" cy="215" r="36" fill="${cor}" stroke="#fff" stroke-width="5"/>${tx(t2, cx, 224, 'g')}`;
  if (x !== null && t < 0.5) s += ficha(200 + t * 2 * 240, num(x), '#74c0fc');
  if (x !== null && t > 0.5) s += ficha(560 + (t - 0.5) * 2 * 230, num(y), '#8ce99a');
  s += `<rect x="370" y="90" width="260" height="220" rx="28" fill="#f76707" stroke="#ffd8a8" stroke-width="7"/><rect x="340" y="185" width="50" height="80" rx="10" fill="#343a40"/><rect x="610" y="185" width="50" height="80" rx="10" fill="#343a40"/>`;
  const giro = x === null ? 0 : t * 360;
  s += engrenagem(450, 230, 34, giro, '#ffd43b') + engrenagem(548, 240, 24, -giro * 1.4, '#adb5bd');
  s += `<rect x="395" y="110" width="210" height="56" rx="10" fill="#14182b"/>` + tx(mostrar.has('regra') ? texto : 'regra secreta', 500, 147, mostrar.has('regra') ? '' : 'p', '#8ce99a');
  s += tx('entrada x', 225, 320, 'p', '#a5d8ff') + tx('saída y', 775, 320, 'p', '#b2f2bb');
  s += cartao(150, 350, 700, 226, '#f76707');
  s += tx('Registro da máquina', 500, 382, 'p', '#495057') + tx('x', 205, 440, '', '#1864ab') + tx('y', 205, 500, '', '#146c2e');
  s += `<path d="M175 462H825M235 405V525" stroke="#adb5bd" stroke-width="2"/>`;
  historico.slice(-8).forEach(([hx, hy], i) => {
    s += tx(num(hx), 272 + i * 74, 440) + tx(num(hy), 272 + i * 74, 500);
  });
  if (!historico.length) s += tx('Ponha um número na máquina', 540, 440, 'p', '#495057');
  s += tx('O mesmo x sempre dá o mesmo y', 500, 556, 'p', '#495057');
  return s;
}

export function cenaTeste(id: IdRelacao, x: number, mostrar: ReadonlySet<string>) {
  const r = RELACOES[id];
  let s = plano();
  if (id === 'vertical') s += `<path d="M${X(2)} ${Y(JANELA.y)}V${Y(-JANELA.y)}" stroke="#e8590c" stroke-width="5"/>`;
  else if (id === 'escada') {
    for (let k = -3; k < 3; k++) {
      const y = 2 * k + 1;
      s += `<path d="M${X(2 * k)} ${Y(y)}H${X(2 * k + 2)}" stroke="#e8590c" stroke-width="5"/><circle cx="${X(2 * k)}" cy="${Y(y)}" r="8" fill="#e8590c"/><circle cx="${X(2 * k + 2)}" cy="${Y(y)}" r="7" fill="#fff" stroke="#e8590c" stroke-width="3"/>`;
    }
  } else if (id === 'circulo') s += `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${5 * PLANO.ux}" ry="${5 * PLANO.uy}" fill="none" stroke="#e8590c" stroke-width="5"/>`;
  else if (id === 'deitada') {
    const pontos = Array.from({ length: 121 }, (_, i) => -Math.sqrt(30) + (i / 120) * 2 * Math.sqrt(30)).map((y) => `${X((y * y) / 3 - 4)},${Y(y)}`);
    s += `<polyline points="${pontos.join(' ')}" fill="none" stroke="#e8590c" stroke-width="5"/>`;
  } else s += curva((v) => r.ys(v)[0] ?? 99, '#e8590c');
  const ys = r.ys(x);
  s += `<path d="M${X(x)} ${Y(JANELA.y)}V${Y(-JANELA.y)}" stroke="#6b21a8" stroke-width="4" stroke-dasharray="10 7"/>`;
  if (mostrar.has('pontos')) for (const y of ys) if (Math.abs(y) < JANELA.y) s += `<circle cx="${X(x)}" cy="${Y(y)}" r="10" fill="#6b21a8" stroke="#fff" stroke-width="3"/>`;
  if (mostrar.has('contagem')) {
    const q = id === 'vertical' && ys.length ? 'infinitos pontos' : `${ys.length} ${ys.length === 1 ? 'ponto' : 'pontos'}`;
    s += cartao(DIR, 540, CARTAO, 54, '#6b21a8') + tx(`Em x = ${num(x)}: ${q}`, DIR + CARTAO / 2, 576);
  }
  if (mostrar.has('veredito')) s += cartao(ESQ, 540, CARTAO, 54, r.funcao ? '#146c2e' : '#a61e1e') + tx(r.funcao ? '✔ é função de x' : '✘ não é função de x', ESQ + CARTAO / 2, 576, '', r.funcao ? '#146c2e' : '#a61e1e');
  return s;
}
