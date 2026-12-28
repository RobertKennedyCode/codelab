/** Os níveis e as células em SVG (texto). Cada cena é centrada em (500, 300). */
import { bancadaDeMadeira, livros, parede, placa } from '../laboratorio';
import { CAMINHOS, limitar, PARTES, TEM, type Parte, type Vida } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const PELE = '#f1c27d';
const corpo = `<circle cx="500" cy="105" r="48" fill="${PELE}" stroke="#14182b" stroke-width="3"/><path d="M455 95q10-48 50-44 42 4 42 46-24-4-34-22-20 20-58 20z" fill="#3b2314"/>
  <circle cx="484" cy="108" r="4"/><circle cx="516" cy="108" r="4"/><path d="M484 126q16 12 32 0" fill="none" stroke="#14182b" stroke-width="3"/>
  <path d="M440 165q60-18 120 0l48 140-30 12-38-92v128H460V225l-38 92-30-12z" fill="#4c6ef5" stroke="#14182b" stroke-width="3"/>
  <path d="M460 353h80l12 190h-36l-16-150-16 150h-36z" fill="#343a40" stroke="#14182b" stroke-width="3"/>`;

const estomago = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20-110v40q-70 20-70 90 6 80 90 74 62-6 74-52l52 12v-32l-60-8q-20 36-58 22 70-40 46-100-14-32-40-26v-20z" fill="#ff8787" stroke="#a61e4d" stroke-width="5"/><path d="M-58 4q20-30 60-28M-62 40q50-10 78-40M-30 72q45-8 62-36" fill="none" stroke="#a61e4d" stroke-width="5" opacity=".55"/></g>`;

const folha = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-170q130 70 90 210-30 70-90 76-60-6-90-76-40-140 90-210z" fill="#69db7c" stroke="#2b8a3e" stroke-width="6"/><path d="M0 170V-140M0 70l60-50M0 70l-60-50M0 0l52-46M0 0l-52-46M0-60l36-36M0-60l-36-36" fill="none" stroke="#2b8a3e" stroke-width="6" stroke-linecap="round"/></g>`;

const fusos = (t: number) => Array.from({ length: 20 }, (_, i) => {
  const linha = Math.floor(i / 4);
  const x = 290 + (i % 4) * 140 + (linha % 2) * 70;
  const y = 170 + linha * 65;
  const s = 1 - 0.08 * Math.max(0, Math.sin(t * 2 - i * 0.3));
  return `<g transform="translate(${x} ${y}) scale(${s} ${2 - s})"><path d="M-85 0Q0-42 85 0Q0 42-85 0z" fill="#ffa8a8" stroke="#a61e4d" stroke-width="3"/><ellipse rx="18" ry="9" fill="#7048e8"/></g>`;
}).join('');

