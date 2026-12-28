/** Cenas das máquinas simples em SVG (texto), coordenadas 1000 × 600. */
import { ALTURA_RAMPA, BARRA, bracos, TRECHOS, type Alavanca, type Roldana } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const DEFS = `<linearGradient id="ms-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f7"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient>
<linearGradient id="ms-madeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a866"/><stop offset="1" stop-color="#9a6531"/></linearGradient>
<linearGradient id="ms-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset=".5" stop-color="#adb5bd"/><stop offset="1" stop-color="#6c757d"/></linearGradient>
<linearGradient id="ms-caixa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc078"/><stop offset="1" stop-color="#d9480f"/></linearGradient>`;

export const CHAO = 500;
const fundo = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#ms-ceu)"/>
<g fill="#fff" opacity=".85"><ellipse cx="220" cy="80" rx="62" ry="20"/><ellipse cx="260" cy="68" rx="40" ry="24"/><ellipse cx="760" cy="120" rx="70" ry="18"/></g>
<path d="M-2000 470q2150-60 2500-20t2500-10v2000H-2000z" fill="#b2d98b"/>
<rect x="-2000" y="${CHAO}" width="5000" height="3000" fill="#b08a5a"/><rect x="-2000" y="${CHAO}" width="5000" height="12" fill="#6fa843"/>`;

export const caixa = (cx: number, base: number, massa: number, lado = 44 + massa * 0.5) =>
  `<g><rect x="${cx - lado / 2}" y="${base - lado}" width="${lado}" height="${lado}" rx="6" fill="url(#ms-caixa)" stroke="#7f2704" stroke-width="3"/><path d="M${cx - lado / 2 + 6} ${base - 6}L${cx + lado / 2 - 6} ${base - lado + 6}" stroke="#7f2704" stroke-width="3" opacity=".5"/>${texto(`${massa} kg`, cx, base - lado / 2 + 7)}</g>`;

export const seta = (x: number, y1: number, y2: number, cor: string) => {
  const s = y2 > y1 ? 1 : -1;
  return `<path d="M${x} ${y1}V${y2 - s * 14}" stroke="${cor}" stroke-width="9"/><path d="M${x} ${y2}l-13 ${-s * 20}h26z" fill="${cor}"/>`;
};

const mao = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-9-44h18v26H-9z" fill="#1c7ed6"/><path d="M-13-18q-3 18 6 22t16-2q6-8 3-20z" fill="#e8b088" stroke="#8a5a3a" stroke-width="2"/></g>`;

/** Posição na tela de um ponto da barra (antes de girar). */
export const xBarra = (s: number) => 200 + (s / BARRA) * 600;
export const yBarra = 390;
export const sDeX = (x: number) => ((x - 200) / 600) * BARRA;

export interface CenaAlavanca {
  a: Alavanca;
  massa: number;
  aplicada: number;
  /** 1 sobe a carga, -1 desce, 0 equilíbrio. */
  sentido: number;
  progresso: number;
  mostrar: ReadonlySet<string>;
}

