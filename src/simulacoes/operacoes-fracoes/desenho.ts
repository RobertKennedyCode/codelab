/** Bancada de tiras de frações e bandejas de bolinhas de gude. */
import { suave, trecho } from '../../base/animar';
import { fracaoSvg, tx } from '../mat6/svg';
import { igualar, simplificar, somar, subtrair, texto, type Fracao } from './calculos';

/** Largura de 1 inteiro; cabem 2 inteiros na área essencial. */
export const TIRA = { x: 170, inteiro: 330, altura: 80 };
export const Y = { a: 92, b: 226, r: 392 };
/** Chocolate ao leite e chocolate de morango. */
const COR = { a: ['#7b4526', '#a0633d'], b: ['#c9386b', '#ee86aa'] };

const madeira = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f3d9b1"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M-2000 ${i * 60 - 80}H3000" stroke="#e2bd87" stroke-width="3"/>`).join('')}`;

/** Pedaço de chocolate; o risco ou a bolinha diz de qual barra ele veio. */
function pedaco(x: number, y: number, w: number, qual: 'a' | 'b', fantasma = false) {
  const h = TIRA.altura;
  if (fantasma) return `<rect x="${x + 1}" y="${y + 1}" width="${Math.max(1, w - 2)}" height="${h - 2}" fill="#fffaf0" stroke="#8a6a3c" stroke-width="2" stroke-dasharray="6 5"/>`;
  const m = Math.min(9, w * 0.16);
  const marca = w < 16 ? '' : qual === 'a'
    ? `<path d="M${x + w * 0.35} ${y + h * 0.66}L${x + w * 0.65} ${y + h * 0.34}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`
    : `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(8, w / 5)}" fill="#fff" opacity=".85"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(5, w / 5)}" fill="${COR[qual][0]}" stroke="#3b1d0e" stroke-width="2"/>${w < 9 ? '' : `<rect x="${x + m}" y="${y + 10}" width="${w - 2 * m}" height="${h - 20}" rx="3" fill="${COR[qual][1]}"/>`}${marca}`;
}
const moldura = (y: number, inteiros: number) =>
  Array.from({ length: inteiros }, (_, i) => `<rect x="${TIRA.x + i * TIRA.inteiro}" y="${y}" width="${TIRA.inteiro}" height="${TIRA.altura}" rx="3" fill="none" stroke="#5c3a12" stroke-width="6"/>`).join('');
const faca = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-6-64h12v44q0 26-12 34z" fill="#dee2e6" stroke="#495057" stroke-width="3" stroke-linejoin="round"/><rect x="-8" y="-104" width="16" height="42" rx="6" fill="#5c3a12" stroke="#14182b" stroke-width="3"/></g>`;

/** Passos da animação: 0 a 1 corta, 1 a 2 leva a primeira parte, 2 a 3 leva (ou tira) a segunda. */
export const LEGENDAS = {
  juntar: ['1. Corte as duas barras em pedaços do mesmo tamanho.', '2. Leve os pedaços da primeira parte.', '3. Junte os da segunda e conte tudo.'],
  tirar: ['1. Corte as duas barras em pedaços do mesmo tamanho.', '2. Leve para a bandeja o que você tem.', '3. Tire a segunda parte e conte o que sobra.'],
};

