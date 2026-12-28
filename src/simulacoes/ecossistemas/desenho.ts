/** Paisagens dos biomas em SVG (texto), com desenhos originais. Coordenadas 1000 × 600. */
import { ANOS, BIOMAS, INICIO_IMPACTO, type Bioma, type Impacto, type Populacao } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const CENARIO: Record<Bioma, { ceu: [string, string]; chao: string; fundo: string }> = {
  amazonia: { ceu: ['#8fc7d9', '#d7f0e4'], chao: '#5c7a32', fundo: '#1f5c34' },
  cerrado: { ceu: ['#8ecbf5', '#fdf1d6'], chao: '#c9a95a', fundo: '#a8a455' },
  caatinga: { ceu: ['#7cc4f7', '#ffe8c2'], chao: '#d3a066', fundo: '#b98a62' },
  mata: { ceu: ['#a9cfe8', '#e7f4f0'], chao: '#587d3a', fundo: '#3d7a4a' },
  pampa: { ceu: ['#9fc8ee', '#eef6fb'], chao: '#8fb14e', fundo: '#a3bf63' },
  pantanal: { ceu: ['#90cdf4', '#fdeed0'], chao: '#93ad4c', fundo: '#557f46' },
};

const nuvens = (tempo: number, escuras: boolean) => [0, 1, 2].map((i) => {
  const x = ((tempo * (8 + i * 3) + i * 380) % 1300) - 150;
  return `<g transform="translate(${x} ${60 + i * 26})" fill="${escuras ? '#e3e8ee' : '#fff'}" opacity=".9"><ellipse rx="52" ry="17"/><ellipse cx="24" cy="-10" rx="30" ry="18"/></g>`;
}).join('');

type Planta = (x: number, y: number, e: number, vento: number) => string;
const g = (x: number, y: number, e: number, conteudo: string) => `<g transform="translate(${x} ${y}) scale(${e})">${conteudo}</g>`;
const copa = (cx: number, cy: number, r: number, cor: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cor}"/>`;
const capim = (cor: string): Planta => (x, y, e, v) => g(x, y, e, `<path d="M-16 0q2-20 ${-4 + v} -30M-6 0q0-24 ${v} -40M4 0q0-20 ${8 + v} -34M14 0q-2-14 ${10 + v} -22" fill="none" stroke="${cor}" stroke-width="4" stroke-linecap="round"/>`);
const PLANTAS: Record<Bioma, Planta[]> = {
  amazonia: [
    (x, y, e, v) => g(x, y, e, `<path d="M-9 0L-4-190h8L9 0z" fill="#8a5a3a"/><g transform="translate(${v} 0)">${copa(0, -205, 46, '#1f7a3a')}${copa(-36, -188, 32, '#2b8a3e')}${copa(36, -186, 34, '#237b35')}</g>`),
    (x, y, e, v) => g(x, y, e, `<path d="M-6 0v-90h12V0z" fill="#6b4423"/><g transform="translate(${v} 0)">${copa(0, -110, 40, '#37a24d')}${copa(-22, -90, 26, '#2f9e44')}${copa(24, -92, 26, '#40b257')}</g>`),
  ],
  cerrado: [
    (x, y, e, v) => g(x, y, e, `<path d="M0 0q-18-34 6-58q18-22-6-52M4-52q26-4 38-34M2-80q-30-6-38-30" fill="none" stroke="#7a5236" stroke-width="11" stroke-linecap="round"/><g transform="translate(${v} 0)">${copa(-36, -116, 22, '#6f8f3a')}${copa(-2, -122, 25, '#819c42')}${copa(44, -96, 21, '#758f38')}</g>`),
    (x, y, e, v) => g(x, y, e, `<path d="M0 0q10-30-4-64" fill="none" stroke="#8a6242" stroke-width="9"/><g transform="translate(${v} 0)">${copa(-6, -80, 26, '#f2c230')}${copa(14, -70, 18, '#ffd43b')}</g>`),
    capim('#b08f3c'),
  ],
  caatinga: [
    (x, y, e) => g(x, y, e, `<path d="M0 0v-118M0-52h-28v-44M0-70h28v-38" fill="none" stroke="#2f7d4f" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-4v-108" stroke="#8fce9f" stroke-width="2" stroke-dasharray="2 9"/><circle cx="28" cy="-118" r="6" fill="#f783ac"/>`),
    (x, y, e) => g(x, y, e, `<path d="M0 0v-36M0-36l-28-40M0-36l24-48M-16-59l-22-6M14-64l24-4M-6-40l4-46" fill="none" stroke="#8d8478" stroke-width="6" stroke-linecap="round"/>`),
    (x, y, e) => g(x, y, e, `<ellipse cy="-18" rx="17" ry="19" fill="#3f8f57"/><ellipse cx="-20" cy="-38" rx="13" ry="15" fill="#48995f"/><ellipse cx="18" cy="-42" rx="12" ry="16" fill="#48995f"/>`),
  ],
  mata: [
    (x, y, e, v) => g(x, y, e, `<path d="M-7 0q10-70 2-130h9q10 64 4 130z" fill="#7a5236"/><g transform="translate(${v} 0)">${copa(0, -145, 40, '#2f8f4e')}${copa(-32, -126, 27, '#3aa35a')}${copa(32, -128, 29, '#287c44')}</g><path d="M-6-70q-22-4-30 8q18 0 24 4q-2-18 12-22q-4 10-6 10" fill="#d6336c"/>`),
    (x, y, e, v) => g(x, y, e, `<path d="M-3 0v-86h6V0z" fill="#868e68"/><path d="M0-86q-36-20-52 8q28-12 52-8q36-20 52 8q-28-12-52-8q-20-40-44-30q26 6 44 30q20-40 44-30q-26 6-44 30z" transform="translate(${v / 2} 0)" fill="#37a24d"/>`),
  ],
  pampa: [capim('#6f9430'), capim('#c2b24a'), (x, y, e, v) => g(x, y, e, `<path d="M0 0q0-18 ${v} -30" stroke="#5c8a2a" stroke-width="3" fill="none"/><circle cx="${v}" cy="-34" r="7" fill="#fff3bf"/><circle cx="${v}" cy="-34" r="3" fill="#f08c00"/>`)],
  pantanal: [
    capim('#5f8f36'),
    (x, y, e, v) => g(x, y, e, `<path d="M-6 0v-104h12V0z" fill="#8a7256"/><g transform="translate(${v} 0)" fill="none" stroke="#3b8c4a" stroke-width="8" stroke-linecap="round"><path d="M0-106q-30-30-56-6M0-106q30-30 56-6M0-106q-12-40-42-42M0-106q12-40 42-42M0-106v-44"/></g>`),
  ],
};

