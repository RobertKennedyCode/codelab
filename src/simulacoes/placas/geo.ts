/** Geometria da esfera: decodifica o mapa, gira placas por polos de Euler e projeta em mapa plano ou globo. */
import dados from './mapa.json';

export type V3 = [number, number, number];
/** Matriz 3 × 3, por linhas. */
export type M3 = number[];
/** Anel ou linha na esfera de raio 1: x, y, z em sequência. */
export type Linha = Float64Array;

export const RAIO_KM = 6371;
const G = Math.PI / 180;
export const ponto = (lon: number, lat: number): V3 => [Math.cos(lat * G) * Math.cos(lon * G), Math.cos(lat * G) * Math.sin(lon * G), Math.sin(lat * G)];
export const lonLat = ([x, y, z]: V3): [number, number] => [Math.atan2(y, x) / G, Math.asin(Math.max(-1, Math.min(1, z))) / G];
export const distanciaKm = (a: V3, b: V3) => RAIO_KM * Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));

export const IDENTIDADE: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Rotação de `graus` (anti-horária vista de fora) em torno do polo de Euler. */
export function girar(lat: number, lon: number, graus: number): M3 {
  const [x, y, z] = ponto(lon, lat);
  const c = Math.cos(graus * G);
  const s = Math.sin(graus * G);
  const t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
export const aplicar = (m: M3, [x, y, z]: V3): V3 => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
export const compor = (a: M3, b: M3): M3 => [0, 3, 6].flatMap((i) => [0, 1, 2].map((j) => a[i] * b[j] + a[i + 1] * b[j + 3] + a[i + 2] * b[j + 6]));

/** Os números do arquivo são diferenças em vigésimos de grau. */
function decodificar(r: number[]): Linha {
  const v = new Float64Array((r.length / 2) * 3);
  let lon = 0;
  let lat = 0;
  for (let i = 0; i < r.length; i += 2) {
    lon += r[i];
    lat += r[i + 1];
    v.set(ponto(lon / 20, lat / 20), (i / 2) * 3);
  }
  return v;
}

export type Codigo = keyof typeof dados.placas;
export interface Placa { codigo: Codigo; nome: string; /** milhões de km² */ area: number; /** velocidade angular em relação à placa do Pacífico */ polo: number[]; aneis: Linha[]; terra: Linha[] }
const brutas = dados.placas as unknown as Record<Codigo, { n: string; a: number; w: number[]; r: number[][] }>;
const terras = dados.terra as unknown as Array<[Codigo, string | null, number[]]>;
/** Todas as placas do modelo, da maior para a menor. */
export const PLACAS: Placa[] = (Object.keys(brutas) as Codigo[]).map((codigo) => ({
  codigo, nome: brutas[codigo].n, area: brutas[codigo].a, polo: brutas[codigo].w, aneis: brutas[codigo].r.map(decodificar), terra: [],
}));
export const placa = Object.fromEntries(PLACAS.map((p) => [p.codigo, p])) as Record<Codigo, Placa>;
/** Pedaços de continente, para refazer a Pangeia. */
export const PECAS: Record<string, Linha[]> = {};
for (const [codigo, peca, r] of terras) {
  const linha = decodificar(r);
  placa[codigo].terra.push(linha);
  if (peca) (PECAS[peca] ??= []).push(linha);
}

export const CONTORNO_BRASIL = decodificar(dados.brasil);

export type Tipo = 'D' | 'T' | 'C' | 'S';
/** `mergulha`: placa que afunda, nas zonas de subducção. */
export const LIMITES_DO_MAPA = (dados.limites as unknown as Array<[string, number[]]>).map(([c, r]) => ({ tipo: c[0] as Tipo, mergulha: (c.slice(2) || null) as Codigo | null, linha: decodificar(r) }));

export interface Vizinha { codigo: Codigo; tipo: Tipo; km: number; cmPorAno: number }
/** Placas que fazem limite com esta, da fronteira mais longa para a mais curta. */
export function vizinhas(codigo: Codigo): Vizinha[] {
  return Object.entries(dados.vizinhos as unknown as Record<string, number[]>)
    .filter(([par]) => par.slice(0, 2) === codigo || par.slice(2) === codigo)
    .map(([par, v]) => {
      const maior = v.slice(0, 4).indexOf(Math.max(...v.slice(0, 4)));
      return { codigo: (par.slice(0, 2) === codigo ? par.slice(2) : par.slice(0, 2)) as Codigo, tipo: (['D', 'T', 'C', 'S'] as const)[maior], km: v[0] + v[1] + v[2] + v[3], cmPorAno: v[4] };
    })
    .sort((a, b) => b.km - a.km);
}

/* ---------- Em que placa está um ponto ---------- */
/** Soma dos giros do anel visto do ponto: positiva quando o ponto está dentro. */
function voltas(linha: Linha, p: V3) {
  const [lon, lat] = lonLat(p);
  const v = olhar(lon, lat);
  let soma = 0;
  const n = linha.length;
  let antes = Math.atan2(v[3] * linha[n - 3] + v[4] * linha[n - 2] + v[5] * linha[n - 1], v[0] * linha[n - 3] + v[1] * linha[n - 2] + v[2] * linha[n - 1]);
  for (let i = 0; i < n; i += 3) {
    const a = Math.atan2(v[3] * linha[i] + v[4] * linha[i + 1] + v[5] * linha[i + 2], v[0] * linha[i] + v[1] * linha[i + 1] + v[2] * linha[i + 2]);
    let d = a - antes;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    soma += d;
    antes = a;
  }
  return soma;
}
export const dentro = (linha: Linha, p: V3) => voltas(linha, p) > Math.PI;
/** Das menores para as maiores: as microplacas ficam por cima. */
const porTamanho = [...PLACAS].reverse();
export const placaEm = (p: V3): Placa | null => porTamanho.find((x) => x.aneis.some((a) => dentro(a, p))) ?? null;

/** Limite de placas mais próximo de um ponto. */
export function limiteMaisProximo(p: V3) {
  let melhor = { km: Infinity, tipo: 'D' as Tipo, onde: p };
  for (const { linha, tipo } of LIMITES_DO_MAPA)
    for (let i = 0; i + 5 < linha.length; i += 3) {
      const a: V3 = [linha[i], linha[i + 1], linha[i + 2]];
      const b: V3 = [linha[i + 3], linha[i + 4], linha[i + 5]];
      // O trecho é curto: basta olhar o ponto mais próximo da corda.
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const q = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
      const t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / q)) : 0;
      const c: V3 = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
      const m = Math.hypot(...c);
      const onde: V3 = [c[0] / m, c[1] / m, c[2] / m];
      const km = distanciaKm(p, onde);
      if (km < melhor.km) melhor = { km, tipo, onde };
    }
  return melhor;
}

