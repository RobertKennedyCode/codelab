/** Balança com frasco e câmara de moléculas, em SVG (texto). */
import { br, figuras, reagir, type Ensaio, type Sintese } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const BOCA = { x: 500, y: 150 };

const bolhas = (n: number, t: number) => Array.from({ length: n }, (_, i) => {
  const f = (t * (0.6 + (i % 4) * 0.2) + i * 0.137) % 1;
  return `<circle cx="${425 + ((i * 47) % 150)}" cy="${430 - f * 95}" r="${3 + (i % 3) * 2}" fill="#fff" fill-opacity=".7" stroke="#4c6ef5" stroke-width="1.5"/>`;
}).join('');
/** Moléculas do gás que entra ou sai pela boca do frasco. */
const gas = (cor: string, t: number, sai: boolean, fechado: boolean) => Array.from({ length: 9 }, (_, i) => {
  const f = (t * 0.35 + i / 9) % 1;
  const g = sai ? f : 1 - f;
  const x = fechado ? 455 + ((i * 37) % 90) + Math.sin(t * 2 + i) * 14 : 500 + Math.sin(i * 2.4) * (12 + g * g * 150);
  const y = fechado ? 230 + ((i * 29) % 80) + Math.cos(t * 2.4 + i) * 12 : 300 - g * 240;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle cx="-6" r="7" fill="${cor}" stroke="#14182b" stroke-width="1.5"/><circle cx="6" r="7" fill="${cor}" stroke="#14182b" stroke-width="1.5"/></g>`;
}).join('');

export function balanca(e: Ensaio, fechado: boolean, iniciado: boolean, p: number, t: number, valor: number) {
  const vidro = '<path d="M460 150v70L395 420q-14 45 35 45h140q49 0 35-45l-65-200v-70" fill="#e7f5ff" fill-opacity=".45" stroke="#14182b" stroke-width="6" stroke-linejoin="round"/>';
  let dentro = '';
  if (e.id === 'vinagre') dentro = `<path d="M416 355h168l22 70q12 36-36 36H430q-48 0-36-36z" fill="#fff3bf"/>${iniciado ? bolhas(Math.round(30 * (1 - p * 0.7)), t) + (p < 1 ? gas('#adb5bd', t, true, fechado) : fechado ? gas('#adb5bd', t, true, true) : '') : ''}`;
  if (e.id === 'palha') {
    const quente = iniciado && p < 1;
    dentro = Array.from({ length: 40 }, (_, i) => {
      const x = 418 + ((i * 53) % 150);
      const y = 418 + ((i * 29) % 40);
      const cor = !iniciado ? '#868e96' : i / 40 < p ? '#6b2d1a' : '#868e96';
      return `<path d="M${x} ${y}q${18 - (i % 5) * 9} -30 ${34 - (i % 7) * 10} ${(i % 3) * 7}" fill="none" stroke="${quente && Math.abs(i / 40 - p) < 0.12 ? '#ff922b' : cor}" stroke-width="4"/>`;
    }).join('') + (quente ? gas('#e03131', t, false, fechado) : '');
  }
  if (e.id === 'precipitado') {
    dentro = `<path d="M416 355h168l22 70q12 36-36 36H430q-48 0-36-36z" fill="#74c0fc"/>${iniciado ? Array.from({ length: Math.round(60 * p) }, (_, i) => `<circle cx="${412 + ((i * 67) % 176)}" cy="${Math.min(454, 362 + ((t * 25 + i * 31) % 120))}" r="${4 + (i % 3) * 2}" fill="#1864ab"/>`).join('') : ''}`;
  }
  return `<path d="M340 478h320l26 92H314z" fill="#495057" stroke="#14182b" stroke-width="4"/>
    <rect x="350" y="466" width="300" height="14" rx="6" fill="#adb5bd" stroke="#14182b" stroke-width="3"/>
    <rect x="405" y="496" width="190" height="56" rx="8" fill="#d3f9d8" stroke="#14182b" stroke-width="3"/>
    ${txt(`${br(valor)} g`, 500, 534, 'style="font-size:32px"')}
    ${dentro}${vidro}`;
}

export const rolha = () => '<path d="M-44-22h88l-8 44h-72z" fill="#b5651d" stroke="#14182b" stroke-width="4"/><rect class="pega" x="-60" y="-44" width="120" height="88"/>';

/* ---------- Proporções: moléculas em movimento ---------- */
function molecula(tipo: string, x: number, y: number, giro: number) {
  const b = (cx: number, cy: number, r: number, cor: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cor}" stroke="#14182b" stroke-width="1.6"/>`;
  const forma: Record<string, string> = {
    hidrogênio: b(-6, 0, 8, '#f1f3f5') + b(6, 0, 8, '#f1f3f5'),
    oxigênio: b(-9, 0, 11, '#e03131') + b(9, 0, 11, '#e03131'),
    magnésio: b(0, 0, 13, '#69db7c'),
    carbono: b(0, 0, 13, '#495057'),
    água: b(-11, 8, 8, '#f1f3f5') + b(11, 8, 8, '#f1f3f5') + b(0, 0, 12, '#e03131'),
    'óxido de magnésio': b(-8, 0, 13, '#69db7c') + b(10, 0, 11, '#e03131'),
    'gás carbônico': b(-18, 0, 11, '#e03131') + b(18, 0, 11, '#e03131') + b(0, 0, 12, '#495057'),
  };
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(0)})">${forma[tipo]}</g>`;
}
const dobrar = (v: number, l: number) => {
  const m = ((v % (2 * l)) + 2 * l) % (2 * l);
  return m > l ? 2 * l - m : m;
};

