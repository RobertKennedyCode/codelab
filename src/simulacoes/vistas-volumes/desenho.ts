/** Cubos em perspectiva paralela, as três vistas, prismas em camadas e cilindros. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { BASES, cubos, frontal, lateral, LADO, PI, superior, volumeCilindro, type Base, type Grade } from './calculos';

const INCLINACAO = (32 * Math.PI) / 180;
/** Projeta (x, y no chão; z para cima) depois de girar o chão. `perto` maior fica na frente. */
function projetar(giro: number, cx: number, cy: number, u: number) {
  const a = (giro * Math.PI) / 180;
  return (x: number, y: number, z: number) => {
    const xr = x * Math.cos(a) - y * Math.sin(a);
    const yr = x * Math.sin(a) + y * Math.cos(a);
    return { x: cx + xr * u, y: cy + (yr * Math.sin(INCLINACAO) - z * Math.cos(INCLINACAO)) * u, perto: yr };
  };
}
const caminho = (pontos: Array<{ x: number; y: number }>) => `M${pontos.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}z`;

/** Sólido reto de base `base` (no sentido horário visto de cima) entre z0 e z1: faces de trás não são desenhadas. */
function extrusao(p: ReturnType<typeof projetar>, base: Array<[number, number]>, z0: number, z1: number, cores: { lado: string; claro: string; topo: string; risco: string }) {
  const centroZ = (i: number) => (p(...base[i], 0).perto + p(...base[(i + 1) % base.length], 0).perto) / 2;
  let s = '';
  const faces = base.map((_, i) => i).sort((a, b) => centroZ(a) - centroZ(b));
  for (const i of faces) {
    const [a, b] = [base[i], base[(i + 1) % base.length]];
    const [pa, pb] = [p(...a, z0), p(...b, z0)];
    // Visível quando a aresta, na tela, corre para a esquerda.
    if (pb.x >= pa.x - 0.01) continue;
    s += `<path d="${caminho([pa, pb, p(...b, z1), p(...a, z1)])}" fill="${pa.x - pb.x > Math.abs(pa.y - pb.y) * 2.2 ? cores.claro : cores.lado}" stroke="${cores.risco}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  return s + `<path d="${caminho(base.map((v) => p(...v, z1)))}" fill="${cores.topo}" stroke="${cores.risco}" stroke-width="2" stroke-linejoin="round"/>`;
}

const MADEIRA = { lado: '#d9480f', claro: '#f76707', topo: '#ffa94d', risco: '#5c2a0c' };

function vista(x: number, y: number, titulo: string, colunas: number[] | boolean[][]) {
  const c = 30;
  let s = cartao(x, y, 180, 176, '#1864ab') + tx(titulo, x + 90, y + 26, 'p', '#1864ab');
  for (let i = 0; i < LADO; i++)
    for (let j = 0; j < LADO; j++) {
      const item = colunas[0] instanceof Array ? (colunas as boolean[][])[j][i] : (colunas as number[])[i] >= LADO - j;
      s += `<rect x="${x + 30 + i * c}" y="${y + 40 + j * c}" width="${c}" height="${c}" fill="${item ? '#74c0fc' : '#f8f9fa'}" stroke="${item ? '#0b4f8a' : '#ced4da'}" stroke-width="2"/>`;
    }
  return s;
}

export function cenaVistas(g: Grade, giro: number, mostrar: ReadonlySet<string>, alvo?: Grade) {
  const p = projetar(giro, 390, 380, 68);
  let s = fundo('#e5dbff') + `<path d="${caminho([p(-2.3, -2.3, 0), p(2.3, -2.3, 0), p(2.3, 2.3, 0), p(-2.3, 2.3, 0)])}" fill="#fff" stroke="#5f3dc4" stroke-width="3"/>`;
  for (let k = -2; k <= 2; k++) s += `<path d="M${p(k, -2, 0).x} ${p(k, -2, 0).y}L${p(k, 2, 0).x} ${p(k, 2, 0).y}M${p(-2, k, 0).x} ${p(-2, k, 0).y}L${p(2, k, 0).x} ${p(2, k, 0).y}" stroke="#d0bfff" stroke-width="2"/>`;
  const pilhas = g.flatMap((linha, j) => linha.map((h, i) => ({ i, j, h }))).filter((c) => c.h > 0)
    .sort((a, b) => p(a.i - 1.5, a.j - 1.5, 0).perto - p(b.i - 1.5, b.j - 1.5, 0).perto);
  for (const { i, j, h } of pilhas)
    for (let z = 0; z < h; z++) {
      const [x, y] = [i - 2, j - 2];
      s += extrusao(p, [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], z, z + 1, MADEIRA);
    }
  const frente = p(0, 2.75, 0);
  const direita = p(2.75, 0, 0);
  s += tx('frente', frente.x, frente.y + 6, 'p halo', '#5f3dc4') + tx('direita', direita.x, direita.y + 6, 'p halo', '#5f3dc4');
  const visao = alvo ?? g;
  if (alvo) s += tx('Vistas pedidas', 750, 24, 'p', '#5f3dc4');
  if (alvo || mostrar.has('frontal')) s += vista(660, 34, 'De frente', frontal(visao));
  if (alvo || mostrar.has('lateral')) s += vista(660, 216, 'Pela direita', lateral(visao));
  if (alvo || mostrar.has('superior')) s += vista(660, 398, 'De cima', superior(visao));
  if (mostrar.has('volume')) s += cartao(170, 24, 300, 50, '#a84300') + tx(`Volume: ${cubos(g)} cubos de 1 cm³`, 320, 56, 'p', '#a84300');
  return s;
}

export function cenaPrisma(base: Base, c: number, l: number, h: number, t: number, mostrar: ReadonlySet<string>) {
  const u = 36;
  const p = projetar(24, 470, 440, u);
  const pontos = BASES[base].pontos(c, l).map(([x, y]) => [x - c / 2, y - l / 2] as [number, number]);
  const cheio = h * t;
  let s = fundo('#e3fafc') + `<path d="M-2000 500H3000V3000H-2000z" fill="#c5f6fa"/>`;
  s += `<path d="${caminho(pontos.map((v) => p(...v, 0)))}" fill="#99e9f2" stroke="#0b7285" stroke-width="3"/>`;
  if (cheio > 0) s += extrusao(p, pontos, 0, cheio, { lado: '#1098ad', claro: '#22b8cf', topo: '#66d9e8', risco: '#0b4f5c' });
  if (mostrar.has('camadas')) for (let z = 1; z <= Math.floor(cheio); z++) s += `<path d="${caminho(pontos.map((v) => p(...v, z)))}" fill="none" stroke="#fff" stroke-width="2"/>`;
  for (const v of pontos) s += `<path d="M${p(...v, 0).x} ${p(...v, 0).y}L${p(...v, h).x} ${p(...v, h).y}" stroke="#0b4f5c" stroke-width="2" stroke-dasharray="6 5"/>`;
  s += `<path d="${caminho(pontos.map((v) => p(...v, h)))}" fill="none" stroke="#0b4f5c" stroke-width="3"/>`;
  s += cartao(170, 24, 660, 56, '#0b7285') + tx(`${BASES[base].nome}: ${c} cm × ${l} cm, altura ${h} cm`, 500, 60, 'p', '#0b4f5c');
  if (mostrar.has('base')) s += tx(`área da base = ${BASES[base].conta(c, l)} = ${num(BASES[base].area(c, l))} cm²`, 500, 540, '', '#0b4f5c');
  if (mostrar.has('volume')) s += tx(`volume = área da base × altura = ${num(BASES[base].area(c, l))} × ${num(cheio, 1)} = ${num(BASES[base].area(c, l) * Math.round(cheio * 10) / 10, 1)} cm³`, 500, 576, 'p', '#a84300');
  return s;
}

export interface Lata { r: number; h: number }
export function cenaCilindros(a: Lata, b: Lata, t: number, mostrar: ReadonlySet<string>) {
  const u = 24;
  const chao = 430;
  let s = fundo('#fff4e6') + `<path d="M-2000 ${chao}H3000V3000H-2000z" fill="#ffd8a8"/>`;
  const lata = ({ r, h }: Lata, cx: number, nome: string, cor: string, claro: string) => {
    const [rx, ry, alto] = [r * u, r * u * 0.3, h * u];
    const nivel = alto * t;
    let g = `<ellipse cx="${cx}" cy="${chao}" rx="${rx}" ry="${ry}" fill="${claro}" stroke="${cor}" stroke-width="3"/>`;
    if (t > 0) g += `<path d="M${cx - rx} ${chao - nivel}v${nivel}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-nivel}z" fill="${cor}" fill-opacity=".75"/><ellipse cx="${cx}" cy="${chao - nivel}" rx="${rx}" ry="${ry}" fill="${claro}" stroke="${cor}" stroke-width="2"/>`;
    g += `<path d="M${cx - rx} ${chao - alto}v${alto}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-alto}" fill="none" stroke="${cor}" stroke-width="4"/><ellipse cx="${cx}" cy="${chao - alto}" rx="${rx}" ry="${ry}" fill="none" stroke="${cor}" stroke-width="4"/>`;
    g += `<path d="M${cx} ${chao - alto}h${rx}" stroke="#14182b" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${cx}" cy="${chao - alto}" r="4" fill="#14182b"/>`;
    g += tx(nome, cx, chao + 62, 'g', cor) + tx(`raio ${r} cm · altura ${h} cm`, cx, chao + 94, 'p');
    if (mostrar.has('base')) g += tx(`base ≈ 3,14 × ${r}² = ${num(PI * r * r)} cm²`, cx, chao + 122, 'p', '#495057');
    if (mostrar.has('volume')) g += tx(`volume ≈ ${num(volumeCilindro(r, h) * t, 1)} cm³`, cx, chao + 152, '', '#a84300');
    return g;
  };
  s += lata(a, 320, 'Lata A', '#862e9c', '#eebefa') + lata(b, 680, 'Lata B', '#1864ab', '#a5d8ff');
  if (mostrar.has('litros')) s += cartao(280, 20, 440, 50, '#495057') + tx(`Cheias: A ${num(volumeCilindro(a.r, a.h) / 1000)} L · B ${num(volumeCilindro(b.r, b.h) / 1000)} L`, 500, 52, 'p');
  return s;
}
