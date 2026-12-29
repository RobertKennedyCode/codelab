/** Desenha o mundo: placas, limites, setas, vulcões, terremotos e a viagem dos continentes. */
import { SEMPRE_NOMES, SEGUE } from './calculos';
import { CURIOSIDADES, FOSSEIS, ROTULOS, SERRAS, SISMOS, SISMOS_DO_BRASIL, VULCOES, type Sismo } from './fatos';
import {
  aplicar, caminho, compor, CONTORNO_BRASIL, girar, IDENTIDADE, LIMITES_DO_MAPA, lonLat, moldura, PECAS, placa, placaEm, PLACAS, ponto, projetar, rotacaoDe, velocidadeEm,
  type Codigo, type Linha, type M3, type Tipo, type V3, type Vista,
} from './geo';

export { CURIOSIDADES };
const n1 = (v: number) => v.toFixed(1);
export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="4.500" paint-order="stroke" stroke-linejoin="round" ${extra}>${t}</text>`;

const PALETA = ['#8ecae6', '#ffd166', '#b5d99c', '#f4a6a0', '#cdb4db', '#f7b267', '#80cfa9', '#e5989b', '#a9b8e8', '#e6d690'];
const COR_FIXA: Partial<Record<Codigo, number>> = { PA: 0, NA: 1, SA: 2, AF: 5, SO: 3, EU: 4, AU: 6, AN: 8, NZ: 7, IN: 1, AR: 2, CO: 5, CA: 0, PS: 3, SU: 9, AM: 9, OK: 6, YA: 7, SC: 1, JF: 7, AP: 1, ND: 5, AT: 1, AS: 6, MA: 5, CL: 1, BU: 5, KE: 4, TO: 3, NH: 1, ON: 2 };
const cor = Object.fromEntries(PLACAS.map((p, i) => [p.codigo, PALETA[COR_FIXA[p.codigo] ?? (i * 3) % 10]])) as Record<Codigo, string>;

export const TIPOS: Record<Tipo, { nome: string; cor: string; como: string }> = {
  D: { nome: 'divergente', cor: '#d6202a', como: 'afastam-se' },
  S: { nome: 'subducção', cor: '#1b3fae', como: 'uma mergulha sob a outra' },
  C: { nome: 'colisão', cor: '#7b1fa2', como: 'chocam-se' },
  T: { nome: 'transformante', cor: '#1d7a3a', como: 'deslizam lado a lado' },
};
export const nomeCurto = (c: Codigo) => placa[c].nome.replace(/^d[aeo]s? /, '');
export const nomeCompleto = (c: Codigo) => `Placa ${placa[c].nome}`;

/** Meio da placa, para o nome: a média dos pontos do contorno, se nada melhor foi escolhido. */
const lugarDoNome = Object.fromEntries(PLACAS.map((p) => {
  const fixo = ROTULOS[p.codigo];
  if (fixo) return [p.codigo, ponto(...fixo)];
  const a = p.aneis[0];
  const m: V3 = [0, 0, 0];
  for (let i = 0; i < a.length; i++) m[i % 3] += a[i];
  const r = Math.hypot(...m);
  return [p.codigo, m.map((c) => c / r) as V3];
})) as Record<Codigo, V3>;
export const centroDe = (c: Codigo) => lonLat(lugarDoNome[c]);

/** Oceânicas que mergulham: desenhadas antes, somem debaixo das outras. */
const POR_BAIXO: Codigo[] = ['PA', 'NZ', 'CO', 'JF', 'RI', 'PS', 'IN', 'AU'];
const ORDEM = [...POR_BAIXO, ...PLACAS.map((p) => p.codigo).filter((c) => !POR_BAIXO.includes(c))];

/** Quanto a placa gira em `ma` milhões de anos, no ritmo de hoje. Microplacas seguem a vizinha. */
export function futuro(c: Codigo, ma: number): M3 | null {
  if (!ma) return null;
  const w = rotacaoDe(SEGUE[c] ?? c);
  const [lon, lat] = lonLat(w.map((x) => x / Math.hypot(...w)) as V3);
  return girar(lat, lon, Math.hypot(...w) * ma);
}

const juntar = (linhas: Linha[], m: M3 | null, v: Vista) => linhas.map((l) => caminho(l, m, v)).join('');

/** Só o traço, sem as emendas que fecham o anel junto a um polo. */
const traco = (linhas: Linha[], m: M3 | null, v: Vista) => linhas.map((l) => caminho(l, m, v, false)).join('');

/** Setas: um ponto a cada 25 graus, com a placa a que pertence. */
let grade: Array<{ c: Codigo; lon: number; lat: number }> | null = null;
function pontosDasSetas() {
  if (grade) return grade;
  grade = [];
  for (const lat of [-60, -38, -16, 6, 28, 50]) for (let lon = -170; lon < 180; lon += lat === -60 || lat === 50 ? 36 : 24) {
    const p = placaEm(ponto(lon, lat));
    if (p) grade.push({ c: p.codigo, lon, lat });
  }
  return grade;
}
function seta(x: number, y: number, dx: number, dy: number, larg = 5) {
  const r = Math.hypot(dx, dy);
  if (r < 3) return `<circle cx="${n1(x)}" cy="${n1(y)}" r="4" fill="#14182b"/>`;
  const [ux, uy] = [dx / r, dy / r];
  const p = (a: number, b: number) => `${n1(x + ux * a - uy * b)} ${n1(y + uy * a + ux * b)}`;
  return `<path d="M${p(0, larg / 2)}L${p(r - 9, larg / 2)}L${p(r - 9, larg * 1.7)}L${p(r + 4, 0)}L${p(r - 9, -larg * 1.7)}L${p(r - 9, -larg / 2)}L${p(0, -larg / 2)}z" fill="#14182b" stroke="#fff" stroke-width="1.500"/>`;
}

/** Dentes da subducção: apontam para a placa que fica por cima. */
function dentes(linha: Linha, mergulha: Codigo | null, v: Vista) {
  if (!mergulha || v.raio < 100) return '';
  let s = '';
  let acumulado = 14;
  for (let i = 0; i + 5 < linha.length; i += 3) {
    const a = projetar([linha[i], linha[i + 1], linha[i + 2]], v);
    const b = projetar([linha[i + 3], linha[i + 4], linha[i + 5]], v);
    if (!a.visivel || !b.visivel) continue;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (!d || d > 200) continue;
    acumulado += d;
    if (acumulado < 20) continue;
    acumulado = 0;
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const [ux, uy] = [(b.x - a.x) / d, (b.y - a.y) / d];
    const meio: V3 = [(linha[i] + linha[i + 3]) / 2, (linha[i + 1] + linha[i + 4]) / 2, (linha[i + 2] + linha[i + 5]) / 2];
    const lado = ladoDe(linha, i, meio, mergulha);
    s += `M${n1(m.x - ux * 6)} ${n1(m.y - uy * 6)}L${n1(m.x + ux * 6)} ${n1(m.y + uy * 6)}L${n1(m.x + lado * uy * 11)} ${n1(m.y - lado * ux * 11)}z`;
  }
  return s ? `<path d="${s}" fill="${TIPOS.S.cor}"/>` : '';
}
const lados = new Map<Linha, Map<number, number>>();
/** De que lado do trecho fica a placa de cima (1 = à esquerda de quem anda na linha). */
function ladoDe(linha: Linha, i: number, meio: V3, mergulha: Codigo) {
  let guardados = lados.get(linha);
  if (!guardados) lados.set(linha, (guardados = new Map()));
  const pronto = guardados.get(i);
  if (pronto) return pronto;
  const t = [linha[i + 3] - linha[i], linha[i + 4] - linha[i + 1], linha[i + 5] - linha[i + 2]];
  // Para a esquerda: "para fora" vezes "para a frente".
  const e: V3 = [meio[1] * t[2] - meio[2] * t[1], meio[2] * t[0] - meio[0] * t[2], meio[0] * t[1] - meio[1] * t[0]];
  const r = Math.hypot(...e) || 1;
  const q = meio.map((c, k) => c + (e[k] / r) * 0.012) as V3;
  const m = Math.hypot(...q);
  const aEsquerda = placaEm(q.map((c) => c / m) as V3)?.codigo;
  const lado = aEsquerda === mergulha ? -1 : 1;
  guardados.set(i, lado);
  return lado;
}

const mar = (v: Vista, fundo = '#4a90c4') => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dfe8f3"/>${v.globo ? `<circle cx="${v.cx + 10}" cy="${v.cy + 12}" r="${v.raio}" fill="#14182b" opacity=".18"/>` : ''}<clipPath id="mundo-recorte"><path d="${moldura(v)}"/></clipPath><path d="${moldura(v)}" fill="${fundo}"/>`;
const contorno = (v: Vista) => `<path d="${moldura(v)}" fill="none" stroke="#14182b" stroke-width="3"/>`;

