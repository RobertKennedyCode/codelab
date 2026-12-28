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

const rodaDe = (x: number, y: number, r: number, giro: number, cor = '#14182b') => `<g transform="translate(${x} ${y}) rotate(${giro.toFixed(0)})"><circle r="${r}" fill="${cor}" stroke="#14182b" stroke-width="4"/><circle r="${r * 0.42}" fill="#adb5bd"/>${[0, 60, 120].map((a) => `<path d="M${-r * 0.8} 0H${r * 0.8}" transform="rotate(${a})" stroke="#dee2e6" stroke-width="3"/>`).join('')}</g>`;
/** Um cilindro de motor visto por dentro: a queima acontece ali mesmo, sem caldeira. */
function cilindro(x: number, y: number, e: number, tempo: number) {
  const q = quatroTempos(tempo * 2.4);
  const p = 14 + q.descida * 34;
  const pino = { x: 17 * Math.sin(q.angulo), y: 104 - 17 * Math.cos(q.angulo) };
  return `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-26" y="0" width="52" height="78" rx="5" fill="#f8f9fa" stroke="#343a40" stroke-width="6"/><rect x="-22" y="4" width="44" height="${p - 4}" fill="${q.fase === 2 ? '#ff922b' : q.fase === 3 ? '#adb5bd' : '#a5d8ff'}"/>${q.fase === 2 && q.descida < 0.6 ? '<path d="M0 4l5 9 11-3-7 8 9 7-12-1-1 11-7-9-9 6 4-11-11-3 11-4z" fill="#ffe066" stroke="#e8590c" stroke-width="2"/>' : ''}<path d="M0 ${p + 12}L${pino.x} ${pino.y}" stroke="#495057" stroke-width="8"/><rect x="-22" y="${p}" width="44" height="24" rx="4" fill="#adb5bd" stroke="#343a40" stroke-width="3"/><circle cy="104" r="26" fill="none" stroke="#495057" stroke-width="6"/><circle cx="${pino.x}" cy="${pino.y}" r="5" fill="#c92a2a"/></g>`;
}
const estrada = (tempo: number) => `<path d="M-2000 380H-60q160-70 330-20t300-30 330 30 400-10V500H-2000z" fill="#b2dfb8"/><rect x="-2000" y="470" width="5000" height="70" fill="#495057"/><path d="M-2000 505H3000" stroke="#ffe066" stroke-width="6" stroke-dasharray="50 40" stroke-dashoffset="${(tempo * 170) % 90}"/>`;
/** Veículos com o motor à mostra. */
function carro(tempo: number) {
  const treme = 1.5 * Math.sin(tempo * 40);
  return `${estrada(tempo)}<g transform="translate(0 ${treme.toFixed(1)})"><path d="M240 448v-66q16-26 86-32l62-68h170l86 70q104 8 112 44v52z" fill="#e03131" stroke="#14182b" stroke-width="6" stroke-linejoin="round"/><path d="M346 348l50-54h66v54zM478 294h70l66 54H478z" fill="#d0ebff" stroke="#14182b" stroke-width="4"/><rect x="636" y="356" width="104" height="86" rx="10" fill="#fff" stroke="#14182b" stroke-width="4"/>${cilindro(664, 362, 0.62, tempo)}${cilindro(710, 362, 0.62, tempo + 0.9)}<path d="M756 402h10" stroke="#ffe066" stroke-width="14" stroke-linecap="round"/><rect x="250" y="376" width="60" height="42" rx="8" fill="#ffd8a8" stroke="#14182b" stroke-width="3"/><path d="M310 400H636" stroke="#e8590c" stroke-width="5" stroke-dasharray="10 8" stroke-dashoffset="${-tempo * 60}"/></g>${rodaDe(350, 458, 42, tempo * 500)}${rodaDe(650, 458, 42, tempo * 500)}${fumaca(226, 440, tempo, 0.7)}${texto('tanque', 280, 366)}${texto('motor', 690, 344)}`;
}
function caminhao(tempo: number) {
  const treme = 1.5 * Math.sin(tempo * 34);
  return `${estrada(tempo)}<g transform="translate(0 ${treme.toFixed(1)})"><rect x="180" y="250" width="380" height="190" rx="8" fill="#1971c2" stroke="#14182b" stroke-width="6"/><path d="M240 260v170M300 260v170M360 260v170M420 260v170M480 260v170" stroke="#1864ab" stroke-width="5"/><path d="M574 446V290h96l66 70 74 14v72z" fill="#f59f00" stroke="#14182b" stroke-width="6" stroke-linejoin="round"/><path d="M594 306h68l50 54H594z" fill="#d0ebff" stroke="#14182b" stroke-width="4"/><rect x="680" y="370" width="112" height="72" rx="8" fill="#fff" stroke="#14182b" stroke-width="4"/>${cilindro(708, 374, 0.52, tempo)}${cilindro(764, 374, 0.52, tempo + 0.9)}<path d="M566 250v-40" stroke="#495057" stroke-width="12"/></g>${[260, 350, 640, 760].map((x) => rodaDe(x, 462, 38, tempo * 420)).join('')}${fumaca(566, 200, tempo, 1)}${texto('motor', 736, 330)}`;
}
function trem(tempo: number) {
  const g = tempo * 260;
  const biela = (x: number) => `${x + 26 * Math.cos((g * Math.PI) / 180)} ${440 + 26 * Math.sin((g * Math.PI) / 180)}`;
  return `<path d="M-2000 400H-60q160-90 330-30t300-40 330 40 400-10V500H-2000z" fill="#b2dfb8"/><path d="M-2000 490H3000" stroke="#5c3d1e" stroke-width="16" stroke-dasharray="22 26" stroke-dashoffset="${(tempo * 150) % 48}"/><path d="M-2000 480H3000" stroke="#495057" stroke-width="8"/>
  <rect x="330" y="300" width="380" height="110" rx="40" fill="#2b3a55" stroke="#14182b" stroke-width="6"/><rect x="230" y="230" width="140" height="190" rx="8" fill="#a61e1e" stroke="#14182b" stroke-width="6"/><rect x="256" y="254" width="70" height="62" fill="#d0ebff" stroke="#14182b" stroke-width="4"/><path d="M214 230h172" stroke="#14182b" stroke-width="14" stroke-linecap="round"/>
  <path d="M640 300v-86h44v86z" fill="#2b3a55" stroke="#14182b" stroke-width="5"/><path d="M628 214h68" stroke="#14182b" stroke-width="12"/><path d="M470 300q0-34 26-34t26 34z" fill="#f59f00" stroke="#14182b" stroke-width="4"/>
  <rect x="380" y="330" width="96" height="62" rx="8" fill="#ff922b" stroke="#14182b" stroke-width="4"/>${[0, 1, 2].map((i) => `<path d="M${400 + i * 26} 390q-10-20 10-38q2 14 10 18q6 10 0 20z" fill="#ffe066" transform="translate(0 ${Math.sin(tempo * 9 + i * 2) * 3})"/>`).join('')}
  ${[300, 430, 550].map((x) => rodaDe(x, 440, 42, g, '#c92a2a')).join('')}${rodaDe(660, 456, 26, g * 1.6, '#c92a2a')}<path d="M${biela(300)}L${biela(550)}" stroke="#dee2e6" stroke-width="12" stroke-linecap="round"/><path d="M${biela(550)}L700 430" stroke="#adb5bd" stroke-width="9"/><rect x="690" y="410" width="52" height="38" rx="5" fill="#495057" stroke="#14182b" stroke-width="4"/>
  <path d="M742 480l40-44v44z" fill="#495057" stroke="#14182b" stroke-width="4"/>${fumaca(662, 200, tempo, 1)}${texto('fornalha', 428, 424)}${texto('vapor na caldeira', 590, 352)}`;
}
/** Newcomen: o vai e vem da viga puxa a bomba que tira água da mina. */
function bomba(tempo: number) {
  const a = 11 * Math.sin(tempo * 1.7);
  const [esq, dir] = [Math.sin((a * Math.PI) / 180) * 190, -Math.sin((a * Math.PI) / 180) * 190];
  return `<path d="M700 496h100v2500H700z" fill="#212529"/><path d="M704 ${560 - 6 * Math.sin(tempo)}h92v2400h-92z" fill="#1c7ed6"/><path d="M560 496L545 210h30l-15 0L575 210l25 286z" fill="#8d6e47" stroke="#5c3d1e" stroke-width="4"/>
  <rect x="396" y="300" width="70" height="140" rx="6" fill="#f8f9fa" stroke="#495057" stroke-width="7"/><rect x="401" y="${360 + esq * 0.9}" width="60" height="22" fill="#343a40"/><path d="M431 ${360 + esq * 0.9}V${214 - -esq * 0.95}" stroke="#495057" stroke-width="10"/><rect x="401" y="${382 + esq * 0.9}" width="60" height="${Math.max(0, 53 - esq * 0.9)}" fill="#dee2e6"/>
  <g transform="rotate(${(-a).toFixed(2)} 560 210)"><rect x="370" y="196" width="380" height="28" rx="8" fill="#b08968" stroke="#5c3d1e" stroke-width="5"/></g><circle cx="560" cy="210" r="12" fill="#343a40"/>
  <path d="M748 ${214 + dir * -0.95 * -1}V600" stroke="#495057" stroke-width="9"/><path d="M790 470h60v22" fill="none" stroke="#495057" stroke-width="14"/>${a < 0 ? `<path d="M850 492q6 20 2 40" stroke="#4dabf7" stroke-width="12" fill="none" stroke-linecap="round"/>` : ''}
  <path d="M360 330h36" stroke="#adb5bd" stroke-width="16"/>${texto('mina alagada', 640, 560)}`;
}
/** Termelétrica: a turbina gira o gerador e a luz chega às casas. */
const cidadeLigada = (tempo: number) => `<path d="M732 395h36" stroke="#495057" stroke-width="16"/><rect x="766" y="352" width="86" height="88" rx="10" fill="#1971c2" stroke="#14182b" stroke-width="5"/><path d="M816 366l-22 32h14l-8 28 26-36h-15l9-24z" fill="#ffe066"/><path d="M852 372L900 280H1100" fill="none" stroke="#14182b" stroke-width="4"/><path d="M810 352V262H640" fill="none" stroke="#14182b" stroke-width="4" stroke-dasharray="12 8" stroke-dashoffset="${(tempo * 60) % 20}"/>${[560, 612].map((x, i) => `<rect x="${x}" y="232" width="44" height="42" fill="#fff3e0" stroke="#14182b" stroke-width="3"/><path d="M${x - 6} 232l28-24 28 24z" fill="${i ? '#1971c2' : '#e03131'}" stroke="#14182b" stroke-width="3"/><rect x="${x + 13}" y="244" width="18" height="16" fill="${Math.sin(tempo * 3 + i) > -0.95 ? '#ffe066' : '#495057'}" stroke="#14182b" stroke-width="2"/>`).join('')}`;
/** Watt: a roda move, por correia, as máquinas de uma fábrica. */
const fabrica = (tempo: number) => `<path d="M640 303L800 335M640 487L800 455" stroke="#5c3d1e" stroke-width="7"/><path d="M752 496V300l36-26v26l36-26v26l36-26v222z" fill="#b45f3c" stroke="#5c2410" stroke-width="5"/>${rodaDe(806, 395, 36, tempo * 340, '#868e96')}${texto('fábrica', 806, 530)}`;

