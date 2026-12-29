/** Laboratório de terremoto: foco, ondas P e S, sismógrafos e prédios. Distâncias em km, tempo em segundos. */
import { texto } from './mapa';

export const VP = 6;
export const VS = 3.5;
export const DURA = 55;
export type Solo = 'rocha' | 'mole';
export type Obra = 'comum' | 'reforcada';
export interface Tremor { magnitude: number; /** posição do foco no corte */ x: number; prof: number; solo: Solo; obra: Obra }

/** Relações de Wells e Coppersmith (1994), arredondadas: tamanho da ruptura e deslizamento. */
export const rupturaKm = (m: number) => 10 ** (-2.44 + 0.59 * m);
export const deslizeM = (m: number) => 10 ** (-4.8 + 0.69 * m);
/** Intensidade (1 a 12) pela magnitude e pela distância ao foco; solo mole balança mais. */
export const intensidade = (m: number, km: number, solo: Solo) => Math.max(1, Math.min(12, 2.6 + 1.28 * m - 1.22 * Math.log(Math.max(8, km)) + (solo === 'mole' ? 1 : 0)));
export const chegada = (km: number, v: number) => km / v;
/** Distância ao foco pelo atraso entre as ondas P e S. */
export const distanciaPeloAtraso = (s: number) => (s * VP * VS) / (VP - VS);
export type Dano = 'nenhum' | 'rachado' | 'caido';
export const dano = (i: number, obra: Obra): Dano => { const e = i - (obra === 'reforcada' ? 2 : 0); return e >= 8.3 ? 'caido' : e >= 6.8 ? 'rachado' : 'nenhum'; };
export const EFEITOS = ['', 'ninguém sente', 'quase ninguém sente', 'poucos sentem', 'janelas vibram', 'todos sentem, objetos caem', 'todos se assustam, dano leve', 'rachaduras em prédios fracos', 'prédios comuns muito danificados', 'desabamentos', 'destruição grande', 'destruição quase total', 'destruição total'];

/* ---------- Desenho: 4 unidades = 1 km ---------- */
export const KM = 4;
export const T = { x0: 138, x1: 800, y0: 296, y1: 562, dx: 66, dy: -58 };
export const ESTACOES = [{ nome: 'A', x: 190, cor: '#1c7ed6' }, { nome: 'B', x: 470, cor: '#2b8a3e' }, { nome: 'C', x: 752, cor: '#ae3ec9' }];
export const distancia = (t: Tremor, x: number) => Math.hypot((x - t.x) / KM, t.prof);
const f1 = (v: number) => v.toFixed(1);

/** Quanto o chão balança num lugar, de −1 a 1, já com a chegada das ondas. */
export function balanco(t: Tremor, x: number, s: number) {
  const km = distancia(t, x);
  const [tp, ts] = [chegada(km, VP), chegada(km, VS)];
  const forca = Math.max(0, intensidade(t.magnitude, km, t.solo) - 2) / 9;
  const dura = 3 + t.magnitude * 0.9;
  const env = (quando: number, d: number) => (s < quando ? 0 : Math.min(1, (s - quando) * 1.6) * Math.exp(-Math.max(0, s - quando - d * 0.4) / d));
  const p = 0.22 * env(tp, dura * 0.7) * Math.sin(s * 9.2 + x);
  const v = env(ts, dura) * (0.7 * Math.sin(s * 5.1 + x * 0.3) + 0.3 * Math.sin(s * 8.3));
  return { p: p * forca + 0, s: v * forca + 0, forca, tp, ts };
}

interface Predio { x: number; k: number; larg: number; alto: number; cor: string; tipo?: 'escola' | 'casa' | 'torre' }
const CIDADE: Predio[] = [
  { x: 176, k: 0.75, larg: 40, alto: 66, cor: '#f4a259' }, { x: 300, k: 0.8, larg: 34, alto: 92, cor: '#8cb4d9' }, { x: 430, k: 0.78, larg: 46, alto: 58, cor: '#e07a5f' }, { x: 552, k: 0.8, larg: 34, alto: 104, cor: '#b5a7d6' }, { x: 676, k: 0.76, larg: 40, alto: 74, cor: '#81b29a' },
  { x: 236, k: 0.32, larg: 42, alto: 34, cor: '#fff3e0', tipo: 'casa' }, { x: 348, k: 0.28, larg: 62, alto: 42, cor: '#ffe08a', tipo: 'escola' }, { x: 486, k: 0.3, larg: 40, alto: 34, cor: '#fff3e0', tipo: 'casa' }, { x: 600, k: 0.3, larg: 42, alto: 34, cor: '#e8f0fb', tipo: 'casa' }, { x: 712, k: 0.28, larg: 40, alto: 78, cor: '#f2cc8f' },
];