export function cenaOperacao(a: Fracao, b: Fracao, tirando: boolean, mostrar: ReadonlySet<string>, revelado: boolean, fase: number | null = null) {
  const [x, y] = igualar(a, b);
  const passo = TIRA.inteiro / x.d;
  const inteiros = tirando ? 1 : 2;
  const andando = fase !== null;
  const p = fase ?? (revelado ? 3 : 0);
  const cortado = trecho(p, 0, 0.9);
  const iguais = mostrar.has('pedacos') || revelado || cortado === 1;
  const total = mostrar.has('total') || revelado;
  // Andamento de cada pedaço, um depois do outro.
  const ida = (k: number, n: number, de: number) => suave(trecho(p, de + (0.6 * k) / Math.max(1, n), de + (0.6 * k) / Math.max(1, n) + 0.38));
  let voando = '';
  const barra = (f: Fracao, g: Fracao, yy: number, qual: 'a' | 'b', rotulo: string) => {
    let s = tx(rotulo, TIRA.x, yy - 14, '', '#14182b', 'start') + `<rect x="${TIRA.x}" y="${yy}" width="${TIRA.inteiro}" height="${TIRA.altura}" fill="#fffaf0"/>`;
    const w = TIRA.inteiro / f.d;
    for (let i = 0; i < f.d; i++) s += `<rect x="${TIRA.x + i * w}" y="${yy}" width="${w}" height="${TIRA.altura}" fill="none" stroke="#8a6a3c" stroke-width="2"/>`;
    // Na subtração, a segunda barra começa vazia e recebe o que for tirado.
    const recebe = tirando && qual === 'b' && andando;
    if (!andando) { for (let i = 0; i < f.n; i++) s += pedaco(TIRA.x + i * w, yy, w, qual); }
    else if (recebe) { for (let k = 0; k < g.n; k++) s += pedaco(TIRA.x + k * passo, yy, passo, 'b', true); }
    else if (cortado < 1) { for (let i = 0; i < f.n; i++) s += pedaco(TIRA.x + i * w, yy, w, qual); }
    else for (let k = 0; k < g.n; k++) s += pedaco(TIRA.x + k * passo, yy, passo, qual, ida(k, g.n, qual === 'a' ? 1 : 2) > 0);
    if (iguais || andando) for (let i = 1; i < x.d; i++) if (iguais || i / x.d <= cortado) s += `<path d="M${TIRA.x + i * passo} ${yy - 7}v${TIRA.altura + 14}" stroke="#6b21a8" stroke-width="2.5" stroke-dasharray="7 4"/>`;
    if (andando && cortado > 0 && cortado < 1) voando += faca(TIRA.x + cortado * TIRA.inteiro, yy + 20 + 10 * Math.abs(Math.sin(cortado * x.d * Math.PI)));
    return s + moldura(yy, 1) + fracaoSvg(f.n, f.d, 560, yy + TIRA.altura / 2, 'g') + (iguais ? tx('=', 622, yy + TIRA.altura / 2 + 10, 'g', '#6b21a8') + fracaoSvg(g.n, g.d, 684, yy + TIRA.altura / 2, 'g', '#6b21a8') : '');
  };
  let s = madeira + barra(a, x, Y.a, 'a', tirando ? 'Você tem' : 'Primeira parte') + barra(b, y, Y.b, 'b', tirando ? 'Vai tirar' : 'Segunda parte');
  s += `<rect x="${TIRA.x}" y="${Y.r}" width="${TIRA.inteiro * inteiros}" height="${TIRA.altura}" fill="#fffaf0"/>`;
  let conta = 0;
  if (andando) {
    const arco = (x0: number, y0: number, x1: number, y1: number, f: number): [number, number] => [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - 30 * Math.sin(Math.PI * f)];
    const por = (f: number, x0: number, y0: number, x1: number, y1: number, qual: 'a' | 'b') => { const [px, py] = arco(x0, y0, x1, y1, f); const d = pedaco(px, py, passo, qual); if (f < 1) voando += d; else s += d; };
    for (let k = 0; k < x.n; k++) {
      const f = ida(k, x.n, 1);
      // Na subtração, os últimos da bandeja são os que saem.
      const sai = tirando && k >= x.n - y.n ? ida(x.n - 1 - k, y.n, 2) : 0;
      if (sai > 0) { s += pedaco(TIRA.x + k * passo, Y.r, passo, 'b', true); por(sai, TIRA.x + k * passo, Y.r, TIRA.x + (k - (x.n - y.n)) * passo, Y.b, 'b'); continue; }
      if (f > 0) { por(f, TIRA.x + k * passo, Y.a, TIRA.x + k * passo, Y.r, 'a'); if (f === 1) conta++; }
    }
    if (!tirando) for (let k = 0; k < y.n; k++) { const f = ida(k, y.n, 2); if (f > 0) { por(f, TIRA.x + k * passo, Y.b, TIRA.x + (x.n + k) * passo, Y.r, 'b'); if (f === 1) conta++; } }
  }
  const r = tirando ? subtrair(a, b) : somar(a, b);
  if (!andando && total) {
    for (let k = 0; k < (tirando ? r.n : x.n); k++) s += pedaco(TIRA.x + k * passo, Y.r, passo, 'a');
    for (let k = 0; k < y.n; k++) s += pedaco(TIRA.x + ((tirando ? r.n : x.n) + k) * passo, Y.r, passo, 'b', tirando);
    conta = r.n;
  } else if (!andando) s += tx('?', TIRA.x + TIRA.inteiro / 2, Y.r + 52, 'gg', '#8a6a3c');
  s += moldura(Y.r, inteiros) + tx(`${tirando ? 'O que sobra' : 'Tudo junto'}${conta || (andando && p > 1) || total ? `: ${conta}/${x.d}` : ''}`, TIRA.x, Y.r - 14, '', '#14182b', 'start');
  for (let i = 1; i <= inteiros; i++) s += tx(i === 1 ? '1 inteiro' : '2 inteiros', TIRA.x + (i - 0.5) * TIRA.inteiro, Y.r + TIRA.altura + 28, 'p');
  s += voando;
  const faixa = (t: string, cor = '#14182b') => `<rect x="150" y="528" width="700" height="56" rx="12" fill="#fff" stroke="#6b21a8" stroke-width="4"/>${tx(t, 500, 564, '', cor)}`;
  if (andando) s += faixa(LEGENDAS[tirando ? 'tirar' : 'juntar'][Math.min(2, Math.floor(p))], '#6b21a8');
  else if (mostrar.has('conta') || revelado) {
    const sinal = tirando ? '−' : '+';
    const irr = simplificar(r);
    const fim = irr.d !== r.d && r.n ? ` = ${texto(irr)}` : r.n === 0 ? ' = 0' : '';
    s += faixa(`${texto(a)} ${sinal} ${texto(b)} = ${texto(x)} ${sinal} ${texto(y)} = ${texto(r)}${fim}`);
  }
  return s;
}

