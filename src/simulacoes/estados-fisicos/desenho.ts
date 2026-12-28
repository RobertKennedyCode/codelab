/** Recipiente com partículas e gráfico da curva de aquecimento, em SVG (texto). */
import { bancadaDeMadeira, frasco, letra, livros, parede, placa, tubos } from '../laboratorio';
import { estado, marcos, type Estado, type Substancia } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

/** Laboratório com a bancada na altura `y`. */
export const laboratorio = (y: number) => parede() + bancadaDeMadeira(y) + tubos(20, y + 2) + frasco(930, y + 2, '#69db7c', 26) + livros(1010, y + 2);

/** Tripé que segura o recipiente sobre a chapa. */
export const tripe = (cx: number, topo: number, chao: number, meia: number) =>
  `<path d="M${cx - meia} ${topo + 5}L${cx - meia - 18} ${chao}M${cx + meia} ${topo + 5}L${cx + meia + 18} ${chao}" stroke="#343a40" stroke-width="9" stroke-linecap="round"/><rect x="${cx - meia - 12}" y="${topo}" width="${2 * meia + 24}" height="9" rx="4" fill="#343a40"/>`;

const CORES: Record<Substancia['id'], [solido: string, liquido: string]> = { agua: ['#e7f5ff', '#4dabf7'], etanol: ['#f1f3f5', '#c5d9ee'], ferro: ['#868e96', '#ff922b'], nitrogenio: ['#ffffff', '#b8d4f0'] };
/** A mesma amostra como a vemos, sem as partículas: bloco, líquido e nada visível quando é gás. */
export function aVista(s: Substancia, e: Estado, x: number, y: number) {
  const [solido, liquido] = CORES[s.id];
  const nivel = 62 * e.liquido;
  const lado = 50 * Math.sqrt(e.solido);
  const base = y + 146;
  return `${placa(x, y, 150, 164)}${letra('o que se vê', x + 75, y + 26, 19)}
    <rect x="${x + 36}" y="${(base - nivel).toFixed(1)}" width="78" height="${nivel.toFixed(1)}" fill="${liquido}"/><rect x="${(x + 75 - lado / 2).toFixed(1)}" y="${(base - lado).toFixed(1)}" width="${lado.toFixed(1)}" height="${lado.toFixed(1)}" rx="5" fill="${solido}" stroke="#495057" stroke-width="${lado ? 2.5 : 0}"/>
    <path d="M${x + 34} ${y + 52}V${base}h82V${y + 52}" fill="none" stroke="#5c7c99" stroke-width="5" stroke-linejoin="round"/><path d="M${x + 28} ${y + 48}h94" stroke="#5c7c99" stroke-width="7" stroke-linecap="round"/>${e.gas === 1 ? letra('gás', x + 75, y + 96, 19, '#364fc7') + letra('invisível', x + 75, y + 118, 19, '#364fc7') : ''}`;
}

export interface Caixa { x: number; y: number; l: number; a: number }

const dobrar = (v: number, l: number) => {
  const m = ((v % (2 * l)) + 2 * l) % (2 * l);
  return m > l ? 2 * l - m : m;
};

function particula(s: Substancia, x: number, y: number, giro: number, k: number) {
  const bola = (cx: number, r: number, cor: string, cy = 0) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cor}" stroke="#14182b" stroke-width="1.4"/>`;
  const corpo =
    s.id === 'agua' ? bola(-8, 6, '#f1f3f5', 6) + bola(8, 6, '#f1f3f5', 6) + bola(0, 10, '#e03131')
    : s.id === 'etanol' ? bola(-9, 8, '#495057') + bola(2, 8, '#495057', -4) + bola(12, 7, '#e03131', 2) + bola(17, 4, '#f1f3f5', -4)
    : s.id === 'ferro' ? bola(0, 12, '#c96b2c') + '<circle cx="-4" cy="-4" r="3" fill="#fff" opacity=".6"/>'
    : bola(-7, 9, '#1c7ed6') + bola(7, 9, '#1c7ed6');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(0)}) scale(${k})">${corpo}</g>`;
}

const COLUNAS = 8;
export const N = 48;

/**
 * Posições dependem só das frações de cada fase e de `fase` (tempo de agitação).
 * Quem está mais alto muda de estado primeiro.
 */
