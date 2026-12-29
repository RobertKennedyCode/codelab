/**
 * Cortes da crosta em bloco 3D: o relevo é uma pilha de fatias desenhadas de trás para a frente.
 * Coordenadas 1000 × 600; o nível do mar fica em y = 240. 1 unidade = 10 km na horizontal; a altura é exagerada.
 */
import { deslocamento, deslocamentoKm, falha, idadeDaCrosta, KM_POR_UNIDADE, profundidadeKm, relevo, temArco, type Limite } from './calculos';
import { texto } from './mapa';

export interface OpcoesCorte { tempo: number; velocidade: number; mostrar: ReadonlySet<string> }
const MAR = 240;
const X0 = 138;
const X1 = 786;
const FUNDO = 562;
const FATIAS = 11;
const [OX, OY] = [7, -7];
const f = (v: number) => v.toFixed(1);
const entre01 = (v: number) => Math.min(1, Math.max(0, v));
const suave = (v: number) => { const t = entre01(v); return t * t * (3 - 2 * t); };
const nome = (t: string, x: number, y: number) => texto(t, x, y);

export const DEFS = `<linearGradient id="t-ceu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="260"><stop offset="0" stop-color="#7cc0ec"/><stop offset="1" stop-color="#eef8ff"/></linearGradient>
  <linearGradient id="t-manto" gradientUnits="userSpaceOnUse" x1="0" y1="290" x2="0" y2="${FUNDO}"><stop offset="0" stop-color="#f3a24a"/><stop offset=".5" stop-color="#e06a1f"/><stop offset="1" stop-color="#a8320e"/></linearGradient>
  <linearGradient id="t-relevo" gradientUnits="userSpaceOnUse" x1="0" y1="${MAR - 150}" x2="0" y2="${MAR + 90}"><stop offset="0" stop-color="#fff"/><stop offset=".12" stop-color="#f4f7fa"/><stop offset=".2" stop-color="#a39a90"/><stop offset=".38" stop-color="#8f7a5a"/><stop offset=".52" stop-color="#7fae57"/><stop offset=".615" stop-color="#8ec063"/><stop offset=".625" stop-color="#e8d8a0"/><stop offset=".66" stop-color="#8a97a3"/><stop offset="1" stop-color="#4b5563"/></linearGradient>
  <radialGradient id="t-magma"><stop offset="0" stop-color="#fff3a3"/><stop offset=".5" stop-color="#ffa94d"/><stop offset="1" stop-color="#ff6b00" stop-opacity="0"/></radialGradient>
  <clipPath id="t-frente"><path d="M${X0} -100H${X1}V${FUNDO}H${X0}z"/></clipPath>`;