const tecidoFolha = () => Array.from({ length: 15 }, (_, i) => {
  const x = 320 + (i % 5) * 90;
  const y = 185 + Math.floor(i / 5) * 115;
  return `<rect x="${x - 43}" y="${y - 55}" width="86" height="110" rx="14" fill="#d3f9d8" stroke="#2b8a3e" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="20" ry="32" fill="#a5d8ff"/>${[[-27, -34], [26, -28], [-28, 8], [27, 20], [-14, 38], [14, -42]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="9" fill="#2f9e44"/>`).join('')}`;
}).join('');

const todo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
/** Campo de visão do microscópio: claro no meio, escuro em volta. */
const campo = (raio: number) => `${todo('#14182b')}<circle cx="500" cy="300" r="${raio}" fill="#f8f9fa" stroke="#495057" stroke-width="10"/>`;
const nuvem = (x: number, y: number) => `<g fill="#fff"><ellipse cx="${x}" cy="${y}" rx="56" ry="18"/><circle cx="${x - 16}" cy="${y - 14}" r="21"/><circle cx="${x + 15}" cy="${y - 18}" r="26"/></g>`;
/** O tecido encolhe para caber no campo do microscópio. */
const noCampo = (desenho: string) => `<g transform="translate(500 300) scale(.8) translate(-535 -300)">${desenho}</g>`;
/** Onde cada nível é visto: ao ar livre, num quadro de aula ou ao microscópio. */
function ambiente(vida: Vida, i: number) {
  if (vida === 'bacteria' || i >= 3) return campo(345);
  if (i) return `${todo(vida === 'planta' ? '#e6fcf5' : '#fff4e6')}<rect x="150" y="14" width="700" height="572" rx="16" fill="#fff" stroke="#adb5bd" stroke-width="4"/>`;
  return `${todo('#cfe8fa')}${nuvem(230, 110)}${nuvem(770, 80)}${nuvem(960, 190)}<path d="M-800 545Q-200 330 200 470T760 440T1800 545z" fill="#8fce8f"/><rect x="-2000" y="528" width="5000" height="2000" fill="#69b36c"/>`;
}

function nivel(vida: Vida, i: number, t: number) {
  if (vida === 'pessoa') {
    if (i === 0) return corpo;
    if (i === 1) return `<g opacity=".25">${corpo}</g><path d="M500 140v90" stroke="#e64980" stroke-width="12"/>${estomago(505, 245, 0.34)}<ellipse cx="470" cy="245" rx="38" ry="22" fill="#a0522d"/><path d="M465 290h72v70h-72z" fill="none" stroke="#e8590c" stroke-width="16" stroke-linejoin="round"/><path d="M478 308q50-10 40 10t-30 14q-14 8 40 14" fill="none" stroke="#f783ac" stroke-width="12" stroke-linecap="round"/>`;
    if (i === 2) return estomago(500, 300, 1.7);
    if (i === 3) return noCampo(fusos(t));
    return celula('pessoa', new Set(), t);
  }
  if (i === 0) return `<path d="M330 500h340l-40 60H370z" fill="#e8590c" stroke="#14182b" stroke-width="3"/><path d="M500 500V190" stroke="#2b8a3e" stroke-width="16"/><g transform="rotate(62 500 330)">${folha(500, 230, 0.55)}</g><g transform="rotate(-62 500 380)">${folha(500, 280, 0.55)}</g>${folha(500, 150, 0.55)}<path d="M500 505l-60 40M500 505v45M500 505l60 40" stroke="#8d6e47" stroke-width="6"/>`;
  if (i === 1) return `<path d="M500 560V150" stroke="#2b8a3e" stroke-width="30"/><g transform="rotate(62 500 340)">${folha(500, 215, 0.75)}</g><g transform="rotate(-62 500 420)">${folha(500, 295, 0.75)}</g>${folha(500, 145, 0.7)}`;
  if (i === 2) return folha(500, 300, 1.6);
  if (i === 3) return noCampo(tecidoFolha());
  return celula('planta', new Set(), t);
}

/** Célula grande. `marcada` recebe contorno amarelo. */
export function celula(vida: Vida, marcada: ReadonlySet<Parte>, t: number) {
  const m = (p: Parte) => (marcada.has(p) ? 'stroke="#ffd43b" stroke-width="12"' : 'stroke="#14182b" stroke-width="3"');
  const g = (p: Parte, forma: string) => `<g data-parte="${p}">${forma}</g>`;
  const mito = (x: number, y: number, a: number) => `<g transform="translate(${x + 4 * Math.sin(t + x)} ${y}) rotate(${a})"><ellipse rx="42" ry="22" fill="#ffa94d" ${m('mitocondria')}/><path d="M-30 0l10-12 12 22 12-22 12 22 12-12" fill="none" stroke="#a84300" stroke-width="3"/></g>`;
  if (vida === 'pessoa') {
    return g('membrana', `<path d="M190 300Q330 150 500 160t310 140Q680 450 500 440T190 300z" fill="#ffc9c9" ${m('membrana')}/>`)
      + g('citoplasma', marcada.has('citoplasma') ? '<path d="M230 300Q350 180 500 188t270 112Q660 420 500 412T230 300z" fill="#ffe3e3" stroke="#ffd43b" stroke-width="8"/>' : '')
      + g('nucleo', `<ellipse cx="500" cy="300" rx="85" ry="55" fill="#9775fa" ${m('nucleo')}/><circle cx="525" cy="290" r="16" fill="#5f3dc4"/>`)
      + g('mitocondria', mito(355, 285, -20) + mito(640, 330, 15) + mito(440, 390, 5) + mito(590, 225, 25));
  }
  if (vida === 'planta') {
    const cloro = ([[320, 190], [320, 400], [460, 420], [670, 200], [430, 165]] as const).map(([x, y], i) => `<g transform="translate(${x} ${y + 5 * Math.sin(t + i * 2)}) rotate(${i * 37})"><ellipse rx="38" ry="22" fill="#2f9e44" ${m('cloroplasto')}/><path d="M-22-4h44M-22 6h44" stroke="#b2f2bb" stroke-width="4"/></g>`).join('');
    return g('parede', `<rect x="240" y="90" width="520" height="420" rx="44" fill="#74b816" ${m('parede')}/>`)
      + g('membrana', `<rect x="262" y="112" width="476" height="376" rx="30" fill="#e9fac8" ${m('membrana')}/>`)
      + g('vacuolo', `<path d="M400 230q90-50 190 0t30 120q-60 60-170 30t-50-150z" fill="#a5d8ff" ${m('vacuolo')}/>`)
      + g('nucleo', `<circle cx="345" cy="290" r="54" fill="#9775fa" ${m('nucleo')}/><circle cx="360" cy="280" r="14" fill="#5f3dc4"/>`)
      + g('mitocondria', mito(655, 420, -25) + mito(590, 150, 10))
      + g('cloroplasto', cloro)
      + g('citoplasma', marcada.has('citoplasma') ? '<rect x="276" y="126" width="448" height="348" rx="22" fill="none" stroke="#ffd43b" stroke-width="10" stroke-dasharray="14 10"/>' : '');
  }
  const cilios = Array.from({ length: 3 }, (_, i) => `<path d="M745 ${270 + i * 30}q30 ${-20 + 14 * Math.sin(t * 5 + i)} 60 0t60 ${8 * Math.sin(t * 5 + i)}" fill="none" stroke="#2b8a3e" stroke-width="5"/>`).join('');
  return cilios + g('parede', `<rect x="245" y="185" width="510" height="230" rx="115" fill="#38d9a9" ${m('parede')}/>`)
    + g('membrana', `<rect x="265" y="205" width="470" height="190" rx="95" fill="#c3fae8" ${m('membrana')}/>`)
    + g('citoplasma', Array.from({ length: 30 }, (_, i) => `<circle cx="${310 + ((i * 97) % 380)}" cy="${235 + ((i * 41) % 130)}" r="4" fill="${marcada.has('citoplasma') ? '#e67700' : '#0ca678'}"/>`).join(''))
    + g('dna', `<path d="M420 300q10-60 70-40t40 50q60 40 70-10t-60-40q-10 90-80 70t-40-30z" fill="none" stroke="${marcada.has('dna') ? '#e67700' : '#5f3dc4'}" stroke-width="${marcada.has('dna') ? 12 : 7}"/>`);
}

/** Zoom: a cena do nível atual cresce enquanto a próxima aparece dentro dela. */
export function cenaZoom(vida: Vida, z: number, t: number, mostrar: ReadonlySet<string>) {
  const zoom = limitar(vida, z);
  const i = Math.floor(zoom);
  const f = zoom - i;
  const camada = (k: number, escala: number, op: number) =>
    k < CAMINHOS[vida].length && op > 0 ? `<g opacity="${op.toFixed(2)}" transform="translate(500 300) scale(${escala.toFixed(3)}) translate(-500 -300)">${ambiente(vida, k)}${vida === 'bacteria' ? celula('bacteria', new Set(), t) : nivel(vida, k, t)}</g>` : '';
  const atual = CAMINHOS[vida][Math.round(zoom)];
  const fundo = vida === 'planta' ? '#e6fcf5' : vida === 'bacteria' ? '#e7f5ff' : '#fff4e6';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${fundo}"/>${camada(i, 1 + f * 1.6, 1 - f)}${camada(i + 1, 0.35 + 0.65 * f, f)}
    ${mostrar.has('nomes') ? texto(`${atual.nivel}: ${atual.nome}`, 500, 42) : ''}${mostrar.has('tamanho') ? placa(280, 546, 440, 44) + texto(`na vida real: ${atual.tamanho}`, 500, 575) : texto('fora de escala', 500, 585)}`;
}

