import { tx } from '../mat6/svg';
import { LETRAS, num, par, type P } from './calculos';

export const U = 44;
export const X = (x: number) => 500 + x * U;
export const Y = (y: number) => 300 - y * U;
export const pontos = (ps: P[]) => ps.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

export function plano() {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7ecf8"/>
    <rect x="${X(-8) - 10}" y="${Y(6) - 10}" width="${16 * U + 20}" height="${12 * U + 20}" rx="14" fill="#fffdf6" stroke="#8a5a22" stroke-width="5"/>`;
  for (let x = -8; x <= 8; x++) s += `<path d="M${X(x)} ${Y(6)}V${Y(-6)}" stroke="#cfd8ec" stroke-width="1.5"/>`;
  for (let y = -6; y <= 6; y++) s += `<path d="M${X(-8)} ${Y(y)}H${X(8)}" stroke="#cfd8ec" stroke-width="1.5"/>`;
  s += `<path d="M${X(-8)} 300H${X(8)}M500 ${Y(-6)}V${Y(6)}" stroke="#14182b" stroke-width="3"/>
    <path d="M${X(8) + 8} 300l-12-7v14zM500 ${Y(6) - 8}l-7 12h14z" fill="#14182b"/>`;
  for (let x = -6; x <= 6; x += 2) if (x) s += tx(num(x), X(x), 320, 'p', '#495057');
  for (let y = -4; y <= 4; y += 2) if (y) s += tx(num(y), 488, Y(y) + 6, 'p', '#495057', 'end');
  s += tx('x', X(8) - 8, 286, 'p') + tx('y', 518, Y(6) + 12, 'p') + tx('0', 490, 320, 'p', '#495057', 'end');
  return s;
}

export function figura(ps: P[], estilo: 'original' | 'imagem' | 'meta', coords = false) {
  const [cor, borda, tinta] = estilo === 'original' ? ['#4dabf7', '#0b4f8a', '#0b4f8a'] : estilo === 'imagem' ? ['#ff922b', '#8a3600', '#8a3600'] : ['#b2f2bb', '#146c2e', '#146c2e'];
  let s = `<polygon points="${pontos(ps)}" fill="${cor}" fill-opacity="${estilo === 'meta' ? 0.35 : 0.65}" stroke="${borda}" stroke-width="4" stroke-linejoin="round" ${estilo === 'meta' ? 'stroke-dasharray="10 6"' : ''}/>`;
  const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length;
  const cy = ps.reduce((a, p) => a + p[1], 0) / ps.length;
  ps.forEach(([x, y], i) => {
    // O nome do vértice fica para fora da figura.
    const d = Math.hypot(x - cx, y - cy) || 1;
    const lx = X(x) + ((x - cx) / d) * 20;
    const ly = Y(y) - ((y - cy) / d) * 20 + 7;
    const nome = LETRAS[i] + (estilo === 'original' ? '' : '′');
    s += `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="${borda}"/>` + tx(coords ? `${nome} ${par([x, y])}` : nome, lx, ly, 'p halo', tinta);
  });
  return s;
}

export const faixa = (texto: string) => `<rect x="250" y="544" width="500" height="44" rx="12" fill="#14182b"/>${tx(texto, 500, 573, '', '#fff')}`;
