/** Lago, coluna de camadas e amostras de rocha em SVG (texto). */
import { suave, trecho } from '../../base/animar';
import { COLUNA, DURACAO, faseEm, FASES, idadeEscrita, ROCHAS, type Destino, type Processo, type Rocha } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

const peixe = (x: number, y: number, osso: boolean, opac = 1) => osso
  ? `<g transform="translate(${x} ${y})" opacity="${opac}" fill="none" stroke="#fff9db" stroke-width="6" stroke-linecap="round"><path d="M-60 0H50M-40-18q10 18 0 36M-18-22q10 22 0 44M4-22q10 22 0 44M26-17q10 17 0 34M50 0l30-22M50 0l30 22"/><circle cx="-70" cy="0" r="17"/><circle cx="-74" cy="-4" r="3" fill="#fff9db"/></g>`
  : `<g transform="translate(${x} ${y})" opacity="${opac}"><path d="M-80 0q50-48 120-6l40-30v72l-40-30q-70 42-120-6z" fill="#4dabf7" stroke="#14182b" stroke-width="3"/><circle cx="-55" cy="-6" r="7" fill="#fff" stroke="#14182b" stroke-width="2"/><path d="M-30-20q12 20 0 40" fill="none" stroke="#14182b" stroke-width="3"/></g>`;

/** Plantas, bolhas, cardume e raios de luz: o lago enquanto há vida nele. */
function vidaNoLago(t: number, opac: number) {
  if (opac <= 0) return '';
  const algas = [190, 250, 640, 700, 790].map((x, i) => { const b = Math.sin(t * 2 + i) * 16; return `<path d="M${x} 462q${-14 + b * 0.4} -40 ${b * 0.5} -${70 + (i % 3) * 16}M${x + 12} 462q${12 + b * 0.4} -30 ${8 + b * 0.5} -52" fill="none" stroke="#2b8a3e" stroke-width="9" stroke-linecap="round"/>`; }).join('');
  const luz = [230, 400, 600, 760].map((x, i) => `<path d="M${x} 150l${-50} 300h70l30-300z" fill="#fff" opacity="${(0.1 + 0.05 * Math.sin(t + i)).toFixed(2)}"/>`).join('');
  const bolhas = Array.from({ length: 12 }, (_, i) => { const f = (t * 0.25 + i * 0.29) % 1; return `<circle cx="${170 + ((i * 167) % 660) + 6 * Math.sin(t * 4 + i)}" cy="${450 - f * 285}" r="${4 + (i % 3) * 2}" fill="none" stroke="#fff" stroke-width="2.5" opacity="${(1 - f).toFixed(2)}"/>`; }).join('');
  const cardume = [0, 1, 2].map((i) => { const x = ((t * 55 + i * 60) % 1100) - 50; return `<g transform="translate(${x.toFixed(0)} ${330 + i * 24 + 6 * Math.sin(t * 5 + i)})"><path d="M20 0Q0-13-18 0l-14-10v20l14-10Q0 13 20 0z" fill="#ffa94d" stroke="#a84300" stroke-width="2"/></g>`; }).join('');
  return `<g opacity="${opac.toFixed(2)}">${luz}${algas}${bolhas}${cardume}</g>`;
}
/** Barra com as fases; o marcador anda com o relógio. */
function linhaDoTempo(destino: Destino, t: number) {
  const X = (v: number) => 180 + (v / DURACAO) * 640;
  let de = 0;
  const partes = FASES[destino].map((f, i) => { const s = `<rect x="${X(de)}" y="536" width="${X(f.ate) - X(de)}" height="16" fill="${['#74c0fc', '#868e96', '#d4a373', '#e9c46a', '#8ce99a'][i]}" stroke="#14182b" stroke-width="2"/>`; de = f.ate; return s; }).join('');
  return `${partes}<path d="M${X(t).toFixed(1)} 534l-11-17h22z" fill="#e03131" stroke="#14182b" stroke-width="2.5"/>`;
}
/** Paleontóloga que chega quando a erosão mostra o fóssil. */
const paleontologa = (f: number, t: number) => (f <= 0 ? '' : `<g transform="translate(${(880 - 215 * suave(f)).toFixed(1)} 297)"><g stroke="#14182b" stroke-width="3" stroke-linejoin="round"><path d="M-14 2v-34h28V2" fill="#495057"/><path d="M-20-30q0-40 20-40t20 40z" fill="#e8590c"/><path d="M-16-56L${-50 + 5 * Math.sin(t * 14)} -30" fill="none" stroke="#8d5a3b" stroke-width="10" stroke-linecap="round"/><circle cy="-84" r="17" fill="#8d5a3b"/><path d="M-28-92H28L18-98Q0-124-18-98z" fill="#e9c46a"/></g></g>`);

