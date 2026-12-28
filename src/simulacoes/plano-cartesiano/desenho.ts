/** Cenas do plano cartesiano em SVG (texto). Coordenadas 1000 × 600. */
import { angulos, escreverPar, lados, LETRAS, X_MAXIMO, Y_MAXIMO, type Par } from './calculos';

export const UNIDADE = 45;
export const ORIGEM = { x: 195, y: 530 };
export const naTela = ([x, y]: Par) => ({ x: ORIGEM.x + x * UNIDADE, y: ORIGEM.y - y * UNIDADE });
export const noPlano = (p: { x: number; y: number }): Par => [(p.x - ORIGEM.x) / UNIDADE, (ORIGEM.y - p.y) / UNIDADE];

export const texto = (t: string, x: number, y: number, estilo = '', cor = '#14182b') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${cor}" stroke="#fff" stroke-width="5" paint-order="stroke" style="${estilo}">${t}</text>`;

const onda = (x: number, y: number) => `<path class="onda" style="animation-delay:${-((x + y) % 5)}s" d="M${x} ${y}q12-10 24 0t24 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`;
const palmeira = (x: number, y: number) =>
  `<path d="M${x} ${y}q10-34 4-66" fill="none" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><g transform="translate(${x + 4} ${y - 68})"><g class="folhas" fill="#2f9e44" stroke="#1b5e2a">${[-160, -110, -60, -10, 30].map((a) => `<path d="M0 0q22-16 44 2q-22-4-44-2z" transform="rotate(${a})"/>`).join('')}</g></g>`;
const barco = `<g class="barquinho"><g transform="translate(70 520)"><path d="M-34 0h68l-12 20h-44z" fill="#a5491f" stroke="#4a2a12" stroke-width="3"/><path d="M0-2V-52" stroke="#4a2a12" stroke-width="4"/><path d="M4-50q30 20 4 42z" fill="#fff" stroke="#4a2a12" stroke-width="3"/><path d="M-4-44q-22 18-4 36z" fill="#ffd43b" stroke="#4a2a12" stroke-width="3"/></g></g>`;