const ceu = (t: number) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/>${[[210, 60, 1], [560, 44, 0.8], [800, 84, 0.7]].map(([x, y, e], i) => `<g fill="#fff" opacity=".9" transform="translate(${f(x + 24 * Math.sin(t * 0.12 + i * 2))} ${y}) scale(${e})"><circle r="20"/><circle cx="26" cy="-9" r="25"/><circle cx="54" r="19"/><rect x="-6" y="4" width="66" height="16" rx="8"/></g>`).join('')}`;

interface Bloco {
  /** Altura do terreno (positiva acima do mar) em x, na fatia k (0 = frente). */
  altura: (x: number, k: number) => number;
  /** Fundo da crosta e da litosfera, em y, na face da frente. */
  crosta: (x: number) => number;
  lito: (x: number) => number;
  /** Trechos de crosta oceânica: [de, até]. */
  oceanica?: Array<[number, number]>;
  /** Desenho extra em cada fatia, por cima do terreno (faixas de idade). */
  porFatia?: (k: number) => string;
  /** Quanto o mar esconde o fundo (0 a 1). */
  mar?: number;
  /** Peças dentro do manto, atrás das placas da frente. */
  noManto?: string;
  /** Placa que mergulha: desenhada por cima da face da frente. */
  mergulho?: string;
}
const XS = Array.from({ length: Math.floor((X1 - X0) / 6) + 1 }, (_, i) => X0 + i * 6);

function bloco(b: Bloco) {
  let s = '';
  for (let k = FATIAS; k >= 0; k--) {
    const topo = XS.map((x) => `${x} ${f(MAR - b.altura(x, k))}`).join('L');
    s += `<g transform="translate(${k * OX} ${k * OY})"><path d="M${topo}L${X1} ${MAR + 96}H${X0}z" fill="url(#t-relevo)"/><path d="M${topo}" fill="none" stroke="#14182b" stroke-width="1" opacity=".22"/>${b.porFatia?.(k) ?? ''}`;
    // Água: uma tira do mar por fatia, para as ilhas da frente a encobrirem.
    if (k) {
      let agua = '';
      let de: number | null = null;
      for (const x of [...XS, Infinity]) {
        const molhado = x !== Infinity && b.altura(x, k) < -1;
        if (molhado && de === null) de = x;
        if (!molhado && de !== null) { const ate = x === Infinity ? X1 : x; agua += `M${de} ${MAR}H${ate}L${ate - OX} ${MAR - OY}H${de - OX}z`; de = null; }
      }
      if (agua) s += `<path d="${agua}" fill="#3f9bdc" fill-opacity="${b.mar ?? 0.72}"/>`;
    }
    s += '</g>';
  }
  // Face da frente.
  const topo = XS.map((x) => `${x} ${f(MAR - b.altura(x, 0))}`);
  const linha = (g: (x: number) => number) => XS.map((x) => `${x} ${f(g(x))}`);
  const faixa = (a: string[], c: string[], cor: string, extra = '') => `<path d="M${a.join('L')}L${[...c].reverse().join('L')}z" fill="${cor}" ${extra}/>`;
  const crosta = linha(b.crosta);
  const lito = linha(b.lito);
  s += `<path d="M${X0} ${MAR + 40}H${X1}V${FUNDO}H${X0}z" fill="url(#t-manto)"/><g clip-path="url(#t-frente)">${b.noManto ?? ''}${faixa(crosta, lito, '#8f9d6b', 'stroke="#5d6a3f" stroke-width="1.5"')}${faixa(topo, crosta, '#cda778')}`;
  for (const [i, t] of [0.35, 0.68].entries()) s += `<path d="M${XS.map((x) => { const a = MAR - b.altura(x, 0); return `${x} ${f(a + (b.crosta(x) - a) * t)}`; }).join('L')}" fill="none" stroke="${i ? '#a97f50' : '#e0c199'}" stroke-width="5"/>`;
  for (const [de, ate] of b.oceanica ?? []) {
    const dentro = XS.filter((x) => x >= de && x <= ate);
    if (dentro.length < 2) continue;
    s += faixa(dentro.map((x) => `${x} ${f(MAR - b.altura(x, 0))}`), dentro.map((x) => `${x} ${f(b.crosta(x))}`), '#4b5563');
  }
  s += `<path d="M${topo.join('L')}" fill="none" stroke="#14182b" stroke-width="2"/>${b.mergulho ?? ''}`;
  // Água vista de frente.
  const agua = XS.map((x) => `${x} ${f(Math.max(MAR, MAR - b.altura(x, 0)))}`);
  s += `<path d="M${X0} ${MAR}L${agua.join('L')}L${X1} ${MAR}z" fill="#2f8fd6" fill-opacity=".55"/></g>`;
  // Lado direito do bloco.
  const lado = (a: number, c: number, cor: string) => `<path d="M${X1} ${f(a)}L${X1 + FATIAS * OX} ${f(a + FATIAS * OY)}V${f(c + FATIAS * OY)}L${X1} ${f(c)}z" fill="${cor}"/>`;
  const cimaDir = MAR - b.altura(X1, 0);
  const marinho = b.altura(X1, 0) < -1;
  s += lado(b.lito(X1), FUNDO, '#c2561a') + lado(b.crosta(X1), b.lito(X1), '#76835a') + lado(cimaDir, b.crosta(X1), marinho ? '#3b4452' : '#b08d62') + (marinho ? lado(MAR, cimaDir, '#2a7fbe') : '');
  return `${s}<path d="M${X0} ${MAR + 30}V${FUNDO}H${X1}L${X1 + FATIAS * OX} ${FUNDO + FATIAS * OY}V${MAR - 30}M${X1} ${FUNDO}V${f(Math.min(MAR, cimaDir))}" fill="none" stroke="#14182b" stroke-width="2.500" stroke-linejoin="round"/>`;
}

/** Cone de vulcão numa posição do bloco: altura extra em (x, k). */
const cone = (x: number, k: number, xc: number, kc: number, alto: number, raio: number) => alto * Math.max(0, 1 - Math.hypot(x - xc, (k - kc) * 10) / raio) ** 1.15;
/** Rugas do terreno, sempre iguais para o mesmo lugar. */
const rugas = (x: number, k: number) => 0.5 * Math.sin(x * 0.11 + k * 1.7) + 0.3 * Math.sin(x * 0.23 - k * 2.3) + 0.2 * Math.sin(x * 0.37 + k * 0.9);

function fumaca(x: number, y: number, t: number, lava = true) {
  return `${lava ? `<circle cx="${f(x)}" cy="${f(y)}" r="12" fill="url(#t-magma)"/><path d="M${f(x - 4)} ${f(y)}q4 5 8 0l3 13q-5 4-8-3l-4 1z" fill="#ff5a1f"/>` : ''}${[0, 1, 2, 3].map((i) => { const s = (t * 0.3 + i / 4) % 1; return `<circle cx="${f(x + s * 20 + 5 * Math.sin(s * 7 + i))}" cy="${f(y - 8 - s * 70)}" r="${f(5 + s * 15)}" fill="#6c757d" opacity="${(0.75 * (1 - s)).toFixed(2)}"/>`; }).join('')}`;
}
const pluma = (d: string, t: number, larg = 11) => `<path d="${d}" fill="none" stroke="#ff8a2a" stroke-width="${larg}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe066" stroke-width="${larg / 2.6}" stroke-dasharray="12 12" stroke-dashoffset="${f(-t * 20)}" stroke-linecap="round"/>`;

/** Bandeira presa à placa: referência para medir. */
const bandeira = (x: number, y: number, letra: string) => (x < X0 || x > X1 ? '' : `<path d="M${f(x)} ${f(y)}v-54" stroke="#14182b" stroke-width="4"/><path d="M${f(x)} ${f(y - 54)}h32l-8 11 8 11h-32z" fill="#e03131" stroke="#7a0b0b"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#14182b"/><text x="${f(x + 12)}" y="${f(y - 37)}" text-anchor="middle" fill="#fff" style="font-size:16px">${letra}</text>`);
const seta = (x: number, y: number, c: number) => { const s = Math.sign(c); return `<path d="M${x} ${y - 8}h${c - s * 18}v-11l${s * 24} 19l${-s * 24} 19v-11h${s * 18 - c}z" fill="#fff" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/>`; };
const setas = (o: OpcoesCorte, ...itens: Array<[number, number, number]>) => (o.mostrar.has('setas') ? itens.map(([x, y, c]) => seta(x, y, c * (0.65 + o.velocidade / 14))).join('') : '');
const nomes = (o: OpcoesCorte, ...itens: Array<[string, number, number]>) => (o.mostrar.has('nomes') ? itens.map((i) => nome(...i)).join('') : '');