export function marcaVulcao(x: number, y: number, e = 1) {
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${e})"><path d="M-10 7L-3-8H3L10 7z" fill="#6b3a1e" stroke="#fff" stroke-width="2"/><path d="M-3.500-8q3.500 4 7 0l1.500 6q-3 3-5-1t-5 2z" fill="#ff5a1f"/></g>`;
}
const marcaSismo = (x: number, y: number, m: number, cheio = '#ffd43b') => {
  const r = 3 + (m - 4.5) * 2.4;
  return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${cheio}" fill-opacity=".85" stroke="#7a0b0b" stroke-width="2.500"/><circle cx="${n1(x)}" cy="${n1(y)}" r="2" fill="#7a0b0b"/>`;
};

export interface OpcoesMapa {
  vista: Vista;
  /** Milhões de anos no futuro. */
  ma: number;
  escolhida: Codigo | null;
  mostrar: ReadonlySet<string>;
  /** Só as placas e os limites, sem pistas para o desafio. */
  brasil?: boolean;
  sismo?: Sismo | null;
}
/** O que muda só com a vista: guardado para não refazer a cada quadro. */
let guardado = { chave: '', html: '' };

export function cenaMundo({ vista: v, ma, escolhida, mostrar, brasil = false, sismo = null }: OpcoesMapa) {
  const chave = [v.globo, v.lon, v.lat, v.raio, v.cx, v.cy, ma].join();
  if (chave !== guardado.chave) {
    const onde = Object.fromEntries(PLACAS.map((p) => [p.codigo, futuro(p.codigo, ma)])) as Record<Codigo, M3 | null>;
    const cheias = ORDEM.map((c) => {
      const p = placa[c];
      const area = juntar(p.aneis, onde[c], v);
      const terra = juntar(p.terra, onde[c], v);
      return `${area ? `<path d="${area}" fill="${cor[c]}" fill-rule="${v.globo ? 'evenodd' : 'nonzero'}" stroke="${cor[c]}" stroke-width="1.600"/>` : ''}${ma && area ? `<path d="${traco(p.aneis, onde[c], v)}" fill="none" stroke="#14182b" stroke-width="1.500"/>` : ''}${terra ? `<path d="${terra}" fill="#fff" fill-opacity=".62"/><path d="${traco(p.terra, onde[c], v)}" fill="none" stroke="#3b4252" stroke-width="1" stroke-linejoin="round"/>` : ''}`;
    }).join('');
    let bordas = '';
    if (!ma) {
      const porTipo: Record<Tipo, string> = { D: '', T: '', C: '', S: '' };
      for (const l of LIMITES_DO_MAPA) porTipo[l.tipo] += caminho(l.linha, null, v, false);
      const larg = Math.min(6, 2.4 + v.raio / 220);
      for (const t of ['T', 'C', 'S', 'D'] as Tipo[]) bordas += `<path d="${porTipo[t]}" fill="none" stroke="#fff" stroke-width="${larg + 1.6}" opacity=".55"/><path d="${porTipo[t]}" fill="none" stroke="${TIPOS[t].cor}" stroke-width="${larg}" stroke-linejoin="round" stroke-linecap="round"/>`;
      for (const l of LIMITES_DO_MAPA) if (l.tipo === 'S') bordas += dentes(l.linha, l.mergulha, v);
    }
    // No futuro, o espaço que se abre entre as placas é crosta nova.
    guardado = { chave, html: `${mar(v, ma ? '#e8590c' : '#4a90c4')}<g clip-path="url(#mundo-recorte)">${cheias}${bordas}</g>` };
  }
  let s = guardado.html;
  if (escolhida) {
    const area = juntar(placa[escolhida].aneis, futuro(escolhida, ma), v);
    const linha = traco(placa[escolhida].aneis, futuro(escolhida, ma), v);
    s += `<g clip-path="url(#mundo-recorte)"><path d="${area}" fill="#fff" fill-opacity=".28" fill-rule="${v.globo ? 'evenodd' : 'nonzero'}"/><path d="${linha}" fill="none" stroke="#14182b" stroke-width="7" stroke-linejoin="round"/><path d="${linha}" fill="none" stroke="#ffe066" stroke-width="3.500" stroke-linejoin="round"/></g>`;
  }
  if (brasil) s += `<g clip-path="url(#mundo-recorte)"><path d="${caminho(CONTORNO_BRASIL, null, v)}" fill="#2f9e44" fill-opacity=".3" stroke="#1b6b2c" stroke-width="4" stroke-linejoin="round"/></g>`;
  s += contorno(v);
  if (mostrar.has('setas') && !ma)
    for (const { c, lon, lat } of pontosDasSetas()) {
      const a = projetar(ponto(lon, lat), v);
      if (!a.visivel) continue;
      const w = velocidadeEm(c, lon, lat);
      // A seta tem o rumo certo na projeção: mede onde o ponto estaria um pouco adiante.
      const b = projetar(ponto(lon + w.leste * 0.05 / Math.cos((lat * Math.PI) / 180), lat + w.norte * 0.05), v);
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (!d || d > 60) continue;
      const tam = w.total * 5.2;
      s += seta(a.x, a.y, ((b.x - a.x) / d) * tam, ((b.y - a.y) / d) * tam);
    }
  if (mostrar.has('terremotos') && !ma) for (const q of brasil ? [...SISMOS, ...SISMOS_DO_BRASIL] : SISMOS) { const a = projetar(ponto(q.lon, q.lat), v); if (a.visivel) s += marcaSismo(a.x, a.y, q.magnitude, q === sismo ? '#ff6b6b' : '#ffd43b'); }
  if (mostrar.has('vulcoes') && !ma) for (const q of VULCOES) { const a = projetar(ponto(q.lon, q.lat), v); if (a.visivel) s += marcaVulcao(a.x, a.y); }
  if (mostrar.has('nomes')) {
    const ocupados: Array<[number, number, number]> = [];
    const zoom = v.raio / (v.globo ? 265 : 172);
    for (const p of PLACAS) {
      if (p.codigo !== escolhida && !SEMPRE_NOMES.includes(p.codigo) && zoom < 1.7) continue;
      const m = futuro(p.codigo, ma);
      const a = projetar(m ? aplicar(m, lugarDoNome[p.codigo]) : lugarDoNome[p.codigo], v);
      if (!a.visivel || a.x < 70 || a.x > 940 || a.y < 20 || a.y > 540) continue;
      const nome = nomeCurto(p.codigo);
      const larg = nome.length * 5.5;
      if ((p.codigo !== escolhida || ma) && ocupados.some(([x, y, l]) => Math.abs(x - a.x) < l + larg && Math.abs(y - a.y) < 20)) continue;
      ocupados.push([a.x, a.y, larg]);
      s += texto(nome, a.x, a.y + 6, 'class="nome-placa"');
    }
  }
  return s;
}