/* ---------- Movimento de hoje ---------- */
/** Rotação do Pacífico no referencial médio das placas (NNR-NUVEL-1A): polo e graus por milhão de anos. */
const PACIFICO = { lat: -63.04, lon: 107.33, w: 0.6408 };
const vetor = (lat: number, lon: number, w: number): V3 => ponto(lon, lat).map((c) => c * w) as V3;
/** Vetor de rotação da placa, em graus por milhão de anos. */
export function rotacaoDe(codigo: Codigo): V3 {
  const [lat, lon, w] = placa[codigo].polo;
  const a = vetor(lat, lon, w);
  const b = vetor(PACIFICO.lat, PACIFICO.lon, PACIFICO.w);
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
/** Velocidade num ponto da placa: cm por ano para leste e para norte. */
export function velocidadeEm(codigo: Codigo, lon: number, lat: number) {
  const w = rotacaoDe(codigo);
  const [x, y, z] = ponto(lon, lat);
  // 1 grau por Ma na superfície = 111,2 km por Ma = 11,12 cm por ano.
  const k = 11.12;
  const v = [(w[1] * z - w[2] * y) * k, (w[2] * x - w[0] * z) * k, (w[0] * y - w[1] * x) * k];
  const leste = -Math.sin(lon * G) * v[0] + Math.cos(lon * G) * v[1];
  const norte = -Math.sin(lat * G) * (Math.cos(lon * G) * v[0] + Math.sin(lon * G) * v[1]) + Math.cos(lat * G) * v[2];
  return { leste, norte, total: Math.hypot(leste, norte) };
}
const RUMOS = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
export const rumo = (leste: number, norte: number) => RUMOS[((Math.round(Math.atan2(leste, norte) / G / 45) % 8) + 8) % 8];

/* ---------- Projeções ---------- */
export interface Vista { globo: boolean; lon: number; lat: number; /** raio da Terra no desenho */ raio: number; cx: number; cy: number }
/** Tabela da projeção de Robinson, de 5 em 5 graus. */
const RX = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
const RY = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
const tabela = (t: number[], lat: number) => {
  const a = Math.min(90, Math.abs(lat)) / 5;
  const i = Math.min(17, Math.floor(a));
  return t[i] + (t[i + 1] - t[i]) * (a - i);
};
const fx = (lat: number) => 0.8487 * tabela(RX, lat) * G;
const fy = (lat: number) => 1.3523 * Math.sign(lat) * tabela(RY, lat);
/** Troca para o sistema de quem olha: x para a direita, y para cima, z para fora. */
export function olhar(lon: number, lat: number): M3 {
  const [a, b, c, d] = [Math.sin(lon * G), Math.cos(lon * G), Math.sin(lat * G), Math.cos(lat * G)];
  return [-a, b, 0, -c * b, -c * a, d, d * b, d * a, c];
}
const voltaMeia = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const n1 = (v: number) => v.toFixed(1);

/** Onde um ponto aparece; `visivel` é falso atrás do globo. */
export function projetar(p: V3, v: Vista) {
  if (v.globo) {
    const [x, y, z] = aplicar(olhar(v.lon, v.lat), p);
    return { x: v.cx + v.raio * x, y: v.cy - v.raio * y, visivel: z > 0.02 };
  }
  const [lon, lat] = lonLat(p);
  return { x: v.cx + v.raio * fx(lat) * voltaMeia(lon - v.lon), y: v.cy - v.raio * (fy(lat) - fy(v.lat)), visivel: true };
}
/** O contrário: que lugar da Terra está neste ponto do desenho. */
export function desprojetar(x: number, y: number, v: Vista): V3 | null {
  if (v.globo) {
    const a = (x - v.cx) / v.raio;
    const b = (v.cy - y) / v.raio;
    const r = a * a + b * b;
    if (r > 1) return null;
    const m = olhar(v.lon, v.lat);
    const c = Math.sqrt(1 - r);
    return [m[0] * a + m[3] * b + m[6] * c, m[1] * a + m[4] * b + m[7] * c, m[2] * a + m[5] * b + m[8] * c];
  }
  const alvo = (v.cy - y) / v.raio + fy(v.lat);
  if (Math.abs(alvo) > 1.3523) return null;
  let [a, b] = [-90, 90];
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (fy(m) < alvo) a = m; else b = m; }
  const lon = (x - v.cx) / v.raio / fx(a);
  return Math.abs(lon) > 180 ? null : ponto(v.lon + lon, a);
}