/** Onde cada nome é escrito e o ponto da célula que ele indica. */
const ROTULOS: Record<Vida, Partial<Record<Parte, [x: number, y: number, ax: number, ay: number]>>> = {
  pessoa: { membrana: [270, 90, 250, 275], nucleo: [500, 140, 500, 280], mitocondria: [720, 90, 640, 330], citoplasma: [280, 500, 420, 340] },
  planta: {
    parede: [260, 52, 260, 130], cloroplasto: [500, 52, 460, 420], mitocondria: [745, 52, 590, 150],
    nucleo: [250, 108, 345, 290], vacuolo: [740, 108, 560, 300], membrana: [290, 540, 300, 488], citoplasma: [700, 540, 610, 445],
  },
  bacteria: { parede: [280, 100, 340, 195], dna: [720, 100, 560, 290], membrana: [280, 500, 360, 395], citoplasma: [700, 500, 640, 340] },
};
/** Paradas do passeio: um ponto dentro de cada parte. */
export const PARADAS: Record<Vida, Array<[Parte, number, number]>> = {
  pessoa: [['membrana', 247, 246], ['citoplasma', 420, 345], ['nucleo', 480, 300], ['mitocondria', 640, 330]],
  planta: [['parede', 251, 300], ['membrana', 262, 380], ['citoplasma', 610, 445], ['nucleo', 340, 300], ['mitocondria', 655, 420], ['cloroplasto', 670, 200], ['vacuolo', 520, 290]],
  bacteria: [['parede', 340, 195], ['membrana', 360, 395], ['citoplasma', 640, 340], ['dna', 562, 300]],
};
/** Um viajante que repete o trajeto e aparece aos poucos. */
const viaja = (de: [number, number], ate: [number, number], t: number, atraso: number, figura: string) => {
  const f = (((t + atraso) / 4) % 1 + 1) % 1;
  const q = Math.min(1, f * 1.25);
  return `<g opacity="${Math.min(1, f * 8, (1 - f) * 6).toFixed(2)}" transform="translate(${(de[0] + (ate[0] - de[0]) * q).toFixed(1)} ${(de[1] + (ate[1] - de[1]) * q).toFixed(1)})">${figura}</g>`;
};
const bola = (cor: string, dentro: string, branco = false) => `<circle r="19" fill="${cor}" stroke="#14182b" stroke-width="2.5"/><text y="6" text-anchor="middle" fill="${branco ? '#fff' : '#14182b'}" style="font-size:17px;font-weight:700">${dentro}</text>`;
const ACUCAR = '<path d="M-17 0l8-15h18l8 15-8 15H-9z" fill="#fff3bf" stroke="#a06a00" stroke-width="3"/>';
const ENERGIA = '<path d="M3-19L-11 4H-1L-4 19 11-5H1z" fill="#ffd43b" stroke="#a06a00" stroke-width="2.5"/>';
const O2 = bola('#c92a2a', 'O₂', true);
const CO2 = bola('#ced4da', 'CO₂');
/** A célula trabalhando: o que entra, o que sai e para onde vai. */
function funcionando(vida: Vida, t: number) {
  if (vida === 'pessoa') {
    return viaja([180, 150], [355, 285], t, 0, ACUCAR) + viaja([180, 440], [355, 295], t, 0.7, O2) + viaja([360, 285], [330, 480], t, 2.2, CO2) + viaja([365, 280], [470, 215], t, 2.6, ENERGIA)
      + viaja([800, 160], [640, 330], t, 1.6, ACUCAR) + viaja([830, 420], [645, 335], t, 2.3, O2) + viaja([635, 335], [690, 480], t, 3.8, CO2) + viaja([635, 325], [560, 400], t, 4.2, ENERGIA);
  }
  if (vida === 'planta') {
    const luz = [0, 1, 2].map((i) => `<path d="M${190 + i * 46} ${10 + i * 6}L${290 + i * 24} ${168}" stroke="#ffd43b" stroke-width="9" stroke-linecap="round" stroke-dasharray="22 16" stroke-dashoffset="${(-t * 60).toFixed(0)}" opacity=".85"/>`).join('');
    return luz + viaja([160, 300], [315, 195], t, 0, CO2) + viaja([325, 180], [470, 50], t, 1.8, O2) + viaja([330, 195], [590, 150], t, 2.4, ACUCAR) + viaja([590, 150], [690, 290], t, 0.4, ENERGIA);
  }
  return viaja([500, 110], [500, 250], t, 0, ACUCAR) + viaja([620, 490], [600, 350], t, 1.4, ACUCAR) + viaja([560, 260], [640, 330], t, 2.2, ENERGIA);
}
const LEGENDA_VIVA: Record<Vida, string> = {
  pessoa: 'alimento e O₂ entram; saem CO₂ e energia',
  planta: 'com luz e CO₂, faz açúcar e solta O₂',
  bacteria: 'uma célula só: absorve alimento e libera energia',
};