function focos(o: OpcoesCorte, pontos: Array<[number, number]>) {
  if (!o.mostrar.has('terremotos')) return '';
  return pontos.map(([x, y], i) => {
    const fase = (o.tempo * 0.5 + i * 0.37) % 1;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="#ffe066" stroke="#7a0b0b" stroke-width="3"/>${fase < 0.4 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(8 + fase * 70)}" fill="none" stroke="#fff" stroke-width="3" opacity="${(1 - fase * 2.5).toFixed(2)}"/>` : ''}`;
  }).join('');
}
/** Movimento lento do manto, em celas. `sentido` 1 = horário. */
function manto(o: OpcoesCorte, celas: Array<[x: number, sentido: number]>) {
  if (!o.mostrar.has('conveccao')) return '';
  return celas.map(([cx, s]) => {
    const [a, c, y] = [120, 48, 482];
    const setinhas = Array.from({ length: 6 }, (_, i) => { const g = (i / 6) * 2 * Math.PI + s * o.tempo * 0.12; const [x, yy] = [cx + a * Math.cos(g), y + c * Math.sin(g)]; const r = (Math.atan2(s * c * Math.cos(g), -s * a * Math.sin(g)) * 180) / Math.PI; return `<path transform="translate(${f(x)} ${f(yy)}) rotate(${f(r)})" d="M-11-9L11 0L-11 9L-5 0z" fill="#fff3bf" stroke="#7a2e0b" stroke-width="1.5"/>`; }).join('');
    return `<ellipse cx="${cx}" cy="${y}" rx="${a}" ry="${c}" fill="none" stroke="#ffe8cc" stroke-width="3" opacity=".7"/>${setinhas}`;
  }).join('');
}
const barco = (x: number, t: number) => `<g transform="translate(${f(x)} ${MAR - 12}) rotate(${f(3 * Math.sin(t * 1.3))})"><path d="M-30-6H30L21 9h-42z" fill="#e8590c" stroke="#14182b" stroke-width="2.500"/><path d="M-14-6v-13h22v13" fill="#fff" stroke="#14182b" stroke-width="2.500"/><path d="M-3-19v-11h8v11" fill="#343a40"/></g>`;