function predio(p: Predio, t: Tremor, s: number) {
  const b = balanco(t, p.x, s);
  const x = p.x + T.dx * p.k;
  const y = T.y0 + T.dy * p.k + b.p * 34;
  const passou = s > b.ts + 2.5;
  const estado = passou ? dano(intensidade(t.magnitude, distancia(t, p.x), t.solo), t.obra) : 'nenhum';
  const queda = estado === 'caido' ? Math.min(1, (s - b.ts - 2.5) / 1.6) : 0;
  const janelas: string[] = [];
  const andares = Math.floor((p.alto - 12) / 17);
  for (let i = 0; i < andares; i++) for (let j = 0; j < Math.floor(p.larg / 14); j++) janelas.push(`<rect x="${f1(-p.larg / 2 + 5 + j * 14)}" y="${-p.alto + 8 + i * 17}" width="8" height="10" fill="${estado === 'nenhum' ? '#cfe8ff' : '#5b6675'}" stroke="#14182b" stroke-width="1"/>`);
  const reforco = t.obra === 'reforcada' && p.tipo !== 'casa' ? `<path d="M${-p.larg / 2} 0L${p.larg / 2} ${-p.alto}M${p.larg / 2} 0L${-p.larg / 2} ${-p.alto}" stroke="#1b3fae" stroke-width="3" opacity=".75"/><rect x="${-p.larg / 2 - 3}" y="-5" width="${p.larg + 6}" height="7" fill="#1b3fae"/>` : '';
  const rachas = estado === 'rachado' ? `<path d="M${-p.larg * 0.2} ${-p.alto}l7 14-9 12 10 13M${p.larg * 0.25} -4l-6-14 8-10" fill="none" stroke="#7a0b0b" stroke-width="3"/>` : '';
  const telhado = p.tipo === 'casa' ? `<path d="M${-p.larg / 2 - 6} ${-p.alto}L0 ${-p.alto - 20}L${p.larg / 2 + 6} ${-p.alto}z" fill="#c2553a" stroke="#14182b" stroke-width="2"/>` : p.tipo === 'escola' ? `<rect x="-16" y="${-p.alto - 13}" width="32" height="14" fill="#1b3fae" stroke="#14182b" stroke-width="1.500"/><path d="M0 ${-p.alto - 13}v-16h15l-4 5 4 5H0" fill="#2b8a3e" stroke="#14182b" stroke-width="1.500"/>` : `<rect x="${-p.larg / 2 - 3}" y="${-p.alto - 5}" width="${p.larg + 6}" height="6" fill="#495057"/>`;
  const inclina = queda ? 0 : b.s * 13 + (estado === 'rachado' ? 2.5 : 0);
  if (queda >= 1) return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M${-p.larg * 0.8} 2l8-14 12 4 6-13 14 8 10-9 8 13 12-5 8 16z" fill="${p.cor}" stroke="#14182b" stroke-width="2"/><path d="M-14-6l20-8M2-2l18-5" stroke="#495057" stroke-width="4"/></g>`;
  return `<g transform="translate(${f1(x)} ${f1(y)})">${queda ? [0, 1, 2, 3].map((i) => `<circle cx="${(i - 1.5) * p.larg * 0.5}" cy="${f1(-6 - queda * 10)}" r="${f1(10 + queda * 14)}" fill="#c9b79c" opacity="${f1(0.9 - queda * 0.4)}"/>`).join('') : ''}<g transform="skewX(${f1(-inclina)}) scale(1 ${f1(1 - queda * 0.85)})"><path d="M${p.larg / 2} 0V${-p.alto}l9-8V-8z" fill="#14182b" opacity=".45"/><rect x="${-p.larg / 2}" y="${-p.alto}" width="${p.larg}" height="${p.alto}" fill="${p.cor}" stroke="#14182b" stroke-width="2"/>${janelas.join('')}${reforco}${rachas}${telhado}</g></g>`;
}

/** Traço do sismógrafo até o instante `s`. */
function tracado(t: Tremor, x: number, s: number, x0: number, larg: number, y: number) {
  const n = 260;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const quando = (i / n) * DURA;
    if (quando > s) break;
    const b = balanco(t, x, quando);
    const v = (b.p * 1.4 + b.s) * 24 + 0.5 * Math.sin(quando * 31);
    d += `${i ? 'L' : 'M'}${f1(x0 + (i / n) * larg)} ${f1(y - v)}`;
  }
  return d;
}

