import { cartao, fundo, num, tx } from '../mat8/ui';
import { entre, solucoes, type Expressao } from './calculos';

export function cenaMaquina(e: Expressao, x: number, y: number, registros: Array<[number, number, number]>, mostrar: ReadonlySet<string>) {
  const v = e.valor(x, y);
  let s = fundo('#eef2ff');
  const ficha = (cx: number, letra: string, valor: number, cor: string) =>
    `<circle cx="${cx}" cy="70" r="42" fill="${cor}" stroke="#14182b" stroke-width="4"/>` + tx(`${letra} = ${num(valor)}`, cx, 78, '', '#fff');
  s += ficha(e.usaY ? 270 : 350, 'x', x, '#1c7ed6') + (e.usaY ? ficha(430, 'y', y, '#c2255c') : '');
  s += `<path d="M250 130h200l-40 60h-120z" fill="#adb5bd" stroke="#495057" stroke-width="4"/>
    <rect x="180" y="190" width="340" height="200" rx="26" fill="#5f3dc4" stroke="#35216f" stroke-width="5"/>
    <circle cx="215" cy="355" r="14" fill="#ffd43b"/><circle cx="250" cy="355" r="14" fill="#51cf66"/>
    <rect x="210" y="225" width="280" height="90" rx="14" fill="#fff"/>` + tx(e.texto, 350, 283, 'gg');
  s += `<path d="M350 390v36m-18-18l18 18 18-18" fill="none" stroke="#14182b" stroke-width="8"/>`;
  s += cartao(180, 440, 340, 120, '#2f9e44');
  if (mostrar.has('substituicao')) s += tx(e.substituir(entre(x), entre(y)), 350, 480, '');
  s += tx(mostrar.has('resultado') ? `valor = ${num(v)}` : 'valor = ?', 350, 535, 'g', '#146c2e');
  s += cartao(575, 50, 275, 510) + tx('Registros', 712, 86, '') + tx(e.usaY ? 'x ; y' : 'x', 650, 122, 'p', '#495057') + tx('valor', 790, 122, 'p', '#495057') + `<path d="M595 134h235M735 100V540" stroke="#adb5bd" stroke-width="2"/>`;
  registros.slice(-10).forEach(([a, b, r], i) => {
    s += tx(e.usaY ? `${num(a)} ; ${num(b)}` : num(a), 650, 164 + i * 38, '') + tx(num(r), 790, 164 + i * 38, '');
  });
  return s;
}

export const BLOCOS = { x: 170, y: 330, max: 10 };
export const unidade = (a: number) => Math.min(22, 660 / (a * BLOCOS.max + (a - 1)));

export function cenaQuadrados(a: number, b: number, x: number, mostrar: ReadonlySet<string>) {
  const u = unidade(a);
  const lado = x * u;
  const area = a * x * x;
  let s = fundo('#fff4e6');
  s += tx(`${a === 1 ? '' : a}x² = ${b}`, 500, 66, 'gg');
  for (let i = 0; i < a; i++) {
    const px = BLOCOS.x + i * (lado + u);
    s += `<rect x="${px}" y="${BLOCOS.y - lado}" width="${lado}" height="${lado}" fill="#ffc078" stroke="#a84300" stroke-width="3"/>`;
    for (let k = 1; k < x; k++) s += `<path d="M${px + k * u} ${BLOCOS.y - lado}v${lado}M${px} ${BLOCOS.y - k * u}h${lado}" stroke="#a84300" stroke-width="1" opacity=".5"/>`;
    s += tx('x', px + lado / 2, BLOCOS.y + 24, 'p');
  }
  // Comparação: barra da área montada contra a barra do valor pedido.
  const escala = 520 / Math.max(b, area, 1);
  s += tx('área montada', 290, 405, 'p', '#14182b', 'end') + `<rect x="300" y="386" width="${area * escala}" height="28" fill="#f08c00"/>`;
  s += tx('meta', 290, 447, 'p', '#14182b', 'end') + `<rect x="300" y="428" width="${b * escala}" height="28" fill="#4263eb"/>` + tx(b, 312 + b * escala, 449, 'p', '#14182b', 'start');
  if (mostrar.has('area')) s += tx(`${a} · ${num(x)}² = ${num(area)}`, 500, 490, '', '#a84300');
  const sol = solucoes(a, b);
  const rx = (v: number) => 500 + v * 30;
  s += `<path d="M180 545H820" stroke="#14182b" stroke-width="4"/>`;
  for (let k = -10; k <= 10; k++) s += `<path d="M${rx(k)} 537v16" stroke="#14182b" stroke-width="2"/>` + (k % 5 === 0 ? tx(k, rx(k), 578, 'p') : '');
  s += `<circle cx="${rx(x)}" cy="545" r="9" fill="#f08c00" stroke="#14182b" stroke-width="3"/>`;
  if (mostrar.has('solucoes'))
    for (const v of sol) s += `<circle cx="${rx(v)}" cy="545" r="11" fill="#2f9e44"/>` + tx(num(v, 2), rx(v), 525, 'p halo', '#146c2e');
  if (mostrar.has('passos')) {
    const q = b / a;
    s += cartao(590, 90, 260, 130, '#5f3dc4') + tx(`x² = ${b} ÷ ${a} = ${num(q, 2)}`, 720, 135, 'p') + tx(`x = ±√${num(q, 2)}`, 720, 170, '') + tx(Number.isInteger(Math.sqrt(q)) ? `x = ${Math.sqrt(q)} ou x = −${Math.sqrt(q)}` : `x ≈ ±${num(Math.sqrt(q), 2)}`, 720, 205, 'p');
  }
  return s;
}
