/** Bancada de tiras de frações e bandejas de bolinhas de gude. */
import { fracaoSvg, tx } from '../mat6/svg';
import { igualar, simplificar, somar, subtrair, texto, type Fracao } from './calculos';

/** Largura de 1 inteiro; cabem 2 inteiros na área essencial. */
export const TIRA = { x: 170, inteiro: 330, altura: 74 };
export const Y = { a: 110, b: 250, r: 420 };
const COR = { a: '#1c7ed6', b: '#e8590c' };

const madeira = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f3d9b1"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M-2000 ${i * 60 - 80}H3000" stroke="#e2bd87" stroke-width="3"/>`).join('')}`;

/** Pedaço pintado; a textura (riscos ou bolinhas) diz de qual fração ele veio. */
function pedaco(x: number, y: number, w: number, qual: 'a' | 'b', fantasma = false) {
  const marca = qual === 'a'
    ? `<path d="M${x + w * 0.25} ${y + 56}L${x + w * 0.75} ${y + 18}" stroke="#fff" stroke-width="4" opacity=".7"/>`
    : `<circle cx="${x + w / 2}" cy="${y + 37}" r="${Math.min(9, w / 4)}" fill="#fff" opacity=".8"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${TIRA.altura}" fill="${fantasma ? '#fff' : COR[qual]}" stroke="#14182b" stroke-width="2" ${fantasma ? 'stroke-dasharray="6 5"' : ''}/>${fantasma ? '' : marca}`;
}
const moldura = (y: number, inteiros: number) =>
  Array.from({ length: inteiros }, (_, i) => `<rect x="${TIRA.x + i * TIRA.inteiro}" y="${y}" width="${TIRA.inteiro}" height="${TIRA.altura}" rx="3" fill="none" stroke="#5c3a12" stroke-width="6"/>`).join('');

function tira(f: Fracao, y: number, qual: 'a' | 'b', rotulo: string) {
  const w = TIRA.inteiro / f.d;
  let s = `<rect x="${TIRA.x}" y="${y}" width="${TIRA.inteiro}" height="${TIRA.altura}" fill="#fffaf0"/>`;
  for (let i = 0; i < f.d; i++) s += i < f.n ? pedaco(TIRA.x + i * w, y, w, qual) : `<rect x="${TIRA.x + i * w}" y="${y}" width="${w}" height="${TIRA.altura}" fill="none" stroke="#8a6a3c" stroke-width="2"/>`;
  return s + moldura(y, 1) + tx(rotulo, TIRA.x, y - 14, '', '#14182b', 'start') + fracaoSvg(f.n, f.d, 580, y + 37, '', '#14182b');
}

