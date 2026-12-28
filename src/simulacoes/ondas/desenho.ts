/** Corda, espectro e aplicações das ondas, em SVG (texto). */
import { C, comPrefixo, comprimento, E_MAX, E_MIN, elongacao, faixaDe, FAIXAS, type Uso } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

/** 660 unidades do desenho valem 6 m. */
export const PX = 110;
export const X0 = 180;
export const Y0 = 300;

export function corda(amp: number, f: number, v: number, t: number, ver: ReadonlySet<string>) {
  const lambda = comprimento(v, f);
  const pontos = Array.from({ length: 221 }, (_, i) => `${X0 + i * 3},${(Y0 - elongacao(amp, f, v, (i * 3) / PX, t) * PX).toFixed(1)}`).join(' ');
  const contas = Array.from({ length: 23 }, (_, i) => `<circle cx="${X0 + i * 30}" cy="${(Y0 - elongacao(amp, f, v, (i * 30) / PX, t) * PX).toFixed(1)}" r="${i === 11 ? 13 : 6}" fill="${i === 11 ? '#e03131' : '#2b3fb8'}" stroke="#14182b" stroke-width="1.5"/>`).join('');
  // Primeira crista a partir da fonte.
  const x1 = (((0.25 + f * t) % 1) + 1) % 1 * lambda;
  let extra = '';
  if (ver.has('lambda') && x1 + lambda <= 6) {
    const a = X0 + x1 * PX;
    const b = a + lambda * PX;
    const y = Y0 - amp * PX - 28;
    extra += `<path d="M${a} ${y}H${b}M${a} ${y - 10}v20M${b} ${y - 10}v20" stroke="#c2255c" stroke-width="4"/>${txt(`λ = ${lambda.toFixed(2).replace('.', ',')} m`, (a + b) / 2, y - 14)}`;
  }
  if (ver.has('amplitude')) extra += `<path d="M155 ${Y0}v${-amp * PX}M145 ${Y0 - amp * PX}h20M145 ${Y0}h20" stroke="#e8590c" stroke-width="4"/>${txt(`A = ${Math.round(amp * 100)} cm`, 215, 560)}`;
  if (ver.has('dados')) extra += txt(`f = ${f.toFixed(2).replace('.', ',')} Hz`, 460, 560) + txt(`T = ${(1 / f).toFixed(2).replace('.', ',')} s`, 640, 560) + txt(`v = λ·f = ${v} m/s`, 500, 515);
  return `<path d="M${X0} ${Y0}H840" stroke="#adb5bd" stroke-width="2" stroke-dasharray="8 8"/><polyline points="${pontos}" fill="none" stroke="#2b3fb8" stroke-width="5"/>${contas}${extra}<rect x="842" y="${Y0 - 60}" width="18" height="120" fill="#495057"/>`;
}

export const xEspectro = (e: number) => 160 + ((e - E_MIN) / (E_MAX - E_MIN)) * 680;
export const expoenteEm = (x: number) => Math.min(E_MAX, Math.max(E_MIN, E_MIN + ((x - 160) / 680) * (E_MAX - E_MIN)));

export function espectro(e: number, t: number, ver: ReadonlySet<string>) {
  const atual = faixaDe(e);
  const faixas = FAIXAS.map((f, i) => {
    const [a, b] = [xEspectro(f.de), xEspectro(f.ate)];
    return `<rect x="${a}" y="330" width="${b - a}" height="80" fill="${f.cor}" stroke="#14182b" stroke-width="${f === atual ? 5 : 1.5}"/>${txt(f.id === 'visivel' ? '' : f.nome, (a + b) / 2, ['radio', 'uv', 'gama'].includes(f.id) ? 318 : 448, 'style="font-size:17px"')}`;
  }).join('');
  const [va, vb] = [xEspectro(FAIXAS[3].de), xEspectro(FAIXAS[3].ate)];
  const arco = ['#e03131', '#f76707', '#fab005', '#37b24d', '#1c7ed6', '#7048e8'].map((c, i) => `<rect x="${va + (i * (vb - va)) / 6}" y="330" width="${(vb - va) / 6}" height="80" fill="${c}"/>`).join('');
  // Desenho esquemático: quanto maior a frequência, mais apertada a onda (fora de escala).
  const k = (e - E_MIN) / (E_MAX - E_MIN);
  const lambda = 420 * Math.pow(14 / 420, k);
  const onda = Array.from({ length: 341 }, (_, i) => `${160 + i * 2},${(165 + 62 * Math.sin((2 * Math.PI * (i * 2)) / lambda - t * (3 + 9 * k))).toFixed(1)}`).join(' ');
  const f = Math.pow(10, e);
  return `${faixas}${arco}${txt('Luz visível', (va + vb) / 2, 480, 'style="font-size:17px"')}<path d="M${(va + vb) / 2} 412v48" stroke="#14182b" stroke-width="2"/>
    <rect x="150" y="90" width="700" height="150" rx="14" fill="#fff"/><polyline points="${onda}" fill="none" stroke="#2b3fb8" stroke-width="4"/>
    ${txt('frequência aumenta →', 720, 522)}${txt('← comprimento de onda aumenta', 320, 522)}
    ${txt(atual.nome, 500, 60, 'style="font-size:32px"')}
    ${ver.has('numeros') ? txt(`f ≈ ${comPrefixo(f, 'Hz')}`, 350, 263) + txt(`λ ≈ ${comPrefixo(C / f, 'm')}`, 650, 263) : ''}`;
}
export const marcador = '<path d="M0 322l-17-30h34z" fill="#14182b" stroke="#fff" stroke-width="3"/><path d="M0 322v96" stroke="#14182b" stroke-width="5"/><circle cy="292" r="16" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><rect class="pega" x="-28" y="268" width="56" height="160"/>';