export function particulas(s: Substancia, e: Estado, fase: number, c: Caixa) {
  const gasosas = Math.round(e.gas * N);
  const liquidas = Math.round(e.liquido * N);
  const k = c.l / 360;
  const passo = (c.l - 40 * k) / COLUNAS;
  // A água sólida (gelo) ocupa mais espaço que a líquida.
  const rede = passo * (s.id === 'agua' ? 0.92 : 0.82);
  const solidas = N - gasosas - liquidas;
  const fundo = c.y + c.a - 20 * k;
  const agito = Math.max(0.25, Math.min(1, (e.temperatura - s.tMin) / (s.tMax - s.tMin) + 0.25));
  return Array.from({ length: N }, (_, i) => {
    const col = i % COLUNAS;
    const lin = Math.floor(i / COLUNAS);
    if (i < solidas) {
      const x = c.x + c.l / 2 + (col - (COLUNAS - 1) / 2) * rede + Math.sin(fase * 13 + i * 2.1) * 5 * agito * k;
      const y = fundo - lin * rede * 0.87 + Math.cos(fase * 11 + i * 1.3) * 5 * agito * k;
      return particula(s, x + (lin % 2) * rede * 0.3 - rede * 0.15, y, Math.sin(fase * 7 + i) * 9 * agito, k);
    }
    if (i < solidas + liquidas) {
      const j = i - solidas;
      // As líquidas assentam sobre o que ainda está sólido.
      const base = fundo - Math.ceil(solidas / COLUNAS) * rede * 0.87;
      const x = c.x + 22 * k + dobrar((j % COLUNAS) * passo + Math.floor(j / COLUNAS) * 17 * k + Math.sin(fase * 0.9 + j * 1.7) * 34 * k + fase * (j % 2 ? 9 : -9) * k, c.l - 44 * k);
      const y = base - Math.floor(j / COLUNAS) * 26 * k - Math.abs(Math.sin(fase * 2.3 + j * 2.4)) * 12 * k;
      return particula(s, x, y, fase * 40 * (j % 2 ? 1 : -1) + j * 47, k * 0.95);
    }
    const x = c.x + 20 * k + dobrar(i * 83 * k + fase * (90 + (i % 7) * 25) * k * (i % 2 ? 1 : -1), c.l - 40 * k);
    const y = c.y + 20 * k + dobrar(i * 59 * k + fase * (70 + (i % 5) * 31) * k * (i % 3 ? 1 : -1), c.a - 40 * k);
    return particula(s, x, y, fase * 120 + i * 31, k * 0.95);
  }).join('');
}

export function recipiente(c: Caixa) {
  return `<rect x="${c.x - 6}" y="${c.y - 6}" width="${c.l + 12}" height="${c.a + 12}" rx="14" fill="#f8fbff" stroke="#14182b" stroke-width="6"/>
    <path d="M${c.x + 8} ${c.y + 20}v${c.a - 60}" stroke="#d0ebff" stroke-width="8" stroke-linecap="round"/>`;
}

export function fogoOuGelo(potencia: number, t: number, cx: number, y: number) {
  const base = `<rect x="${cx - 130}" y="${y + 62}" width="260" height="24" rx="8" fill="#495057"/>`;
  if (potencia > 0) return base + [-70, -25, 20, 65].map((d, i) => {
    const h = (26 + 20 * potencia) * (0.85 + 0.15 * Math.sin(t * 9 + i * 2));
    return `<path d="M${cx + d - 18} ${y + 62}q-4 ${-h * 0.6} 18 ${-h}q4 ${h * 0.35} 14 ${h * 0.45}q10 ${h * 0.3} -4 ${h * 0.55}z" fill="#ff922b" stroke="#c92a2a" stroke-width="2"/>`;
  }).join('');
  if (potencia < 0) return base + Array.from({ length: -potencia * 4 }, (_, i) => `<rect x="${cx - 115 + i * 29}" y="${y + 34 + (i % 2) * 4}" width="26" height="26" rx="5" fill="#d0ebff" stroke="#1c7ed6" stroke-width="2.5"/>`).join('');
  return base;
}

export function termometro(s: Substancia, temp: number, x: number, y: number, a: number) {
  const f = (temp - s.tMin) / (s.tMax - s.tMin);
  return `<rect x="${x - 11}" y="${y}" width="22" height="${a}" rx="11" fill="#fff" stroke="#14182b" stroke-width="4"/>
    <rect x="${x - 6}" y="${y + a - 6 - f * (a - 14)}" width="12" height="${f * (a - 14) + 8}" fill="#e03131"/>
    <circle cx="${x}" cy="${y + a + 10}" r="19" fill="#e03131" stroke="#14182b" stroke-width="4"/>`;
}

/** Gráfico temperatura × energia recebida, desenhado só até onde o processo já foi. */
export function grafico(s: Substancia, de: number, ate: number, nomes: boolean, c: Caixa) {
  const m = marcos(s);
  const px = (e: number) => c.x + (e / m.total) * c.l;
  const py = (t: number) => c.y + c.a - ((t - s.tMin) / (s.tMax - s.tMin)) * c.a;
  const [ini, fim] = [Math.min(de, ate), Math.max(de, ate)];
  const pontos = [ini, ...[m.a, m.b, m.c, m.d].filter((e) => e > ini && e < fim), fim]
    .map((e) => `${px(e).toFixed(1)},${py(estado(s, e).temperatura).toFixed(1)}`).join(' ');
  const guia = (t: number, rotulo: string) => `<path d="M${c.x} ${py(t)}h${c.l}" stroke="#868e96" stroke-width="1.5" stroke-dasharray="6 6"/>${txt(rotulo, c.x + c.l - 36, py(t) - 8)}`;
  const nome = (e1: number, e2: number, t: number, n: string) => (fim >= e2 - 1 ? txt(n, (px(e1) + px(e2)) / 2, py(t) + 28) : '');
  return `<rect x="${c.x - 12}" y="${c.y - 34}" width="${c.l + 24}" height="${c.a + 70}" rx="12" fill="#fff"/>
    <path d="M${c.x} ${c.y - 10}v${c.a + 10}h${c.l}" fill="none" stroke="#14182b" stroke-width="3"/>
    ${txt('temperatura', c.x + 60, c.y - 14)}${txt('energia →', c.x + c.l - 60, c.y + c.a + 26)}
    ${guia(s.tf, `${s.tf} °C`)}${guia(s.tv, `${s.tv} °C`)}
    <polyline points="${pontos}" fill="none" stroke="#e03131" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${px(ate)}" cy="${py(estado(s, ate).temperatura)}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>
    ${nomes ? nome(m.a, m.b, s.tf, 'fusão') + nome(m.c, m.d, s.tv, 'ebulição') : ''}`;
}