/** Quadrúpede visto de lado, olhando para a direita, pés em (0, 0). */
function bicho({ corpo, perna = 22, meia = '', comprimento = 30, altura = 15, orelha = 8, cauda = 'M-28 -6q-18 0-22 14', manchas = false, focinho = '#3b2a1a' }: { corpo: string; perna?: number; meia?: string; comprimento?: number; altura?: number; orelha?: number; cauda?: string; manchas?: boolean; focinho?: string }) {
  const y = -perna - altura + 6;
  const pernas = [-comprimento * 0.6, -comprimento * 0.3, comprimento * 0.35, comprimento * 0.65].map((x) => `<path d="M${x} ${y + 6}V0" stroke="${meia || corpo}" stroke-width="7" stroke-linecap="round"/>`).join('');
  const pintas = manchas ? [[-18, -4], [-6, 5], [4, -7], [15, 3], [-24, 6], [22, -5]].map(([x, dy]) => `<circle cx="${x}" cy="${y + dy}" r="3.6" fill="none" stroke="#3b2a1a" stroke-width="2.4"/>`).join('') : '';
  const cx = comprimento + 6;
  const cy = y - altura * 0.7;
  return `${pernas}<path d="${cauda}" transform="translate(${28 - comprimento} ${y})" fill="none" stroke="${corpo}" stroke-width="8" stroke-linecap="round"/><ellipse cy="${y}" rx="${comprimento}" ry="${altura}" fill="${corpo}"/>${pintas}
  <path d="M${cx - 8} ${cy - 6}l1 ${-orelha - 6}l9 ${orelha}z" fill="${corpo}" stroke="#3b2a1a" stroke-width="1"/><ellipse cx="${cx}" cy="${cy}" rx="14" ry="11" fill="${corpo}"/><ellipse cx="${cx + 13}" cy="${cy + 3}" rx="7" ry="5" fill="${corpo}"/><circle cx="${cx + 19}" cy="${cy + 2}" r="3" fill="${focinho}"/><circle cx="${cx + 4}" cy="${cy - 3}" r="2.5" fill="#14182b"/>`;
}
const ONCA = bicho({ corpo: '#e8a33d', comprimento: 38, altura: 19, manchas: true, cauda: 'M-34 -6q-30 4-22 30' });
const HERBIVOROS: Record<Bioma, string> = {
  amazonia: bicho({ corpo: '#8a4b22', perna: 14, comprimento: 22, altura: 14, orelha: 5, cauda: 'M-20 0h-2' }),
  cerrado: bicho({ corpo: '#c27a3a', perna: 32, comprimento: 26, altura: 13, orelha: 12, cauda: 'M-24 -4l-9 -7' }),
  caatinga: bicho({ corpo: '#9c8268', perna: 7, comprimento: 20, altura: 12, orelha: 4, cauda: 'M-18 0h-1' }),
  mata: bicho({ corpo: '#9a5a2c', perna: 9, comprimento: 17, altura: 10, orelha: 7, cauda: 'M-26 0q-24-2-14-34q8-14 18-4' }),
  pampa: bicho({ corpo: '#9c8268', perna: 7, comprimento: 20, altura: 12, orelha: 4, cauda: 'M-18 0h-1' }),
  pantanal: bicho({ corpo: '#a0703f', perna: 15, comprimento: 31, altura: 18, orelha: 3, cauda: 'M-28 0h-1' }),
};
const CARNIVOROS: Record<Bioma, string> = {
  amazonia: ONCA,
  cerrado: bicho({ corpo: '#b9854f', comprimento: 36, altura: 17, orelha: 7, cauda: 'M-32 -6q-30 4-26 32' }),
  caatinga: bicho({ corpo: '#d9a860', comprimento: 29, altura: 14, manchas: true, cauda: 'M-26 -4q-24 2-20 22' }),
  mata: `<g transform="translate(0 -110)"><path d="M-8 0Q-50-44-84-18q34-2 48 22zM8 0Q50-44 84-18q-34-2-48 22z" fill="#4a3426"/><ellipse rx="18" ry="24" fill="#2f2119"/><circle cy="-24" r="12" fill="#2f2119"/><path d="M-6-34l-4-14 9 8 5-10 2 14z" fill="#2f2119"/><path d="M6-24l14 3-12 6z" fill="#f2c230"/><circle cx="3" cy="-27" r="2.5" fill="#ffd43b"/><path d="M-9 22l9 24 9-24z" fill="#4a3426"/></g>`,
  pampa: bicho({ corpo: '#8f8f86', meia: '#a9764a', perna: 22, comprimento: 26, altura: 12, orelha: 13, cauda: 'M-24 -2q-22 2-24 20' }),
  pantanal: ONCA,
};