/* ---------- Dorsal ---------- */
function dorsal(o: OpcoesCorte) {
  const c = 462;
  const meia = deslocamento(o.tempo, o.velocidade) / 2;
  const idade = (x: number) => { const d = Math.abs(x - c); return d <= meia ? idadeDaCrosta(d * KM_POR_UNIDADE, o.velocidade) : o.tempo + (d - meia) * 0.35; };
  const h = (x: number, k: number) => 8 - profundidadeKm(idade(x)) * 14 - 16 * Math.max(0, 1 - Math.abs(x - c) / 14) + 3 * rugas(x, k);
  const passo = deslocamento(5, o.velocidade) / 2;
  const cores = o.mostrar.has('idade');
  const tiras: Array<[number, number, string]> = [];
  if (cores || o.mostrar.has('faixas')) for (let i = 0; i * passo < meia; i++) for (const s of [1, -1]) {
    const [a, b] = [c + s * i * passo, c + s * Math.min(meia, (i + 1) * passo)];
    tiras.push([Math.min(a, b), Math.max(a, b), cores ? ['#e03131', '#f76707', '#fab005', '#94d82d', '#20c997', '#22b8cf', '#4c6ef5', '#7048e8'][Math.min(7, i)] : i % 2 ? '#f1f3f5' : '#212529']);
  }
  const porFatia = (k: number) => tiras.map(([a, b, cor]) => `<path d="M${Array.from({ length: 7 }, (_, i) => a + ((b - a) * i) / 6).filter((x) => x >= X0 && x <= X1).map((x) => `${f(x)} ${f(MAR - h(x, k) + 4)}`).join('L') || '0 0'}" fill="none" stroke="${cor}" stroke-width="9"/>`).join('');
  const lito = (x: number) => MAR - h(x, 0) + 20 + Math.min(62, 9 * Math.sqrt(idade(x)));
  return `${bloco({ altura: h, crosta: (x) => MAR - h(x, 0) + 17, lito, oceanica: [[X0, X1]], porFatia, mar: 0.34, noManto: `${manto(o, [[290, -1], [634, 1]])}<ellipse cx="${c}" cy="365" rx="60" ry="80" fill="url(#t-magma)"/>${pluma(`M${c} 470V${f(MAR - h(c, 0) + 12)}`, o.tempo, 13)}` })}
    ${barco(250 + 30 * Math.sin(o.tempo * 0.2), o.tempo)}
    ${focos(o, [[c - 10, 300], [c + 14, 312], [c + 40, 222]])}
    ${bandeira(c - 60 - meia, MAR, 'A')}${bandeira(c + 60 + meia, MAR, 'B')}
    ${setas(o, [330, 332, -90], [596, 332, 90])}
    ${nomes(o, ['dorsal: rocha nova', c + 40, 158], ['placa', 200, 345], ['placa', 730, 345], ['manto: sólido, flui devagar', c, 545], ['magma', c + 62, 420])}
    ${cores ? nome('cada cor = 5 milhões de anos', 640, 545) : ''}`;
}

/* ---------- Rifte continental ---------- */
function rifte(o: OpcoesCorte) {
  const c = 462;
  const s = deslocamento(o.tempo, o.velocidade) / 2;
  const mar = Math.max(0, s - 32);
  const fundo = Math.max(-44, 16 - s * 1.5);
  const h = (x: number, k: number) => {
    const d = Math.abs(x - c);
    const u = suave((d - mar) / (46 + s * 0.35));
    const ombro = 30 * entre01(s / 26) * Math.exp(-(((d - mar - 70) / 46) ** 2));
    return fundo + (22 - fundo) * u + ombro * (1 + 0.4 * rugas(x, k)) + 2.5 * rugas(x, k) + (s > 10 && mar < 40 ? cone(x, k, c + mar + 92, 3, 46 * entre01((s - 10) / 14), 44) : 0);
  };
  const crosta = (x: number) => { const u = suave((Math.abs(x - c) - mar) / (70 + s * 0.4)); return MAR - h(x, 0) + 17 + (54 - Math.min(26, s)) * u + Math.min(26, s) * u; };
  const vx = c + mar + 92 + 3 * OX;
  const vy = MAR - h(c + mar + 92, 3) + 3 * OY;
  return `${bloco({ altura: h, crosta, lito: (x) => crosta(x) + 14 + 44 * suave((Math.abs(x - c) - mar * 0.6) / 130), oceanica: mar > 6 ? [[c - mar, c + mar]] : [], noManto: `${manto(o, [[290, -1], [634, 1]])}<ellipse cx="${c}" cy="${f(420 - Math.min(60, s))}" rx="${f(80 + s * 0.3)}" ry="78" fill="url(#t-magma)"/>${s > 14 ? pluma(`M${c} 470V${f(MAR - h(c, 0) + 16)}`, o.tempo) : ''}` })}
    ${s > 14 && mar < 40 ? fumaca(vx, vy, o.tempo) : ''}
    ${arvores(X0 + 30, 3, MAR - 22)}${arvores(X1 - 70, 2, MAR - 22)}
    ${focos(o, [[c - 34 - mar, 275], [c + 34 + mar, 280], [c, 296]])}
    ${bandeira(c - 190 - s, MAR - h(c - 190 - s, 0), 'A')}${bandeira(c + 210 + s, MAR - h(c + 210 + s, 0), 'B')}
    ${setas(o, [300, 330, -90], [626, 330, 90])}
    ${nomes(o, [mar > 14 ? 'mar novo' : s > 6 ? 'vale do rifte' : 'continente inteiro', c + 40, 150], ['continente', 200, 300], ['continente', 726, 300], ['manto quente sobe', c, 540])}`;
}
const arvores = (x: number, n: number, y: number) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * 24} ${y}v-9" stroke="#5c3d1e" stroke-width="4"/><circle cx="${x + i * 24}" cy="${y - 16}" r="10" fill="#2f8f43" stroke="#1f6b30"/>`).join('');

