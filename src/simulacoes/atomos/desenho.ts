/** Átomo, modelos históricos e moléculas, em SVG (texto). */
import { camadas, type Atomo, type Molecula, type Simbolo } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const CENTRO = { x: 535, y: 295 };
export const CORES = { p: '#e03131', n: '#adb5bd', e: '#1c7ed6' };
const bola = (x: number, y: number, r: number, cor: string, sinal = '') =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${cor}" stroke="#14182b" stroke-width="1.5"/>${sinal ? `<path d="M${x - r / 2} ${y}h${r}${sinal === '+' ? `M${x} ${y - r / 2}v${r}` : ''}" stroke="#fff" stroke-width="2.5"/>` : ''}`;
export const particula = (tipo: 'p' | 'n' | 'e', x: number, y: number, r = tipo === 'e' ? 8 : 13) =>
  bola(x, y, r, CORES[tipo], tipo === 'p' ? '+' : tipo === 'e' ? '-' : '');

export function nucleo(p: number, n: number, cx: number, cy: number, t: number, r = 12) {
  // Intercala prótons e nêutrons numa espiral compacta.
  let ip = 0;
  return Array.from({ length: p + n }, (_, i) => {
    const proton = ip < p && (i - ip >= n || Math.floor(((i + 1) * p) / (p + n)) > ip);
    if (proton) ip++;
    const d = r * 0.95 * Math.sqrt(i);
    const a = i * 2.4;
    return particula(proton ? 'p' : 'n', cx + d * Math.cos(a) + Math.sin(t * 9 + i) * 0.8, cy + d * Math.sin(a) + Math.cos(t * 8 + i * 2) * 0.8, r);
  }).join('');
}

export function atomo(a: Atomo, t: number) {
  const c = camadas(a.e);
  const aneis = Math.max(c.length, 1);
  const eletrons = c.map((q, i) => {
    const raio = 95 + i * 50;
    return Array.from({ length: q }, (_, j) => {
      const ang = (2 * Math.PI * j) / q + (t * (i % 2 ? -0.7 : 1)) / (i + 1);
      return particula('e', CENTRO.x + raio * Math.cos(ang), CENTRO.y + raio * Math.sin(ang), 10);
    }).join('');
  }).join('');
  return Array.from({ length: aneis }, (_, i) => `<circle cx="${CENTRO.x}" cy="${CENTRO.y}" r="${95 + i * 50}" fill="none" stroke="#748ffc" stroke-width="2" stroke-dasharray="7 7"/>`).join('')
    + nucleo(a.p, a.n, CENTRO.x, CENTRO.y, t) + eletrons;
}