const LUGARES_PLANTA = [[190, 400], [760, 405], [330, 385], [870, 420], [620, 380], [90, 430], [470, 390], [250, 440], [700, 450], [930, 385], [40, 395], [550, 430]];
const LUGARES_HERB = [[330, 500], [560, 520], [720, 495], [240, 540], [470, 480], [640, 560], [800, 540], [400, 560]];
const LUGARES_CARN = [[760, 470], [220, 465], [520, 570], [820, 580]];

/** Aves e outros bichos que passam: dão vida à paisagem, sem entrar na conta das populações. */
const ave = (x: number, y: number, cor: string, bate: number, e = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${e})" stroke="#14182b" stroke-width="2" stroke-linejoin="round"><path d="M-34 4Q-8-8 16-4L28 1 16 6Q-8 12-34 4z" fill="${cor}"/><path d="M-8-2Q-16 ${-34 * bate} -30 ${-40 * bate}Q0 ${-26 * bate} 8-3z" fill="${cor}"/><circle cx="17" cy="-1" r="2.2" fill="#14182b" stroke="none"/></g>`;
function visitantes(bioma: Bioma, t: number) {
  const voo = (i: number, vel: number) => ((t * vel + i * 330) % 1250) - 120;
  const asa = (i: number) => Math.sin(t * 9 + i);
  if (bioma === 'amazonia') return ave(voo(0, 46), 170 + 12 * Math.sin(t), '#e03131', asa(0)) + ave(voo(0, 46) - 70, 196 + 12 * Math.sin(t + 1), '#1971c2', asa(1));
  if (bioma === 'mata') return ave(voo(1, 40), 150 + 14 * Math.sin(t), '#2f9e44', asa(0), 0.8) + ave(voo(2, 52), 210, '#f59f00', asa(2), 0.7);
  if (bioma === 'caatinga') return ave(voo(1, 30), 130 + 20 * Math.sin(t * 0.6), '#5c3d2e', 0.3 + 0.2 * asa(0), 1.1);
  if (bioma === 'pantanal') {
    const bica = 8 * Math.max(0, Math.sin(t * 1.3));
    return `<g transform="translate(300 452)" stroke="#14182b" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 0v-52M8 0v-52" fill="none" stroke-width="4"/><path d="M-32-62Q-6-88 26-66 6-44-32-62z" fill="#fff"/><g transform="rotate(${bica.toFixed(1)} 20 -70)"><path d="M18-70q14-22 8-44" fill="none" stroke="#14182b" stroke-width="9"/><path d="M20-92l12-2" stroke="#e03131" stroke-width="9"/><path d="M26-118l34 14-34-2z" fill="#343a40"/><circle cx="25" cy="-114" r="8" fill="#343a40"/></g></g>
      <g transform="translate(${620 + 26 * Math.sin(t * 0.4)} 470)"><path d="M-56 4Q-20-14 20-8l44-2q6 6 0 9L20 8Q-20 12-56 4z" fill="#5c7a3a" stroke="#14182b" stroke-width="2.5"/><path d="M-30-6l6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="#3b5323" stroke-width="3"/><circle cx="22" cy="-10" r="4" fill="#ffd43b" stroke="#14182b" stroke-width="2"/></g>`;
  }
  return ave(voo(0, 40), 160 + 14 * Math.sin(t), bioma === 'cerrado' ? '#f59f00' : '#868e96', asa(0), 0.8) + ave(voo(2, 36), 200, '#495057', asa(2), 0.6);
}
/** Bolinhas de energia que passam de um ser vivo para o próximo. */
const energiaPassando = (t: number) => [[320, 440], [560, 660]].map(([a, b], i) => [0, 0.5].map((d) => { const f = (t * 0.6 + d + i * 0.25) % 1; return `<circle cx="${(a + (b - a) * f).toFixed(1)}" cy="${(62 - 16 * Math.sin(Math.PI * f)).toFixed(1)}" r="8" fill="#ffd43b" stroke="#a06a00" stroke-width="2.500" opacity="${Math.min(1, f * 5, (1 - f) * 5).toFixed(2)}"/>`; }).join('')).join('');