export function legenda(ma: number) {
  if (ma) return `<rect x="140" y="556" width="720" height="38" rx="10" fill="#fff" stroke="#c5cee8"/><rect x="156" y="566" width="26" height="18" fill="#e8590c"/><text x="190" y="582" class="miudo">laranja: crosta nova, onde as placas se afastaram</text>`;
  const itens: Array<[Tipo, string, number]> = [['D', 'afastam-se', 150], ['S', 'uma mergulha', 312], ['C', 'chocam-se', 500], ['T', 'deslizam ao lado', 664]];
  return `<rect x="138" y="556" width="726" height="38" rx="10" fill="#fff" stroke="#c5cee8"/>${itens.map(([t, r, x]) => `<path d="M${x} 575h28" stroke="${TIPOS[t].cor}" stroke-width="6"/>${t === 'S' ? `<path d="M${x + 8} 572h12l-6-10z" fill="${TIPOS.S.cor}"/>` : ''}<text x="${x + 35}" y="581" class="miudo">${r}</text>`).join('')}`;
}

/* ---------- Da Pangeia até hoje ---------- */
const CORES_PECAS: Record<string, string> = { afr: '#f7b267', mad: '#e8875b', ara: '#e6d690', ind: '#ffd166', aus: '#80cfa9', nze: '#5fb08a', ant: '#eef4ff', sam: '#9ccf7e', nam: '#e5989b', gro: '#d8e6f5', eur: '#b9a7dc', isl: '#d8e6f5', cen: '#d98c90' };
const NOMES_PECAS: Array<[string, string, number, number]> = [['afr', 'África', 18, 8], ['sam', 'América do Sul', -58, -12], ['nam', 'América do Norte', -100, 47], ['eur', 'Eurásia', 80, 55], ['ind', 'Índia', 79, 20], ['aus', 'Austrália', 134, -25], ['ant', 'Antártida', 90, -80], ['gro', 'Groenlândia', -40, 73], ['mad', 'Madagascar', 47, -20]];