export function cenaTerremoto(t: Tremor, s: number, mostrar: ReadonlySet<string>) {
  const { x0, x1, y0, y1, dx, dy } = T;
  const yf = y0 + t.prof * KM;
  const clip = `<clipPath id="tr-frente"><path d="M${x0} ${y0}H${x1}V${y1}H${x0}z"/></clipPath><clipPath id="tr-topo"><path d="M${x0} ${y0}H${x1}l${dx} ${dy}H${x0 + dx}z"/></clipPath>`;
  // A falha passa pelo foco; as camadas saem do lugar quando ela desliza.
  const incl = 0.42;
  const emX = (y: number) => t.x + (yf - y) * incl;
  const salto = Math.min(24, 3 + 5.5 * Math.log2(1 + deslizeM(t.magnitude) * 2)) * Math.min(1, s / 1.2);
  const camadas = [[14, '#b98d5c', 18], [44, '#d9b98a', 22], [84, '#a77f55', 16], [118, '#cba67a', 14]].map(([d, cor, e]) => {
    const [a, b] = [y0 + (d as number), y0 + (d as number) + salto];
    return `<path d="M${x0} ${a}H${f1(emX(a))}" stroke="${cor}" stroke-width="${e}"/><path d="M${f1(emX(b) + 1)} ${f1(b)}H${x1}" stroke="${cor}" stroke-width="${e}"/>`;
  }).join('');
  const base = Math.min(y1, yf + 70);
  const [rp, rs] = [VP * KM * s, VS * KM * s];
  const forte = 0.35 + t.magnitude / 14;
  const some = (r: number) => Math.max(0, 1 - r / 900);
  const ondas = s > 0 ? `${[0, 14, 28].map((a, i) => (rp > a ? `<circle cx="${t.x}" cy="${yf}" r="${f1(rp - a)}" fill="none" stroke="#ffe066" stroke-width="${4 - i}" stroke-dasharray="12 8" opacity="${f1(some(rp) * (1 - i * 0.28))}"/>` : '')).join('')}${[0, 12, 24, 36].map((a, i) => (rs > a ? `<circle cx="${t.x}" cy="${yf}" r="${f1(rs - a)}" fill="none" stroke="#e03131" stroke-width="${f1((8 - i * 1.6) * forte)}" opacity="${f1(some(rs) * (1 - i * 0.22))}"/>` : '')).join('')}` : '';
  // Na superfície, a frente é um círculo em torno do epicentro (visto inclinado).
  const naSuperficie = (r: number) => { const d = t.prof * KM; return r > d ? Math.sqrt(r * r - d * d) : 0; };
  const ex = t.x + dx * 0.5;
  const ey = y0 + dy * 0.5;
  const anel = (r: number, cor: string, l: number) => (r ? `<ellipse cx="${ex}" cy="${ey}" rx="${f1(r)}" ry="${f1(r * 0.4)}" fill="none" stroke="${cor}" stroke-width="${l}" opacity="${f1(some(r))}"/>` : '');
  const chao = t.solo === 'mole' ? ['#c9c08a', '#b9ae74'] : ['#a9cf86', '#94bd70'];
  const chaoBalanca = balanco(t, t.x, s);
  let h = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/>${clip}
    <path d="M-300 ${y0 + dy}Q120 170 330 ${y0 + dy}T800 ${y0 + dy}T1300 ${y0 + dy}T1900 ${y0 + dy}V3000H-900V${y0 + dy}z" fill="#bcd9b0" opacity=".8"/>
    <path d="M${x0} ${y0}H${x1}l${dx} ${dy}H${x0 + dx}z" fill="${chao[0]}"/><g clip-path="url(#tr-topo)"><path d="M${x0 + dx * 0.55} ${y0 + dy * 0.55}H${x1 + dx}" stroke="#6b7280" stroke-width="13"/><path d="M${x0 + dx * 0.55} ${y0 + dy * 0.55}H${x1 + dx}" stroke="#ffe066" stroke-width="2" stroke-dasharray="14 12"/>${anel(naSuperficie(rp), '#fff3a3', 4)}${anel(naSuperficie(rs), '#e03131', 7)}${anel(naSuperficie(rs - 16), '#e03131', 4)}</g>
    <path d="M${x1} ${y0}l${dx} ${dy}V${y1 + dy}L${x1} ${y1}z" fill="#8b6844"/><path d="M${x1} ${y0 + 140}l${dx} ${dy}V${y1 + dy}L${x1} ${y1}z" fill="#a8481a"/>
    <g clip-path="url(#tr-frente)"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#cda778"/>${camadas}<rect x="${x0}" y="${y0 + 140}" width="${x1 - x0}" height="200" fill="url(#t-manto)"/>
    <path d="M${f1(emX(y0))} ${y0}L${f1(emX(base))} ${base}" stroke="#14182b" stroke-width="5" stroke-dasharray="${t.prof > 36 ? '9 7' : ''}"/>${s > 0 ? `<path d="M${f1(emX(Math.max(y0, yf - 46)))} ${Math.max(y0, yf - 46)}L${f1(emX(yf + 40))} ${yf + 40}" stroke="#ffd43b" stroke-width="${f1(6 + 6 * Math.max(0, 1 - s / 4))}"/>` : ''}${ondas}
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="7" fill="${chao[1]}"/></g>
    <path d="M${x0} ${y0}V${y1}H${x1}V${y0}H${x0}l${dx} ${dy}H${x1 + dx}V${y1 + dy}L${x1} ${y1}M${x1} ${y0}l${dx} ${dy}" fill="none" stroke="#14182b" stroke-width="2.500" stroke-linejoin="round"/>`;
  if (mostrar.has('setas')) h += `<g fill="#fff" stroke="#14182b" stroke-width="2.500"><path transform="translate(${f1(emX(yf + 40) - 32)} ${yf + 38}) rotate(-67)" d="M-20-6H6v-9L26 0 6 15V6h-26z"/><path transform="translate(${f1(emX(yf - 24) + 38)} ${yf - 20}) rotate(113)" d="M-20-6H6v-9L26 0 6 15V6h-26z"/></g>`;
  h += [...CIDADE].sort((a, b) => b.k - a.k).map((p) => predio(p, t, s)).join('');
  // Epicentro e profundidade.
  h += `<path d="M${t.x} ${yf}V${y0}" stroke="#fff" stroke-width="3" stroke-dasharray="5 6"/><path d="M${t.x - 9} ${y0 - 9}l18 18m0-18l-18 18" stroke="#c92a2a" stroke-width="5"/>`;
  if (mostrar.has('nomes')) h += texto('epicentro', t.x, y0 - 16) + texto(`foco: ${t.prof} km`, t.x + (t.x < 290 ? 92 : -92), Math.max(yf - 6, y0 + 46)) + (t.prof < 48 ? texto('crosta', x0 + 44, y0 + 130) : '') + texto('manto', x0 + 44, y1 - 12) + texto('falha', emX(base) + 44, Math.min(y1 - 10, base));
  for (const e of ESTACOES) { const b = balanco(t, e.x, s); h += `<g transform="translate(${f1(e.x + b.s * 10)} ${f1(y0 + b.p * 10)})"><path d="M-11 0L0-20 11 0z" fill="${e.cor}" stroke="#fff" stroke-width="2.500"/></g>${texto(e.nome, e.x, y0 + 24)}`; }
  // Sismógrafos.
  h += `<rect x="146" y="8" width="708" height="126" rx="12" fill="#fff" fill-opacity=".95" stroke="#c5cee8" stroke-width="2"/>`;
  ESTACOES.forEach((e, i) => {
    const y = 34 + i * 38;
    const b = balanco(t, e.x, 0);
    const px = (q: number) => 186 + (q / DURA) * 650;
    h += `<path d="M186 ${y}H836" stroke="#e3e7f2" stroke-width="2"/><path d="${tracado(t, e.x, s, 186, 650, y)}" fill="none" stroke="${e.cor}" stroke-width="2.500" stroke-linejoin="round"/><text x="166" y="${y + 7}" text-anchor="middle" style="fill:${e.cor}">${e.nome}</text>`;
    if (mostrar.has('atraso') && s > b.ts) h += `<path d="M${f1(px(b.tp))} ${y - 15}v30M${f1(px(b.ts))} ${y - 15}v30" stroke="#14182b" stroke-width="2" stroke-dasharray="4 3"/><text x="${f1(px((b.tp + b.ts) / 2))}" y="${y - 6}" text-anchor="middle" class="miudo" stroke="#fff" stroke-width="4" paint-order="stroke">${(b.ts - b.tp).toFixed(1).replace('.', ',')} s</text>`;
  });
  if (mostrar.has('nomes')) h += `<g transform="translate(150 ${y1 + 22})"><path d="M0-6h30" stroke="#d9a400" stroke-width="5" stroke-dasharray="9 5"/><text x="38" y="0" class="miudo">onda P: chega antes, balança pouco</text><path d="M372-6h30" stroke="#e03131" stroke-width="6"/><text x="410" y="0" class="miudo">onda S: mais lenta e mais forte</text></g>`;
  // O quadro inteiro treme um pouco quando a onda S passa pelo epicentro.
  const treme = chaoBalanca.s * 7;
  return `<g transform="translate(${f1(treme)} ${f1(chaoBalanca.p * 10)})">${h}</g>`;
}
