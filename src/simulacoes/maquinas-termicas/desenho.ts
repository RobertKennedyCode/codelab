/** Cenas das máquinas térmicas em SVG (texto), coordenadas 1000 × 600. */
import { COMBUSTIVEIS, co2Liberado, MAQUINAS, massaNecessaria, quatroTempos, TEMPOS, type Combustivel, type Maquina } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const DEFS = `<linearGradient id="mt-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5dcef"/><stop offset="1" stop-color="#f4ead8"/></linearGradient>
<linearGradient id="mt-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6c757d"/><stop offset=".4" stop-color="#e9ecef"/><stop offset="1" stop-color="#868e96"/></linearGradient>
<linearGradient id="mt-cobre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a46c"/><stop offset="1" stop-color="#9c4a1f"/></linearGradient>`;

const fundo = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#mt-ceu)"/><rect x="-2000" y="500" width="5000" height="3000" fill="#8d7256"/><rect x="-2000" y="496" width="5000" height="8" fill="#6b5440"/>`;

const fumaca = (x: number, y: number, tempo: number, forca: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const f = (tempo * 0.35 + i / 6) % 1;
    return `<circle cx="${x + 40 * f + 8 * Math.sin(i * 3 + f * 6)}" cy="${y - 120 * f}" r="${10 + 24 * f}" fill="#868e96" opacity="${(1 - f) * 0.6 * forca}"/>`;
  }).join('');

/** Seta grossa do diagrama de energia; a largura é proporcional à energia. */
const faixa = (d: string, largura: number, cor: string) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${Math.max(2, largura)}" opacity=".85"/>`;