export function cenaOperacao(a: Fracao, b: Fracao, tirando: boolean, mostrar: ReadonlySet<string>, revelado: boolean) {
  let s = madeira + tira(a, Y.a, 'a', tirando ? 'Você tem' : 'Primeira parte') + tira(b, Y.b, 'b', tirando ? 'Vai tirar' : 'Segunda parte');
  const [x, y] = igualar(a, b);
  const passo = TIRA.inteiro / x.d;
  const cortes = (yy: number, inteiros: number) =>
    Array.from({ length: x.d * inteiros - 1 }, (_, i) => `<path d="M${TIRA.x + (i + 1) * passo} ${yy - 7}v${TIRA.altura + 14}" stroke="#6b21a8" stroke-width="2.5" stroke-dasharray="7 4"/>`).join('');
  if (mostrar.has('pedacos') || revelado)
    s += cortes(Y.a, 1) + cortes(Y.b, 1) + tx(`${x.n}/${x.d}`, 670, Y.a + 46, 'halo', '#6b21a8') + tx(`${y.n}/${y.d}`, 670, Y.b + 46, 'halo', '#6b21a8');
  const inteiros = tirando ? 1 : 2;
  s += `<rect x="${TIRA.x}" y="${Y.r}" width="${TIRA.inteiro * inteiros}" height="${TIRA.altura}" fill="#fffaf0"/>`;
  s += tx(tirando ? 'O que sobra' : 'Tudo junto', TIRA.x, Y.r - 14, '', '#14182b', 'start');
  const r = tirando ? subtrair(a, b) : somar(a, b);
  if (mostrar.has('total') || revelado) {
    const wa = (a.n / a.d) * TIRA.inteiro;
    const wb = (b.n / b.d) * TIRA.inteiro;
    if (tirando) {
      s += pedaco(TIRA.x, Y.r, wa - wb, 'a') + pedaco(TIRA.x + wa - wb, Y.r, wb, 'b', true);
    } else s += pedaco(TIRA.x, Y.r, wa, 'a') + pedaco(TIRA.x + wa, Y.r, wb, 'b');
    s += cortes(Y.r, inteiros);
  } else s += tx('?', TIRA.x + TIRA.inteiro / 2, Y.r + 48, 'g', '#8a6a3c');
  s += moldura(Y.r, inteiros);
  for (let i = 1; i <= inteiros; i++) s += tx(i === 1 ? '1 inteiro' : '2 inteiros', TIRA.x + (i - 0.5) * TIRA.inteiro, Y.r + 104, 'p');
  if (mostrar.has('conta') || revelado) {
    const sinal = tirando ? '−' : '+';
    const irr = simplificar(r);
    const fim = irr.d !== r.d && r.n ? ` = ${texto(irr)}` : r.n === 0 ? ' = 0' : '';
    s += `<rect x="160" y="546" width="680" height="48" rx="12" fill="#fff" stroke="#6b21a8" stroke-width="4"/>`
      + tx(`${texto(a)} ${sinal} ${texto(b)} = ${texto(x)} ${sinal} ${texto(y)} = ${texto(r)}${fim}`, 500, 579, '', '#14182b');
  }
  return s;
}

/* ---------- Fração de uma quantidade ---------- */
export const BANDEJAS = { x0: 160, x1: 840, y: 150 };
export const larguraBandeja = (d: number) => (BANDEJAS.x1 - BANDEJAS.x0) / d;

export function cenaBolinhas(f: Fracao, total: number, mostrar: ReadonlySet<string>, revelado: boolean) {
  const cada = total / f.d;
  const w = larguraBandeja(f.d);
  const colunas = Math.max(1, Math.min(4, Math.floor((w - 6) / 24)));
  const passo = Math.min(32, (w - 8) / colunas, 230 / Math.ceil(cada / colunas));
  let s = madeira + `<rect x="160" y="36" width="680" height="60" rx="14" fill="#fff"/>` + tx(`${total} bolinhas de gude em ${f.d} bandejas iguais`, 500, 75);
  for (let i = 0; i < f.d; i++) {
    const x = BANDEJAS.x0 + i * w;
    const sim = i < f.n;
    s += `<rect x="${x + 3}" y="${BANDEJAS.y}" width="${w - 6}" height="260" rx="12" fill="${sim ? '#d0ebff' : '#fffaf0'}" stroke="${sim ? '#1864ab' : '#8a5a22'}" stroke-width="${sim ? 6 : 3}"/>`;
    for (let k = 0; k < cada; k++) {
      const cx = x + w / 2 + ((k % colunas) - (colunas - 1) / 2) * passo;
      const cy = BANDEJAS.y + 22 + Math.floor(k / colunas) * passo;
      const r = passo * 0.42;
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${['#0ca678', '#7048e8', '#e03131'][k % 3]}"/><circle cx="${cx - r / 3}" cy="${cy - r / 3}" r="${r / 4}" fill="#fff"/>`;
    }
    if (sim) s += tx('✔', x + w / 2, BANDEJAS.y + 296, 'g', '#1864ab');
    if (mostrar.has('cada') || revelado) s += tx(cada, x + w / 2, BANDEJAS.y - 12, 'halo', '#6b21a8');
  }
  s += tx(`Separe ${f.n}/${f.d} das bolinhas`, 500, 500, 'halo');
  if (mostrar.has('total') || revelado)
    s += `<rect x="170" y="526" width="660" height="54" rx="12" fill="#fff" stroke="#6b21a8" stroke-width="4"/>` + tx(`${f.n}/${f.d} de ${total} = (${total} ÷ ${f.d}) × ${f.n} = ${cada * f.n}`, 500, 562);
  return s;
}
