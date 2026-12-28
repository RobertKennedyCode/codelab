/** Corda, espectro e aplicações das ondas, em SVG (texto). */
import { bancadaDeMadeira, frasco, letra, livros, parede, placa, tubos } from '../laboratorio';
import { C, comPrefixo, comprimento, CORES_VISIVEIS, corVisivel, E_IONIZANTE, E_MAX, E_MIN, faixaDe, FAIXAS, tamanhoDe, type Faixa, type Uso } from './calculos';
import { L, type Modo, type Ponta } from './corda';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

/** 660 unidades do desenho valem 6 m. */
export const PX = 110;
export const X0 = 180;
export const Y0 = 240;
const XF = X0 + L * PX;
/** Altura máxima que cabe na cena, em metros. */
export const TETO = 2.1;
const v2 = (n: number) => n.toFixed(2).replace('.', ',');

/* ---------- Corda ---------- */
/** Régua de 6 m sobre a bancada. */
const regua = () => `<rect x="${X0 - 10}" y="420" width="${L * PX + 20}" height="32" rx="4" fill="#ffe8a3" stroke="#7a4a21" stroke-width="2.5"/>`
  + Array.from({ length: L * 10 + 1 }, (_, i) => `<path d="M${X0 + i * 11} 422v${i % 10 ? (i % 5 ? 6 : 10) : 13}" stroke="#14182b" stroke-width="${i % 10 ? 1.2 : 2.5}"/>`).join('')
  + Array.from({ length: L + 1 }, (_, i) => letra(i === L ? '6 m' : String(i), X0 + i * PX + (i === L ? -12 : i ? 0 : 3), 450, 20)).join('');
export const cenarioDaCorda = () => parede() + bancadaDeMadeira(452) + regua() + tubos(20, 454) + frasco(930, 456, '#74c0fc') + livros(1010, 454);