export type Modelo = 'dalton' | 'thomson' | 'rutherford' | 'bohr' | 'quantico';
export function modelo(m: Modelo, t: number) {
  const { x, y } = { x: 500, y: 300 };
  if (m === 'dalton') return Array.from({ length: 9 }, (_, i) => `<circle cx="${x - 130 + (i % 3) * 130 + Math.sin(t * 1.3 + i) * 7}" cy="${y - 130 + Math.floor(i / 3) * 130 + Math.cos(t * 1.1 + i * 2) * 7}" r="56" fill="#f08c00" stroke="#14182b" stroke-width="4"/>`).join('') + txt('esferas maciças e indivisíveis', x, 535);
  if (m === 'thomson') return `<circle cx="${x}" cy="${y}" r="190" fill="#ffc9c9" stroke="#c92a2a" stroke-width="4"/>${Array.from({ length: 14 }, (_, i) => {
    const d = 30 + ((i * 41) % 140);
    const a = i * 2.4;
    return particula('e', x + d * Math.cos(a) + Math.sin(t * 3 + i) * 6, y + d * Math.sin(a) + Math.cos(t * 3.4 + i) * 6, 12);
  }).join('')}${[[0, -150], [130, 60], [-140, 40], [20, 120]].map(([dx, dy]) => txt('+', x + dx, y + dy, 'style="font-size:40px"')).join('')}${txt('carga positiva espalhada, com elétrons dentro', x, 535)}`;
  if (m === 'rutherford') {
    // Partículas alfa atravessando átomos: quase todas passam reto.
    const nucleos = [[470, 170], [470, 300], [470, 430]];
    const alfas = Array.from({ length: 22 }, (_, i) => {
      const linha = 90 + i * 19;
      const f = (t * 0.22 + (i * 7) % 22 / 22) % 1;
      const perto = nucleos.find(([, ny]) => Math.abs(linha - ny) < 22);
      let px = 190 + f * 630;
      let py = linha;
      if (perto && px > 450) {
        const d = linha - perto[1];
        const depois = px - 450;
        if (Math.abs(d) < 5) { px = 450 - depois; py = linha + depois * 0.12; }
        else py = linha + (Math.sign(d) * depois * 14) / Math.abs(d);
      }
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#ffd43b" stroke="#14182b" stroke-width="1.5"/>`;
    }).join('');
    return `<rect x="420" y="70" width="100" height="460" fill="#ffec99" opacity=".45"/>${nucleos.map(([nx, ny]) => `<circle cx="${nx}" cy="${ny}" r="62" fill="none" stroke="#748ffc" stroke-dasharray="6 6"/>${bola(nx, ny, 9, '#e03131')}`).join('')}${alfas}
      ${txt('lâmina de ouro', 470, 52)}${txt('partículas alfa →', 240, 62)}${txt('núcleo pequeno e denso; o átomo é quase vazio', 500, 565)}`;
  }
  if (m === 'bohr') {
    const salto = Math.floor(t / 3) % 2;
    const fase = (t % 3) / 3;
    const raio = salto ? 190 : 110;
    return [110, 190].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#748ffc" stroke-width="3"/>`).join('') + nucleo(3, 4, x, y, t)
      + particula('e', x + raio * Math.cos(t * (salto ? 0.8 : 1.6)), y + raio * Math.sin(t * (salto ? 0.8 : 1.6)), 14)
      + (!salto && fase < 0.5 ? '' : salto === 0 ? `<path d="M${x + 205} ${y - 120 - fase * 60}q15 -12 30 0t30 0t30 0" fill="none" stroke="#9c36b5" stroke-width="5"/>${txt('luz emitida', x + 260, y - 190)}` : '')
      + txt('elétrons só em níveis de energia permitidos', x, 540);
  }
  const nuvem = Array.from({ length: 420 }, (_, i) => {
    const u = (i * 0.61803 + Math.floor(t * 6 + i) * 0.137) % 1;
    const d = -70 * Math.log(1 - u * 0.95);
    const a = i * 2.39996 + Math.floor(t * 6 + i) * 1.7;
    return `<circle cx="${(x + d * Math.cos(a)).toFixed(1)}" cy="${(y + d * Math.sin(a)).toFixed(1)}" r="3" fill="#1c7ed6" opacity=".55"/>`;
  }).join('');
  return nuvem + nucleo(1, 1, x, y, t, 9) + txt('nuvem: onde é mais provável achar o elétron', x, 540);
}

export const COR_ATOMO: Record<Simbolo, [string, number]> = { H: ['#f1f3f5', 30], C: ['#495057', 42], N: ['#1c7ed6', 40], O: ['#e03131', 40] };
export const atomoSolto = (s: Simbolo, x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="${COR_ATOMO[s][1]}" fill="${COR_ATOMO[s][0]}" stroke="#14182b" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" fill="${s === 'H' ? '#14182b' : '#fff'}" style="font-size:26px">${s}</text>`;

export function ligada(m: Molecula, t: number) {
  const L = 100;
  const pos = m.atomos.map(([, x, y], i) => [500 + x * L + Math.sin(t * 6 + i * 2) * 3, 280 + y * L + Math.cos(t * 5 + i * 3) * 3]);
  const ligacoes = m.ligacoes.map(([a, b, n]) => {
    const [x1, y1] = pos[a];
    const [x2, y2] = pos[b];
    const c = Math.hypot(x2 - x1, y2 - y1);
    return Array.from({ length: n }, (_, i) => {
      const d = (i - (n - 1) / 2) * 16;
      const ox = (-(y2 - y1) / c) * d;
      const oy = ((x2 - x1) / c) * d;
      return `<path d="M${x1 + ox} ${y1 + oy}L${x2 + ox} ${y2 + oy}" stroke="#495057" stroke-width="9"/>`;
    }).join('');
  }).join('');
  return ligacoes + m.atomos.map(([s], i) => atomoSolto(s, pos[i][0], pos[i][1])).join('');
}