export function cenaMaquina({ maquina, tempo, mostrar }: { maquina: Maquina; tempo: number; mostrar: ReadonlySet<string> }) {
  const m = MAQUINAS[maquina];
  const ang = tempo * 140;
  const rad = (ang * Math.PI) / 180;
  const px = 640 + 50 * Math.cos(rad);
  const py = 395 + 50 * Math.sin(rad);
  // Haste e pistão acompanham a manivela da roda.
  const pistao = px - 190;
  const util = m.rendimento * 80;
  const raios = [0, 45, 90, 135].map((a) => `<path d="M-72 0H72" transform="rotate(${a + ang})" stroke="#343a40" stroke-width="7"/>`).join('');
  const turbina = maquina === 'usina';
  const roda = turbina
    ? `<g transform="translate(640 395)"><circle r="92" fill="#dee2e6" stroke="#343a40" stroke-width="6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 0L18-82Q40-76 36-56z" fill="#495057" transform="rotate(${i * 36 + ang * 3})"/>`).join('')}<circle r="16" fill="#14182b"/></g>`
    : `<g transform="translate(640 395)"><circle r="92" fill="none" stroke="url(#mt-metal)" stroke-width="18"/>${raios}<circle r="14" fill="#14182b"/></g><path d="M${pistao + 40} 395L${px} ${py}" stroke="#495057" stroke-width="12" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="10" fill="#c92a2a"/>
      <rect x="${pistao - 20}" y="366" width="34" height="58" fill="#343a40"/><path d="M${pistao} 395h40" stroke="#495057" stroke-width="12"/><rect x="370" y="360" width="170" height="70" rx="8" fill="none" stroke="#495057" stroke-width="8"/>`;
  return `${fundo()}
  <path d="M190 260V120h44v140z" fill="#a94d2d" stroke="#5c2410" stroke-width="3"/>${fumaca(212, 110, tempo, 1)}
  <rect x="160" y="260" width="200" height="180" rx="50" fill="url(#mt-cobre)" stroke="#5c2410" stroke-width="5"/>
  <rect x="200" y="380" width="120" height="116" fill="#343a40"/>${[0, 1, 2].map((i) => `<path d="M${215 + i * 34} 490q-12-24 14-46q0 18 12 22q8 14 0 24z" fill="${i % 2 ? '#ffd43b' : '#f76707'}" transform="translate(0 ${Math.sin(tempo * 9 + i * 2) * 4})"/>`).join('')}
  <path d="M360 300Q${turbina ? 640 : 410} 290 ${turbina ? 640 : 410} ${turbina ? 303 : 360}" fill="none" stroke="#adb5bd" stroke-width="18"/>
  ${Array.from({ length: 5 }, (_, i) => `<circle cx="${370 + ((tempo * 60 + i * 26) % 100)}" cy="297" r="6" fill="#fff"/>`).join('')}
  ${roda}
  ${texto(`${m.nome} (${m.ano})`, 500, 46)}${texto('fornalha e vapor', 260, 535)}
  ${mostrar.has('energia') ? `<g transform="translate(0 -6)">${faixa('M300 160H500', 80, '#f08c00')}${faixa(`M500 ${120 + util / 2}H760`, util, '#2f9e44')}${faixa(`M500 ${120 + util + (80 - util) / 2}C600 ${120 + util + (80 - util) / 2} 640 190 640 250`, 80 - util, '#868e96')}${texto('100 de energia do combustível', 420, 100)}${texto(`útil: ${Math.round(m.rendimento * 100)}`, 790, 145)}${texto(`perdida: ${100 - Math.round(m.rendimento * 100)}`, 750, 240)}</g>` : ''}`;
}

export function cenaQuatroTempos({ tempo, mostrar }: { tempo: number; mostrar: ReadonlySet<string> }) {
  const q = quatroTempos(tempo);
  const topo = 190 + q.descida * 130;
  const eixo = { x: 500, y: 500 };
  const pino = { x: eixo.x + 62 * Math.sin(q.angulo), y: eixo.y - 62 * Math.cos(q.angulo) };
  const gas = ['#a5d8ff', '#74c0fc', q.descida < 0.35 ? '#ffd43b' : '#ff922b', '#adb5bd'][q.fase];
  const particulas = Array.from({ length: 36 }, (_, i) => {
    const x = 428 + ((i * 47 + tempo * (q.fase === 2 ? 90 : 25) * (i % 3 + 1)) % 144);
    const y = 168 + (((i * 29) % 36) / 36) * Math.max(8, topo - 176);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${q.fase === 3 ? '#495057' : q.fase === 2 ? '#e8590c' : '#1864ab'}"/>`;
  }).join('');
  const valvula = (x: number, aberta: boolean, cor: string) => `<g transform="translate(0 ${aberta ? 18 : 0})"><path d="M${x} 80v76" stroke="#495057" stroke-width="8"/><path d="M${x - 26} 160l26-12 26 12z" fill="${cor}" stroke="#343a40" stroke-width="3"/></g>`;
  const centelha = q.fase === 2 && q.descida < 0.3 ? '<path d="M500 162l8 22 22-8-14 20 20 14-26-2-2 26-12-22-20 16 8-24-24-6 26-6z" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>' : '';
  return `${fundo()}
  <path d="M250 90Q380 90 420 156M750 90Q620 90 580 156" fill="none" stroke="url(#mt-metal)" stroke-width="44"/>
  <rect x="404" y="150" width="192" height="270" fill="url(#mt-metal)"/><rect x="420" y="160" width="160" height="260" fill="#f8f9fa"/>
  <rect x="420" y="160" width="160" height="${topo - 160}" fill="${gas}" opacity=".6"/>${particulas}${centelha}
  <path d="M500 ${topo + 40}L${pino.x} ${pino.y}" stroke="#495057" stroke-width="18" stroke-linecap="round"/>
  <rect x="422" y="${topo}" width="156" height="72" rx="8" fill="url(#mt-metal)" stroke="#343a40" stroke-width="4"/><path d="M422 ${topo + 14}h156M422 ${topo + 28}h156" stroke="#343a40" stroke-width="3"/>
  <circle cx="${eixo.x}" cy="${eixo.y}" r="80" fill="none" stroke="#495057" stroke-width="10"/><path d="M${eixo.x} ${eixo.y}L${pino.x} ${pino.y}" stroke="#343a40" stroke-width="22" stroke-linecap="round"/><circle cx="${eixo.x}" cy="${eixo.y}" r="16" fill="#14182b"/><circle cx="${pino.x}" cy="${pino.y}" r="10" fill="#c92a2a"/>
  ${valvula(440, q.admissao, '#1c7ed6')}${valvula(560, q.escape, '#868e96')}<rect x="492" y="120" width="16" height="42" rx="6" fill="#fff" stroke="#343a40" stroke-width="3"/>
  ${mostrar.has('nomes') ? texto('entra ar + combustível', 280, 60) + texto('saem gases', 730, 60) + texto('vela', 500, 112) + texto('pistão', 670, topo + 40) + texto('virabrequim', 690, 520) : ''}
  ${mostrar.has('tempo') ? texto(`${q.fase + 1}º tempo: ${TEMPOS[q.fase]}`, 260, 300, 'style="font-size:24px"') : ''}`;
}

const galao = (x: number, c: Combustivel, mj: number, mostrar: ReadonlySet<string>) => {
  const d = COMBUSTIVEIS[c];
  const kg = massaNecessaria(c, mj);
  const h = Math.min(170, kg * 5);
  const co2 = co2Liberado(c, mj);
  const nuvens = Array.from({ length: Math.round(co2 / 3) }, (_, i) => `<circle cx="${x - 90 + (i % 5) * 45 + (i % 2) * 8}" cy="${200 - Math.floor(i / 5) * 34}" r="20" fill="#868e96" opacity=".8"/>`).join('');
  return `${mostrar.has('co2') ? nuvens + texto(`CO₂ na queima: ${co2.toFixed(1).replace('.', ',')} kg`, x, 260) : ''}
  <path d="M${x - 70} 300h110l30 30v166H${x - 70}z" fill="#f1f3f5" stroke="#343a40" stroke-width="4"/><rect x="${x - 66}" y="${492 - h}" width="132" height="${h}" fill="${d.renovavel ? '#69b34c' : '#c77d3a'}"/>
  ${mostrar.has('massa') ? texto(`${kg.toFixed(1).replace('.', ',')} kg`, x, 390) : ''}${texto(d.nome, x, 535)}${mostrar.has('renovavel') ? texto(d.renovavel ? '♻ renovável' : 'não renovável', x, 570) : ''}`;
};

