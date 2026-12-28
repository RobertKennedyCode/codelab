/** Cenas: balança de pratos e máquina de operações. */
import { tx } from '../mat6/svg';
import { aplicar, escrever, expressao, inclinacao, massa, numero, resolver, type Equacao, type Lado, type Maquina } from './calculos';

export const PRATOS = [300, 700];
const caixa = (x: number, y: number) => `<g transform="translate(${x} ${y})"><rect width="50" height="50" rx="7" fill="#7048e8" stroke="#3b2a8a" stroke-width="3"/><path d="M4 12h42" stroke="#b197fc" stroke-width="3"/>${tx('x', 25, 36, '', '#fff')}</g>`;
export const peso = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M5 0h22l5 30H0z" fill="#868e96" stroke="#343a40" stroke-width="3" stroke-linejoin="round"/>${tx('1', 16, 23, 'p', '#fff')}</g>`;

function prato(cx: number, y: number, l: Lado) {
  let s = `<path d="M${cx - 140} ${y}h280l-24 22H${cx - 116}z" fill="#f59f00" stroke="#8a5a00" stroke-width="4"/>`;
  const linhasDePeso = Math.ceil(l.pesos / 8);
  for (let i = 0; i < l.pesos; i++) {
    const nesta = Math.min(8, l.pesos - Math.floor(i / 8) * 8);
    s += peso(cx - nesta * 17 + (i % 8) * 34, y - 32 - Math.floor(i / 8) * 33);
  }
  for (let i = 0; i < l.caixas; i++) {
    const nesta = Math.min(4, l.caixas - Math.floor(i / 4) * 4);
    s += caixa(cx - nesta * 28 + (i % 4) * 56, y - 52 - linhasDePeso * 33 - Math.floor(i / 4) * 54);
  }
  return s;
}

/** Peças que saíram do prato sobem e desaparecem. */
function saindo(cx: number, y: number, antes: Lado, agora: Lado, f: number) {
  const [c, p] = [Math.max(0, antes.caixas - agora.caixas), Math.max(0, antes.pesos - agora.pesos)];
  if (!c && !p) return '';
  const pecas = Array.from({ length: Math.min(6, c) }, (_, i) => caixa(cx - Math.min(6, c) * 28 + i * 56, y - 190)).join('') + Array.from({ length: Math.min(16, p) }, (_, i) => peso(cx - Math.min(8, p) * 17 + (i % 8) * 34, y - 130 - Math.floor(i / 8) * 33)).join('');
  return `<g opacity="${(1 - f).toFixed(2)}" transform="translate(0 ${(-110 * f).toFixed(1)})">${pecas}</g>`;
}

export function cenaBalanca(e: Equacao, mostrar: ReadonlySet<string>, passos: string[], movimento?: { antes: Equacao; f: number }) {
  const parado = inclinacao(e);
  // Ao mudar, os pratos oscilam um pouco antes de parar.
  const t = movimento ? parado + (inclinacao(movimento.antes) - parado) * (1 - Math.min(1, movimento.f * 2)) + 0.35 * Math.sin(movimento.f * 5 * Math.PI) * (1 - movimento.f) : parado;
  const y = [400 - t * 26, 400 + t * 26];
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff9db"/>${Array.from({ length: 26 }, (_, i) => `<path d="M${-460 + i * 80} -2000V520" stroke="#fff3bf" stroke-width="26"/>`).join('')}<path d="M-2000 520H3000V3000H-2000z" fill="#c98a3b"/><path d="M-2000 522H3000" stroke="#8a5a22" stroke-width="7"/>
    <path d="M460 560l40-100 40 100z" fill="#495057"/><rect x="420" y="552" width="160" height="20" rx="8" fill="#343a40"/>
    <path d="M${PRATOS[0]} ${y[0] + 60}L${PRATOS[1]} ${y[1] + 60}" stroke="#343a40" stroke-width="16" stroke-linecap="round"/><path d="M500 ${400 + 60}v40" stroke="#343a40" stroke-width="14"/><circle cx="500" cy="460" r="16" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  PRATOS.forEach((cx, i) => {
    s += `<path d="M${cx} ${y[i] + 60}v-38" stroke="#343a40" stroke-width="10"/>` + prato(cx, y[i], i ? e.dir : e.esq);
  });
  if (movimento) s += saindo(PRATOS[0], y[0], movimento.antes.esq, e.esq, movimento.f) + saindo(PRATOS[1], y[1], movimento.antes.dir, e.dir, movimento.f);
  s += `<rect x="250" y="16" width="500" height="50" rx="14" fill="#fff" stroke="${parado ? '#c92a2a' : '#087f5b'}" stroke-width="4"/>${tx(parado ? 'Desequilibrada!' : 'Em equilíbrio', 500, 49, '', parado ? '#c92a2a' : '#087f5b')}`;
  if (mostrar.has('equacao')) s += `<rect x="300" y="74" width="400" height="44" rx="12" fill="#fff"/>` + tx(parado ? escrever(e).replace('=', '≠') : escrever(e), 500, 106, '', '#14182b');
  if (mostrar.has('massas')) s += tx(`${massa(e.esq, e.x)} kg`, PRATOS[0], 556, '', '#14182b') + tx(`${massa(e.dir, e.x)} kg`, PRATOS[1], 556, '', '#14182b');
  if (mostrar.has('passos') && passos.length) s += `<rect x="190" y="574" width="620" height="28" rx="8" fill="#fff"/>` + tx(passos.slice(-4).join('  →  '), 500, 595, 'p', '#5f3dc4');
  return s;
}