export function cenaAlavanca({ a, massa, aplicada, sentido, progresso, mostrar }: CenaAlavanca) {
  const b = bracos(a);
  const xa = xBarra(a.apoio);
  // Sinal do giro que faz a carga subir: a carga está de um lado do apoio.
  const lado = a.carga < a.apoio ? 1 : -1;
  const maior = Math.max(...[0, BARRA].map((s) => Math.abs(xBarra(s) - xa)));
  const limite = Math.min(14, (Math.asin(Math.min(0.9, (CHAO - yBarra - 10) / maior)) * 180) / Math.PI);
  const ang = sentido * lado * limite * progresso;
  const rad = (ang * Math.PI) / 180;
  const ponto = (s: number) => ({ x: xa + (xBarra(s) - xa) * Math.cos(rad), y: yBarra + (xBarra(s) - xa) * Math.sin(rad) });
  const pc = ponto(a.carga);
  const pf = ponto(a.forca);
  const paraCima = a.classe !== 'interfixa';
  const marcas = Array.from({ length: BARRA * 2 + 1 }, (_, i) => `<path d="M${xBarra(i / 2)} ${yBarra - 6}v12" stroke="#5c3a17" stroke-width="2"/>`).join('');
  const alt = 40 + Math.min(120, aplicada / 6);
  const cota = (s: number, y: number, t: string, cor: string) => {
    const [x1, x2] = [xa, xBarra(s)].sort((p, q) => p - q);
    return `<path d="M${x1} ${y}H${x2}M${x1} ${y - 9}v18M${x2} ${y - 9}v18" stroke="${cor}" stroke-width="4" fill="none"/>${texto(t, (x1 + x2) / 2, y - 10)}`;
  };
  return `${fundo()}
  <path d="M${xa} ${yBarra + 10}L${xa - 46} ${CHAO}h92z" fill="url(#ms-metal)" stroke="#343a40" stroke-width="3"/>
  <g transform="rotate(${ang} ${xa} ${yBarra})"><rect x="192" y="${yBarra - 9}" width="616" height="18" rx="6" fill="url(#ms-madeira)" stroke="#5c3a17" stroke-width="2"/>${marcas}</g>
  <circle cx="${xa}" cy="${yBarra}" r="7" fill="#343a40"/>
  ${caixa(pc.x, pc.y - 9, massa)}
  ${paraCima ? `${seta(pf.x, pf.y + 9 + alt, pf.y + 10, '#1864ab')}${mao(pf.x, pf.y - 14)}` : `${seta(pf.x, pf.y - 10 - alt, pf.y - 9, '#1864ab')}${mao(pf.x, pf.y - 14 - alt)}`}
  ${mostrar.has('forcas') ? `${seta(pc.x, pc.y, pc.y + 70, '#c92a2a')}${texto(`peso ${massa * 10} N`, pc.x + 78, pc.y + 55)}${texto(`força ${aplicada} N`, pf.x, paraCima ? pf.y + alt + 34 : pf.y - alt - 68)}` : ''}
  ${mostrar.has('bracos') ? `${cota(a.carga, 566, `braço da carga ${String(b.carga).replace('.', ',')} m`, '#c92a2a')}${cota(a.forca, 596, `braço da força ${String(b.forca).replace('.', ',')} m`, '#1864ab')}` : ''}`;
}

function polia(x: number, y: number, r: number, giro: number) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#ms-metal)" stroke="#343a40" stroke-width="4"/><circle r="${r - 9}" fill="none" stroke="#495057" stroke-width="2"/><g transform="rotate(${giro})"><path d="M${-r + 9} 0H${r - 9}M0 ${-r + 9}V${r - 9}" stroke="#495057" stroke-width="5"/></g><circle r="6" fill="#212529"/></g>`;
}

export function cenaRoldana({ tipo, massa, progresso, sobe, aplicada, mostrar }: { tipo: Roldana; massa: number; progresso: number; sobe: boolean; aplicada: number; mostrar: ReadonlySet<string> }) {
  const n = TRECHOS[tipo];
  const h = sobe ? progresso * 120 : 0;
  const giro = h * 3;
  const teto = 70;
  const corda = (d: string) => `<path d="${d}" fill="none" stroke="#8d6e47" stroke-width="7" stroke-linejoin="round"/>`;
  const yCarga = CHAO - h;
  let pecas = '';
  let xMao = 660;
  let yMao = 300 + h * Math.min(n, 1.4);
  if (tipo === 'fixa') {
    pecas = `${corda(`M460 ${yCarga - 70}V150`)}${corda(`M460 150a50 50 0 0 1 100 0`)}${corda(`M560 150L${xMao} ${yMao}`)}<path d="M510 ${teto}V150" stroke="#495057" stroke-width="9"/>${polia(510, 150, 50, giro)}${caixa(460, yCarga, massa, 70)}`;
  } else if (tipo === 'movel') {
    const y = 360 - h;
    pecas = `${corda(`M390 ${teto}V${y}a50 50 0 0 0 100 0V150`)}${corda('M490 150a50 50 0 0 1 100 0')}${corda(`M590 150L${xMao} ${yMao}`)}<path d="M540 ${teto}V150" stroke="#495057" stroke-width="9"/>${polia(540, 150, 50, giro * 2)}${polia(440, y, 50, giro)}<path d="M440 ${y}V${yCarga - 70}" stroke="#495057" stroke-width="7"/>${caixa(440, yCarga, massa, 70)}`;
  } else {
    const y = 370 - h;
    const xs = [340, 400, 460, 520];
    pecas = `<rect x="320" y="125" width="220" height="24" rx="8" fill="#495057"/><path d="M430 ${teto}V125" stroke="#495057" stroke-width="9"/><rect x="320" y="${y - 12}" width="220" height="24" rx="8" fill="#495057"/>
    ${xs.map((x) => corda(`M${x} 160V${y - 30}`)).join('')}${corda(`M520 160Q600 90 ${xMao} ${yMao}`)}
    ${polia(370, 160, 30, giro * 2)}${polia(490, 160, 30, giro * 4)}${polia(370, y - 30, 30, giro)}${polia(490, y - 30, 30, giro * 3)}<path d="M430 ${y}V${yCarga - 70}" stroke="#495057" stroke-width="7"/>${caixa(430, yCarga, massa, 70)}`;
  }
  yMao = Math.min(yMao, 470);
  return `${fundo()}<path d="M250 ${CHAO}V60h380v${CHAO - 60}" fill="none" stroke="url(#ms-madeira)" stroke-width="20"/>
  ${pecas}<g transform="rotate(180 ${xMao} ${yMao})">${mao(xMao, yMao)}</g>${seta(xMao + 46, yMao - 20, yMao + 50, '#1864ab')}
  ${mostrar.has('forcas') ? texto(`força ${aplicada} N`, xMao + 66, yMao + 76) + texto(`peso ${massa * 10} N`, 760, 130) : ''}
  ${mostrar.has('trechos') ? texto(`${n} ${n === 1 ? 'trecho sustenta' : 'trechos sustentam'} a carga`, 440, 45) : ''}
  ${mostrar.has('distancias') ? `${texto(`carga subiu ${(h / 100).toFixed(2).replace('.', ',')} m`, 745, 175)}${texto(`corda puxada ${((h * n) / 100).toFixed(2).replace('.', ',')} m`, 745, 210)}` : ''}`;
}