/* ---------- Placa que mergulha ---------- */
const FOSSA = 372;
/** Centro do topo da placa que afunda, a `s` unidades da fossa. */
const CAMINHO = (() => { const p: Array<[number, number, number]> = [[FOSSA, MAR + 74, 0]]; for (let i = 1; i <= 90; i++) { const a = (Math.min(1, i / 34) * 50 * Math.PI) / 180; const [x, y] = p[i - 1]; p.push([x + 5 * Math.cos(a), y + 5 * Math.sin(a), a]); } return p; })();
function placaQueDesce(comprimento: number, andou: number) {
  const n = Math.min(90, Math.max(8, Math.round(comprimento / 5)));
  const pts = CAMINHO.slice(0, n + 1);
  const lado = (d: number) => pts.map(([x, y, a]) => `${f(x - d * Math.sin(a))} ${f(y + d * Math.cos(a))}`);
  const risco = pts.map(([x, y, a]) => `${f(x - 9 * Math.sin(a))} ${f(y + 9 * Math.cos(a))}`).join('L');
  return `<path d="M${lado(0).join('L')}L${lado(62).reverse().join('L')}z" fill="#8f9d6b" stroke="#5d6a3f" stroke-width="2"/><path d="M${lado(0).join('L')}L${lado(18).reverse().join('L')}z" fill="#4b5563"/><path d="M${risco}" fill="none" stroke="#ced4da" stroke-width="4" stroke-dasharray="26 34" stroke-dashoffset="${f(-(andou % 60))}"/>`;
}
const fundoQueChega = (x: number, k: number) => -46 - 28 * Math.exp(-(((x - FOSSA) / 34) ** 2)) + 2 * rugas(x, k);

function encontro(o: OpcoesCorte, ilhas: boolean) {
  const andou = deslocamento(o.tempo, o.velocidade);
  const km = deslocamentoKm(o.tempo, o.velocidade);
  const r = relevo(km);
  const arco = temArco(km);
  const xv = 560;
  const cresce = entre01((km - 200) / 900);
  const cones: Array<[number, number, number]> = ilhas ? [[xv - 8, 2, 1], [xv + 6, 7, 0.9], [xv - 6, 11, 0.8]] : [[xv, 2, 1], [xv + 14, 8, 0.85]];
  const h = (x: number, k: number) => {
    if (x < FOSSA) return fundoQueChega(x, k);
    const d = x - FOSSA;
    const v = cones.reduce((m, [cx, ck, e]) => Math.max(m, cone(x, k, cx, ck, (ilhas ? 96 : 46) * cresce * e, ilhas ? 56 : 44)), 0);
    if (ilhas) return -74 + 34 * suave(d / 110) + 10 * Math.exp(-(((x - xv) / 60) ** 2)) * r + v + 2 * rugas(x, k);
    const serra = (24 + 84 * r) * Math.exp(-(((x - xv) / 74) ** 2)) * (0.86 + 0.22 * rugas(x, k)) * r;
    return -74 + 88 * suave(d / 74) + serra + v * 0.9 + 2 * rugas(x, k);
  };
  const crosta = (x: number) => (x < FOSSA ? MAR + 66 : ilhas ? MAR + 60 + 14 * Math.exp(-(((x - xv) / 70) ** 2)) : MAR + 62 + 34 * r * Math.exp(-(((x - xv) / 90) ** 2)));
  const lito = (x: number) => (x < FOSSA + 4 ? MAR + 136 : MAR + 118);
  const topo = (i: number) => { const [cx, ck] = cones[i]; return [cx + ck * OX, MAR - h(cx, ck) + ck * OY]; };
  const [fx, fy] = topo(0);
  return `${bloco({ altura: h, crosta, lito, oceanica: ilhas ? [[X0, X1]] : [[X0, FOSSA]], noManto: manto(o, [[250, 1], [700, -1]]), mergulho: `${placaQueDesce(100 + andou, andou)}${arco ? `<ellipse cx="${xv + 8}" cy="408" rx="44" ry="30" fill="url(#t-magma)"/>${pluma(`M${xv + 6} 408Q${xv - 14} 340 ${xv} ${f(MAR - h(xv, 0) + 14)}`, o.tempo)}` : ''}` })}
    ${arco ? cones.map((_, i) => { const [x, y] = topo(i); return i && ilhas && y > MAR + cones[i][1] * OY ? '' : fumaca(x, y, o.tempo + i, i === 0); }).reverse().join('') : ''}
    ${ilhas ? '' : arvores(X1 - 66, 3, MAR - 14)}
    ${focos(o, [[FOSSA + 14, 316], ...[14, 28, 44, 60, 76].filter((i) => i * 5 < 100 + andou).map((i) => [CAMINHO[i][0] + 2, CAMINHO[i][1] + 6] as [number, number])])}
    ${bandeira(X0 + 20 + (andou % 200), MAR, 'A')}${bandeira(X1 - 100, MAR - Math.max(0, h(X1 - 100, 0)), 'B')}
    ${setas(o, [170, 338, 90], [770, 338, -80])}
    ${nomes(o, ['placa oceânica', 235, 400], [ilhas ? 'outra placa oceânica' : 'placa continental', 690, 385], ['fossa', FOSSA + 24, 196], ['a placa afunda', 470, 545], ...(arco ? [[ilhas ? 'ilhas vulcânicas' : 'cordilheira com vulcões', fx + 40, Math.max(28, fy - 78)] as [string, number, number], ['rocha derretida sobe', 690, 440] as [string, number, number]] : []))}`;
}