const POSTOS = [200, 390, 600, 800];
/** Engrenagem que gira com a esteira. */
const engrenagem = (x: number, y: number, r: number, giro: number, cor: string) => `<g transform="translate(${x} ${y}) rotate(${giro.toFixed(0)})">${Array.from({ length: 8 }, (_, i) => `<rect transform="rotate(${i * 45})" x="${-r * 0.2}" y="${-r - 7}" width="${r * 0.4}" height="14" rx="2" fill="${cor}" stroke="#14182b" stroke-width="2"/>`).join('')}<circle r="${r}" fill="${cor}" stroke="#14182b" stroke-width="3"/><circle r="${r * 0.35}" fill="#fff" stroke="#14182b" stroke-width="3"/></g>`;
const bloco = (x: number, texto: string, cor: string, t: number, dentro: boolean) => `${engrenagem(x - 34, 176, 22, t * 200, '#adb5bd')}${engrenagem(x + 14, 168, 17, -t * 260, '#ced4da')}<path d="M${x + 38} 184v-30h18v30" fill="#868e96" stroke="#14182b" stroke-width="3"/>${[0, 1, 2].map((i) => { const f = (t * 0.9 + i / 3) % 1; return dentro ? `<circle cx="${x + 47 + 10 * Math.sin(f * 6)}" cy="${150 - f * 60}" r="${7 + f * 12}" fill="#fff" stroke="#adb5bd" stroke-width="2" opacity="${(1 - f).toFixed(2)}"/>` : ''; }).join('')}<g transform="translate(${dentro ? 2.5 * Math.sin(t * 60) : 0} 0)"><path d="M${x - 52} 298v50M${x + 52} 298v50" stroke="#14182b" stroke-width="8"/><rect x="${x - 60}" y="180" width="120" height="120" rx="18" fill="${cor}" stroke="#14182b" stroke-width="4"/>
  <circle cx="${x - 36}" cy="200" r="6" fill="#fff" opacity=".7"/><circle cx="${x + 36}" cy="200" r="6" fill="#fff" opacity=".7"/>${tx(texto, x, 252, 'g', '#fff')}</g>`;

/** Posição da ficha: `t` de 0 a 3 na ida, de 3 a 6 na volta. */
export const xDaFicha = (t: number) => {
  const p = t <= 3 ? t : 6 - t;
  const i = Math.min(2, Math.floor(p));
  return POSTOS[i] + (POSTOS[i + 1] - POSTOS[i]) * (p - i);
};

export function cenaMaquina(m: Maquina, t: number, mostrar: ReadonlySet<string>) {
  const x = resolver(m);
  const sabe = mostrar.has('solucao');
  const volta = t > 3;
  // O valor muda quando a ficha passa pelo meio de cada bloco.
  const rotulo = !volta
    ? t < 1 ? (sabe ? numero(x) : 'x') : t < 2 ? (sabe ? numero(m.a * x) : `${numero(m.a)}x`) : numero(m.c)
    : t <= 4 ? numero(m.c) : t <= 5 ? numero(m.c - m.b) : numero(x);
  const xf = xDaFicha(t);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${-500 + i * 100} -2000V470" stroke="#d0ebff" stroke-width="4"/>`).join('')}<path d="M-2000 470H3000V3000H-2000z" fill="#adb5bd"/>
    <rect x="160" y="346" width="680" height="28" rx="14" fill="#343a40"/>${Array.from({ length: 17 }, (_, i) => `<g transform="translate(${176 + i * 40.5} 360) rotate(${((volta ? -1 : 1) * t * 300).toFixed(0)})"><circle r="9" fill="#868e96"/><path d="M-6 0H6" stroke="#fff" stroke-width="3"/></g>`).join('')}
    ${bloco(390, `× ${m.a < 0 ? `(${numero(m.a)})` : numero(m.a)}`, '#e8590c', t, Math.abs(xf - 390) < 62)}${bloco(600, `${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)}`, '#087f5b', t, Math.abs(xf - 600) < 62)}
    ${tx('entrada', 200, 410, 'p')}${tx('saída', 800, 410, 'p')}
    <g transform="translate(${xDaFicha(t)} 324)"><circle r="34" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>${tx(rotulo, 0, 8)}</g>
    <rect x="740" y="204" width="120" height="70" rx="14" fill="#fff" stroke="#14182b" stroke-width="3"/>${tx('resultado', 800, 228, 'p')}${tx(numero(m.c), 800, 262, '', '#1864ab')}`;
  s += tx(volta ? 'Voltando: desfazendo as operações' : 'Indo: fazendo as operações', 500, 126, 'p halo');
  if (mostrar.has('equacao')) s += `<rect x="280" y="40" width="440" height="56" rx="14" fill="#fff"/>` + tx(`${expressao(m.a, 0)} ${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)} = ${numero(m.c)}`, 500, 78, 'g');
  if (mostrar.has('inversas')) s += `<rect x="180" y="490" width="640" height="44" rx="12" fill="#fff"/>` + tx(`Volta: primeiro ${m.b < 0 ? '+' : '−'} ${Math.abs(m.b)}, depois ÷ ${m.a < 0 ? `(${numero(m.a)})` : numero(m.a)}`, 500, 519, 'p', '#5f3dc4');
  if (sabe) s += `<rect x="260" y="542" width="480" height="46" rx="12" fill="#fff" stroke="#087f5b" stroke-width="4"/>` + tx(`x = ${numero(x)}  (${numero(m.a)} · ${x < 0 ? `(${numero(x)})` : numero(x)} ${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)} = ${numero(aplicar(m, x))})`, 500, 573, 'p');
  return s;
}