export function cenaLago(destino: Destino, t: number, mostrar: ReadonlySet<string>) {
  const soterrado = destino === 'soterrado';
  const x = t < 2 ? 420 + Math.sin(t * 3) * 120 : 480;
  const y = t < 2 ? 230 + Math.sin(t * 5) * 18 : 230 + 210 * entre(t, 2, 3.5);
  const c1 = soterrado ? 55 * entre(t, 3.5, 5) : 0;
  const c2 = soterrado ? 55 * entre(t, 5, 6.3) : 0;
  const c3 = soterrado ? 55 * entre(t, 6.3, 7.5) : 0;
  const erosao = soterrado ? entre(t, 8, 10) : 0;
  const fundo = 462;
  const camada = (yTopo: number, h: number, cor: string) => (h > 0 ? `<rect x="-2000" y="${yTopo}" width="5000" height="${h}" fill="${cor}"/>` : '');
  const agua = `<rect x="-2000" y="150" width="5000" height="${fundo - 150}" fill="${erosao > 0.3 ? '#fff0db' : '#a5d8ff'}"/>`;
  const corpo = soterrado
    ? peixe(x, y, t >= 4.3)
    : t < 3.5 ? peixe(x, y, false) : peixe(x, 440, t >= 4.5, 1 - entre(t, 6, 9));
  const bichos = !soterrado && t > 3.8 && t < 7 ? [0, 1].map((i) => `<g transform="translate(${400 + i * 150 + Math.sin(t * 4 + i) * 20} 425)"><ellipse rx="24" ry="14" fill="#e8590c" stroke="#14182b" stroke-width="3"/><path d="M-18 10l-10 12M0 13v13M18 10l10 12" stroke="#14182b" stroke-width="3"/></g>`).join('') : '';
  const chuva = soterrado && t > 3.5 && t < 7.5 ? Array.from({ length: 40 }, (_, i) => `<circle cx="${180 + ((i * 97) % 640)}" cy="${160 + ((i * 53 + t * 160) % (280 - c1 - c2 - c3))}" r="4" fill="#8d6e47"/>`).join('') : '';
  // Depois da erosão, um vale se abre sobre o fóssil.
  const vale = erosao > 0 ? `<path d="M${480 - 190} ${fundo - 165}L${480 - 90} ${fundo - 165 + 126 * erosao}H${480 + 90}L${480 + 190} ${fundo - 165}z" fill="#fff0db"/>` : '';
  const sol = erosao > 0.3 ? '<circle cx="760" cy="90" r="40" fill="#ffd43b"/>' : '';
  const f = faseEm(destino, t);
  const nomes = mostrar.has('nomes') && c1 > 40 ? texto('camada mais antiga', 700, fundo - 18) + (c3 > 40 ? texto('camada mais nova', 700, fundo - c1 - c2 - 12) : '') : '';
  const vida = vidaNoLago(t, 1 - entre(t, 7, 8));
  const morros = '<path d="M-2000 150H60q90-70 190-20t180-46 210 30 200-40 300 76H3000z" fill="#8fce8f"/>';
  const ondas = erosao > 0.3 ? '' : `<path d="M${-140 + ((t * 30) % 80)} 150${'q20-10 40 0t40 0'.repeat(16)}" fill="none" stroke="#fff" stroke-width="5"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${sol}${morros}${agua}${ondas}${vida}
    <rect x="-2000" y="${fundo}" width="5000" height="3000" fill="#8d6e47"/><path d="M-2000 ${fundo + 60}H3000" stroke="#5c3d1e" stroke-width="6"/>
    ${camada(fundo - c1, c1, '#a98467')}${camada(fundo - c1 - c2, c2, '#d4a373')}${camada(fundo - c1 - c2 - c3, c3, '#e9c46a')}
    ${corpo}${vale}${erosao > 0 ? peixe(480, fundo - 15, true) : ''}${bichos}${chuva}${soterrado ? paleontologa(entre(t, 9, 9.8), t) : ''}${nomes}${linhaDoTempo(destino, t)}
    ${texto(f.nome, 500, 60)}${texto('tempo fora de escala', 500, 582)}`;
}

