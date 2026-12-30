/** Cenas dos ângulos em SVG (texto). Coordenadas 1000 × 600. */
import { anguloDeVisao, classificar, polar, type Ponto } from './calculos';

export type Objeto = 'hastes' | 'tesoura' | 'porta' | 'jacare' | 'relogio';

export const texto = (t: string, x: number, y: number, estilo = '', cor = '#14182b') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${cor}" stroke="#fff" stroke-width="5" paint-order="stroke" style="${estilo}">${t}</text>`;

/** Fatia do ângulo, de `de` graus, com `abertura` graus no sentido anti-horário. */
export function fatia(v: Ponto, r: number, de: number, abertura: number, cor: string) {
  if (abertura <= 0) return '';
  if (abertura >= 360) return `<circle cx="${v.x}" cy="${v.y}" r="${r}" fill="${cor}" fill-opacity=".35" stroke="${cor}" stroke-width="5"/>`;
  const a = polar(v, r, de);
  const b = polar(v, r, de + abertura);
  return `<path d="M${v.x} ${v.y}L${a.x} ${a.y}A${r} ${r} 0 ${abertura > 180 ? 1 : 0} 0 ${b.x} ${b.y}Z" fill="${cor}" fill-opacity=".35"/><path d="M${a.x} ${a.y}A${r} ${r} 0 ${abertura > 180 ? 1 : 0} 0 ${b.x} ${b.y}" fill="none" stroke="${cor}" stroke-width="5"/>`;
}

const papel = `<defs><pattern id="a-malha" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#a5c8ee" stroke-width="1.5"/></pattern></defs>
<rect x="-2000" y="-2000" width="5000" height="5000" fill="#b9824f"/>
${Array.from({ length: 24 }, (_, i) => `<path d="M-2000 ${-430 + i * 62}q900 18 1900 0t3100 4" fill="none" stroke="#9c6a3c" stroke-width="3" opacity=".6"/>`).join('')}
<rect x="142" y="10" width="716" height="582" rx="10" fill="#14182b" opacity=".18" transform="translate(6 6)"/><rect x="142" y="10" width="716" height="582" rx="10" fill="#f6faff"/><rect x="142" y="10" width="716" height="582" rx="10" fill="url(#a-malha)"/>
<g transform="translate(900 110) rotate(12)"><path d="M0 0h30v300l-15 40l-15-40z" fill="#ffd43b" stroke="#8a6500" stroke-width="3"/><path d="M0 300l15 40l15-40z" fill="#f4cf8f"/><path d="M9 324l6 16l6-16z" fill="#14182b"/><rect y="-30" width="30" height="30" rx="7" fill="#ff8787" stroke="#8a2a2a" stroke-width="3"/></g>
<g transform="translate(58 210) rotate(-8)"><rect width="52" height="330" rx="6" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/>${Array.from({ length: 31 }, (_, i) => `<path d="M52 ${15 + i * 10}h-${i % 5 ? 10 : 20}" stroke="#0b3d6e" stroke-width="2"/>`).join('')}</g>`;