export function camara(s: Sintese, ma: number, mb: number, p: number, t: number, grafico: boolean) {
  const r = reagir(s, ma, mb);
  const l = grafico ? 360 : 640;
  const x0 = 170;
  let n = 0;
  const grupo = (tipo: string, quantos: number) => Array.from({ length: quantos }, () => {
    const i = n++;
    return molecula(tipo, x0 + 30 + dobrar(i * 97 + t * (30 + (i % 5) * 12), l - 60), 110 + dobrar(i * 61 + t * (22 + (i % 7) * 9), 240), t * (i % 2 ? 40 : -40) + i * 33);
  }).join('');
  const nA = figuras(ma, s.a.molar);
  const nB = figuras(mb, s.b.molar);
  const usadoA = Math.round(figuras(r.usadoA, s.a.molar) * p);
  const usadoB = Math.round(figuras(r.usadoB, s.b.molar) * p);
  const prod = Math.round(figuras(r.usadoA, s.a.molar) * (s.coef[2] / s.coef[0]) * p);
  const moleculas = grupo(s.a.nome, nA - usadoA) + grupo(s.b.nome, nB - usadoB) + grupo(s.produto, prod);
  const molar = (s.coef[0] * s.a.molar + s.coef[1] * s.b.molar) / s.coef[2];
  const barra = (x: number, v: number, cor: string, nome: string) => `<rect x="${x}" y="${510 - v * 1.6}" width="70" height="${v * 1.6}" fill="${cor}" stroke="#14182b" stroke-width="2"/>${txt(`${br(v, 1)} g`, x + 35, 502 - v * 1.6)}${txt(nome, x + 35, 537)}`;
  const agora = { a: ma - r.usadoA * p, b: mb - r.usadoB * p, c: r.produto * p };
  let g = '';
  if (grafico) {
    // Produto formado em função da massa do reagente A, com a massa de B fixa.
    const maxP = (s.coef[2] * molar * s.a.max) / s.coef[0] / s.a.molar;
    const px = (a: number) => 575 + (a / s.a.max) * 245;
    const py = (v: number) => 350 - (v / maxP) * 210;
    const pontos = Array.from({ length: 49 }, (_, i) => (s.a.max * i) / 48).map((a) => `${px(a).toFixed(1)},${py(reagir(s, a, mb).produto).toFixed(1)}`).join(' ');
    g = `<rect x="548" y="96" width="300" height="290" rx="12" fill="#fff" stroke="#14182b" stroke-width="2"/><path d="M575 130v220h255" fill="none" stroke="#14182b" stroke-width="3"/>
      <polyline points="${pontos}" fill="none" stroke="#2b3fb8" stroke-width="5"/><circle cx="${px(ma)}" cy="${py(r.produto)}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>
      ${txt('produto (g)', 640, 122)}${txt(`massa de ${s.a.nome} (g)`, 700, 377)}`;
  }
  return `<rect x="${x0}" y="80" width="${l}" height="300" rx="16" fill="#f8fbff" stroke="#14182b" stroke-width="5"/>${moleculas}${g}
    ${txt(s.equacao, x0 + l / 2, 62, 'style="font-size:26px"')}
    <path d="M190 510h620" stroke="#14182b" stroke-width="4"/>
    ${barra(260, agora.a, '#dee2e6', s.a.nome)}${barra(465, agora.b, '#ffa8a8', s.b.nome)}${barra(670, agora.c, '#74c0fc', s.produto === 'óxido de magnésio' ? 'MgO' : s.produto)}`;
}