const FOSSEIS: Record<string, string> = {
  trilobita: '<ellipse rx="30" ry="22"/><path d="M-10-21v42M10-21v42M-30 0h60M-29-9h58M-29 9h58" /><path d="M-30-6q-14 6 0 12"/>',
  samambaia: '<path d="M-45 8Q0 0 45-10"/>' + [-30, -15, 0, 15, 30].map((x) => `<path d="M${x} ${-x * 0.2 + 2}l8-18M${x} ${-x * 0.2 + 2}l12 16"/>`).join(''),
  dinossauro: '<path d="M-30 0h60" stroke-width="12"/><circle cx="-34" cy="-7" r="8"/><circle cx="-34" cy="7" r="8"/><circle cx="34" cy="-7" r="8"/><circle cx="34" cy="7" r="8"/>',
  peixe: '<path d="M-35 0H30M-18-12v24M-4-14v28M10-12v24M30 0l16-13M30 0l16 13"/><circle cx="-42" r="9"/>',
  preguica: '<path d="M-16-22h32l-4 26q-4 22-8 2-4-12-8 0-6 22-8-4z"/>',
};

/** Como o ser vivo era; desenhos simples, centrados em (0,0), com uns 110 de largura. */
const VIVOS: Record<string, string> = {
  trilobita: '<ellipse rx="44" ry="27" fill="#f08c00"/><path d="M-20-24v48M0-27v54M20-24v48M-34-9H40M-34 9H40" fill="none"/><path d="M-42-8q-18-6-22-18M-42 8q-18 6-22 18" fill="none"/><circle cx="-30" cy="-8" r="4" fill="#14182b"/><circle cx="-30" cy="8" r="4" fill="#14182b"/>',
  samambaia: '<path d="M0 38V-8" fill="none"/>' + [-62, -30, 0, 30, 62].map((a) => `<path transform="rotate(${a} 0 30)" d="M0 30Q-13 0 0-38Q13 0 0 30z" fill="#37b24d"/>`).join(''),
  dinossauro: '<path d="M-56 14Q-30-4-14-14 6-26 22-12L36-36q4-12 20-8 10 4 2 12l-14 4L32 6q-4 12-12 14v18H10V22H-8v16h-10V18Q-34 16-56 14z" fill="#69db7c"/><circle cx="46" cy="-38" r="3" fill="#14182b"/>',
  peixe: '<path d="M-50 0Q-14-34 30 0l22-20v40L30 0Q-14 34-50 0z" fill="#4dabf7"/><circle cx="-30" cy="-5" r="4" fill="#14182b"/>',
  preguica: '<path d="M-34 38q-14-50 14-66 4-18 22-18 20 2 18 20l-8 8q20 20 12 56H8V20H-12v18z" fill="#a9744f"/><path d="M14-6q18 4 24-10" fill="none" stroke-width="9"/><circle cx="8" cy="-32" r="3.5" fill="#14182b"/>',
};
/** O que está em movimento: um golpe de picareta ou as camadas se depositando. */
export interface MovimentoDaColuna { golpe?: number; deposito?: number }