/* Cada braço é desenhado ao longo do eixo x e girado: assim o objeto abre junto com o ângulo. */
const BRACOS: Record<Objeto, (L: number) => [fixo: string, movel: string, fundo: string]> = {
  hastes: (L) => {
    const haste = (cor: string) => `<rect x="-14" y="-13" width="${L + 28}" height="26" rx="13" fill="${cor}" stroke="#5c3d1e" stroke-width="3"/>${Array.from({ length: Math.floor(L / 20) }, (_, i) => `<path d="M${(i + 1) * 20} -13v${i % 2 ? 12 : 7}" stroke="#5c3d1e" stroke-width="2"/>`).join('')}`;
    return [haste('#e9b872'), haste('#f4cf8f'), ''];
  },
  tesoura: (L) => {
    const lamina = (lado: number) => `<path d="M-20 ${15 * lado}L${L} 0L-20 ${-7 * lado}Z" fill="#ced4da" stroke="#495057" stroke-width="3"/>
      <path d="M-18 ${4 * lado}L-70 ${22 * lado}" stroke="#c92a2a" stroke-width="16" stroke-linecap="round"/><ellipse cx="-98" cy="${30 * lado}" rx="36" ry="24" fill="none" stroke="#e03131" stroke-width="14"/>`;
    return [lamina(1), lamina(-1), ''];
  },
  relogio: (L) => {
    const ponteiro = (c: number, w: number, cor: string) => `<path d="M-22 0H${c}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/><path d="M${c + 16} 0l-26-13v26z" fill="${cor}"/>`;
    const R = 246;
    return [ponteiro(Math.min(L, 200) - 40, 15, '#14182b'), ponteiro(L - 30, 9, '#c2255c'), `<circle r="${R + 12}" fill="#495057"/><circle r="${R}" fill="#fffdf5"/>${Array.from({ length: 60 }, (_, i) => `<path d="M0 ${-R + 4}v${i % 5 ? 9 : 22}" transform="rotate(${i * 6})" stroke="#14182b" stroke-width="${i % 5 ? 2 : 5}"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return `<text x="${((R - 46) * Math.sin(a)).toFixed(1)}" y="${(-(R - 46) * Math.cos(a) + 10).toFixed(1)}" text-anchor="middle" style="font-size:28px">${i + 1}</text>`; }).join('')}`];
  },
  porta: (L) => [
    `<rect x="0" y="-7" width="${L}" height="14" fill="#adb5bd" opacity=".45" stroke="#495057" stroke-dasharray="8 6"/>`,
    `<rect x="0" y="-9" width="${L}" height="18" rx="4" fill="#a9653a" stroke="#4a2a12" stroke-width="3"/><circle cx="${L - 22}" cy="-15" r="7" fill="#ffd43b" stroke="#7a5b00"/>`,
    `<g fill="#c9b8a6" stroke="#6b5846" stroke-width="3"><rect x="-200" y="-14" width="200" height="28"/><rect x="${L}" y="-14" width="200" height="28"/></g>`,
  ],
  jacare: (L) => {
    const dentes = (lado: number) => Array.from({ length: Math.floor((L - 50) / 26) }, (_, i) => `<path d="M${44 + i * 26} ${2 * lado}l9 ${15 * lado}l9 ${-15 * lado}z" fill="#fff" stroke="#495057"/>`).join('');
    const baixo = `<path d="M-40 4H${L}q12 18-10 30Q${L * 0.4} 60-40 40Z" fill="#37b24d" stroke="#1b5e2a" stroke-width="3"/>${dentes(-1)}`;
    const cima = `<path d="M-40-2H${L}q16-14-4-28q-26-10-52 2Q${L * 0.45}-30 62-44q-18-30-56-18q-34 14-46 40Z" fill="#40c057" stroke="#1b5e2a" stroke-width="3"/>${dentes(1)}
      <circle cx="30" cy="-44" r="15" fill="#fff" stroke="#1b5e2a" stroke-width="3"/><circle cx="34" cy="-44" r="7" fill="#14182b"/><circle cx="${L - 20}" cy="-22" r="5" fill="#1b5e2a"/>`;
    return [baixo, cima, `<ellipse cx="-90" cy="20" rx="80" ry="42" fill="#2f9e44" stroke="#1b5e2a" stroke-width="3"/>`];
  },
};

export const VERTICE: Ponto = { x: 500, y: 310 };

export function cenaAbrir(o: { abertura: number; lado: number; objeto: Objeto; mostrar: ReadonlySet<string> }) {
  const { abertura, lado, objeto, mostrar } = o;
  const [fixo, movel, fundo] = BRACOS[objeto](lado);
  const v = VERTICE;
  const raio = (g: number, cor: string) => `<path d="M${v.x} ${v.y}L${polar(v, lado, g).x} ${polar(v, lado, g).y}" stroke="${cor}" stroke-width="4" stroke-dasharray="10 6"/>`;
  const marca = abertura === 90 && mostrar.has('tipo') ? `<path d="M${v.x + 36} ${v.y}v-36h-36" fill="none" stroke="#14182b" stroke-width="4"/>` : '';
  // Em ângulos fechados, o texto começa onde a abertura já tem altura para ele.
  const fechado = abertura > 0 && abertura < 100;
  const meio = polar(v, fechado ? Math.min(270, Math.max(98, 24 / Math.tan((abertura * Math.PI) / 360))) : 112, abertura / 2);
  const rotulos = [mostrar.has('medida') ? `${abertura}°` : '', mostrar.has('tipo') ? classificar(abertura) : ''].filter(Boolean).join(' · ');
  return `${papel}<g transform="translate(${v.x} ${v.y})">${fundo}${fixo}<g transform="rotate(${-abertura})">${movel}</g></g>
    ${fatia(v, 78, 0, abertura, '#7048e8')}${raio(0, '#1c3fa8')}${raio(abertura, '#c2255c')}${marca}
    <circle cx="${v.x}" cy="${v.y}" r="11" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>
    ${mostrar.has('nomes') ? texto('vértice', v.x, v.y + 46) + texto('lado', polar(v, lado * 0.7, 0).x, v.y + 46, '', '#1c3fa8') + texto('lado', polar(v, lado + 44, abertura).x, polar(v, lado + 44, abertura).y, '', '#c2255c') : ''}
    ${rotulos ? texto(rotulos, meio.x, meio.y + 8, `font-size:30px${fechado ? ';text-anchor:start' : ''}`, '#4a2bb0') : ''}`;
}

/* ---------- Transferidor ---------- */
export const RAIO = 265;

/** Desenho do transferidor com o centro na origem e a base na horizontal. */
export function transferidor() {
  const o: Ponto = { x: 0, y: 0 };
  let riscos = '';
  for (let g = 0; g <= 180; g++) {
    const fim = polar(o, RAIO - (g % 10 === 0 ? 20 : g % 5 === 0 ? 14 : 8), g);
    const ini = polar(o, RAIO, g);
    riscos += `M${ini.x.toFixed(1)} ${ini.y.toFixed(1)}L${fim.x.toFixed(1)} ${fim.y.toFixed(1)}`;
  }
  const escala = (raio: number, valor: (g: number) => number, cor: string) =>
    Array.from({ length: 19 }, (_, i) => {
      const g = i * 10;
      const p = polar(o, raio, g === 0 ? 3.5 : g === 180 ? 176.5 : g);
      return `<text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" fill="${cor}" style="font-size:19px">${valor(g)}</text>`;
    }).join('');
  return `<path d="M${-RAIO - 12} 22V0A${RAIO + 12} ${RAIO + 12} 0 0 1 ${RAIO + 12} 0v22Z" fill="#bfe3ff" fill-opacity=".42" stroke="#1864ab" stroke-width="3"/>
    <path d="${riscos}" stroke="#0b3d6e" stroke-width="1.4"/>
    ${escala(RAIO - 34, (g) => 180 - g, '#14182b')}${escala(RAIO - 62, (g) => g, '#c2255c')}
    <path d="M${-RAIO} 0H${RAIO}" stroke="#c2255c" stroke-width="2.5"/><path d="M0-30V14M-14 0H14" stroke="#14182b" stroke-width="2"/><circle r="5" fill="none" stroke="#14182b" stroke-width="2"/>`;
}