/**
 * Posição de cada pedaço em relação à África: [milhões de anos atrás, polo (lat, lon), graus].
 * Encaixes de Bullard (1965), Klitgord e Schouten (1986) e Lawver e Scotese (1987), simplificados.
 */
type Chave = [ma: number, lat: number, lon: number, graus: number];
const REL_AFRICA: Record<string, Chave[]> = {
  sam: [[0, 60, -35, 0], [35, 57.4, -37.5, 13.4], [84, 61.9, -34.3, 33.5], [130, 45.5, -32.5, 56]],
  nam: [[0, 78, 38, 0], [35, 76.4, 7.1, 9.8], [84, 76.5, -20.7, 29.6], [120, 66.3, -19.9, 54.2], [180, 66.9, -12, 75.5]],
  ara: [[0, 32.5, 22.6, 0], [25, 32.5, 22.6, 7]],
  mad: [[0, -3.4, -81.7, 0], [120, -3.4, -81.7, 0], [165, -3.4, -81.7, 19.7]],
  ant: [[0, 8, -42, 0], [40, 9, -42, 8.2], [84, -2, -39, 17.9], [165, -7.8, -31.4, 58]],
};
function entre(chaves: Chave[], ma: number): M3 {
  const i = chaves.findIndex((c) => c[0] >= ma);
  if (i < 0) { const c = chaves[chaves.length - 1]; return girar(c[1], c[2], c[3]); }
  const b = chaves[i];
  if (!i) return girar(b[1], b[2], b[3] * (b[0] ? ma / b[0] : 1));
  const a = chaves[i - 1];
  const t = (ma - a[0]) / (b[0] - a[0]);
  // Interpola a rotação que leva uma posição à outra.
  const de = girar(a[1], a[2], a[3]);
  const ate = girar(b[1], b[2], b[3]);
  return misturar(de, ate, t);
}
/** Rotação intermediária entre duas (t de 0 a 1). */
export function misturar(a: M3, b: M3, t: number): M3 {
  const inversa = [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
  const d = compor(b, inversa);
  const cos = Math.max(-1, Math.min(1, (d[0] + d[4] + d[8] - 1) / 2));
  const ang = Math.acos(cos);
  if (ang < 1e-6) return a;
  const eixo = [d[7] - d[5], d[2] - d[6], d[3] - d[1]];
  const r = Math.hypot(...eixo);
  const [lon, lat] = lonLat(eixo.map((c) => c / r) as V3);
  return compor(girar(lat, lon, ((ang * 180) / Math.PI) * t), a);
}
/** Leva um lugar de hoje para outra posição, com um giro no próprio eixo. */
function levar(lon: number, lat: number, lon2: number, lat2: number, giro: number): M3 {
  const a = ponto(lon, lat);
  const b = ponto(lon2, lat2);
  const n: V3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const s = Math.hypot(...n);
  const [plon, plat] = lonLat(n.map((c) => c / (s || 1)) as V3);
  const ida = s < 1e-9 ? IDENTIDADE : girar(plat, plon, (Math.atan2(s, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI);
  return compor(girar(lat2, lon2, giro), ida);
}
/** A África também andou: subiu do hemisfério sul. */
const africa = (ma: number) => girar(0, 110, (24 * Math.min(ma, 170)) / 170);

export function posicoes(ma: number): Record<string, M3> {
  const af = africa(ma);
  const r: Record<string, M3> = { afr: af };
  const rel = (p: string) => compor(af, entre(REL_AFRICA[p], ma));
  for (const p of ['sam', 'nam', 'ara', 'mad', 'ant']) r[p] = rel(p);
  // Atlântico Norte: a Europa solta-se da América do Norte há uns 60 milhões de anos.
  const f = Math.min(1, ma / 60);
  r.eur = compor(r.nam, girar(88, 27.7, -38 * f - 0));
  r.eur = ma < 60 ? misturar(IDENTIDADE, compor(posicaoFixa('nam', 60), girar(88, 27.7, -38)), f) : r.eur;
  r.gro = compor(r.nam, girar(70.5, -94.4, -18 * Math.max(0, Math.min(1, (ma - 35) / 45))));
  r.isl = misturar(r.gro, r.eur, 0.5);
  r.cen = r.nam;
  // Austrália: colada na Antártida até uns 85 milhões de anos.
  const juntas = girar(-2, 38.9, -31.5);
  r.aus = ma >= 85 ? compor(r.ant, juntas) : misturar(IDENTIDADE, compor(posicaoFixa('ant', 85), juntas), ma / 85);
  r.nze = r.aus;
  // Índia: colada na Antártida, depois a corrida para o norte e a batida há 50 milhões de anos.
  const naAntartida = (t: number) => compor(posicaoFixa('ant', t), girar(-4.4, 16.7, -92.8));
  const marcos: Array<[number, M3]> = [[0, IDENTIDADE], [50, levar(79, 21, 74, 1, 10)], [68, levar(79, 21, 63, -22, 24)], [88, levar(79, 21, 52, -38, 38)], [130, naAntartida(130)]];
  if (ma >= 130) r.ind = naAntartida(ma);
  else { const i = marcos.findIndex(([t]) => t >= ma) || 1; const [ta, a] = marcos[i - 1]; const [tb, b] = marcos[i]; r.ind = misturar(a, b, (ma - ta) / (tb - ta)); }
  return r;
}
const posicaoFixa = (p: string, ma: number) => compor(africa(ma), entre(REL_AFRICA[p], ma));

/** Pedaços que se formaram depois: vão sumindo quando se volta no tempo. */
const surgiu: Record<string, [number, number]> = { isl: [12, 25], cen: [40, 80], nze: [130, 170] };
export function fase(ma: number) {
  if (ma > 180) return 'Pangeia: um só supercontinente';
  if (ma > 135) return 'O Atlântico Norte se abre: Laurásia e Gondwana';
  if (ma > 100) return 'América do Sul e África se separam';
  if (ma > 55) return 'A Índia corre para o norte';
  if (ma > 25) return 'A Índia bate na Ásia: nasce o Himalaia';
  if (ma > 0) return 'O Mar Vermelho se abre';
  return 'O mundo de hoje';
}

export function cenaPangeia(v: Vista, ma: number, mostrar: ReadonlySet<string>) {
  const onde = posicoes(ma);
  let s = `${mar(v, '#3b82b8')}<g clip-path="url(#mundo-recorte)">`;
  // Linhas do Equador e dos trópicos ajudam a ver a mudança de clima.
  for (const lat of [-66.5, -23.4, 0, 23.4, 66.5]) {
    const l = new Float64Array(73 * 3);
    for (let i = 0; i < 73; i++) l.set(ponto(v.lon - 179.9 + (i / 72) * 359.8, lat), i * 3);
    s += `<path d="${caminho(l, null, v, false)}" fill="none" stroke="#fff" stroke-width="${lat ? 1.2 : 2.4}" stroke-dasharray="${lat ? '6 7' : ''}" opacity=".6"/>`;
  }
  for (const p of ['cen', 'nze', 'isl', 'ant', 'aus', 'ind', 'eur', 'nam', 'gro', 'sam', 'afr', 'ara', 'mad']) {
    const [de, ate] = surgiu[p] ?? [999, 1000];
    const o = ma <= de ? 1 : ma >= ate ? 0 : 1 - (ma - de) / (ate - de);
    if (!o) continue;
    // Traço por baixo e cor por cima: some a emenda entre placas do mesmo continente.
    s += `<g opacity="${o.toFixed(2)}"><path d="${traco(PECAS[p], onde[p], v)}" fill="none" stroke="#2b3047" stroke-width="3" stroke-linejoin="round"/><path d="${juntar(PECAS[p], onde[p], v)}" fill="${CORES_PECAS[p]}" stroke="${CORES_PECAS[p]}" stroke-width=".600"/></g>`;
  }
  const marcar = (p: string, lon: number, lat: number) => projetar(aplicar(onde[p], ponto(lon, lat)), v);
  if (mostrar.has('serras')) for (const [p, linha] of SERRAS) {
    const l = new Float64Array(linha.flatMap(([a, b]) => ponto(a, b)));
    s += `<path d="${caminho(l, onde[p], v, false)}" fill="none" stroke="#5c3d1e" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${caminho(l, onde[p], v, false)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`;
  }
  s += `</g>${contorno(v)}`;
  if (mostrar.has('fosseis')) {
    FOSSEIS.forEach((f, i) => {
      for (const [p, lon, lat] of f.achados) {
        const a = marcar(p, lon, lat);
        if (a.visivel) s += `<g transform="translate(${n1(a.x)} ${n1(a.y)})">${i === 3 ? '<path d="M0 12Q-13-2 0-14 13-2 0 12zM0 14V-10" ' : i === 1 ? '<rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" ' : i === 2 ? '<path d="M0-12L12 9H-12z" ' : '<circle r="9" '}fill="${f.cor}" stroke="#fff" stroke-width="2.500"/></g>`;
      }
    });
  }
  if (mostrar.has('nomes')) { const usados: Array<{ x: number; y: number }> = []; for (const [p, nome, lon, lat] of NOMES_PECAS) { const a = marcar(p, lon, lat); if (!a.visivel || usados.some((b) => Math.abs(a.x - b.x) < 90 && Math.abs(a.y - b.y) < 20)) continue; usados.push(a); s += texto(nome, a.x, a.y + 6, 'class="nome-placa"'); } }
  return `${s}<rect x="200" y="534" width="600" height="62" rx="14" fill="#fff" stroke="#c5cee8" stroke-width="2"/><text x="500" y="559" text-anchor="middle">${ma ? `há ${Math.round(ma)} milhões de anos` : 'hoje'}</text><text x="500" y="585" text-anchor="middle" class="miudo">${fase(ma)}</text>`;
}

/* ---------- Alfinete: a que distância está o limite mais próximo ---------- */
export function alfinete(p: V3, limite: V3, km: number, v: Vista) {
  const a = projetar(p, v);
  const b = projetar(limite, v);
  return `<path d="M${n1(a.x)} ${n1(a.y)}L${n1(b.x)} ${n1(b.y)}" stroke="#14182b" stroke-width="4" stroke-dasharray="10 7"/><circle cx="${n1(b.x)}" cy="${n1(b.y)}" r="7" fill="#14182b"/>${texto(`${Math.round(km / 10) * 10 >= 100 ? (Math.round(km / 10) * 10).toLocaleString('pt-BR') : Math.round(km)} km`, (a.x + b.x) / 2, (a.y + b.y) / 2 + 30)}`;
}