/* ---------- Dois continentes ---------- */
function colisao(o: OpcoesCorte) {
  const c = 462;
  const km = deslocamentoKm(o.tempo, o.velocidade);
  const vao = Math.max(0, 90 - km / 10);
  const r = relevo((km - 900) * 1.5);
  const h = (x: number, k: number) => {
    const d = Math.abs(x - c);
    const praia = vao ? suave((d - vao * 0.9) / 40) : 1;
    const picos = 128 * r * Math.exp(-((d / 118) ** 2)) * (0.8 + 0.34 * rugas(x * 1.3, k)) + (x > c ? 26 * r * suave((x - c - 40) / 90) : 0);
    return -40 + 54 * praia + picos + 2 * rugas(x, k);
  };
  const raiz = (x: number) => Math.exp(-(((x - c) / 130) ** 2)) * r;
  const crosta = (x: number) => (Math.abs(x - c) < vao * 0.9 ? MAR + 58 : MAR + 52 + 78 * raiz(x));
  const lito = (x: number) => MAR + 112 + 62 * raiz(x);
  // O fundo do antigo oceano se desprende e afunda.
  const desce = Math.max(0, km - 900) / 14;
  const resto = `<g transform="translate(0 ${f(desce)})"><path d="M${c - 30} 336L${c + 74} ${470}l-34 30L${c - 74} 360z" fill="#4b5563" stroke="#2f3640" stroke-width="2"/></g>`;
  const dobras = r > 0.05 ? [16, 30, 44].map((p, j) => `<path d="M${XS.filter((x) => Math.abs(x - c) < 190).map((x) => { const a = MAR - h(x, 0); return `${x} ${f(a + p + 14 * r * Math.sin((x - c) * 0.075 + j) * Math.exp(-(((x - c) / 110) ** 2)) + (crosta(x) - a - 50) * (p / 70) * raiz(x))}`; }).join('L')}" fill="none" stroke="${['#8a5a33', '#f0d9b5', '#6f4526'][j]}" stroke-width="6"/>`).join('') : '';
  const meia = deslocamento(o.tempo, o.velocidade) / 2;
  return `${bloco({ altura: h, crosta, lito, oceanica: vao > 4 ? [[c - vao * 0.9, c + vao * 0.9]] : [], noManto: `${manto(o, [[270, 1], [660, -1]])}${resto}`, mergulho: dobras })}
    ${arvores(X0 + 16, 3, MAR - 14)}${arvores(X1 - 64, 3, MAR - 14)}
    ${focos(o, [[c - 26, 300], [c + 30, 330], [c - 4, 262], [c + 84, 286]])}
    ${bandeira(X0 + 40 + Math.min(120, meia), MAR - 14, 'A')}${bandeira(X1 - 40 - Math.min(120, meia), MAR - 14, 'B')}
    ${setas(o, [180, 334, 90], [744, 334, -90])}
    ${nomes(o, ['continente', 215, 300], ['continente', 720, 300], [vao > 4 ? 'oceano se fechando' : 'montanhas dobradas', c + 40, vao > 4 ? 150 : 40], ...(r > 0.3 ? [['raiz da montanha', c, 408] as [string, number, number]] : []), ['resto do oceano afunda', c + 20, 545])}`;
}