/** `lendo`: na demonstração, quantos graus a leitura já percorreu a partir do zero. */
export function cenaMedir(o: { vertice: Ponto; inicio: number; abertura: number; mostrar: ReadonlySet<string>; lendo?: number }) {
  const { vertice: v, inicio, abertura, mostrar } = o;
  const lado = (g: number, cor: string) => {
    const p = polar(v, 298, g);
    return `<path d="M${v.x} ${v.y}L${p.x} ${p.y}" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>`;
  };
  const meio = polar(v, 80, inicio + abertura / 2);
  return `${papel}${fatia(v, 46, inicio, abertura, '#f08c00')}${lado(inicio, '#14182b')}${lado(inicio + abertura, '#14182b')}<circle cx="${v.x}" cy="${v.y}" r="7" fill="#14182b"/>
    ${mostrar.has('resposta') && o.lendo === undefined ? texto(`${abertura}°`, meio.x, meio.y, 'font-size:32px') : ''}
    ${o.lendo !== undefined && o.lendo > 0 ? `${fatia(v, RAIO - 62, inicio, o.lendo, '#c2255c')}${texto(`${Math.round(o.lendo)}°`, polar(v, 120, inicio + abertura / 2).x, polar(v, 120, inicio + abertura / 2).y + 10, 'font-size:38px', '#a61e4d')}` : ''}`;
}

/* ---------- Ângulo de visão: o gol ---------- */
export const POR_METRO = 25;
export const TRAVES: [Ponto, Ponto] = [{ x: 500 - (7.32 / 2) * POR_METRO, y: 90 }, { x: 500 + (7.32 / 2) * POR_METRO, y: 90 }];