export function cenaCombustiveis({ a, b, mj, mostrar }: { a: Combustivel; b: Combustivel; mj: number; mostrar: ReadonlySet<string> }) {
  return `${fundo()}${texto(`Mesma energia para os dois: ${mj} MJ`, 500, 40)}${galao(320, a, mj, mostrar)}${galao(680, b, mj, mostrar)}`;
}

/** Linha do tempo de 1700 a 2030. */
export const xAno = (ano: number) => 180 + ((ano - 1700) / 330) * 640;
export const anoDeX = (x: number) => Math.round(Math.max(1700, Math.min(2030, 1700 + ((x - 180) / 640) * 330)));
export const MARCOS: Array<[number, string, string]> = [
  [1712, 'Newcomen', 'Máquina a vapor bombeia água das minas. Gasta muito carvão.'],
  [1776, 'Watt', 'Condensador separado: a máquina gasta bem menos carvão e passa a mover fábricas. Começa a Revolução Industrial.'],
  [1829, 'Locomotiva', 'A locomotiva Rocket mostra a força das ferrovias. No Brasil, a primeira estrada de ferro é de 1854.'],
  [1876, 'Otto', 'Motor de combustão interna de quatro tempos.'],
  [1897, 'Diesel', 'Motor em que o ar muito comprimido inflama o combustível, sem vela.'],
  [1975, 'Proálcool', 'O Brasil cria um programa de etanol de cana para depender menos do petróleo.'],
  [2003, 'Flex', 'Carros brasileiros passam a aceitar gasolina e etanol em qualquer proporção.'],
];
export const marcoAtual = (ano: number) => [...MARCOS].reverse().find((m) => m[0] <= ano);

export function cenaHistoria({ ano, tempo }: { ano: number; tempo: number }) {
  const i = MARCOS.reduce((n, m, j) => (m[0] <= ano ? j : n), -1);
  const veiculo = ano < 1829
    ? `<rect x="420" y="220" width="70" height="130" fill="#a94d2d"/><path d="M420 225l35-40 35 40z" fill="#5c2410"/><path d="M490 250q60-40 140 0" fill="none" stroke="#6b4423" stroke-width="14"/><path d="M630 250v${90 + 20 * Math.sin(tempo * 3)}" stroke="#343a40" stroke-width="7"/>${fumaca(450, 180, tempo, 1)}`
    : ano < 1876
      ? `<rect x="390" y="270" width="170" height="70" rx="30" fill="#2b2f38"/><rect x="560" y="230" width="90" height="110" fill="#862e2e"/><rect x="580" y="248" width="46" height="36" fill="#d0ebff"/><rect x="405" y="220" width="30" height="55" fill="#2b2f38"/>${fumaca(420, 210, tempo, 1)}${[420, 500, 600].map((x) => `<g transform="translate(${x} 350) rotate(${tempo * 200})"><circle r="30" fill="#495057" stroke="#14182b" stroke-width="5"/><path d="M-30 0h60M0-30v60" stroke="#adb5bd" stroke-width="4"/></g>`).join('')}`
      : `<path d="M370 340v-50q10-20 60-25l40-45h90l55 48q45 8 45 30v42z" fill="${ano >= 2003 ? '#2f9e44' : '#1c7ed6'}" stroke="#14182b" stroke-width="4"/><path d="M482 232h35v34h-66zM528 232h28l38 34h-66z" fill="#d0ebff"/>${[430, 600].map((x) => `<g transform="translate(${x} 345) rotate(${tempo * 250})"><circle r="30" fill="#14182b"/><circle r="12" fill="#adb5bd"/><path d="M-12 0h24" stroke="#14182b" stroke-width="3"/></g>`).join('')}${fumaca(340, 320, tempo, ano >= 2003 ? 0.3 : 0.7)}`;
  return `${fundo()}<path d="M-2000 382h5000" stroke="#495057" stroke-width="6"/>${veiculo}
  <path d="M180 440H820" stroke="#14182b" stroke-width="8"/>${MARCOS.map((m, j) => `<circle cx="${xAno(m[0])}" cy="440" r="${j === i ? 14 : 9}" fill="${j === i ? '#ffd43b' : '#fff'}" stroke="#14182b" stroke-width="3"/>`).join('')}
  ${[1700, 1800, 1900, 2000].map((a) => texto(String(a), xAno(a), 560)).join('')}${texto(i < 0 ? 'Antes de 1712: força de pessoas, animais, vento e água' : `${MARCOS[i][0]}: ${MARCOS[i][1]}`, 500, 90, 'style="font-size:24px"')}`;
}