/** Com os nomes na tela, a célula encolhe para eles caberem em volta. */
export const ESCALA = 0.72;

export function cenaDentro(vida: Vida, marcada: Parte | null, t: number, mostrar: ReadonlySet<string>, lupa: { x: number; y: number }) {
  const nomes = mostrar.has('nomes')
    ? TEM[vida].map((p) => {
        const [x, y, ax, ay] = ROTULOS[vida][p]!;
        const px = 500 + (ax - 500) * ESCALA;
        const py = 300 + (ay - 300) * ESCALA;
        return `<path d="M${x} ${y < 300 ? y + 8 : y - 26}L${px} ${py}" stroke="#14182b" stroke-width="2"/><circle cx="${px}" cy="${py}" r="5"/>${texto(PARTES[p].nome, x, y)}`;
      }).join('')
    : '';
  const achada = marcada && !mostrar.has('nomes') ? texto(PARTES[marcada].nome, Math.min(730, Math.max(270, lupa.x)), lupa.y > 170 ? lupa.y - 72 : lupa.y + 90) : '';
  const encolhe = mostrar.has('nomes') ? `transform="translate(500 300) scale(${ESCALA}) translate(-500 -300)"` : '';
  return `${campo(390)}<g ${encolhe}>${celula(vida, new Set(marcada ? [marcada] : []), t)}${mostrar.has('vivo') ? funcionando(vida, t) : ''}</g>${nomes}${achada}${texto(mostrar.has('vivo') ? LEGENDA_VIVA[vida] : 'cores e tamanhos de modelo', 500, 590)}`;
}