/** Peça que segura a outra ponta da corda. */
function suporte(ponta: Ponta, y: number) {
  if (ponta === 'infinita') return '';
  const poste = `<rect x="${XF - 5}" y="40" width="14" height="414" fill="#868e96" stroke="#14182b" stroke-width="2.5"/><rect x="${XF - 26}" y="446" width="56" height="10" rx="3" fill="#495057"/>`;
  return ponta === 'presa'
    ? `${poste}<rect x="${XF - 13}" y="${Y0 - 24}" width="32" height="48" rx="6" fill="#495057" stroke="#14182b" stroke-width="3"/><path d="M${XF - 5} ${Y0 - 11}l16 22m0-22l-16 22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
    : `${poste}<ellipse cx="${XF + 2}" cy="${y.toFixed(1)}" rx="17" ry="9" fill="none" stroke="#e8590c" stroke-width="7"/>`;
}
/** Motor que balança a corda, ou só o trilho da mão. */
function motor(modo: Modo, fase: number, y: number) {
  const trilho = `<rect x="${X0 - 21}" y="70" width="14" height="384" rx="5" fill="#ced4da" stroke="#14182b" stroke-width="2.5"/>`;
  if (modo !== 'onda') return trilho;
  const [cx, cy] = [X0 - 14, 398];
  const [px, py] = [cx + 15 * Math.cos(fase), cy - 15 * Math.sin(fase)];
  return `${trilho}<path d="M${px.toFixed(1)} ${py.toFixed(1)}L${cx} ${y.toFixed(1)}" stroke="#495057" stroke-width="8" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="25" fill="#2b8a3e" stroke="#14182b" stroke-width="3"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="#ffd43b" stroke="#14182b" stroke-width="2.5"/>`;
}

export interface CenaDaCorda {
  modo: Modo; ponta: Ponta; amp: number; f: number; v: number; fase: number; mao: number;
  /** Altura (m) no ponto x (m), há `antes` segundos. */
  y: (x: number, antes?: number) => number;
  /** Posição da conta vermelha, em metros. */
  conta: number;
}
export function corda(c: CenaDaCorda, ver: ReadonlySet<string>) {
  const lambda = comprimento(c.v, c.f);
  const semFim = c.ponta === 'infinita';
  const alturas = Array.from({ length: (semFim ? 285 : 220) + 1 }, (_, i) => c.y((i * 3) / PX));
  const pontos = alturas.map((h, i) => `${X0 + i * 3},${(Y0 - h * PX).toFixed(1)}`).join(' ');
  const contas = Array.from({ length: semFim ? 28 : 21 }, (_, i) => (i + 1) * 30).map((d) => `<circle cx="${X0 + d}" cy="${(Y0 - alturas[d / 3] * PX).toFixed(1)}" r="6" fill="#fff" stroke="#14182b" stroke-width="2"/>`).join('');
  const passou = Math.max(...alturas.map(Math.abs)) > TETO;
  let extra = '';
  if (ver.has('lambda') && c.modo === 'onda') {
    // Sem reflexão, a medida vai de uma crista à outra; com ela, as cristas se misturam.
    const x1 = semFim ? (((c.fase / (2 * Math.PI) - 0.25) % 1) + 1) % 1 * lambda : 0;
    const [a, b] = [X0 + x1 * PX, X0 + (x1 + lambda) * PX];
    const y = semFim ? Y0 - c.amp * PX - 26 : 398;
    if (x1 + lambda <= L + 0.5) extra += `<path d="M${a} ${y}H${b}M${a} ${y - 10}v20M${b} ${y - 10}v20" stroke="#c2255c" stroke-width="4"/>${txt(`λ = ${v2(lambda)} m`, (a + b) / 2, y - 14)}`;
  }
  if (ver.has('amplitude') && c.modo !== 'mao') extra += `<path d="M${X0 - 34} ${Y0}v${-c.amp * PX}M${X0 - 43} ${Y0 - c.amp * PX}h18M${X0 - 43} ${Y0}h18" stroke="#e8590c" stroke-width="4"/>${txt(`A = ${Math.round(c.amp * 100)} cm`, X0 + 62, Math.min(372, Y0 + c.amp * PX + 32))}`;
  if (ver.has('dados')) extra += placa(210, 552, 580, 40) + letra(c.modo === 'onda' ? `f = ${v2(c.f)} Hz · T = ${v2(1 / c.f)} s · v = λ·f = ${c.v} m/s` : `v = ${c.v} m/s em toda a corda`, 500, 580, 22);
  if (ver.has('conta')) extra += graficoDaConta(c);
  return `<path d="M${X0} ${Y0}H${semFim ? 1100 : XF}" stroke="#868e96" stroke-width="2" stroke-dasharray="8 8"/>${motor(c.modo, c.fase, Y0 - c.mao * PX)}${suporte(c.ponta, Y0 - alturas[Math.min(220, alturas.length - 1)] * PX)}
    <polyline points="${pontos}" fill="none" stroke="#14182b" stroke-width="9" stroke-linejoin="round"/><polyline points="${pontos}" fill="none" stroke="#4c6ef5" stroke-width="5" stroke-linejoin="round"/>${contas}${extra}
    ${passou ? placa(290, 8, 420, 38) + letra('A corda saiu do quadro: diminua a amplitude', 500, 34, 19, '#a51111') : ''}`;
}
/** Posição da conta nos últimos 4 segundos. */
function graficoDaConta(c: CenaDaCorda) {
  const [x0, x1, meio] = [300, 846, 503];
  const pontos = Array.from({ length: 161 }, (_, i) => `${(x1 - (i / 160) * (x1 - x0)).toFixed(1)},${(meio - Math.max(-1.3, Math.min(1.3, c.y(c.conta, i / 40))) * 30).toFixed(1)}`).join(' ');
  return placa(148, 458, 710, 90) + Array.from({ length: 5 }, (_, i) => `<path d="M${x0 + (i * (x1 - x0)) / 4} 463V543" stroke="#dee2e6" stroke-width="2"/>`).join('')
    + `<path d="M${x0} ${meio}H${x1}" stroke="#868e96" stroke-width="1.5"/><polyline points="${pontos}" fill="none" stroke="#c92a2a" stroke-width="3.5"/>${letra('conta vermelha', 222, 486, 18)}${letra('últimos 4 s', 222, 510, 18, '#495057')}${letra('1 linha = 1 s', 222, 534, 18, '#495057')}`;
}

/* ---------- Espectro ---------- */
export const xEspectro = (e: number) => 160 + ((e - E_MIN) / (E_MAX - E_MIN)) * 680;
export const expoenteEm = (x: number) => Math.min(E_MAX, Math.max(E_MIN, E_MIN + ((x - 160) / 680) * (E_MAX - E_MIN)));
const centro = (f: Faixa) => (xEspectro(f.de) + xEspectro(f.ate)) / 2;
/** Um objeto por faixa; tocar nele leva o ponteiro ao exemplo. */
const ICONES: Record<string, string> = {
  radio: '<path d="M-13 20L0-14l13 34M-8 8h16" fill="none" stroke="#495057" stroke-width="4"/><circle cy="-16" r="5" fill="#e03131"/><path d="M-12-26q-8 10 0 20M12-26q8 10 0 20" fill="none" stroke="#e8590c" stroke-width="3"/>',
  micro: '<rect x="-12" y="-24" width="24" height="44" rx="5" fill="#1864ab" stroke="#14182b" stroke-width="2.5"/><rect x="-8" y="-18" width="16" height="28" fill="#d0ebff"/>',
  iv: '<rect x="-10" y="-24" width="20" height="44" rx="6" fill="#343a40" stroke="#14182b" stroke-width="2"/><circle cy="-15" r="4" fill="#e03131"/><path d="M-4-4h1M3-4h1M-4 4h1M3 4h1M-4 12h1M3 12h1" stroke="#fff" stroke-width="4"/>',
  visivel: '<path d="M-19 0Q0-20 19 0Q0 20-19 0z" fill="#fff" stroke="#14182b" stroke-width="2.5"/><circle r="7" fill="#2b8a3e"/><circle r="3" fill="#14182b"/>',
  uv: `<circle r="9" fill="#fab005" stroke="#14182b" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0-13V-19" stroke="#e8590c" stroke-width="3.5" transform="rotate(${i * 45})"/>`).join('')}`,
  x: '<path d="M-13 13L13-13" stroke="#14182b" stroke-width="13"/><g fill="#14182b"><circle cx="-17" cy="9" r="8"/><circle cx="-9" cy="17" r="8"/><circle cx="17" cy="-9" r="8"/><circle cx="9" cy="-17" r="8"/></g><path d="M-13 13L13-13" stroke="#f8f9fa" stroke-width="8"/><g fill="#f8f9fa"><circle cx="-17" cy="9" r="5.500"/><circle cx="-9" cy="17" r="5.500"/><circle cx="17" cy="-9" r="5.500"/><circle cx="9" cy="-17" r="5.500"/></g>',
  gama: `<circle r="22" fill="#ffd43b" stroke="#14182b" stroke-width="2.5"/>${[0, 120, 240].map((a) => `<path d="M-3.500-6L-9-16A18 18 0 0 1 9-16L3.500-6A7 7 0 0 0-3.500-6z" fill="#14182b" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#14182b"/>`,
};

