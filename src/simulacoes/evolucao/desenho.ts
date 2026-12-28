/** Besouros, ave, gráfico das gerações e girafas, em SVG (texto). */
import { contar, type Ambiente, type Geracao, type Tom } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const TONS = ['#f4ecd8', '#cdb58a', '#9c7a4d', '#63482c', '#2b1d12'];
export const NOMES_TONS = ['bem claro', 'claro', 'médio', 'escuro', 'bem escuro'];
const h = (i: number, k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;

export function chao(ambiente: Ambiente) {
  const [base, manchas] = ambiente === 'escuro' ? ['#4a3524', ['#37271a', '#5c4330']] : ambiente === 'claro' ? ['#e6d5ae', ['#d8c394', '#f1e4c4']] : ['#a68a63', ['#e6d5ae', '#4a3524']];
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${base}"/>${Array.from({ length: 160 }, (_, i) => `<ellipse cx="${60 + h(i, 1) * 880}" cy="${h(i, 2) * 600}" rx="${6 + h(i, 3) * 22}" ry="${4 + h(i, 4) * 12}" fill="${manchas[i % 2]}" opacity=".8"/>`).join('')}`;
}

/** Posição do besouro de número i na geração g (grade sorteada, sem sobrepor). */
export function lugar(i: number, g: number, alto: number) {
  const k = (i * 17 + g * 7) % 40;
  return { x: 215 + (k % 8) * 80 + (h(i, g + 5) - 0.5) * 30, y: 130 + Math.floor(k / 8) * alto + (h(i, g + 9) - 0.5) * 22 };
}

export function besouro(tom: Tom, x: number, y: number, giro: number, pernas: number) {
  const p = Math.sin(pernas) * 3;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(0)})"><path d="M-12-8l-10-${6 + p}M-13 2h-${11 - p}M-11 11l-9 ${7 + p}M12-8l10-${6 - p}M13 2h${11 + p}M11 11l9 ${7 - p}" stroke="#14182b" stroke-width="3" fill="none"/>
    <ellipse rx="15" ry="19" fill="${TONS[tom]}" stroke="#14182b" stroke-width="1.8"/><circle cy="-21" r="8" fill="${TONS[tom]}" stroke="#14182b" stroke-width="1.8"/><path d="M0-15v32" stroke="#14182b" stroke-width="1.5"/></g>`;
}

export function ave(x: number, y: number, t: number) {
  const asa = Math.sin(t * 12) * 22;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-6 0q-30 ${-asa - 12} -54 ${-asa}q24 26 54 18zM6 0q30 ${-asa - 12} 54 ${-asa}q-24 26 -54 18z" fill="#1c7ed6" stroke="#14182b" stroke-width="2.5"/><ellipse cy="10" rx="16" ry="26" fill="#339af0" stroke="#14182b" stroke-width="2.5"/><circle cy="-20" r="14" fill="#339af0" stroke="#14182b" stroke-width="2.5"/><path d="M-6-30l6-16 6 16z" fill="#ffa94d" stroke="#14182b" stroke-width="2"/><circle cx="-5" cy="-22" r="3"/><circle cx="5" cy="-22" r="3"/></g>`;
}

export function historico(lista: Geracao[], ate: number) {
  const x0 = 190;
  const l = 620 / 31;
  const barras = lista.slice(0, ate + 1).map((g, i) => {
    let y = 575;
    return contar(g.pop).map((n, t) => {
      const a = n * 3;
      y -= a;
      return `<rect x="${x0 + i * l}" y="${y}" width="${l - 2}" height="${a}" fill="${TONS[t]}" stroke="#14182b" stroke-width=".5"/>`;
    }).join('') + (g.ambiente === 'escuro' ? `<rect x="${x0 + i * l}" y="578" width="${l - 2}" height="7" fill="#14182b"/>` : '');
  }).join('');
  return `<rect x="${x0 - 14}" y="420" width="648" height="172" rx="10" fill="#fff" opacity=".96"/>${barras}${txt('tons da população a cada geração', 500, 443, 'style="font-size:17px"')}`;
}

