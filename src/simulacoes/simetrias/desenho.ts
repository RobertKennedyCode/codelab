import { tx } from '../mat6/svg';
import { suave } from '../../base/animar';
import { copiaDoFriso, LETRAS, num, par, type Friso, type P } from './calculos';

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
    // Com coordenadas, o nome é largo: puxa um pouco para dentro e não encosta no da outra figura.
    const lx = X(x) + ((x - cx) / d) * (coords ? -12 : 20);
    const ly = Y(y) - ((y - cy) / d) * 20 + 7;
    const nome = LETRAS[i] + (estilo === 'original' ? '' : '′');
    s += `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="${borda}"/>` + tx(coords ? `${nome} ${par([x, y])}` : nome, lx, ly, 'p halo', tinta);
  });
  return s;
}

export const faixa = (texto: string) => `<rect x="250" y="544" width="500" height="44" rx="12" fill="#14182b"/>${tx(texto, 500, 573, '', '#fff')}`;

export type Carimbo = 'folha' | 'onda' | 'passaro';
/** Carimbos sem simetria própria: assim se vê bem o que cada transformação faz. */
const CARIMBOS: Record<Carimbo, (cor: string) => string> = {
  folha: (c) => `<path d="M-34 38Q-38-20 30-40Q34 24-34 38z" fill="${c}" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/><path d="M-34 38Q0 6 30-40M-14 20l-6-22M4 2L0-18M-6 12l24 4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  onda: (c) => `<path d="M-40 40V4Q-34-40 8-40Q38-38 36-12Q32 8 12 4Q0-2 8-14Q-16-14-14 12Q-12 36 40 40z" fill="${c}" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/>`,
  passaro: (c) => `<path d="M-40 10L-14-2Q-8-30 14-30Q30-28 30-14L42-8 29-4Q24 24-6 24Q-22 22-28 14z" fill="${c}" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/><path d="M-8 4Q8-8 16 6Q4 20-8 4z" fill="#fff" opacity=".7"/><circle cx="18" cy="-16" r="4" fill="#14182b"/><path d="M0 24v14M10 22v16" stroke="#14182b" stroke-width="4"/>`,
};
const CORES_FRISO = ['#e8590c', '#1971c2'];
export const COPIAS = 8;
/** Duas faixas de parede sendo carimbadas; `t` conta as cópias prontas. */
export function friso(tipo: Friso, carimbo: Carimbo, t: number, linhas: boolean) {
  const L = 88;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7d3b1"/>${Array.from({ length: 14 }, (_, i) => `<path d="M-2000 ${i * 48 - 20}H3000" stroke="#dcc59d" stroke-width="3"/>`).join('')}`;
  [130, 330].forEach((y, faixaN) => {
    s += `<rect x="-2000" y="${y}" width="5000" height="124" fill="#fffdf6"/><path d="M-2000 ${y - 5}H3000M-2000 ${y + 129}H3000" stroke="#862e2e" stroke-width="10"/><path d="M-2000 ${y - 5}H3000M-2000 ${y + 129}H3000" stroke="#ffd43b" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round"/>`;
    for (let i = 0; i < COPIAS; i++) {
      const f = faixaN ? (t >= i + 1 ? 1 : 0) : Math.min(1, Math.max(0, t - i));
      const cx = 192 + i * L;
      if (linhas) s += `<rect x="${cx - L / 2}" y="${y + 18}" width="${L}" height="${L}" fill="none" stroke="#adb5bd" stroke-width="2" stroke-dasharray="6 6"/>`;
      if (!f && i) continue;
      const agora = copiaDoFriso(tipo, i);
      // A cópia nova parte da anterior e vai se transformando pelo caminho.
      const antes = i ? copiaDoFriso(tipo, i - 1) : agora;
      const q = i ? suave(f) : 1;
      const [h, v] = [antes.h + (agora.h - antes.h) * q, antes.v + (agora.v - antes.v) * q];
      const forma = tipo === 'girar' && i && q < 1 ? `rotate(${((antes.h < 0 ? 180 : 0) + 180 * q).toFixed(1)})` : tipo === 'girar' ? `rotate(${agora.h < 0 ? 180 : 0})` : `scale(${h.toFixed(3)} ${v.toFixed(3)})`;
      s += `<g transform="translate(${(cx - L * (1 - q)).toFixed(1)} ${y + 62}) ${forma}">${CARIMBOS[carimbo](CORES_FRISO[(i + faixaN) % 2])}</g>`;
    }
  });
  const nome = { transladar: 'só translação', espelhar: 'reflexão em linhas verticais', girar: 'meia-volta em cada cópia', deslizar: 'reflexão com deslizamento' }[tipo];
  return s + `<rect x="250" y="40" width="500" height="48" rx="12" fill="#14182b"/>${tx(nome, 500, 72, '', '#fff')}`;
}