/* ---------- Ponto quente ---------- */
function pontoQuente(o: OpcoesCorte) {
  const xp = 300;
  const intervalo = 14;
  const v = deslocamento(1, o.velocidade);
  const ilhas = Array.from({ length: 12 }, (_, i) => i * intervalo - 42).filter((t) => t <= o.tempo).map((nasceu) => {
    const idade = o.tempo - nasceu;
    const x = xp + idade * v;
    const vivo = idade < intervalo;
    // Cresce sobre a coluna quente; depois esfria, gasta e afunda.
    return { x, idade, vivo, alto: 104 * entre01((idade + 1.5) / 4) * Math.exp(-Math.max(0, idade - intervalo) / 34) };
  });
  const h = (x: number, k: number) => -52 + 2 * rugas(x, k) + ilhas.reduce((m, i) => Math.max(m, cone(x, k, i.x, 4, i.alto, 54)), 0);
  const viva = ilhas.find((i) => i.vivo);
  return `${bloco({ altura: h, crosta: () => MAR + 72, lito: () => MAR + 128, oceanica: [[X0, X1]], mar: 0.5, noManto: `<path d="M${xp - 34} ${FUNDO}Q${xp - 20} 440 ${xp - 70} ${MAR + 128}H${xp + 90}Q${xp + 20} 440 ${xp + 34} ${FUNDO}z" fill="#ffb347"/>${[0, 1, 2].map((i) => { const s = (o.tempo * 0.12 + i / 3) % 1; return `<ellipse cx="${xp}" cy="${f(FUNDO - s * 190)}" rx="${f(12 + s * 34)}" ry="12" fill="#ffe066" opacity="${(0.8 * (1 - s)).toFixed(2)}"/>`; }).join('')}`, mergulho: viva ? pluma(`M${xp} ${MAR + 128}Q${xp} 320 ${f(Math.min(X1, viva.x))} ${f(MAR - h(viva.x, 0) + 16)}`, o.tempo) : '' })}
    ${viva ? fumaca(viva.x + 4 * OX, MAR - h(viva.x, 4) + 4 * OY, o.tempo) : ''}
    ${o.mostrar.has('idade') ? ilhas.filter((i) => i.x < X1 - 10).map((i) => nome(`${Math.round(i.idade)} Ma`, i.x + 4 * OX, MAR - Math.max(0, h(i.x, 4)) + 4 * OY - (i.vivo ? 60 : 14))).join('') : ''}
    ${bandeira(X0 + 200 + ((o.tempo * v) % 420), MAR, 'A')}
    ${setas(o, [420, 340, 110])}
    ${focos(o, [[xp, 330], [xp + 12, 360]])}
    ${nomes(o, ['ponto quente: não sai do lugar', xp + 120, 545], ['placa anda para a direita', 620, 390], ['vulcão ativo', (viva?.x ?? xp) + 28, 60], ['ilhas antigas afundam', 700, 150])}`;
}