export interface CenaBioma {
  bioma: Bioma;
  tempo: number;
  populacao: Populacao;
  impacto: Impacto;
  ativo: boolean;
  mostrar: ReadonlySet<string>;
}

export function cenaBioma({ bioma, tempo, populacao, impacto, ativo, mostrar }: CenaBioma) {
  const c = CENARIO[bioma];
  const seco = ativo && impacto === 'seca';
  const quantos = (indice: number, base: number, max: number) => (indice < 4 ? 0 : Math.min(max, Math.max(1, Math.round((indice / 100) * base))));
  const nPlantas = quantos(populacao.plantas, 9, 12);
  const nHerb = quantos(populacao.herbivoros, 5, 8);
  const nCarn = quantos(populacao.carnivoros, 2, 4);
  const vento = Math.sin(tempo * 1.6) * 4;
  const fila = PLANTAS[bioma];
  const plantas = LUGARES_PLANTA.map(([x, y], i) => ({ x, y, i })).slice(0, nPlantas).sort((a, b) => a.y - b.y)
    .map(({ x, y, i }) => fila[i % fila.length](x, y, 0.75 + (y - 370) / 250, vento * (i % 2 ? 1 : -1))).join('');
  // Vaivém dos animais: o desenho vira quando muda de sentido.
  const passeio = (lugares: number[][], n: number, desenho: string, i0: number) => lugares.slice(0, n).map(([x, y], i) => {
    const f = tempo * (0.35 + (i % 3) * 0.08) + i * 2 + i0;
    const dx = Math.sin(f) * 45;
    return `<g transform="translate(${x + dx} ${y}) scale(${Math.cos(f) >= 0 ? 1 : -1} 1)">${desenho}</g>`;
  }).join('');
  const agua = bioma === 'pantanal' || bioma === 'amazonia'
    ? `<path d="M-2000 ${seco ? 468 : 452}Q300 430 520 462T3000 448V${seco ? 478 : 486}Q500 500 -2000 488z" fill="#4c9ed9"/><path d="M${100 + ((tempo * 20) % 40)} 468h60M600 462h70" stroke="#fff" stroke-width="3" opacity=".7"/>`
    : '';
  const morros = bioma === 'mata' ? '<path d="M-200 400Q120 150 380 390Q560 190 780 370Q900 240 1200 400z" fill="#6c9a72"/>' : '';
  const extras = (() => {
    if (!ativo) return '';
    if (impacto === 'desmatamento') return [[420, 430], [660, 415], [150, 470], [880, 480], [290, 420]].map(([x, y]) => `<path d="M${x - 16} ${y}v-20h32v20z" fill="#8a5a3a"/><ellipse cx="${x}" cy="${y - 20}" rx="16" ry="6" fill="#d9a066" stroke="#6b4423" stroke-width="2"/>`).join('');
    if (impacto === 'queimada' && populacao.plantas < 70) return [200, 420, 640, 860].map((x, i) => `<path d="M${x - 30} 440q-8-30 18-${55 + 8 * Math.sin(tempo * 9 + i)}q0 24 16 24q-4-30 16-44q2 34 18 44q6 20-6 36z" fill="#ff922b" stroke="#e8590c" stroke-width="4"/>`).join('') + '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#5c4a3d" opacity=".22"/>';
    if (impacto === 'caca') return texto('armadilhas de caça', 760, 560);
    if (impacto === 'invasora') return [[300, 575], [480, 535], [690, 580], [860, 510]].map(([x, y], i) => `<g transform="translate(${x + Math.sin(tempo * 0.5 + i) * 30} ${y}) scale(.8)">${bicho({ corpo: '#5f3d68', perna: 16, comprimento: 30, altura: 18, orelha: 12, cauda: 'M-28 -6q-10-8-14 2' })}</g>`).join('');
    return '';
  })();
  const [prod, herb, carn] = BIOMAS[bioma].cadeia;
  return `<defs><linearGradient id="ec-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${seco ? '#f0c987' : c.ceu[0]}"/><stop offset="1" stop-color="${c.ceu[1]}"/></linearGradient></defs>
  <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#ec-ceu)"/><circle cx="840" cy="80" r="${seco ? 48 : 34}" fill="#ffd43b"/>${seco ? '' : nuvens(tempo, bioma === 'amazonia')}${morros}
  <path d="M-2000 370Q200 330 480 362T3000 350V3000H-2000z" fill="${c.fundo}"/><path d="M-2000 392Q300 368 600 392T3000 385V3000H-2000z" fill="${seco ? '#c9a066' : c.chao}"/>
  ${agua}${plantas}${passeio(LUGARES_HERB, nHerb, HERBIVOROS[bioma], 0)}${passeio(LUGARES_CARN, nCarn, CARNIVOROS[bioma], 1.5)}${populacao.plantas > 45 ? visitantes(bioma, tempo) : ''}${extras}
  ${mostrar.has('cadeia') ? `${mostrar.has('nomes') ? '' : energiaPassando(tempo)}${texto(prod, 260, 90)}${texto('→', 395, 90, 'style="font-size:30px"')}${texto(herb, 500, 90)}${texto('→', 605, 90, 'style="font-size:30px"')}${texto(carn, 730, 90)}${texto('(a seta mostra para onde vai a energia)', 500, 118)}` : ''}
  ${mostrar.has('nomes') ? texto(BIOMAS[bioma].nome, 500, 44, 'style="font-size:30px"') : ''}`;
}