/** Comprimento da rampa (m) a partir de onde o pé dela foi arrastado. */
export const PE_X = 690;
export const POR_METRO = 90;
export const xPe = (L: number) => PE_X - Math.sqrt(L * L - ALTURA_RAMPA ** 2) * POR_METRO;
export const comprimentoDeX = (x: number) => Math.hypot((PE_X - x) / POR_METRO, ALTURA_RAMPA);

export function cenaRampa({ comprimento, massa, progresso, sobe, aplicada, atrito, mostrar }: { comprimento: number; massa: number; progresso: number; sobe: boolean; aplicada: number; atrito: boolean; mostrar: ReadonlySet<string> }) {
  const x0 = xPe(comprimento);
  const topo = CHAO - ALTURA_RAMPA * POR_METRO;
  const ang = (Math.asin(ALTURA_RAMPA / comprimento) * 180) / Math.PI;
  const p = sobe ? progresso : 0;
  const d = p * comprimento * POR_METRO;
  const rad = (ang * Math.PI) / 180;
  const bx = x0 + d * Math.cos(rad);
  const by = CHAO - d * Math.sin(rad);
  return `${fundo()}
  <rect x="${PE_X}" y="${topo}" width="170" height="${CHAO - topo}" fill="url(#ms-metal)" stroke="#343a40" stroke-width="3"/>
  <path d="M${x0} ${CHAO}L${PE_X} ${topo}V${CHAO}z" fill="url(#ms-madeira)" stroke="#5c3a17" stroke-width="4"/>
  ${atrito ? `<path d="M${x0} ${CHAO}L${PE_X} ${topo}" stroke="#495057" stroke-width="7" stroke-dasharray="3 9"/>` : ''}
  <g transform="rotate(${-ang} ${bx} ${by})">${caixa(bx + 35, by, massa, 66)}<path d="M${bx + 70} ${by - 33}h70" stroke="#8d6e47" stroke-width="6"/>${mao(bx + 140, by - 26)}
  <path d="M${bx + 78} ${by - 58}h56" stroke="#1864ab" stroke-width="9"/><path d="M${bx + 148} ${by - 58}l-20-13v26z" fill="#1864ab"/></g>
  ${mostrar.has('forcas') ? texto(`força ${aplicada} N · peso ${massa * 10} N`, 500, 130) : ''}
  ${mostrar.has('medidas') ? `<path d="M${PE_X + 190} ${topo}V${CHAO}M${PE_X + 180} ${topo}h20M${PE_X + 180} ${CHAO}h20" stroke="#14182b" stroke-width="4" fill="none"/>${texto('1,5 m', PE_X + 140, (topo + CHAO) / 2)}${texto(`rampa de ${comprimento.toFixed(1).replace('.', ',')} m`, (x0 + PE_X) / 2, CHAO + 78)}` : ''}`;
}