export function cenaColuna(picareta: number, abertas: ReadonlySet<string>, mostrar: ReadonlySet<string>, { golpe = 1, deposito = 1 }: MovimentoDaColuna = {}) {
  const deposita = deposito < 1;
  const camadas = COLUNA.map((c, i) => {
    // Cada camada cai depois da anterior: a de baixo chega primeiro.
    const chegou = suave(trecho(deposito, i / 5, (i + 0.8) / 5));
    if (deposita && chegou === 0) return '';
    const y = 470 - i * 100 - (1 - chegou) * 560;
    const achado = abertas.has(c.id) && !deposita;
    const surge = i === picareta ? suave(trecho(golpe, 0.3, 1)) : 1;
    return `<rect x="150" y="${y}" width="560" height="100" fill="${c.cor}" stroke="#14182b" stroke-width="3"/>${Array.from({ length: 24 }, (_, k) => `<circle cx="${162 + ((k * 89) % 536)}" cy="${y + 8 + ((k * 37) % 84)}" r="2.5" fill="#14182b" opacity=".25"/>`).join('')}
      ${achado ? `<g transform="translate(222 ${y + 50}) scale(${(1.25 * surge).toFixed(2)})" fill="none" stroke="#fff9db" stroke-width="4" stroke-linecap="round">${FOSSEIS[c.id]}</g>${texto(c.fossil.replace('Dente de preguiça-gigante', 'Dente de preguiça'), 420, y + 45)}<g transform="translate(632 ${y + 50}) scale(${surge.toFixed(2)})"><circle r="47" fill="#e7f5ff" stroke="#14182b" stroke-width="3"/><g transform="scale(.72)" stroke="#14182b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${VIVOS[c.id]}</g></g>${mostrar.has('idades') ? texto(idadeEscrita(c.idade).replace('cerca de ', '≈ '), 420, y + 80) : ''}` : deposita ? '' : texto('?', 430, y + 60)}
      ${i === picareta && !deposita ? `<rect x="150" y="${y + 3}" width="560" height="94" fill="none" stroke="#ffd43b" stroke-width="9"/>` : ''}`;
  }).join('');
  const yp = 520 - picareta * 100;
  const lascas = golpe < 1 && golpe > 0.12 ? Array.from({ length: 14 }, (_, i) => {
    const f = (golpe - 0.12) / 0.88;
    const g = ((i * 47) % 100) / 100;
    return `<path transform="translate(${(706 + (30 + 90 * g) * f * (i % 2 ? 1 : -1.4)).toFixed(1)} ${(yp - 90 * g * f + 150 * f * f).toFixed(1)}) rotate(${(f * 400 + i * 40).toFixed(0)})" d="M-8-5L6-8 9 5-5 8z" fill="${COLUNA[picareta].cor}" stroke="#14182b" stroke-width="2" opacity="${(1 - f * 0.8).toFixed(2)}"/>`;
  }).join('') : '';
  const graos = deposita ? Array.from({ length: 50 }, (_, i) => `<circle cx="${160 + ((i * 97) % 540)}" cy="${((i * 71 + deposito * 2600) % 560)}" r="4" fill="${COLUNA[Math.min(4, Math.floor(deposito * 5))].cor}" stroke="#14182b" stroke-width="1"/>`).join('') : '';
  const aviso = deposita ? `<rect x="720" y="150" width="140" height="120" rx="12" fill="#ffe066" stroke="#14182b" stroke-width="4"/>${texto('camada', 790, 188)}${texto(`${Math.min(5, Math.floor(deposito * 5) + 1)}ª`, 790, 224, 'style="font-size:30px"')}${texto('a chegar', 790, 256)}` : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><rect x="-2000" y="570" width="5000" height="2000" fill="#495057"/>${graos}${camadas}
    ${deposita ? '' : `<path d="M150 70h560" stroke="#2f9e44" stroke-width="14"/>${Array.from({ length: 28 }, (_, i) => `<path d="M${156 + i * 20} 66l5-${12 + (i % 3) * 6} 5 ${12 + (i % 3) * 6}" fill="#37b24d"/>`).join('')}<path d="M205 64V24" stroke="#7a4a21" stroke-width="8"/><circle cx="205" cy="18" r="22" fill="#37b24d" stroke="#1b6b2c" stroke-width="3"/>`}${lascas}${aviso}`;
}

export function amostra(rocha: Rocha) {
  const base = 'M-90 20l20-70 70-28 75 30 22 62-45 50-90 6z';
  if (rocha === 'sedimentar') return `<path d="${base}" fill="#e0b979" stroke="#14182b" stroke-width="4"/><path d="M-80-12q80 16 165-6M-92 22q95 16 185-4M-68 50q70 14 135-4" fill="none" stroke="#8d5524" stroke-width="8"/><g transform="translate(5 -40) scale(.6)" fill="none" stroke="#fff9db" stroke-width="5">${FOSSEIS.peixe}</g>`;
  if (rocha === 'ignea') return `<path d="${base}" fill="#ced4da" stroke="#14182b" stroke-width="4"/>${Array.from({ length: 38 }, (_, i) => `<path d="M${(-66 + ((i * 0.618034) % 1) * 134).toFixed(1)} ${(-42 + ((i * 0.754877) % 1) * 92).toFixed(1)}l${9 + (i % 4) * 2} 3-4 ${9 + (i % 3) * 2}-${8 + (i % 3) * 2}-4z" fill="${['#343a40', '#f783ac', '#fff'][i % 3]}"/>`).join('')}`;
  return `<path d="${base}" fill="#adb5bd" stroke="#14182b" stroke-width="4"/>${[-42, -18, 6, 30, 52].map((y, i) => `<path d="M-68 ${y}q34-22 68 0t68 0" fill="none" stroke="${i % 2 ? '#f8f9fa' : '#495057'}" stroke-width="11"/>`).join('')}`;
}

export const POSTOS = { erosao: { x: 270, y: 150 }, calor: { x: 730, y: 150 }, fusao: { x: 500, y: 490 } };

const CENTRO_ROCHA = { x: 500, y: 260 };
/** A rocha em viagem: vai ao círculo, muda lá e volta; `f` de 0 a 1. */
export function mudanca(p: Processo, antes: Rocha, depois: Rocha, de: { x: number; y: number }, f: number, t: number) {
  const posto = POSTOS[p];
  const ida = suave(trecho(f, 0, 0.25));
  const volta = suave(trecho(f, 0.72, 1));
  const q = trecho(f, 0.25, 0.72);
  const x = f < 0.72 ? de.x + (posto.x - de.x) * ida : posto.x + (CENTRO_ROCHA.x - posto.x) * volta;
  const y = f < 0.72 ? de.y + (posto.y - de.y) * ida : posto.y + (CENTRO_ROCHA.y - posto.y) * volta;
  const s = f < 0.72 ? 1 - 0.3 * ida : 0.7 + 0.3 * volta;
  const g = (dentro: string) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})">${dentro}</g>`;
  if (q <= 0) return g(amostra(antes));
  if (q >= 1) return g(amostra(depois));
  if (p === 'fusao') {
    // Amolece, vira magma e endurece de novo.
    const lava = Math.sin(Math.PI * q);
    const bolha = [0, 1, 2, 3].map((i) => `<circle cx="${-45 + i * 30}" cy="${20 - ((t * 60 + i * 23) % 50)}" r="${5 + (i % 2) * 4}" fill="#ffe066" opacity=".8"/>`).join('');
    return g(`${amostra(q < 0.5 ? antes : depois)}<path d="M-96 ${20 + 6 * Math.sin(t * 6)}Q-70-70 0-66T96 ${16 + 6 * Math.cos(t * 6)}Q80 62 0 60T-96 20z" fill="#ff6b00" stroke="#c92a2a" stroke-width="5" opacity="${Math.min(1, lava * 1.6).toFixed(2)}"/>${lava > 0.6 ? bolha : ''}`);
  }
  if (p === 'calor') {
    const aperta = Math.sin(Math.PI * q);
    const seta = (d: number) => `<path d="M0 ${d * (150 - 60 * aperta)}v${-d * 42}m-15 ${d * 15}l15 ${-d * 15}l15 ${d * 15}" fill="none" stroke="#c92a2a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    return g(`<circle r="105" fill="#ff6b00" opacity="${(0.4 * aperta).toFixed(2)}"/><g transform="scale(${1 + 0.14 * aperta} ${1 - 0.38 * aperta})">${amostra(q < 0.5 ? antes : depois)}</g>${seta(-1)}${seta(1)}`);
  }
  // Desgaste: vira grãos, que se depositam em camadas.
  const some = trecho(q, 0, 0.45);
  const junta = trecho(q, 0.6, 1);
  const graos = Array.from({ length: 60 }, (_, i) => {
    const [u, v] = [(i * 0.618034) % 1, (i * 0.754877) % 1];
    const x0 = -80 + u * 160;
    const y1 = 48 - v * 86;
    const k = trecho(q, 0.1 + v * 0.2, 0.45 + v * 0.35);
    return `<circle cx="${(x0 + 26 * Math.sin(Math.PI * k) * Math.sin(i)).toFixed(1)}" cy="${(-50 + v * 40 + (y1 + 50 - v * 40) * k * k).toFixed(1)}" r="6" fill="${['#e0b979', '#c49a55', '#8d5524'][i % 3]}" stroke="#5c3d1e" stroke-width="1.5" opacity="${(some * (1 - junta)).toFixed(2)}"/>`;
  }).join('');
  return g(`<g opacity="${(1 - some).toFixed(2)}">${amostra(antes)}</g>${graos}<g opacity="${junta.toFixed(2)}">${amostra(depois)}</g>`);
}

export function cenaCiclo(t: number, mostrar: ReadonlySet<string>, rocha: Rocha) {
  const onda = (y: number) => `M-30 ${y}q15-10 30 0t30 0`;
  const posto = (k: keyof typeof POSTOS, icone: string, nome: string, cor: string) =>
    `<g transform="translate(${POSTOS[k].x} ${POSTOS[k].y})"><circle r="78" fill="${cor}" stroke="#14182b" stroke-width="4"/>${icone}</g>${texto(nome, POSTOS[k].x, POSTOS[k].y + (k === 'fusao' ? -92 : 112))}`;
  const agua = [-22, 0, 22].map((y, i) => `<path d="${onda(y)}" fill="none" stroke="#1864ab" stroke-width="7" transform="translate(${Math.sin(t * 3 + i) * 8} 0)"/>`).join('');
  const aperto = `<path d="M0-55v35l-14-14M0-20l14-14M0 55V20l-14 14M0 20l14 14" fill="none" stroke="#862e2e" stroke-width="8"/>`;
  const chama = `<path d="M0 40q-40-30-8-80 4 26 18 28 6-20 2-34 46 50 8 86z" fill="#ff922b" stroke="#c92a2a" stroke-width="4" transform="scale(1 ${1 + 0.06 * Math.sin(t * 8)})"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f0e3"/>
    <g fill="none" stroke="#adb5bd" stroke-width="9" stroke-linecap="round" stroke-dasharray="18 20" stroke-dashoffset="${(-t * 26).toFixed(1)}"><path d="M360 116Q500 66 640 116"/><path d="M752 268Q740 410 592 468"/><path d="M408 468Q260 410 248 268"/></g>
    ${posto('erosao', agua, 'água e vento', '#a5d8ff')}${posto('calor', aperto, 'calor e pressão', '#ffc9c9')}${posto('fusao', chama, 'derreter', '#ffe066')}
    ${mostrar.has('nomes') ? texto(`${ROCHAS[rocha].nome}: ${ROCHAS[rocha].exemplo}`, 500, 40) : ''}`;
}