/** Cena automática: a ave apanha os escolhidos durante a geração. */
export function geracao(g: Geracao, n: number, fracao: number, t: number, alto: number) {
  const k = Math.min(g.comidos.length, Math.floor(fracao * (g.comidos.length + 1)));
  const fora = new Set(g.comidos.slice(0, k));
  const bichos = g.pop.map((tom, i) => {
    if (fora.has(i)) return '';
    const p = lugar(i, n, alto);
    return besouro(tom, p.x + Math.sin(t * 1.5 + i) * 6, p.y + Math.cos(t * 1.2 + i * 2) * 4, Math.sin(t + i * 3) * 25 + (i % 7) * 14 - 40, t * 9 + i);
  }).join('');
  if (fracao <= 0 || k >= g.comidos.length) return bichos;
  const de = k ? lugar(g.comidos[k - 1], n, alto) : { x: 100, y: 0 };
  const para = lugar(g.comidos[k], n, alto);
  const f = (fracao * (g.comidos.length + 1)) % 1;
  return bichos + ave(de.x + (para.x - de.x) * f, de.y + (para.y - de.y) * f, t);
}

/* ---------- Lamarck e Darwin ---------- */
function girafa(x: number, pescoco: number, opaca = 1) {
  const base = 420;
  const topo = base - 100 - pescoco;
  return `<g opacity="${opaca}"><path d="M${x - 30} ${base}v-50M${x - 10} ${base}v-50M${x + 16} ${base}v-50M${x + 34} ${base}v-50" stroke="#c98a2d" stroke-width="9"/><ellipse cx="${x}" cy="${base - 65}" rx="46" ry="28" fill="#f2b84b" stroke="#14182b" stroke-width="2.5"/>
    <path d="M${x + 24} ${base - 76}L${x + 40} ${topo}h18L${x + 45} ${base - 62}z" fill="#f2b84b" stroke="#14182b" stroke-width="2.5"/><ellipse cx="${x + 58}" cy="${topo - 4}" rx="21" ry="12" fill="#f2b84b" stroke="#14182b" stroke-width="2.5"/><circle cx="${x + 60}" cy="${topo - 8}" r="2.5"/><path d="M${x + 46} ${topo - 14}v-10M${x + 54} ${topo - 15}v-10" stroke="#14182b" stroke-width="3"/>
    ${[[-20, -70], [4, -55], [22, -72], [-2, -80]].map(([a, b]) => `<circle cx="${x + a}" cy="${base + b}" r="7" fill="#a5651e"/>`).join('')}</g>`;
}
const arvore = (x: number) => `<path d="M${x - 9} 420V190h18v230z" fill="#8d5524"/>${[[0, 150], [-38, 175], [38, 178], [0, 195]].map(([a, y]) => `<circle cx="${x + a}" cy="${y}" r="42" fill="#37b24d"/>`).join('')}`;

export function girafas(autor: 'lamarck' | 'darwin', etapa: number, t: number) {
  const estica = Math.sin(t * 2) * 5;
  let animais = '';
  if (autor === 'lamarck') {
    const n = [60, 110, 115, 160][etapa];
    animais = [230, 420, 600].map((x, i) => girafa(x, n + (etapa === 1 ? estica : 0) - i * 3)).join('');
  } else {
    const grupos = [[[230, 55], [420, 130], [600, 80]], [[230, 55], [420, 130], [600, 80]], [[420, 130], [600, 80]], [[230, 130], [420, 150], [600, 110]]];
    animais = grupos[etapa].map(([x, n]) => girafa(x, n + (etapa === 1 && n > 100 ? estica : 0))).join('');
    if (etapa === 2) animais += girafa(230, 55, 0.2);
  }
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/><rect x="-2000" y="420" width="5000" height="1500" fill="#e9d8a6"/>${arvore(765)}${animais}${txt(autor === 'lamarck' ? 'Explicação de Lamarck' : 'Explicação de Darwin', 500, 55, 'style="font-size:28px"')}${txt(`etapa ${etapa + 1} de 4`, 500, 470)}`;
}
export const TEXTOS = {
  lamarck: [
    'Os antepassados das girafas teriam pescoço curto.',
    'Para alcançar as folhas, cada girafa estica o pescoço durante a vida: o uso o faz crescer.',
    'Os filhotes herdariam o pescoço mais comprido que os pais adquiriram.',
    'Depois de muitas gerações, todas teriam pescoço longo. Hoje sabemos que características adquiridas pelo uso não passam assim aos filhotes.',
  ],
  darwin: [
    'Os antepassados já eram diferentes entre si: havia pescoços mais curtos e mais longos.',
    'Falta alimento. Quem tem pescoço mais longo alcança mais folhas.',
    'Quem se alimenta melhor sobrevive mais e deixa mais filhotes; outros morrem antes.',
    'Os filhotes puxam aos pais. A cada geração, os pescoços longos ficam mais comuns. A população muda, não o indivíduo.',
  ],
};