/** Gráfico das três populações ao longo dos anos, desenhado até o ano atual. */
export function grafico(serie: Populacao[], ate: number) {
  const x = (ano: number) => 250 + (ano / ANOS) * 560;
  const teto = Math.max(160, ...serie.map((p) => Math.max(p.herbivoros, p.plantas, p.carnivoros)));
  const y = (v: number) => 250 - (v / teto) * 190;
  const n = Math.floor(ate);
  const linha = (k: keyof Populacao, cor: string, traco: string) => `<path d="${serie.slice(0, n + 1).map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join('')}" fill="none" stroke="${cor}" stroke-width="5" stroke-dasharray="${traco}"/>`;
  return `<rect x="190" y="14" width="640" height="276" rx="14" fill="#fff" opacity=".93"/>
  <path d="M250 55V250H810" fill="none" stroke="#14182b" stroke-width="3"/><path d="M250 ${y(100)}H810" stroke="#adb5bd" stroke-width="2" stroke-dasharray="4 6"/>
  <path d="M${x(INICIO_IMPACTO)} 55V250" stroke="#c92a2a" stroke-width="2" stroke-dasharray="6 5"/>
  ${linha('plantas', '#2b8a3e', '1 0')}${linha('herbivoros', '#1864ab', '14 6')}${linha('carnivoros', '#c92a2a', '4 5')}
  ${texto('plantas ━', 300, 44, 'style="fill:#2b8a3e"')}${texto('herbívoros ╍', 505, 44, 'style="fill:#1864ab"')}${texto('carnívoros ┅', 725, 44, 'style="fill:#c92a2a"')}
  ${texto('100', 222, y(100) + 6)}${texto('0', 232, 256)}${[0, 10, 20, 30, 40].map((a) => texto(String(a), x(a), 278)).join('')}${texto('anos', 840, 256)}`;
}