/* ---------- Aplicações ---------- */
const antena = (x: number) => `<path d="M${x - 30} 450L${x} 190l30 260M${x - 20} 370h40M${x - 12} 300h24" fill="none" stroke="#495057" stroke-width="6"/><circle cx="${x}" cy="185" r="12" fill="#e03131"/>`;
const aparelho = (x: number, y: number, l: number, a: number, cor: string) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="12" fill="${cor}" stroke="#14182b" stroke-width="4"/>`;
const corpo = (x: number) => `<circle cx="${x}" cy="150" r="48" fill="#ffd8a8" stroke="#14182b" stroke-width="3"/><path d="M${x - 70} 450v-180q0-70 70-70t70 70v180z" fill="#ffd8a8" stroke="#14182b" stroke-width="3"/>`;
const costelas = (x: number) => `<path d="M${x} 225v200" stroke="#fff" stroke-width="16"/>${[245, 275, 305, 335].map((y) => `<path d="M${x} ${y}q-55 0-52 35M${x} ${y}q55 0 52 35" fill="none" stroke="#fff" stroke-width="9"/>`).join('')}`;

/** Pacotes de onda que andam de (x1,y1) a (x2,y2). */
function feixe(x1: number, y1: number, x2: number, y2: number, t: number, cor: string, lambda: number) {
  const c = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<g transform="translate(${x1} ${y1}) rotate(${ang})">${[0, 1, 2].map((i) => {
    const s = (t * 0.45 + i / 3) % 1;
    const ini = s * (c - 70);
    const p = Array.from({ length: 36 }, (_, j) => `${(ini + j * 2).toFixed(1)},${(14 * Math.sin((2 * Math.PI * j * 2) / lambda) * Math.sin((Math.PI * j) / 35)).toFixed(1)}`).join(' ');
    return `<polyline points="${p}" fill="none" stroke="${cor}" stroke-width="4"/>`;
  }).join('')}</g>`;
}

function modulacao(t: number) {
  const linha = (y: number, f: (x: number) => number) => `<polyline points="${Array.from({ length: 221 }, (_, i) => `${340 + i * 2},${(y - f(i * 2) * 24).toFixed(1)}`).join(' ')}" fill="none" stroke="#2b3fb8" stroke-width="2.5"/>`;
  const som = (x: number) => Math.sin(x / 40 - t * 2);
  return `<rect x="300" y="15" width="520" height="170" rx="12" fill="#fff"/>${linha(50, som)}${linha(105, (x) => (0.6 + 0.4 * som(x)) * Math.sin(x / 3.5 - t * 8))}${linha(160, (x) => Math.sin(x / 4 - t * 8 - 5 * Math.cos(x / 40 - t * 2)))}
    ${txt('som', 322, 56)}${txt('AM', 322, 111)}${txt('FM', 322, 166)}`;
}