/** Ficam em camada própria: se fossem refeitos a cada quadro, o toque neles se perderia. */
export const icones = () => FAIXAS.map((f) => `<g data-exemplo="${f.id}" class="exemplo" transform="translate(${centro(f) + (f.id === 'visivel' ? -6 : f.id === 'uv' ? 4 : 0)} 232)"><rect x="-23" y="-34" width="46" height="62" fill="transparent"/>${ICONES[f.id]}</g>`).join('');

export function espectro(e: number, t: number, ver: ReadonlySet<string>) {
  const atual = faixaDe(e);
  const faixas = FAIXAS.map((f) => {
    const [a, b] = [xEspectro(f.de), xEspectro(f.ate)];
    return `<rect x="${a}" y="290" width="${b - a}" height="66" fill="${f.cor}" stroke="#14182b" stroke-width="${f === atual ? 5 : 1.5}"/>`;
  }).join('');
  const nomes = FAIXAS.filter((f) => !['visivel', 'uv'].includes(f.id)).map((f) => letra(f.nome, centro(f), f.id === 'micro' ? 437 : 409, 20)).join('');
  const [vis, uv] = [FAIXAS[3], FAIXAS[4]];
  let inicio = xEspectro(vis.de);
  const arco = CORES_VISIVEIS.map(([ate, , c]) => {
    const fim = ate ? xEspectro(Math.log10(C / (ate * 1e-9))) : xEspectro(vis.ate);
    const barra = `<rect x="${inicio.toFixed(2)}" y="292" width="${(fim - inicio + 0.2).toFixed(2)}" height="62" fill="${c}"/>`;
    inicio = fim;
    return barra;
  }).join('');
  // Desenho esquemático: quanto maior a frequência, mais apertada a onda (fora de escala).
  const k = (e - E_MIN) / (E_MAX - E_MIN);
  const lambda = 420 * Math.pow(14 / 420, k);
  const onda = Array.from({ length: 341 }, (_, i) => `${160 + i * 2},${(136 + 46 * Math.sin((2 * Math.PI * (i * 2)) / lambda - t * (3 + 9 * k))).toFixed(1)}`).join(' ');
  const f = Math.pow(10, e);
  const luz = atual.id === 'visivel' ? corVisivel((C / f) * 1e9) : null;
  const xi = xEspectro(E_IONIZANTE);
  const tam = tamanhoDe(C / f);
  return `<rect x="124" y="8" width="752" height="584" rx="12" fill="#f8fafc" stroke="#495057" stroke-width="3"/>
    ${letra(luz ? `${atual.nome}: ${luz[1]}` : atual.nome, 500, 52, 34)}<rect x="150" y="76" width="700" height="120" rx="12" fill="#e7f0fb"/><polyline points="${onda}" fill="none" stroke="${luz ? luz[2] : '#2b3fb8'}" stroke-width="5"/>
    ${faixas}${arco}${nomes}
    <path d="M${centro(FAIXAS[1])} 358v60M${centro(vis)} 358v60M${centro(uv)} 358v60" stroke="#868e96" stroke-width="2"/>${letra('Luz visível', centro(vis) + 12, 437, 20, '#14182b', 'end')}${letra('Ultravioleta', centro(vis) + 30, 437, 20, '#14182b', 'start')}
    ${ver.has('ionizante')
    ? `<rect x="160" y="446" width="${xi - 160}" height="30" fill="#d3f9d8" stroke="#2b8a3e" stroke-width="2"/><rect x="${xi}" y="446" width="${840 - xi}" height="30" fill="#ffc9c9" stroke="#a51111" stroke-width="2"/>${letra('não ionizante', (160 + xi) / 2, 468, 20)}${letra('ionizante', (xi + 840) / 2, 468, 20)}`
    : `<path d="M170 459H830M820 451l12 8-12 8" fill="none" stroke="#495057" stroke-width="4"/><rect x="310" y="446" width="380" height="26" fill="#f8fafc"/>${letra('frequência e energia aumentam', 500, 466, 20)}`}
    <path d="M830 498H170M180 490l-12 8 12 8" fill="none" stroke="#495057" stroke-width="4"/><rect x="345" y="485" width="310" height="26" fill="#f8fafc"/>${letra('comprimento de onda aumenta', 500, 505, 20)}
    ${ver.has('numeros') ? letra(`f ≈ ${comPrefixo(f, 'Hz')}`, 340, 542, 23) + letra(`λ ≈ ${comPrefixo(C / f, 'm')}`, 660, 542, 23) : ''}
    ${ver.has('tamanho') ? letra(tam.startsWith('menor') ? `λ é ${tam}` : `λ é mais ou menos do tamanho ${tam}`, 500, 576, 22, '#364fc7') : ''}`;
}
export const marcador = '<path d="M0 288l-12-20h24z" fill="#14182b" stroke="#fff" stroke-width="2"/><path d="M0 288v76" stroke="#14182b" stroke-width="5"/><circle cy="372" r="14" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><rect class="pega" x="-26" y="268" width="52" height="122"/>';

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

