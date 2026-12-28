/** Cenas: balança de pratos e máquina de operações. */
import { tx } from '../mat6/svg';
import { aplicar, escrever, inclinacao, massa, numero, resolver, type Equacao, type Lado, type Maquina } from './calculos';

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

export function cenaBalanca(e: Equacao, mostrar: ReadonlySet<string>, passos: string[]) {
  const t = inclinacao(e);
  const y = [400 - t * 26, 400 + t * 26];
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff9db"/><path d="M-2000 520H3000V3000H-2000z" fill="#c98a3b"/>
    <path d="M460 560l40-100 40 100z" fill="#495057"/><rect x="420" y="552" width="160" height="20" rx="8" fill="#343a40"/>
    <path d="M${PRATOS[0]} ${y[0] + 60}L${PRATOS[1]} ${y[1] + 60}" stroke="#343a40" stroke-width="16" stroke-linecap="round"/><path d="M500 ${400 + 60}v40" stroke="#343a40" stroke-width="14"/><circle cx="500" cy="460" r="16" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  PRATOS.forEach((cx, i) => {
    s += `<path d="M${cx} ${y[i] + 60}v-38" stroke="#343a40" stroke-width="10"/>` + prato(cx, y[i], i ? e.dir : e.esq);
  });
  s += `<rect x="250" y="16" width="500" height="50" rx="14" fill="#fff" stroke="${t ? '#c92a2a' : '#087f5b'}" stroke-width="4"/>${tx(t ? 'Desequilibrada!' : 'Em equilíbrio', 500, 49, '', t ? '#c92a2a' : '#087f5b')}`;
  if (mostrar.has('equacao')) s += `<rect x="300" y="74" width="400" height="44" rx="12" fill="#fff"/>` + tx(t ? escrever(e).replace('=', '≠') : escrever(e), 500, 106, '', '#14182b');
  if (mostrar.has('massas')) s += tx(`${massa(e.esq, e.x)} kg`, PRATOS[0], 556, '', '#14182b') + tx(`${massa(e.dir, e.x)} kg`, PRATOS[1], 556, '', '#14182b');
  if (mostrar.has('passos') && passos.length) s += `<rect x="190" y="574" width="620" height="28" rx="8" fill="#fff"/>` + tx(passos.slice(-4).join('  →  '), 500, 595, 'p', '#5f3dc4');
  return s;
}

const POSTOS = [200, 390, 600, 800];
const bloco = (x: number, texto: string, cor: string) => `<rect x="${x - 60}" y="180" width="120" height="120" rx="18" fill="${cor}" stroke="#14182b" stroke-width="4"/>
  <circle cx="${x - 36}" cy="200" r="6" fill="#fff" opacity=".7"/><circle cx="${x + 36}" cy="200" r="6" fill="#fff" opacity=".7"/>${tx(texto, x, 252, 'g', '#fff')}`;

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
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><path d="M-2000 470H3000V3000H-2000z" fill="#adb5bd"/>
    <rect x="160" y="346" width="680" height="28" rx="14" fill="#343a40"/>${Array.from({ length: 17 }, (_, i) => `<circle cx="${176 + i * 40.5}" cy="360" r="8" fill="#868e96"/>`).join('')}
    ${bloco(390, `× ${m.a < 0 ? `(${numero(m.a)})` : numero(m.a)}`, '#e8590c')}${bloco(600, `${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)}`, '#087f5b')}
    ${tx('entrada', 200, 410, 'p')}${tx('saída', 800, 410, 'p')}
    <g transform="translate(${xDaFicha(t)} 324)"><circle r="34" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>${tx(rotulo, 0, 8)}</g>
    <rect x="740" y="204" width="120" height="70" rx="14" fill="#fff" stroke="#14182b" stroke-width="3"/>${tx('resultado', 800, 228, 'p')}${tx(numero(m.c), 800, 262, '', '#1864ab')}`;
  s += tx(volta ? 'Voltando: desfazendo as operações' : 'Indo: fazendo as operações', 500, 160, 'p halo');
  if (mostrar.has('equacao')) s += `<rect x="280" y="40" width="440" height="56" rx="14" fill="#fff"/>` + tx(`${m.a === 1 ? '' : numero(m.a)}x ${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)} = ${numero(m.c)}`, 500, 78, 'g');
  if (mostrar.has('inversas')) s += `<rect x="180" y="490" width="640" height="44" rx="12" fill="#fff"/>` + tx(`Volta: primeiro ${m.b < 0 ? '+' : '−'} ${Math.abs(m.b)}, depois ÷ ${m.a < 0 ? `(${numero(m.a)})` : numero(m.a)}`, 500, 519, 'p', '#5f3dc4');
  if (sabe) s += `<rect x="260" y="542" width="480" height="46" rx="12" fill="#fff" stroke="#087f5b" stroke-width="4"/>` + tx(`x = ${numero(x)}  (${numero(m.a)} · ${x < 0 ? `(${numero(x)})` : numero(x)} ${m.b < 0 ? '−' : '+'} ${Math.abs(m.b)} = ${numero(aplicar(m, x))})`, 500, 573, 'p');
  return s;
}