const FIGURA: Record<string, number> = { Célula: 4, Tecido: 3, Órgão: 2, Sistema: 1, Organismo: 0 };
/** Pilha de cartões do menor (embaixo) ao maior (em cima); `cai` de 0 a 1 é a queda do último. */
export function cenaMontar(pilha: string[], cai = 1) {
  const vagas = [0, 1, 2, 3, 4].map((i) => {
    const y = 420 - i * 90;
    const larg = 210 + i * 45;
    const n = pilha[i];
    const queda = n && i === pilha.length - 1 ? (1 - cai) * -(y + 60) : 0;
    return `${queda ? `<rect x="${600 - larg / 2}" y="${y}" width="${larg}" height="74" rx="14" fill="#fff" stroke="#14182b" stroke-width="3" stroke-dasharray="10 8"/>` : ''}<g transform="translate(0 ${queda.toFixed(1)})"><rect x="${600 - larg / 2}" y="${y}" width="${larg}" height="74" rx="14" fill="${n ? '#fff3bf' : '#fff'}" stroke="#14182b" stroke-width="3" ${n ? '' : 'stroke-dasharray="10 8"'}/>${n ? `<g transform="translate(${600 - larg / 2 + 40} ${y + 37}) scale(.108) translate(-500 -300)">${nivel('pessoa', FIGURA[n], 0)}</g>` : ''}${texto(n ?? `${i + 1}º`, n ? 632 : 600, y + 46)}</g>`;
  });
  // O cartão que cai passa na frente dos lugares vazios.
  if (pilha.length) vagas.push(...vagas.splice(pilha.length - 1, 1));
  return `${parede()}${bancadaDeMadeira(498)}${livros(260, 500)}${vagas.join('')}${texto('maior ↑', 800, 60)}${texto('menor ↓', 800, 535)}`;
}