export function aplicacao(u: Uso, t: number, ver: ReadonlySet<string>) {
  let g = '';
  const piso = '<rect x="-2000" y="450" width="5000" height="1000" fill="#b2f2bb"/>';
  if (u.id === 'radio') g = piso + antena(240) + aparelho(690, 360, 140, 90, '#ffc078') + '<circle cx="730" cy="405" r="28" fill="#495057"/><path d="M790 360l35-70" stroke="#14182b" stroke-width="5"/>' + feixe(260, 195, 815, 300, t, '#e8590c', 60);
  if (u.id === 'celular') g = piso + aparelho(170, 320, 70, 130, '#74c0fc') + antena(500) + aparelho(760, 320, 70, 130, '#b197fc') + feixe(245, 340, 490, 195, t, '#c2255c', 30) + feixe(510, 195, 760, 340, t, '#c2255c', 30);
  if (u.id === 'controle') g = piso + aparelho(620, 180, 230, 160, '#343a40') + '<circle cx="640" cy="360" r="10" fill="#e03131"/>' + aparelho(170, 370, 150, 55, '#adb5bd') + feixe(325, 395, 635, 360, t, '#d9480f', 22);
  if (u.id === 'fibra') {
    const caminho = Array.from({ length: 8 }, (_, i) => `${190 + i * 90},${i % 2 ? 262 : 338}`).join(' ');
    const s = (t * 0.4) % 1;
    const x = 190 + s * 630;
    const k = Math.floor((x - 190) / 90);
    const fr = (x - 190) / 90 - k;
    g = `<rect x="160" y="250" width="680" height="100" rx="50" fill="#d0ebff" stroke="#1c7ed6" stroke-width="6"/><polyline points="${caminho}" fill="none" stroke="#e8590c" stroke-width="3" stroke-dasharray="10 8"/><circle cx="${x}" cy="${k % 2 ? 262 + 76 * fr : 338 - 76 * fr}" r="14" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  if (u.id === 'raiox') g = aparelho(160, 250, 90, 100, '#868e96') + corpo(500) + costelas(500) + [260, 300, 340].map((y, i) => feixe(255, y, 735, y, t + i * 0.1, '#1864ab', 14)).join('') + aparelho(745, 180, 100, 270, '#212529') + `<g opacity=".85" transform="translate(402 45) scale(.78)">${costelas(500)}</g>`;
  if (u.id === 'ultrassom') {
    const s = (t * 0.6) % 1;
    const arcos = (cx: number, dir: number, fase: number) => [0, 1, 2].map((i) => {
      const r = 30 + ((fase + i / 3) % 1) * 190;
      return `<path d="M${cx + dir * r * 0.8} ${320 - r * 0.6}q${dir * r * 0.4} ${r * 0.6} 0 ${r * 1.2}" fill="none" stroke="${dir > 0 ? '#1c7ed6' : '#e8590c'}" stroke-width="4" opacity="${0.9 - (r - 30) / 260}"/>`;
    }).join('');
    g = corpo(520) + `<ellipse cx="525" cy="330" rx="34" ry="46" fill="#ff8787" stroke="#14182b" stroke-width="2"/>` + aparelho(280, 290, 110, 60, '#adb5bd') + arcos(390, 1, s) + arcos(495, -1, s) + txt('ida (azul) e eco (laranja)', 500, 500);
  }
  if (u.id === 'ressonancia') g = `<circle cx="500" cy="290" r="215" fill="none" stroke="#adb5bd" stroke-width="70"/>` + corpo(500) + [-1, 1].map((d) => feixe(500 + d * 190, 290, 500 + d * 40, 290, t, '#e8590c', 36)).join('') + [210, 290, 370].map((y, i) => `<g transform="translate(500 ${y}) rotate(${Math.sin(t * 2) * 40 * (Math.sin(t * 0.7 + i) > 0 ? 1 : 0.2)})"><path d="M0 20V-20M-8-10L0-22l8 12" fill="none" stroke="#2b3fb8" stroke-width="5"/></g>`).join('') + txt('ímã forte', 500, 40);
  if (u.id === 'radioterapia') g = corpo(500) + [[200, 120], [190, 330], [500, 560], [810, 330], [800, 120]].map(([x, y], i) => feixe(x, y, 500, 320, t + i * 0.07, '#7048e8', 16)).join('') + `<circle cx="500" cy="320" r="${22 + Math.sin(t * 4) * 3}" fill="#c2255c" stroke="#fff" stroke-width="4"/>` + txt('tumor', 500, 500);
  if (u.id === 'laser') g = `<circle cx="580" cy="300" r="150" fill="#fff" stroke="#14182b" stroke-width="5"/><path d="M470 198q-95 102 0 204" fill="#d0ebff" stroke="#1c7ed6" stroke-width="5"/><ellipse cx="470" cy="300" rx="24" ry="62" fill="#1c7ed6"/>` + aparelho(160, 265, 110, 70, '#495057') + `<path d="M270 300H403" stroke="#9c36b5" stroke-width="7" opacity="${0.6 + 0.4 * Math.sin(t * 12)}"/><circle cx="403" cy="300" r="${9 + 4 * Math.sin(t * 9)}" fill="#ffd43b"/>` + txt('córnea', 400, 190);
  if (u.id === 'radio' && ver.has('modulacao')) g += modulacao(t);
  return g + (ver.has('tipo') ? txt(u.onda, 500, 535, 'style="font-size:26px"') + txt(`${u.eletromagnetica ? 'eletromagnética' : 'mecânica'} · ${u.ionizante ? 'ionizante' : 'não ionizante'}`, 500, 572) : '');
}
