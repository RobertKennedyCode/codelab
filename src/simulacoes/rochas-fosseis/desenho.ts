/** Lago, coluna de camadas e amostras de rocha em SVG (texto). */
import { COLUNA, faseEm, idadeEscrita, ROCHAS, type Destino, type Rocha } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

const peixe = (x: number, y: number, osso: boolean, opac = 1) => osso
  ? `<g transform="translate(${x} ${y})" opacity="${opac}" fill="none" stroke="#fff9db" stroke-width="6" stroke-linecap="round"><path d="M-60 0H50M-40-18q10 18 0 36M-18-22q10 22 0 44M4-22q10 22 0 44M26-17q10 17 0 34M50 0l30-22M50 0l30 22"/><circle cx="-70" cy="0" r="17"/><circle cx="-74" cy="-4" r="3" fill="#fff9db"/></g>`
  : `<g transform="translate(${x} ${y})" opacity="${opac}"><path d="M-80 0q50-48 120-6l40-30v72l-40-30q-70 42-120-6z" fill="#4dabf7" stroke="#14182b" stroke-width="3"/><circle cx="-55" cy="-6" r="7" fill="#fff" stroke="#14182b" stroke-width="2"/><path d="M-30-20q12 20 0 40" fill="none" stroke="#14182b" stroke-width="3"/></g>`;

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
  const vale = erosao > 0 ? `<path d="M${480 - 190} ${fundo - 165}L${480 - 90} ${fundo - 165 + 150 * erosao}H${480 + 90}L${480 + 190} ${fundo - 165}z" fill="#fff0db"/>` : '';
  const sol = erosao > 0.3 ? '<circle cx="760" cy="90" r="40" fill="#ffd43b"/>' : '';
  const f = faseEm(destino, t);
  const nomes = mostrar.has('nomes') && c1 > 40 ? texto('camada mais antiga', 700, fundo - 18) + (c3 > 40 ? texto('camada mais nova', 700, fundo - c1 - c2 - 12) : '') : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${sol}${agua}
    <rect x="-2000" y="${fundo}" width="5000" height="3000" fill="#8d6e47"/><path d="M-2000 ${fundo + 60}H3000" stroke="#5c3d1e" stroke-width="6"/>
    ${camada(fundo - c1, c1, '#a98467')}${camada(fundo - c1 - c2, c2, '#d4a373')}${camada(fundo - c1 - c2 - c3, c3, '#e9c46a')}
    ${corpo}${vale}${erosao > 0 ? peixe(480, fundo - 15, true) : ''}${bichos}${chuva}${nomes}
    ${texto(f.nome, 500, 60)}${texto('tempo fora de escala', 500, 570)}`;
}

const FOSSEIS: Record<string, string> = {
  trilobita: '<ellipse rx="30" ry="22"/><path d="M-10-21v42M10-21v42M-30 0h60M-29-9h58M-29 9h58" /><path d="M-30-6q-14 6 0 12"/>',
  samambaia: '<path d="M-45 8Q0 0 45-10"/>' + [-30, -15, 0, 15, 30].map((x) => `<path d="M${x} ${-x * 0.2 + 2}l8-18M${x} ${-x * 0.2 + 2}l12 16"/>`).join(''),
  dinossauro: '<path d="M-30 0h60" stroke-width="12"/><circle cx="-34" cy="-7" r="8"/><circle cx="-34" cy="7" r="8"/><circle cx="34" cy="-7" r="8"/><circle cx="34" cy="7" r="8"/>',
  peixe: '<path d="M-35 0H30M-18-12v24M-4-14v28M10-12v24M30 0l16-13M30 0l16 13"/><circle cx="-42" r="9"/>',
  preguica: '<path d="M-16-22h32l-4 26q-4 22-8 2-4-12-8 0-6 22-8-4z"/>',
};

export function cenaColuna(picareta: number, abertas: ReadonlySet<string>, mostrar: ReadonlySet<string>) {
  const camadas = COLUNA.map((c, i) => {
    const y = 470 - i * 100;
    const achado = abertas.has(c.id);
    return `<rect x="220" y="${y}" width="480" height="100" fill="${c.cor}" stroke="#14182b" stroke-width="3"/>${Array.from({ length: 24 }, (_, k) => `<circle cx="${232 + ((k * 89) % 456)}" cy="${y + 8 + ((k * 37) % 84)}" r="2.5" fill="#14182b" opacity=".25"/>`).join('')}
      ${achado ? `<g transform="translate(285 ${y + 50}) scale(1.2)" fill="none" stroke="#fff9db" stroke-width="4" stroke-linecap="round">${FOSSEIS[c.id]}</g>${texto(c.fossil.replace('Dente de preguiça-gigante', 'Dente de preguiça'), 520, y + 45)}${mostrar.has('idades') ? texto(idadeEscrita(c.idade).replace('cerca de ', '≈ '), 530, y + 80) : ''}` : texto('?', 460, y + 60)}
      ${i === picareta ? `<rect x="220" y="${y + 3}" width="480" height="94" fill="none" stroke="#ffd43b" stroke-width="9"/>` : ''}`;
  }).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><rect x="-2000" y="570" width="5000" height="2000" fill="#495057"/>${camadas}
    <path d="M220 70q40-26 80-4t90-6 90 8 90-8 90 8 40 2" fill="none" stroke="#2f9e44" stroke-width="12"/>`;
}

