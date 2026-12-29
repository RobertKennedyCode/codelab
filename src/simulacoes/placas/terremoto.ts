/** Laboratório de terremoto: foco, ondas P e S, sismógrafos e prédios. Distâncias em km, tempo em segundos. */
import { texto } from './mapa';

export const VP = 6;
export const VS = 3.5;
export const DURA = 55;
/** Antes do tremor, as placas se empurram por anos: tempo do relógio reservado para isso. */
export const EMPURRA = 26;
/** Separa o relógio em aperto das placas (0 a 1) e segundos depois do terremoto. */
export const fases = (tempo: number) => ({ aperto: Math.min(1, tempo / EMPURRA), s: Math.max(0, tempo - EMPURRA) });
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

function predio(p: Predio, t: Tremor, s: number, sobe: number, anda: number) {
  const b = balanco(t, p.x, s);
  const x = p.x + T.dx * p.k + anda;
  const y = T.y0 + T.dy * p.k + b.p * 34 + sobe;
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

const ESQ = ['#d9a066', '#c78d54', '#e0b27c', '#b97f49', '#cf9a63'];
const DIR = ['#a9ad8a', '#93997a', '#b7bb9c', '#858c6d', '#9fa582'];
const ESPESSURA = 28;

export function cenaTerremoto(t: Tremor, tempo: number, mostrar: ReadonlySet<string>) {
  const { aperto, s } = fases(tempo);
  const antes = tempo < EMPURRA;
  const { x0, x1, y0, y1, dx, dy } = T;
  const yf = y0 + t.prof * KM;
  const CROSTA = y0 + 140;
  const clip = `<clipPath id="tr-ondas"><path d="M${x0} ${y0 - 4}H${x1}V${y1}H${x0}z"/></clipPath><clipPath id="tr-frente"><path d="M${x0} 120H${x1}V${y1}H${x0}z"/></clipPath>`;
  /* As placas se chocam numa falha inclinada: a da esquerda acaba subindo sobre a da direita. */
  const incl = 0.6;
  const emX = (y: number) => t.x + (yf - y) * incl;
  const solta = antes ? 0 : Math.min(1, s / 1.4);
  const carga = aperto * (1 - solta);
  const salto = Math.min(30, 3 + 6.5 * Math.log2(1 + deslizeM(t.magnitude) * 2)) * solta;
  const alcance = (rupturaKm(t.magnitude) * KM) / 2;
  /** Quanto um pedaço de rocha saiu do lugar: apertado antes, solto e deslizado depois. */
  const move = (x: number, y: number): [number, number] => {
    const d = x - emX(y);
    const lado = d < 0 ? -1 : 1;
    const a = Math.abs(d);
    const w = Math.exp(-Math.max(0, Math.abs(y - yf) - alcance) / 45) * Math.exp(-a / 300) * salto * (lado < 0 ? 1 : 0.4);
    // A rocha continua mais curta depois do tremor; só a dobra da borda se desfaz.
    return [-lado * 46 * aperto * (1 - 0.35 * solta) * (1 - Math.exp(-a / 150)) - lado * w * 0.51, -(lado < 0 ? 38 : 20) * carga * Math.exp(-((a / 125) ** 2)) + lado * w * 0.86];
  };
  const pt = (x: number, y: number) => { const [a, b] = move(x, y); return `${f1(x + a)} ${f1(y + b)}`; };
  const linha = (y: number, lado: -1 | 1) => {
    const f = emX(y);
    const n = 26;
    return Array.from({ length: n + 1 }, (_, i) => (lado < 0 ? x0 - 70 + ((f - 0.01 - x0 + 70) * i) / n : f + 0.01 + ((x1 + 70 - f) * i) / n)).map((x) => pt(x, y));
  };
  // Cada placa tem a sua cor; as camadas dobram enquanto são apertadas.
  let rochas = '';
  for (const lado of [-1, 1] as const) for (let c = 0; c < 5; c++) {
    const [a, b] = [y0 + c * ESPESSURA, y0 + (c + 1) * ESPESSURA];
    rochas += `<path d="M${linha(a, lado).join('L')}L${linha(b, lado).reverse().join('L')}z" fill="${(lado < 0 ? ESQ : DIR)[c]}" stroke="#5d4a33" stroke-width="1"/>`;
  }
  // Marcas verticais: ficam mais juntas perto da falha quando a rocha é espremida.
  for (let x = x0 - 62; x < x1 + 70; x += 38) {
    let d = '';
    let ladoAntes = 0;
    for (let y = y0 + 4; y <= CROSTA - 4; y += 12) { const l = Math.sign(x - emX(y)); d += `${d && l === ladoAntes ? 'L' : 'M'}${pt(x, y)}`; ladoAntes = l; }
    rochas += `<path d="${d}" fill="none" stroke="#5d4a33" stroke-width="1.600" opacity=".55"/>`;
  }
  const topoEsq = linha(y0, -1);
  const topoDir = linha(y0, 1);
  const topo = [...topoEsq, ...topoDir];
  const mais = (p: string) => { const [a, b] = p.split(' ').map(Number); return `${f1(a + dx)} ${f1(b + dy)}`; };
  const base = Math.min(y1, yf + 80);
  const [rp, rs] = [VP * KM * s, VS * KM * s];
  const forte = 0.35 + t.magnitude / 14;
  const some = (r: number) => Math.max(0, 1 - r / 900);
  const ondas = s > 0 ? `${[0, 14, 28].map((a, i) => (rp > a ? `<circle cx="${t.x}" cy="${yf}" r="${f1(rp - a)}" fill="none" stroke="#ffe066" stroke-width="${4 - i}" stroke-dasharray="12 8" opacity="${f1(some(rp) * (1 - i * 0.28))}"/>` : '')).join('')}${[0, 12, 24, 36].map((a, i) => (rs > a ? `<circle cx="${t.x}" cy="${yf}" r="${f1(rs - a)}" fill="none" stroke="#e03131" stroke-width="${f1((8 - i * 1.6) * forte)}" opacity="${f1(some(rs) * (1 - i * 0.22))}"/>` : '')).join('')}` : '';
  // Na superfície, a frente é um círculo em torno do epicentro (visto inclinado).
  const naSuperficie = (r: number) => { const d = t.prof * KM; return r > d ? Math.sqrt(r * r - d * d) : 0; };
  const anel = (r: number, cor: string, l: number) => (r ? `<ellipse cx="${t.x + dx * 0.5}" cy="${y0 + dy * 0.5}" rx="${f1(r)}" ry="${f1(r * 0.4)}" fill="none" stroke="${cor}" stroke-width="${l}" opacity="${f1(some(r))}"/>` : '');
  const chao = t.solo === 'mole' ? '#c9c08a' : '#a9cf86';
  const chaoBalanca = balanco(t, t.x, s);
  const [be, bd] = [topoEsq[topoEsq.length - 1], topoDir[0]];
  const forma = `M${topo.join('L')}L${[...topo].reverse().map(mais).join('L')}z`;
  const estrada = topo.map((p) => { const [a, b] = p.split(' ').map(Number); return `${f1(a + dx * 0.55)} ${f1(b + dy * 0.55)}`; }).join('L');
  const corte = (a: number, b: number) => { const ys = Array.from({ length: 13 }, (_, i) => a + ((b - a) * i) / 12); return `M${ys.map((y) => { const [mx, my] = move(emX(y) + 0.01, y); return `${f1(emX(y) + mx)} ${f1(y + my)}`; }).join('L')}`; };
  let h = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/>${clip}<clipPath id="tr-topo"><path d="${forma}"/></clipPath><clipPath id="tr-bloco"><path d="M${x0} 100H${x1}V${y0 + 30}H${x0}zM${x0} ${y0 + 30}V60H${x1 + dx}V${y0 + 30 + dy}L${x1} ${y0 + 30}z"/></clipPath>
    <path d="M-300 ${y0 + dy}Q120 170 330 ${y0 + dy}T800 ${y0 + dy}T1300 ${y0 + dy}T1900 ${y0 + dy}V3000H-900V${y0 + dy}z" fill="#bcd9b0" opacity=".8"/>
    <g clip-path="url(#tr-bloco)"><path d="${forma}" fill="${chao}" stroke="#5f7f45" stroke-width="1.500"/><path d="M${be}L${bd}L${mais(bd)}L${mais(be)}z" fill="#7a5a38"/><g clip-path="url(#tr-topo)"><path d="M${estrada}" stroke="#6b7280" stroke-width="13" fill="none"/><path d="M${estrada}" stroke="#ffe066" stroke-width="2" stroke-dasharray="14 12" fill="none"/>${anel(naSuperficie(rp), '#fff3a3', 4)}${anel(naSuperficie(rs), '#e03131', 7)}${anel(naSuperficie(rs - 16), '#e03131', 4)}</g></g>
    <path d="M${x1} ${y0}l${dx} ${dy}V${y1 + dy}L${x1} ${y1}z" fill="#7d8468"/><path d="M${x1} ${CROSTA}l${dx} ${dy}V${y1 + dy}L${x1} ${y1}z" fill="#a8481a"/>
    <g clip-path="url(#tr-frente)"><rect x="${x0}" y="${y0 + 60}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#t-manto)"/><path d="${corte(y0 + 6, CROSTA - 16)}" fill="none" stroke="#6f5233" stroke-width="30"/>${rochas}`;
  // A falha: vermelha onde está travada e apertada; amarela quando rasga.
  h += `<path d="${corte(y0, base)}" fill="none" stroke="#14182b" stroke-width="5"/>`;
  const meioRasgo = Math.max(26, Math.min(alcance, 130));
  if (antes) h += `<path d="${corte(Math.max(y0, yf - meioRasgo), Math.min(y1, yf + meioRasgo * 0.7))}" fill="none" stroke="#e03131" stroke-width="${f1(4 + 8 * aperto)}" stroke-linecap="round" opacity="${f1(0.25 + 0.75 * aperto)}"/>`;
  else if (s < 7) h += `<path d="${corte(Math.max(y0, yf - meioRasgo * solta), Math.min(y1, yf + meioRasgo * 0.7 * solta))}" fill="none" stroke="#ffd43b" stroke-width="${f1(6 + 8 * Math.max(0, 1 - s / 5))}" stroke-linecap="round"/>`;
  h += `</g><g clip-path="url(#tr-ondas)">${ondas}</g>
    <path d="M${x0} ${y0}V${y1}H${x1}V${y0}M${x1} ${y1}L${x1 + dx} ${y1 + dy}V${y0 + dy}" fill="none" stroke="#14182b" stroke-width="2.500" stroke-linejoin="round"/>`;
  h += [...CIDADE].sort((a, b) => b.k - a.k).map((p) => { const [a, b] = move(p.x, y0); return predio(p, t, s, b, a); }).join('');
  // Setas do empurrão: as duas placas uma contra a outra.
  const vai = antes ? 26 * aperto + 5 * Math.sin(tempo * 1.6) : 26;
  const grande = (x: number, l: number) => `<path transform="translate(${f1(x)} ${y0 + 96}) scale(${l} 1)" d="M-44-13H10v-16L50 0 10 29V13h-54z" fill="${antes ? '#fff' : '#c9cfd8'}" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/>`;
  h += grande(x0 + 58 + vai * 0.6, 1) + grande(x1 - 58 - vai * 0.6, -1);
  if (!antes && mostrar.has('setas')) h += `<g fill="#ffe066" stroke="#14182b" stroke-width="2.500"><path transform="translate(${f1(emX(yf + 26) - 44)} ${yf + 26}) rotate(-59)" d="M-20-6H6v-9L26 0 6 15V6h-26z"/><path transform="translate(${f1(emX(yf - 26) + 44)} ${yf - 26}) rotate(121)" d="M-20-6H6v-9L26 0 6 15V6h-26z"/></g>`;
  // Epicentro e profundidade.
  const sobeEpi = move(t.x, y0)[1];
  if (!antes) h += `<path d="M${t.x} ${yf}V${f1(y0 + sobeEpi)}" stroke="#fff" stroke-width="3" stroke-dasharray="5 6"/><path d="M${t.x - 9} ${f1(y0 + sobeEpi - 9)}l18 18m0-18l-18 18" stroke="#c92a2a" stroke-width="5"/>`;
  if (mostrar.has('nomes')) h += (antes ? '' : texto('epicentro', t.x, y0 + sobeEpi - 16)) + texto(`foco: ${t.prof} km`, t.x + (t.x < 290 ? 92 : -92), Math.max(yf - 6, y0 + 40)) + texto('uma placa', x0 + 70, y0 + 137) + texto('outra placa', x1 - 74, y0 + 137) + texto('manto', x0 + 44, y1 - 12) + (t.prof > 34 ? texto('falha', emX(yf - 84) + 50, yf - 78) : texto('falha', emX(base) + 48, Math.min(y1 - 10, base)));
  for (const e of ESTACOES) { const b = balanco(t, e.x, s); const [a, c] = move(e.x, y0); h += `<g transform="translate(${f1(e.x + a + b.s * 10)} ${f1(y0 + c + b.p * 10)})"><path d="M-11 0L0-20 11 0z" fill="${e.cor}" stroke="#fff" stroke-width="2.500"/></g>${texto(e.nome, e.x + a, y0 + c + 24)}`; }
  if (antes) {
    // Medidor de tensão: a rocha aguenta até um limite.
    const cor = aperto < 0.5 ? '#37b24d' : aperto < 0.8 ? '#f59f00' : '#e03131';
    h += `<rect x="196" y="14" width="608" height="96" rx="14" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="216" y="44">${aperto < 0.04 ? 'duas placas frente a frente' : aperto < 0.75 ? 'as placas se chocam e se empurram' : 'a rocha não aguenta mais!'}</text><text x="784" y="44" text-anchor="end" class="miudo">${Math.round(aperto * 150)} anos</text><rect x="216" y="62" width="568" height="28" rx="14" fill="#e9ecf5"/><rect x="216" y="62" width="${f1(Math.max(10, 568 * aperto))}" height="28" rx="14" fill="${cor}"/><text x="500" y="83" text-anchor="middle" class="miudo" stroke="#fff" stroke-width="4" paint-order="stroke">tensão na rocha</text>`;
  } else {
    h += `<rect x="146" y="8" width="708" height="126" rx="12" fill="#fff" fill-opacity=".95" stroke="#c5cee8" stroke-width="2"/>`;
    ESTACOES.forEach((e, i) => {
      const y = 34 + i * 38;
      const b = balanco(t, e.x, 0);
      const px = (q: number) => 186 + (q / DURA) * 650;
      h += `<path d="M186 ${y}H836" stroke="#e3e7f2" stroke-width="2"/><path d="${tracado(t, e.x, s, 186, 650, y)}" fill="none" stroke="${e.cor}" stroke-width="2.500" stroke-linejoin="round"/><text x="166" y="${y + 7}" text-anchor="middle" style="fill:${e.cor}">${e.nome}</text>`;
      if (mostrar.has('atraso') && s > b.ts) h += `<path d="M${f1(px(b.tp))} ${y - 15}v30M${f1(px(b.ts))} ${y - 15}v30" stroke="#14182b" stroke-width="2" stroke-dasharray="4 3"/><text x="${f1(px((b.tp + b.ts) / 2))}" y="${y - 6}" text-anchor="middle" class="miudo" stroke="#fff" stroke-width="4" paint-order="stroke">${(b.ts - b.tp).toFixed(1).replace('.', ',')} s</text>`;
    });
    if (mostrar.has('nomes')) h += `<g transform="translate(150 ${y1 + 22})"><path d="M0-6h30" stroke="#d9a400" stroke-width="5" stroke-dasharray="9 5"/><text x="38" y="0" class="miudo">onda P: chega antes, balança pouco</text><path d="M372-6h30" stroke="#e03131" stroke-width="6"/><text x="410" y="0" class="miudo">onda S: mais lenta e mais forte</text></g>`;
  }
  // No instante em que a falha se solta, a tela inteira treme.
  const treme = antes ? 0 : chaoBalanca.s * 7 + 9 * Math.max(0, 1 - s / 1.6) * Math.sin(s * 38);
  return `<g transform="translate(${f1(treme)} ${f1(chaoBalanca.p * 10)})">${h}</g>`;
}