/* ---------- Transformante: o ciclo de um terremoto ---------- */
function transformante(o: OpcoesCorte) {
  const { terremotos, tensao } = falha(o.tempo);
  const passo = 0.085;
  // Vista de cima e de lado: u = largura, v = profundidade (0 frente, 1 fundo).
  const F = 470;
  const [a, b] = [190, -210];
  const P = (u: number, v: number) => `${f(u + a * v)} ${f(350 + b * v)}`;
  /** Longe da falha a placa anda sempre; perto, fica presa e se solta de repente. */
  const anda = (u: number) => { const d = Math.abs(u - F); return (u < F ? 1 : -1) * passo * (terremotos + tensao * (1 - Math.exp(-d / 95))); };
  const trecho = (v: number, de: number, ate: number) => `M${Array.from({ length: 15 }, (_, i) => de + ((ate - de) * i) / 14).map((u) => P(u, v + anda(u === F ? (de < F ? F - 0.01 : F + 0.01) : u))).join('L')}`;
  const linha = (v: number, cor: string, larg: number, meio = '') => [[60, F], [F, 800]].map(([de, ate]) => { const d = trecho(v, de, ate); return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}"/>${meio}`.replace('CAMINHO', d); }).join('');
  const casa = (u: number, v: number, cor: string) => { const w = v + anda(u); if (w < 0.03 || w > 0.94) return ''; return `<g transform="translate(${P(u, w).replace(' ', ' ')})"><rect x="-15" y="-19" width="30" height="21" fill="#fff3e0" stroke="#14182b" stroke-width="2"/><path d="M-20-19L0-35 20-19z" fill="${cor}" stroke="#14182b" stroke-width="2"/><rect x="-4" y="-11" width="9" height="13" fill="#7a5236"/></g>`; };
  const arvore = (u: number, v: number) => { const w = v + anda(u); if (w < 0.03 || w > 0.94) return ''; return `<g transform="translate(${P(u, w)})"><path d="M0 0v-10" stroke="#5c3d1e" stroke-width="4"/><circle cy="-18" r="11" fill="#2f8f43" stroke="#1f6b30"/></g>`; };
  const tremendo = terremotos > 0 && tensao < 0.06;
  const plantio = [0.22, 0.48, 0.74, 0.86].flatMap((v) => [90, 130, 220, 330, 400, 560, 650, 720, 760].map((u) => [u, v] as const));
  const rotulo = (u: number, v: number): [number, number] => { const w = v + anda(u); return [u + a * w, 350 + b * w - 12]; };
  const corTensao = tensao < 0.5 ? '#37b24d' : tensao < 0.8 ? '#f59f00' : '#e03131';
  return `<g transform="translate(${tremendo ? f(6 * Math.sin(o.tempo * 9)) : 0} 0)"><clipPath id="t-topo"><path d="M${P(60, 0)}L${P(800, 0)}L${P(800, 1)}L${P(60, 1)}z"/></clipPath>
    <path d="M${P(60, 0)}L${P(F, 0)}L${P(F, 1)}L${P(60, 1)}z" fill="#a9cf86"/><path d="M${P(F, 0)}L${P(800, 0)}L${P(800, 1)}L${P(F, 1)}z" fill="#dcc98a"/>
    <g clip-path="url(#t-topo)">${linha(0.36, '#4dabf7', 20)}${linha(0.6, '#4b5563', 26, '<path d="CAMINHO" fill="none" stroke="#ffe066" stroke-width="3" stroke-dasharray="18 14"/>')}${linha(0.12, '#8a5a33', 5, '<path d="CAMINHO" fill="none" stroke="#8a5a33" stroke-width="15" stroke-dasharray="3 22"/>')}</g>
    <path d="M60 350H${F}V${FUNDO}H60z" fill="#cda778"/><path d="M${F} 350H800V${FUNDO}H${F}z" fill="#bf9561"/>${[390, 430, 476, 520].map((y, i) => `<path d="M60 ${y}H800" stroke="${i % 2 ? '#a97f50' : '#e7cda6'}" stroke-width="7"/>`).join('')}
    <path d="M800 350L990 140V352L800 ${FUNDO}z" fill="#a07a4c"/>
    <path d="M${P(F, 1)}L${P(F, 0)}V${FUNDO}" fill="none" stroke="${tremendo ? '#ffd43b' : '#3b2a1d'}" stroke-width="${tremendo ? 13 : 7}"/><path d="M60 350H800M800 350L990 140M800 350V${FUNDO}M60 ${FUNDO}H800L990 352V140" fill="none" stroke="#14182b" stroke-width="2.500"/>
    ${plantio.sort((p, q) => q[1] - p[1]).map(([u, v]) => arvore(u, v)).join('')}${casa(270, 0.72, '#e03131')}${casa(610, 0.72, '#1971c2')}${casa(170, 0.47, '#1971c2')}${casa(690, 0.5, '#e03131')}</g>
    ${tremendo ? [0, 1, 2].map((i) => `<circle cx="${F}" cy="450" r="${f(24 + tensao * 1500 + i * 40)}" fill="none" stroke="#fff" stroke-width="5" opacity="${(0.9 - tensao * 14).toFixed(2)}"/>`).join('') : ''}
    ${o.mostrar.has('terremotos') || tremendo ? `<circle cx="${F}" cy="450" r="10" fill="#ffe066" stroke="#7a0b0b" stroke-width="4"/>` : ''}
    <rect x="146" y="14" width="330" height="86" rx="14" fill="#fff" stroke="#c5cee8" stroke-width="2"/><text x="164" y="42">${tremendo ? 'TERREMOTO!' : 'tensão na falha'}</text><rect x="164" y="56" width="294" height="26" rx="13" fill="#e9ecf5"/><rect x="164" y="56" width="${f(Math.max(8, 294 * (tremendo ? 0 : tensao)))}" height="26" rx="13" fill="${corTensao}"/>
    <text x="852" y="42" text-anchor="end">${Math.floor(o.tempo)} anos</text><text x="852" y="68" text-anchor="end" class="miudo">${terremotos} terremoto${terremotos === 1 ? '' : 's'}</text>
    ${o.mostrar.has('setas') ? `<g transform="translate(300 300) rotate(-48)">${seta(0, 0, 90)}</g><g transform="translate(760 200) rotate(132)">${seta(0, 0, 90)}</g>` : ''}
    ${nomes(o, ['estrada', ...rotulo(740, 0.6)], ['rio', ...rotulo(110, 0.36)], ['cerca', ...rotulo(120, 0.12)], ['falha', F, 590 - 45], ['foco', F + 54, 456])}`;
}

export function cenaCorte(limite: Limite, o: OpcoesCorte) {
  if (limite === 'transformante') return ceu(o.tempo / 12) + transformante(o);
  const cena = { divergente: dorsal, rifte, subducao: (x: OpcoesCorte) => encontro(x, false), arco: (x: OpcoesCorte) => encontro(x, true), colisao, quente: pontoQuente }[limite];
  return ceu(o.tempo) + cena(o);
}