export function cenaMaquina({ maquina, tempo, mostrar }: { maquina: Maquina; tempo: number; mostrar: ReadonlySet<string> }) {
  const m = MAQUINAS[maquina];
  const veiculo = { gasolina: carro, diesel: caminhao, locomotiva: trem }[maquina as string];
  const util0 = m.rendimento * 80;
  // Sem o diagrama a cena ocupa o centro; com ele, desce um pouco e encolhe.
  const energia = mostrar.has('energia') ? `<rect x="250" y="74" width="${veiculo ? 620 : 0}" height="190" rx="14" fill="#fff" opacity=".85"/><g transform="translate(0 -6)">${faixa('M300 160H500', 80, '#f08c00')}${faixa(`M500 ${120 + util0 / 2}H760`, util0, '#2f9e44')}${faixa(`M500 ${120 + util0 + (80 - util0) / 2}C600 ${120 + util0 + (80 - util0) / 2} 640 190 640 250`, 80 - util0, '#868e96')}${texto('100 de energia do combustível', 420, 100)}${texto(`útil: ${Math.round(m.rendimento * 100)}`, 812, 146)}${texto(`perdida: ${100 - Math.round(m.rendimento * 100)}`, 750, 240)}</g>` : '';
  if (veiculo) return `${fundo()}${veiculo(tempo)}${energia}${texto(`${m.nome} (${m.ano})`, 500, 46)}`;
  const ang = tempo * 140;
  const rad = (ang * Math.PI) / 180;
  const px = 640 + 50 * Math.cos(rad);
  const py = 395 + 50 * Math.sin(rad);
  // Haste e pistão acompanham a manivela da roda.
  const pistao = px - 190;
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
  ${maquina === 'newcomen' ? '' : `<path d="M360 300Q${turbina ? 640 : 410} 290 ${turbina ? 640 : 410} ${turbina ? 303 : 360}" fill="none" stroke="#adb5bd" stroke-width="18"/>
  ${Array.from({ length: 5 }, (_, i) => `<circle cx="${370 + ((tempo * 60 + i * 26) % 100)}" cy="297" r="6" fill="#fff"/>`).join('')}`}
  ${maquina === 'newcomen' ? bomba(tempo) : (turbina ? cidadeLigada(tempo) : fabrica(tempo)) + roda}
  ${texto(`${m.nome} (${m.ano})`, 500, 46)}${texto('fornalha e vapor', 260, 535)}${energia}`;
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

const galao = (x: number, c: Combustivel, mj: number, mostrar: ReadonlySet<string>, queima = 0) => {
  const d = COMBUSTIVEIS[c];
  const kg = massaNecessaria(c, mj);
  const h = Math.min(170, kg * 5) * (1 - queima);
  const co2 = co2Liberado(c, mj);
  // Durante a queima as nuvens saem aos poucos; depois ficam para comparar.
  const nuvens = Array.from({ length: Math.round((co2 / 5) * (queima || 1)) }, (_, i) => `<circle cx="${x - 90 + (i % 5) * 45 + (i % 2) * 8}" cy="${200 - Math.floor(i / 5) * 34}" r="20" fill="#868e96" opacity=".8"/>`).join('');
  const fogo = queima > 0 && queima < 1 ? [0, 1, 2].map((i) => `<path d="M${x - 52 + i * 38} 300q-12-26 12-50q2 18 13 24q10 12 2 26z" fill="${i % 2 ? '#ffd43b' : '#f76707'}" stroke="#c92a2a" stroke-width="2" transform="translate(0 ${(5 * Math.sin(queima * 90 + i * 2)).toFixed(1)})"/>`).join('') : '';
  return `${fogo}${mostrar.has('co2') || queima ? nuvens + texto(`CO₂ na queima: ${co2.toFixed(1).replace('.', ',')} kg`, x, 260) : ''}
  <path d="M${x - 70} 300h110l30 30v166H${x - 70}z" fill="#f1f3f5" stroke="#343a40" stroke-width="4"/><rect x="${x - 66}" y="${492 - h}" width="132" height="${h}" fill="${d.renovavel ? '#69b34c' : '#c77d3a'}"/>
  ${mostrar.has('massa') ? texto(`${kg.toFixed(1).replace('.', ',')} kg`, x, 390) : ''}${texto(d.nome, x, 535)}${mostrar.has('renovavel') ? texto(d.renovavel ? 'renovável' : 'não renovável', x, 570) : ''}`;
};

export function cenaCombustiveis({ a, b, mj, mostrar, queima = 0 }: { a: Combustivel; b: Combustivel; mj: number; mostrar: ReadonlySet<string>; queima?: number }) {
  return `${fundo()}${texto(`Mesma energia para os dois: ${mj} MJ`, 500, 40)}${galao(320, a, mj, mostrar, queima)}${galao(680, b, mj, mostrar, queima)}`;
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