export function amostra(rocha: Rocha) {
  const base = 'M-90 20l20-70 70-28 75 30 22 62-45 50-90 6z';
  if (rocha === 'sedimentar') return `<path d="${base}" fill="#e0b979" stroke="#14182b" stroke-width="4"/><path d="M-80-12q80 16 165-6M-92 22q95 16 185-4M-68 50q70 14 135-4" fill="none" stroke="#8d5524" stroke-width="8"/><g transform="translate(5 -40) scale(.6)" fill="none" stroke="#fff9db" stroke-width="5">${FOSSEIS.peixe}</g>`;
  if (rocha === 'ignea') return `<path d="${base}" fill="#ced4da" stroke="#14182b" stroke-width="4"/>${Array.from({ length: 38 }, (_, i) => `<path d="M${-65 + ((i * 47) % 135)} ${-45 + ((i * 29) % 95)}l9 3-4 9-8-4z" fill="${['#343a40', '#f783ac', '#fff'][i % 3]}"/>`).join('')}`;
  return `<path d="${base}" fill="#adb5bd" stroke="#14182b" stroke-width="4"/>${[-42, -18, 6, 30, 52].map((y, i) => `<path d="M-68 ${y}q34-22 68 0t68 0" fill="none" stroke="${i % 2 ? '#f8f9fa' : '#495057'}" stroke-width="11"/>`).join('')}`;
}

export const POSTOS = { erosao: { x: 270, y: 150 }, calor: { x: 730, y: 150 }, fusao: { x: 500, y: 490 } };

export function cenaCiclo(t: number, mostrar: ReadonlySet<string>, rocha: Rocha) {
  const onda = (y: number) => `M-30 ${y}q15-10 30 0t30 0`;
  const posto = (k: keyof typeof POSTOS, icone: string, nome: string, cor: string) =>
    `<g transform="translate(${POSTOS[k].x} ${POSTOS[k].y})"><circle r="78" fill="${cor}" stroke="#14182b" stroke-width="4"/>${icone}</g>${texto(nome, POSTOS[k].x, POSTOS[k].y + (k === 'fusao' ? -92 : 112))}`;
  const agua = [-22, 0, 22].map((y, i) => `<path d="${onda(y)}" fill="none" stroke="#1864ab" stroke-width="7" transform="translate(${Math.sin(t * 3 + i) * 8} 0)"/>`).join('');
  const aperto = `<path d="M0-55v35l-14-14M0-20l14-14M0 55V20l-14 14M0 20l14 14" fill="none" stroke="#862e2e" stroke-width="8"/>`;
  const chama = `<path d="M0 40q-40-30-8-80 4 26 18 28 6-20 2-34 46 50 8 86z" fill="#ff922b" stroke="#c92a2a" stroke-width="4" transform="scale(1 ${1 + 0.06 * Math.sin(t * 8)})"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f0e3"/>
    ${posto('erosao', agua, 'água e vento', '#a5d8ff')}${posto('calor', aperto, 'calor e pressão', '#ffc9c9')}${posto('fusao', chama, 'derreter', '#ffe066')}
    ${mostrar.has('nomes') ? texto(`${ROCHAS[rocha].nome}: ${ROCHAS[rocha].exemplo}`, 500, 40) : ''}`;
}