/* ---------- Fração de uma quantidade ---------- */
export const BANDEJAS = { x0: 160, x1: 840, y: 150 };
export const larguraBandeja = (d: number) => (BANDEJAS.x1 - BANDEJAS.x0) / d;

export function cenaBolinhas(f: Fracao, total: number, mostrar: ReadonlySet<string>, revelado: boolean, fase = 1) {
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
      const fx = x + w / 2 + ((k % colunas) - (colunas - 1) / 2) * passo;
      const fy = BANDEJAS.y + 22 + Math.floor(k / colunas) * passo;
      // Uma para cada bandeja, em rodadas, até acabar.
      const vez = (k * f.d + i) / total;
      const q = trecho(fase, vez * 0.85, vez * 0.85 + 0.15);
      if (q === 0) continue;
      const cx = 500 + (fx - 500) * q;
      const cy = -30 + (fy + 30) * q * q;
      const r = passo * 0.42;
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${['#0ca678', '#7048e8', '#e03131'][k % 3]}"/><circle cx="${cx - r / 3}" cy="${cy - r / 3}" r="${r / 4}" fill="#fff"/>`;
    }
    if (sim && fase === 1) s += tx('✔', x + w / 2, BANDEJAS.y + 296, 'g', '#1864ab');
    if (mostrar.has('cada') || revelado) s += tx(cada, x + w / 2, BANDEJAS.y - 12, 'halo', '#6b21a8');
  }
  s += tx(`${fase < 1 ? 'Uma para cada bandeja, até acabar…' : `Separe ${f.n}/${f.d} das bolinhas`}`, 500, 500, 'halo');
  if (mostrar.has('total') || revelado)
    s += `<rect x="170" y="526" width="660" height="54" rx="12" fill="#fff" stroke="#6b21a8" stroke-width="4"/>` + tx(`${f.n}/${f.d} de ${total} = (${total} ÷ ${f.d}) × ${f.n} = ${cada * f.n}`, 500, 562);
  return s;
}