const ceu = (cor = '#cfe8fa') => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const nuvem = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse rx="52" ry="18"/><circle cx="-16" cy="-14" r="20"/><circle cx="14" cy="-18" r="25"/></g>`;
const morros = '<path d="M-600 455Q-300 250 0 400T500 380T1000 390T1700 455z" fill="#8fce8f"/><rect x="-2000" y="450" width="5000" height="2000" fill="#69b36c"/>';
const casa = (x: number, l: number, cor: string) => `<rect x="${x}" y="${450 - l * 0.7}" width="${l}" height="${l * 0.7}" fill="${cor}" stroke="#14182b" stroke-width="3"/><path d="M${x - 12} ${450 - l * 0.7}L${x + l / 2} ${450 - l * 1.15}L${x + l + 12} ${450 - l * 0.7}z" fill="#a33407" stroke="#14182b" stroke-width="3"/><rect x="${x + l * 0.4}" y="${450 - l * 0.38}" width="${l * 0.22}" height="${l * 0.38}" fill="#7a4a21"/>`;
const rua = `${ceu()}${nuvem(330, 90)}${nuvem(690, 60, 0.8)}${nuvem(-20, 120, 0.9)}${morros}`;
/** Sala de exame: parede de azulejo, piso e barra de proteção. */
const clinica = `${parede()}<rect x="-2000" y="450" width="5000" height="2000" fill="#b9cbe0"/><rect x="-2000" y="450" width="5000" height="8" fill="#7f9bbb"/><rect x="-2000" y="392" width="5000" height="12" fill="#9fc5b5"/>`;
const sala = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fbe9d0"/><rect x="-2000" y="450" width="5000" height="2000" fill="#b77f48"/><rect x="-2000" y="442" width="5000" height="10" fill="#fff"/>`;
const agua = (x: number, y: number, a: number, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><circle cx="-13" cy="10" r="8" fill="#fff" stroke="#14182b" stroke-width="2"/><circle cx="13" cy="10" r="8" fill="#fff" stroke="#14182b" stroke-width="2"/><circle r="13" fill="#e03131" stroke="#14182b" stroke-width="2"/></g>`;
const ondinha = (x: number, y: number, a: number, t: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><polyline points="${Array.from({ length: 31 }, (_, i) => `${i * 3},${(9 * Math.sin(i / 2.2 - t * 9)).toFixed(1)}`).join(' ')}" fill="none" stroke="#e8590c" stroke-width="4"/></g>`;

export function aplicacao(u: Uso, t: number, ver: ReadonlySet<string>) {
  let g = '';
  const piso = rua;
  if (u.id === 'forno') {
    const girando = Math.sin(t * 7) * 65;
    g = sala + '<rect x="-2000" y="440" width="5000" height="26" fill="#868e96"/><rect x="180" y="120" width="640" height="322" rx="18" fill="#dee2e6" stroke="#14182b" stroke-width="5"/><rect x="212" y="150" width="440" height="262" rx="10" fill="#fff3bf" stroke="#495057" stroke-width="10"/><rect x="680" y="160" width="112" height="46" rx="6" fill="#0b1f17"/>'
      + letra(`00:${String(59 - (Math.floor(t) % 60)).padStart(2, '0')}`, 736, 192, 26, '#8ce99a') + '<g fill="#495057"><circle cx="708" cy="244" r="12"/><circle cx="764" cy="244" r="12"/><circle cx="708" cy="286" r="12"/><circle cx="764" cy="286" r="12"/></g><rect x="694" y="334" width="84" height="44" rx="8" fill="#2b8a3e"/>'
      + `<ellipse cx="432" cy="386" rx="${150 + 6 * Math.cos(t)}" ry="15" fill="#a5d8ff" stroke="#1864ab" stroke-width="3"/><path d="M322 376q0-88 110-88t110 88z" fill="#f4a261" stroke="#7a4a21" stroke-width="4"/>${[[372, 350], [432, 328], [492, 350]].map(([x, y], i) => agua(x, y, girando * (i % 2 ? -1 : 1) + i * 40, 0.8)).join('')}`
      + ondinha(226, 176, 28, t) + ondinha(640, 176, 152, t) + ondinha(232, 330, -32, t) + ondinha(634, 330, 212, t) + ondinha(386, 168, 62, t);
  }
  if (u.id === 'fotocelula') {
    // Um dia passa em 12 s: o poste acende quando a luz fica fraca.
    const h = (t / 12) % 1;
    const luz = Math.min(1, Math.max(0, Math.sin(h * 2 * Math.PI + 0.5) * 1.9));
    const acesa = luz < 0.35;
    const ang = h * 2 * Math.PI + 0.5;
    g = ceu('#0b2545') + `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#a5d8ff" opacity="${luz.toFixed(2)}"/>`
      + (Math.sin(ang) > -0.1 ? `<circle cx="${500 - 380 * Math.cos(ang)}" cy="${430 - 350 * Math.sin(ang)}" r="38" fill="#ffd43b" stroke="#f08c00" stroke-width="4"/>` : '')
      + morros + `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1530" opacity="${(0.45 * (1 - luz)).toFixed(2)}"/>`
      + (acesa ? '<path d="M560 196L440 452H760z" fill="#fff3bf" opacity=".55"/><circle cx="590" cy="190" r="60" fill="#fff3bf" opacity=".5"/>' : '')
      + `<path d="M700 454V150q0-24-24-24h-80" fill="none" stroke="#495057" stroke-width="14"/><path d="M552 186q0-46 44-46t44 46z" fill="#343a40"/><ellipse cx="596" cy="188" rx="36" ry="12" fill="${acesa ? '#ffe066' : '#ced4da'}" stroke="#14182b" stroke-width="2"/><rect x="684" y="98" width="32" height="28" rx="6" fill="#e8590c" stroke="#14182b" stroke-width="3"/><circle cx="700" cy="112" r="8" fill="#ffe8cc"/>`
      + placa(752, 84, 116, 58) + letra('fotocélula', 810, 108, 18) + letra(acesa ? 'pouca luz' : 'muita luz', 810, 131, 18, '#364fc7');
  }
  if (u.id === 'radio') g = piso + casa(560, 110, '#ffe8cc') + antena(240) + aparelho(690, 360, 140, 90, '#ffc078') + '<circle cx="730" cy="405" r="28" fill="#495057"/><path d="M790 360l35-70" stroke="#14182b" stroke-width="5"/>' + feixe(260, 195, 815, 300, t, '#e8590c', 60);
  if (u.id === 'celular') g = piso + casa(330, 90, '#d0ebff') + casa(610, 100, '#ffe8cc') + aparelho(170, 320, 70, 130, '#74c0fc') + antena(500) + aparelho(760, 320, 70, 130, '#b197fc') + feixe(245, 340, 490, 195, t, '#c2255c', 30) + feixe(510, 195, 760, 340, t, '#c2255c', 30);
  if (u.id === 'controle') g = sala + '<rect x="600" y="384" width="270" height="68" rx="6" fill="#7a4a21" stroke="#14182b" stroke-width="3"/><path d="M712 340h46v46h-46z" fill="#495057"/><rect x="300" y="90" width="150" height="110" fill="#a5d8ff" stroke="#7a4a21" stroke-width="9"/><path d="M375 90v110M300 145h150" stroke="#7a4a21" stroke-width="6"/>' + aparelho(620, 180, 230, 160, '#343a40') + '<circle cx="646" cy="326" r="8" fill="#e03131"/>' + aparelho(170, 370, 150, 55, '#adb5bd') + feixe(325, 392, 640, 330, t, '#d9480f', 22);
  if (u.id === 'fibra') {
    const caminho = Array.from({ length: 8 }, (_, i) => `${190 + i * 90},${i % 2 ? 262 : 338}`).join(' ');
    const s = (t * 0.4) % 1;
    const x = 190 + s * 630;
    const k = Math.floor((x - 190) / 90);
    const fr = (x - 190) / 90 - k;
    g = ceu('#4dabf7') + '<rect x="-2000" y="-2000" width="5000" height="2060" fill="#cfe8fa"/><path d="M-600 480Q-200 420 200 470T1000 460T1700 480V2000H-600z" fill="#e9c46a"/><path d="M210 470q-14-34 4-64q16 28 4 64M770 470q-14-40 6-78q18 34 4 78" fill="#2b8a3e"/>' + [[250, 150, 1], [640, 190, -1], [420, 110, 1]].map(([x, y, d], i) => `<g transform="translate(${x + Math.sin(t * 0.4 + i * 2) * 50} ${y}) scale(${d * 0.9} .9)"><path d="M-26 0Q0-20 26 0Q0 20-26 0zM-24 0l-18-12v24z" fill="#ff922b" stroke="#14182b" stroke-width="2"/><circle cx="14" cy="-3" r="2.500"/></g>`).join('') + `<rect x="160" y="250" width="680" height="100" rx="50" fill="#d0ebff" stroke="#1c7ed6" stroke-width="6"/><polyline points="${caminho}" fill="none" stroke="#e8590c" stroke-width="3" stroke-dasharray="10 8"/><circle cx="${x}" cy="${k % 2 ? 262 + 76 * fr : 338 - 76 * fr}" r="14" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  if (u.id === 'raiox') g = clinica + aparelho(160, 250, 90, 100, '#868e96') + corpo(500) + costelas(500) + [260, 300, 340].map((y, i) => feixe(255, y, 735, y, t + i * 0.1, '#1864ab', 14)).join('') + aparelho(745, 180, 100, 270, '#212529') + `<g opacity=".85" transform="translate(402 45) scale(.78)">${costelas(500)}</g>`;
  if (u.id === 'ultrassom') {
    const s = (t * 0.6) % 1;
    const arcos = (cx: number, dir: number, fase: number) => [0, 1, 2].map((i) => {
      const r = 26 + ((fase + i / 3) % 1) * 92;
      return `<path d="M${cx + dir * r * 0.8} ${320 - r * 0.6}q${dir * r * 0.4} ${r * 0.6} 0 ${r * 1.2}" fill="none" stroke="${dir > 0 ? '#1c7ed6' : '#e8590c'}" stroke-width="4" opacity="${(1 - (r - 26) / 130).toFixed(2)}"/>`;
    }).join('');
    g = clinica + corpo(520) + `<ellipse cx="525" cy="330" rx="34" ry="46" fill="#ff8787" stroke="#14182b" stroke-width="2"/>` + aparelho(280, 290, 110, 60, '#adb5bd') + arcos(390, 1, s) + arcos(495, -1, s) + txt('ida (azul) e eco (laranja)', 500, 500);
  }
  if (u.id === 'ressonancia') g = clinica + `<circle cx="500" cy="290" r="215" fill="none" stroke="#adb5bd" stroke-width="70"/>` + corpo(500) + [-1, 1].map((d) => feixe(500 + d * 190, 290, 500 + d * 40, 290, t, '#e8590c', 36)).join('') + [210, 290, 370].map((y, i) => `<g transform="translate(500 ${y}) rotate(${Math.sin(t * 2) * 40 * (Math.sin(t * 0.7 + i) > 0 ? 1 : 0.2)})"><path d="M0 20V-20M-8-10L0-22l8 12" fill="none" stroke="#2b3fb8" stroke-width="5"/></g>`).join('') + txt('ímã forte', 500, 40);
  if (u.id === 'radioterapia') g = clinica + corpo(500) + [[200, 120], [190, 330], [500, 560], [810, 330], [800, 120]].map(([x, y], i) => feixe(x, y, 500, 320, t + i * 0.07, '#7048e8', 16)).join('') + `<circle cx="500" cy="320" r="${22 + Math.sin(t * 4) * 3}" fill="#c2255c" stroke="#fff" stroke-width="4"/>` + txt('tumor', 500, 500);
  if (u.id === 'laser') g = clinica + `<circle cx="580" cy="300" r="150" fill="#fff" stroke="#14182b" stroke-width="5"/><path d="M470 198q-95 102 0 204" fill="#d0ebff" stroke="#1c7ed6" stroke-width="5"/><ellipse cx="470" cy="300" rx="24" ry="62" fill="#1c7ed6"/>` + aparelho(160, 265, 110, 70, '#495057') + `<path d="M270 300H403" stroke="#9c36b5" stroke-width="7" opacity="${0.6 + 0.4 * Math.sin(t * 12)}"/><circle cx="403" cy="300" r="${9 + 4 * Math.sin(t * 9)}" fill="#ffd43b"/>` + txt('córnea', 400, 190);
  if (u.id === 'radio' && ver.has('modulacao')) g += modulacao(t);
  return g + (ver.has('tipo') ? placa(170, 508, 660, 84) + letra(u.onda, 500, 544, 26) + letra(`${u.eletromagnetica ? 'eletromagnética' : 'mecânica'} · ${u.ionizante ? 'ionizante' : 'não ionizante'}`, 500, 576, 21, '#364fc7') : '');
}