/** `bolas`: chutes em andamento; `f` de 0 a 1 é o caminho de cada uma. */
export interface Bola { graus: number; gol: boolean; f: number }
export function cenaGol(o: { jogador: Ponto; mostrar: ReadonlySet<string>; bolas?: Bola[] }) {
  const { jogador: j, mostrar } = o;
  const [a, b] = TRAVES;
  const gramado = Array.from({ length: 14 }, (_, i) => `<rect x="-2000" y="${90 + i * 80}" width="5000" height="40" fill="#3fa34d"/>`).join('');
  const rede = Array.from({ length: 10 }, (_, i) => `<path d="M${a.x + i * 20.3} 40V90"/>`).join('') + [50, 60, 70, 80].map((y) => `<path d="M${a.x} ${y}H${b.x}"/>`).join('');
  const m = (metros: number) => metros * POR_METRO;
  const abertura = anguloDeVisao(j, a, b);
  const da = (Math.atan2(j.y - b.y, b.x - j.x) * 180) / Math.PI;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#2f8f3f"/>${gramado}
    <g fill="none" stroke="#fff" stroke-width="4" opacity=".9"><path d="M-2000 90H3000"/><path d="M${500 - m(9.16)} 90v${m(5.5)}h${m(18.32)}v${-m(5.5)}"/><path d="M${500 - m(20.16)} 90v${m(16.5)}h${m(40.32)}v${-m(16.5)}"/></g>
    <circle cx="500" cy="${90 + m(11)}" r="6" fill="#fff"/>
    <g stroke="#e9ecef" stroke-width="1.5" opacity=".8">${rede}</g><path d="M${a.x} 90V40H${b.x}V90" fill="none" stroke="#fff" stroke-width="8"/>
    <path d="M${j.x} ${j.y}L${a.x} ${a.y}L${b.x} ${b.y}Z" fill="#ffe066" fill-opacity=".3"/><path d="M${a.x} ${a.y}L${j.x} ${j.y}L${b.x} ${b.y}" fill="none" stroke="#ffe066" stroke-width="4" stroke-dasharray="12 7"/>
    ${fatia(j, 66, da, abertura, '#fab005')}
    <g transform="translate(500 112)"><ellipse rx="34" ry="12" fill="#1c3fa8"/><circle r="12" fill="#e8b48c" stroke="#5c3d1e"/><circle cx="-36" r="7" fill="#ffd43b"/><circle cx="36" r="7" fill="#ffd43b"/></g>
    ${(o.bolas ?? []).filter((k) => k.f > 0).map((k) => { const d = ((j.y - 72) / Math.max(0.05, Math.sin((k.graus * Math.PI) / 180))) * k.f; const q = polar(j, Math.min(900, d), k.graus); return `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="10" fill="${k.f < 1 ? '#fff' : k.gol ? '#ffe066' : '#ff8787'}" stroke="#14182b" stroke-width="3"/>${k.f >= 1 && !k.gol ? `<path d="M${q.x - 6} ${q.y - 6}l12 12m0-12l-12 12" stroke="#7a0b0b" stroke-width="3"/>` : ''}`; }).join('')}
    ${o.bolas?.length ? `<rect x="150" y="150" width="150" height="92" rx="14" fill="#fff" stroke="#14182b" stroke-width="4"/>${texto('no gol', 225, 182)}${texto(`${o.bolas.filter((k) => k.f >= 1 && k.gol).length} de ${o.bolas.filter((k) => k.f >= 1).length}`, 225, 224, 'font-size:32px', '#1b6b2c')}` : ''}
    <circle cx="${a.x}" cy="90" r="8" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="${b.x}" cy="90" r="8" fill="#fff" stroke="#14182b" stroke-width="3"/>
    ${mostrar.has('medida') ? texto(`${Math.round(abertura)}°`, j.x + (j.x < 500 ? -100 : 100), j.y - 20, 'font-size:32px') : ''}
    ${mostrar.has('distancia') ? `<path d="M${j.x} ${j.y}L500 90" stroke="#fff" stroke-width="3" stroke-dasharray="4 6"/>${texto(`${(Math.hypot(j.x - 500, j.y - 90) / POR_METRO).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} m`, (j.x + 500) / 2 + 46, (j.y + 90) / 2)}` : ''}`;
}

/** Jogador visto de cima, com o centro na origem. */
export const JOGADOR = `<ellipse rx="32" ry="17" fill="#e03131" stroke="#5f0f0f" stroke-width="3"/><circle r="15" fill="#5c3d1e" stroke="#14182b" stroke-width="2"/><circle cy="-30" r="10" fill="#fff" stroke="#14182b" stroke-width="2.5"/><path d="M0-36l6 4-2 7h-8l-2-7z" fill="#14182b"/>`;