/** Contorno do mundo na vista atual. */
export function moldura(v: Vista) {
  if (v.globo) return `M${v.cx - v.raio} ${v.cy}a${v.raio} ${v.raio} 0 1 0 ${2 * v.raio} 0a${v.raio} ${v.raio} 0 1 0 ${-2 * v.raio} 0z`;
  const lado = (s: number) => Array.from({ length: 37 }, (_, i) => -90 + i * 5).map((lat) => `${n1(v.cx + s * v.raio * fx(lat) * 180)} ${n1(v.cy - v.raio * (fy(lat) - fy(v.lat)))}`);
  return `M${lado(-1).join('L')}L${lado(1).reverse().join('L')}z`;
}

/** Caminho SVG de um anel (ou linha aberta), depois de girado por `m`. */
export function caminho(linha: Linha, m: M3 | null, v: Vista, fechado = true): string {
  const k = v.globo ? (m ? compor(olhar(v.lon, v.lat), m) : olhar(v.lon, v.lat)) : (m ?? IDENTIDADE);
  const n = linha.length / 3;
  let d = '';
  if (v.globo) {
    let algum = false;
    let antesVisivel = false;
    let giro = 0;
    let anterior = 0;
    for (let i = 0; i < n; i++) {
      const [a, b, c] = [linha[i * 3], linha[i * 3 + 1], linha[i * 3 + 2]];
      let x = k[0] * a + k[1] * b + k[2] * c;
      let y = k[3] * a + k[4] * b + k[5] * c;
      const visivel = k[6] * a + k[7] * b + k[8] * c >= 0;
      if (visivel) algum = true;
      else if (fechado) { const r = Math.hypot(x, y) || 1; x /= r; y /= r; }
      if (fechado) {
        const t = Math.atan2(y, x);
        if (i) giro += voltaMeia((t - anterior) / G);
        anterior = t;
        d += `${i ? 'L' : 'M'}${n1(v.cx + v.raio * x)} ${n1(v.cy - v.raio * y)}`;
      } else if (visivel) d += `${antesVisivel ? 'L' : 'M'}${n1(v.cx + v.raio * x)} ${n1(v.cy - v.raio * y)}`;
      antesVisivel = visivel;
    }
    if (!algum) return '';
    if (!fechado) return d;
    // A placa que contém o lado oposto do globo ocupa o disco menos o que está dentro do anel.
    return `${d}z${giro < -200 ? moldura(v) : ''}`;
  }
  const xs = new Float64Array(n + 2);
  const ys = new Float64Array(n + 2);
  let total = n;
  let anterior = 0;
  let minimo = Infinity;
  let maximo = -Infinity;
  let somaLat = 0;
  for (let i = 0; i < n; i++) {
    const [lon, lat] = lonLat([k[0] * linha[i * 3] + k[1] * linha[i * 3 + 1] + k[2] * linha[i * 3 + 2], k[3] * linha[i * 3] + k[4] * linha[i * 3 + 1] + k[5] * linha[i * 3 + 2], k[6] * linha[i * 3] + k[7] * linha[i * 3 + 1] + k[8] * linha[i * 3 + 2]]);
    let l = voltaMeia(lon - v.lon);
    if (i) l = anterior + voltaMeia(l - anterior);
    anterior = l;
    minimo = Math.min(minimo, l);
    maximo = Math.max(maximo, l);
    somaLat += lat;
    xs[i] = l;
    ys[i] = lat;
  }
  // Anel em volta de um polo: fecha pela borda do mapa.
  if (fechado && Math.abs(anterior + voltaMeia(xs[0] - anterior) - xs[0]) > 200) {
    const polo = somaLat < 0 ? -90 : 90;
    const fim = xs[0] + Math.sign(anterior - xs[0]) * 360;
    // Passa meio grau da emenda, para não sobrar um risco entre as pontas.
    const folga = Math.sign(anterior - xs[0]) * 0.5;
    xs[n] = fim + folga; ys[n] = polo;
    xs[n + 1] = xs[0] - folga; ys[n + 1] = polo;
    total = n + 2;
    minimo = Math.min(minimo, fim);
    maximo = Math.max(maximo, fim);
  }
  const base = v.cy + v.raio * fy(v.lat);
  const uma = (desloca: number) => {
    let s = '';
    for (let i = 0; i < total; i++) s += `${i ? 'L' : 'M'}${n1(v.cx + v.raio * fx(ys[i]) * (xs[i] + desloca))} ${n1(base - v.raio * fy(ys[i]))}`;
    return fechado ? `${s}z` : s;
  };
  d = uma(0);
  if (minimo < -180) d += uma(360);
  if (maximo > 180) d += uma(-360);
  return d;
}