/** Mar, ilha de pergaminho e o 1º quadrante. */
export function plano() {
  const fim = naTela([X_MAXIMO, Y_MAXIMO]);
  let malha = '';
  let numeros = '';
  for (let x = 0; x <= X_MAXIMO; x++) {
    malha += `M${naTela([x, 0]).x} ${ORIGEM.y}V${fim.y}`;
    if (x) numeros += `<text x="${naTela([x, 0]).x}" y="${ORIGEM.y + 30}" text-anchor="middle" fill="#14182b">${x}</text>`;
  }
  for (let y = 0; y <= Y_MAXIMO; y++) {
    malha += `M${ORIGEM.x} ${naTela([0, y]).y}H${fim.x}`;
    if (y) numeros += `<text x="${ORIGEM.x - 22}" y="${naTela([0, y]).y + 7}" text-anchor="middle" fill="#14182b">${y}</text>`;
  }
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#3ba7d8"/>
    ${[[40, 90], [60, 330], [30, 480], [900, 130], [920, 380], [880, 540], [-200, 200], [1100, 260], [-60, 420], [1040, 470], [70, 180]].map(([x, y]) => onda(x, y)).join('')}
    <path d="M150 40Q500 0 850 40q30 250 6 540q-350 34-710 6q-24-290 4-546z" fill="#fbeec1" stroke="#e8c97a" stroke-width="10"/>
    ${barco}${palmeira(882, 480)}${palmeira(80, 250)}
    <path d="${malha}" stroke="#d3b877" stroke-width="1.5" fill="none"/>${numeros}
    <path d="M${ORIGEM.x} ${ORIGEM.y}H${fim.x + 18}M${ORIGEM.x} ${ORIGEM.y}V${fim.y - 18}" stroke="#14182b" stroke-width="4"/>
    <path d="M${fim.x + 30} ${ORIGEM.y}l-16-8v16zM${ORIGEM.x} ${fim.y - 30}l-8 16h16z" fill="#14182b"/>
    ${texto('x', fim.x + 22, ORIGEM.y - 14)}${texto('y', ORIGEM.x + 22, fim.y - 14)}<text x="${ORIGEM.x - 18}" y="${ORIGEM.y + 28}" text-anchor="middle" fill="#14182b">0</text>`;
}

/** Caminhada da origem ao ponto: primeiro no eixo x, depois para cima. `f` vai de 0 a 1. */
export function caminhada(p: Par, f: number) {
  const total = p[0] + p[1] || 1;
  const andou = f * total;
  const [x, y] = [Math.min(p[0], andou), Math.max(0, andou - p[0])];
  const o = naTela([x, y]);
  let s = '';
  // Uma pegada a cada meia unidade.
  for (let k = 0.5; k <= andou; k += 0.5) {
    const noX = k <= p[0];
    const q = naTela(noX ? [k, 0] : [p[0], k - p[0]]);
    const lado = (k * 2) % 2 ? 6 : -6;
    s += `<ellipse cx="${q.x + (noX ? 0 : lado)}" cy="${q.y + (noX ? lado : 0)}" rx="${noX ? 7 : 4.5}" ry="${noX ? 4.5 : 7}" fill="${noX ? '#c2255c' : '#1864ab'}"/>`;
  }
  const passo = Math.abs(Math.sin(andou * Math.PI * 2)) * 5;
  s += `<g transform="translate(${o.x} ${o.y - passo})"><path d="M-8 0l3-18h10l3 18" fill="none" stroke="#5c3d1e" stroke-width="6" stroke-linecap="round"/><path d="M-14-44q14-10 28 0l-3 28h-22z" fill="#2b8a3e" stroke="#14182b" stroke-width="3"/><circle cy="-58" r="14" fill="#e8b48a" stroke="#14182b" stroke-width="3"/><path d="M-22-62q22-10 44 0l-10-4q-2-16-12-16t-12 16z" fill="#c9853f" stroke="#4a2a12" stroke-width="3"/><circle cx="5" cy="-57" r="2"/></g>`;
  const [t, cor] = andou <= p[0] ? [`${Math.floor(x + 1e-9)} para a direita`, '#c2255c'] : [`${p[0]} para a direita e ${Math.floor(y + 1e-9)} para cima`, '#1864ab'];
  return s + `<g transform="translate(500 34)"><rect x="-220" y="-26" width="440" height="42" rx="12" fill="#fff" stroke="${cor}" stroke-width="4"/>${texto(t, 0, 4, '', cor)}</g>`;
}
/** Buraco cavado onde não havia tesouro. */
export function buraco(p: Par) {
  const t = naTela(p);
  return `<ellipse cx="${t.x + 34}" cy="${t.y + 6}" rx="22" ry="9" fill="#8a5a2b" stroke="#5c3d1e" stroke-width="3"/><path d="M${t.x + 50} ${t.y + 2}q10-16 22-2z" fill="#c9a15f" stroke="#8a5a2b" stroke-width="2"/>`;
}

/** Linhas tracejadas do ponto até os dois eixos. */
export function guias(p: Par) {
  const t = naTela(p);
  return `<path d="M${t.x} ${ORIGEM.y}V${t.y}" stroke="#c2255c" stroke-width="4" stroke-dasharray="9 6"/><path d="M${ORIGEM.x} ${t.y}H${t.x}" stroke="#1864ab" stroke-width="4" stroke-dasharray="9 6"/><circle cx="${t.x}" cy="${ORIGEM.y}" r="7" fill="#c2255c"/><circle cx="${ORIGEM.x}" cy="${t.y}" r="7" fill="#1864ab"/>`;
}

const caminho = (figura: Par[]) => `M${figura.map((p) => `${naTela(p).x} ${naTela(p).y}`).join('L')}Z`;

export interface Estilo {
  cor: string;
  linha?: string;
  pares?: boolean;
  medidas?: boolean;
  /** Acrescenta ′ aos nomes dos vértices. */
  linhaNome?: boolean;
  vertices?: boolean;
}

export function poligono(figura: Par[], { cor, linha = '', pares = false, medidas = false, linhaNome = false, vertices = true }: Estilo) {
  const centro = figura.reduce((s, p) => [s[0] + naTela(p).x / figura.length, s[1] + naTela(p).y / figura.length], [0, 0]);
  // O nome de cada vértice fica do lado de fora.
  const fora = (p: Par, d: number) => {
    const t = naTela(p);
    const r = Math.hypot(t.x - centro[0], t.y - centro[1]) || 1;
    return { x: t.x + ((t.x - centro[0]) / r) * d, y: t.y + ((t.y - centro[1]) / r) * d };
  };
  let s = `<path d="${caminho(figura)}" fill="${cor}" fill-opacity=".3" stroke="${cor}" stroke-width="5" stroke-linejoin="round" ${linha}/>`;
  if (!vertices) return s;
  figura.forEach((p, i) => {
    const t = naTela(p);
    const r = fora(p, 26);
    // Perto do eixo x, o nome sobe para não cobrir os números.
    if (r.y > ORIGEM.y - 8) r.y = t.y - 18;
    // O texto cresce para fora do vértice, sem passar por cima dele.
    const dx = r.x - t.x;
    const ancora = dx > 10 ? 'start' : dx < -10 ? 'end' : 'middle';
    const nome = `${LETRAS[i]}${linhaNome ? '′' : ''}${pares ? ` ${escreverPar(p)}` : ''}`;
    s += `<circle cx="${t.x}" cy="${t.y}" r="7" fill="${cor}" stroke="#fff" stroke-width="2"/>${texto(nome, r.x, r.y + 7, '', cor).replace('text-anchor="middle"', `text-anchor="${ancora}"`)}`;
  });
  if (medidas) {
    const comprimentos = lados(figura);
    const graus = angulos(figura);
    figura.forEach((p, i) => {
      const a = naTela(p);
      const b = naTela(figura[(i + 1) % figura.length]);
      const c = comprimentos[i].toLocaleString('pt-BR', { maximumFractionDigits: 1 });
      s += texto(c, (a.x + b.x) / 2, (a.y + b.y) / 2 + 6, 'font-size:18px', '#5c3d1e');
      const g = fora(p, -30);
      s += texto(`${Math.round(graus[i])}°`, g.x, g.y + 6, 'font-size:16px', '#4a2bb0');
    });
  }
  return s;
}

/** Semirretas da origem que passam pelos vértices: a imagem fica sobre elas. */
export const raios = (figura: Par[], k: number) =>
  figura.map((p) => {
    const t = naTela([p[0] * Math.max(1, k), p[1] * Math.max(1, k)]);
    return `<path d="M${ORIGEM.x} ${ORIGEM.y}L${t.x} ${t.y}" stroke="#862e9c" stroke-width="2.5" stroke-dasharray="6 6"/>`;
  }).join('');

export function tesouro(p: Par, aberto: boolean, f = 1) {
  const t = naTela(p);
  return aberto
    ? `<g transform="translate(${t.x + 40} ${t.y - 8 + 26 * (1 - f)}) scale(${(0.3 + 0.7 * f + 0.25 * Math.sin(Math.PI * f)).toFixed(3)})"><path d="M-24 0h48v22h-48z" fill="#a9653a" stroke="#4a2a12" stroke-width="3"/><path d="M-24-2l6-24h48l-6 24z" fill="#c9853f" stroke="#4a2a12" stroke-width="3"/><g fill="#ffd43b" stroke="#8a6500"><circle cx="-12" cy="0" r="8"/><circle cy="-4" r="9"/><circle cx="12" cy="0" r="8"/></g><path d="M-4 8h8v9h-8z" fill="#ffd43b"/></g>`
    : '';
}
