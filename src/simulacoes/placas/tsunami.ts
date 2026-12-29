/** Laboratório de tsunami: o fundo do mar sobe de repente e a onda viaja até a costa (águas rasas em uma dimensão). */
import { deslizeM } from './terremoto';
import { texto } from './mapa';

export const G = 9.8;
export const MINUTOS = 60;
/** O terremoto acontece aos 2 minutos. */
export const QUANDO = 2;
/** Antes disso, o relógio mostra as placas se empurrando por séculos. */
export const EMPURRA_MAR = 20;
/** Minuto da cena para cada tempo do relógio: a parte do empurrão é esticada. */
export const minutoDe = (tempo: number) => (tempo < EMPURRA_MAR ? (QUANDO * tempo) / EMPURRA_MAR : tempo - EMPURRA_MAR + QUANDO);
export const DURA_MAR = EMPURRA_MAR + MINUTOS - QUANDO;
export type Falha = 'sobe' | 'lado';
export interface Mar { magnitude: number; /** metros de água no mar aberto */ fundo: number; falha: Falha; muro: boolean }
/** Velocidade da onda, em m/s: só depende da profundidade. */
export const velocidade = (h: number) => Math.sqrt(G * Math.max(1, h));
export const kmPorHora = (h: number) => velocidade(h) * 3.6;
/** Quanto o fundo sobe, em metros. */
export const subida = (m: Mar) => (m.falha === 'lado' ? 0 : 0.17 * Math.min(32, deslizeM(m.magnitude)));
export const MURO = 10;

const DX = 2; // km
const N = 282; // de −202 a 360 km; a costa fica em 360
const ORIGEM = -202;
const FOSSA = 160;
const PASSO = 5; // segundos
const GUARDA = 4; // guarda um quadro a cada 20 s
export const COSTA = 360;

/** Profundidade em metros, por km a partir da borda esquerda da tela. */
export function profundidade(km: number, fundo: number) {
  const fossa = 1500 * Math.exp(-(((km - FOSSA) / 13) ** 2));
  if (km <= FOSSA) return fundo + fossa;
  const d = COSTA - km;
  const plataforma = 10 + 150 * Math.min(1, d / 18);
  const talude = Math.max(0, d - 18) / (COSTA - 18 - FOSSA);
  return Math.max(10, plataforma + (fundo - 160) * Math.min(1, talude) ** 1.3 + fossa);
}
export interface Onda { quadros: Float32Array[]; costa: Float32Array; maximo: number; /** minuto em que a água passa de meio metro na costa */ chegada: number | null; recuo: number }
/** Resolve a onda uma vez para cada ajuste; o relógio só escolhe o quadro. */
export function propagar(m: Mar): Onda {
  const h = Float64Array.from({ length: N + 1 }, (_, i) => profundidade(ORIGEM + (i - 0.5) * DX, m.fundo));
  const a = subida(m);
  const e = Float64Array.from({ length: N }, (_, i) => { const km = ORIGEM + i * DX; return a * (Math.exp(-(((km - FOSSA - 26) / 26) ** 2)) - 0.42 * Math.exp(-(((km - FOSSA - 88) / 30) ** 2))); });
  const u = new Float64Array(N + 1);
  const total = Math.ceil(((MINUTOS - QUANDO) * 60) / PASSO);
  const quadros: Float32Array[] = [];
  const costa = new Float32Array(total + 1);
  const dx = DX * 1000;
  for (let t = 0; t <= total; t++) {
    if (t % GUARDA === 0) quadros.push(Float32Array.from(e));
    costa[t] = e[N - 1];
    for (let i = 1; i < N; i++) u[i] -= (G * PASSO * (e[i] - e[i - 1])) / dx;
    // Mar aberto à esquerda: a onda sai sem voltar. À direita, a costa.
    u[0] = -e[0] * Math.sqrt(G / h[0]);
    u[N] = 0;
    for (let i = 0; i < N; i++) e[i] -= (PASSO * (h[i + 1] * u[i + 1] - h[i] * u[i])) / dx;
  }
  let maximo = 0;
  let recuo = 0;
  let chegada: number | null = null;
  costa.forEach((v, i) => { if (v > maximo) maximo = v; if (v < recuo && !chegada) recuo = v; if (chegada === null && v > 0.5) chegada = QUANDO + (i * PASSO) / 60; });
  return { quadros, costa, maximo, chegada, recuo };
}
/** Altura da água (m) num ponto do mar, no minuto dado. */
export function alturaEm(o: Onda, km: number, min: number) {
  if (min < QUANDO) return 0;
  const q = ((min - QUANDO) * 60) / PASSO / GUARDA;
  const [a, b] = [o.quadros[Math.min(o.quadros.length - 1, Math.floor(q))], o.quadros[Math.min(o.quadros.length - 1, Math.floor(q) + 1)]];
  const x = Math.max(0, Math.min(N - 1.001, (km - ORIGEM) / DX));
  const [i, r] = [Math.floor(x), x - Math.floor(x)];
  const em = (f: Float32Array) => f[i] * (1 - r) + f[i + 1] * r;
  return em(a) * (1 - (q % 1)) + em(b) * (q % 1);
}
export function naCosta(o: Onda, min: number) {
  if (min < QUANDO) return 0;
  const q = ((min - QUANDO) * 60) / PASSO;
  const i = Math.min(o.costa.length - 2, Math.floor(q));
  return o.costa[i] + (o.costa[i + 1] - o.costa[i]) * Math.min(1, q - i);
}

/* ---------- Pessoas ---------- */
export const PESSOAS = 12;
const ANDAM = 15;
/** Minuto em que cada pessoa chega ao alto do morro, se o alarme tocou no minuto `alarme`. */
export const aSalvo = (i: number, alarme: number) => alarme + 1 + (ANDAM * (0.45 + 0.55 * ((i * 7) % PESSOAS) / PESSOAS));
/** Quantas estão seguras quando a água chega (ou o morro inteiro, se ela não passa da praia). */
export function seguras(o: Onda, alarme: number | null, muro: boolean) {
  const perigo = o.maximo > (muro ? MURO : 1.5);
  if (!perigo || o.chegada === null) return PESSOAS;
  if (alarme === null) return 0;
  return Array.from({ length: PESSOAS }, (_, i) => i).filter((i) => aSalvo(i, alarme) <= o.chegada!).length;
}

/* ---------- Desenho ---------- */
const PRAIA = 612;
const NIVEL = 322;
const KMX = 1.58;
const xDe = (km: number) => PRAIA - (COSTA - km) * KMX;
const kmDe = (x: number) => COSTA - (PRAIA - x) / KMX;
/** Altura exagerada: 1 m vira 6 unidades; ondas altas crescem um pouco menos no desenho. */
export const alto = (m: number) => Math.sign(m) * 6 * Math.abs(m) ** 0.8;
const fundoY = (km: number, fundo: number) => NIVEL + 6 + profundidade(km, fundo) * 0.031;
/** Altura do terreno, em metros, depois da praia. */
const terreno = (x: number) => (x < PRAIA ? 0 : x < PRAIA + 136 ? (x - PRAIA) * 0.037 : Math.min(31, 5 + (x - PRAIA - 136) * 0.44));
const f1 = (v: number) => v.toFixed(1);
const FATIAS = 8;
const [OX, OY] = [9, -8];

function casa(x: number, k: number, cor: string, agua: number, arrasada: boolean) {
  const [px, py] = [x + k * OX, NIVEL - alto(terreno(x)) + k * OY];
  const boia = agua > 2 ? Math.min(12, agua * 1.4) : 0;
  return `<g transform="translate(${f1(px + boia * 0.7)} ${f1(py - boia)}) rotate(${arrasada || boia ? 14 : 0})"><rect x="-13" y="-20" width="26" height="21" fill="${arrasada ? '#c9bfae' : '#fff3e0'}" stroke="#14182b" stroke-width="2"/><path d="M-18-20L0-35 18-20z" fill="${arrasada ? '#8f8577' : cor}" stroke="#14182b" stroke-width="2"/><rect x="-4" y="-12" width="8" height="13" fill="#7a5236"/></g>`;
}
const CASAS: Array<[number, number, string]> = [[PRAIA + 36, 7, '#e03131'], [PRAIA + 80, 7, '#1971c2'], [PRAIA + 124, 7, '#e8590c'], [PRAIA + 34, 2, '#1971c2'], [PRAIA + 78, 2, '#2b8a3e'], [PRAIA + 122, 2, '#ae3ec9']];
/** Fileiras por onde as pessoas andam: atrás, entre as casas e na frente. */
const FILEIRAS = [5, 4, 0];

export type Camera = 'auto' | 'mar' | 'praia';
/** Aproximação da câmera (0 = mar inteiro, 1 = praia): no automático, chega junto com a onda. */
export function zoom(o: Onda, min: number, camera: Camera) {
  if (camera !== 'auto') return camera === 'praia' ? 1 : 0;
  if (o.chegada === null || o.maximo < 1) return 0;
  const t = Math.min(1, Math.max(0, (min - o.chegada + 11) / 5));
  return t * t * (3 - 2 * t);
}

export function cenaTsunami(m: Mar, o: Onda, min: number, alarme: number | null, mostrar: ReadonlySet<string>, camera: Camera = 'auto') {
  const nivelCosta = naCosta(o, min);
  const passa = !m.muro || o.maximo > MURO;
  const jaPassou = (limite: number) => o.chegada !== null && passa && min > o.chegada && Math.max(...Array.from({ length: Math.max(1, Math.round((min - o.chegada) * 3)) }, (_, i) => naCosta(o, o.chegada! + i / 3))) > limite;
  const naTerra = passa && nivelCosta > 0 ? nivelCosta : 0;
  const treme = min >= QUANDO && min < QUANDO + 1.2 ? 5 * Math.sin(min * 60) : 0;
  const xs = Array.from({ length: 160 }, (_, i) => -602 + i * 8);
  // Perto da praia o desenho estica a onda, para dar para vê-la chegando.
  const agua = (x: number) => {
    if (x > PRAIA) return NIVEL - alto(naTerra);
    const perto = Math.max(0, 1 - (PRAIA - x) / 130);
    const w = perto * perto * (3 - 2 * perto);
    const chegando = naCosta(o, Math.min(MINUTOS, min + (PRAIA - x) * 0.045)) * (1 - (PRAIA - x) / 420);
    return NIVEL - alto(alturaEm(o, kmDe(x), min) * (1 - w) + chegando * w);
  };
  const chaoTerra = (x: number) => NIVEL - alto(terreno(x));
  // O fundo entortado pela placa que mergulha se solta no terremoto.
  const solto = min < QUANDO ? 0 : 1;
  const aperto = Math.min(1, min / QUANDO);
  const alivio = min < QUANDO ? 0 : 1 - Math.exp(-(min - QUANDO) * 3) * Math.cos((min - QUANDO) * 9);
  const empurra = m.falha === 'lado' ? 0 : 1;
  const mexe = (km: number) => { const a = m.falha === 'lado' ? 0 : 3.2 * (m.magnitude - 5.5); const b = Math.exp(-(((km - FOSSA - 26) / 24) ** 2)); const borda = Math.exp(-(((km - FOSSA - 14) / 24) ** 2)); const costas = Math.exp(-(((km - FOSSA - 74) / 34) ** 2)); return empurra * (34 * borda - 19 * costas) * aperto * (1 - alivio) - (solto ? a * b * alivio : 0); };
  const chao = (x: number) => (x <= PRAIA ? fundoY(kmDe(x), m.fundo) + mexe(kmDe(x)) : chaoTerra(x));
  /** Pessoas na praia e na rua; com o alarme, sobem o morro. */
  const pessoas = (k: number) => {
    let g = '';
    for (let i = 0; i < PESSOAS; i++) {
      if (FILEIRAS[i % 3] !== k) continue;
      const n = Math.floor(i / 3);
      const inicio = PRAIA + 14 + n * 32 + (i % 3) * 8;
      const fim = PRAIA + 190 + n * 11 + (i % 3) * 3;
      const p = alarme === null || min < alarme ? 0 : Math.min(1, Math.max(0, (min - alarme - 1) / (aSalvo(i, alarme) - alarme - 1)));
      const x = inicio + (fim - inicio) * p;
      // Quem a água alcançou continua esperando resgate depois que ela baixa.
      const nagua = naTerra - terreno(x) > 0.8;
      const resgate = nagua || (p < 1 && jaPassou(terreno(inicio) + 0.8) && aSalvo(i, alarme ?? 999) > (o.chegada ?? 99));
      const y = NIVEL - alto(nagua ? naTerra : terreno(x)) + k * OY + (nagua ? 1.5 * Math.sin(min * 8 + i) : 0);
      const pele = ['#8d5a3b', '#d9a878', '#5c3a24', '#c68a5e'][i % 4];
      const anda = p > 0 && p < 1 ? 2.5 * Math.sin(min * 50 + i) : 0;
      g += `<g transform="translate(${f1(x + k * OX)} ${f1(y)})">` + (resgate
        ? `<path d="M-6-1q0-9 6-9t6 9z" fill="#ff7a1a" stroke="#14182b" stroke-width="1.200"/><path d="M-6-6l-5-7" stroke="${pele}" stroke-width="2.600" stroke-linecap="round"/><circle cy="-14" r="4.500" fill="${pele}"/>`
        : `<path d="M-2.500 0l${f1(anda)}-8M2.500 0l${f1(-anda)}-8" stroke="#14182b" stroke-width="2.800"/><path d="M-5-7q0-12 5-12t5 12z" fill="${['#e03131', '#1971c2', '#2b8a3e', '#f59f00'][n % 4]}"/><circle cy="-22" r="4.500" fill="${pele}"/>`) + '</g>';
    }
    return g;
  };
  const px = PRAIA + 196 + 7 * OX;
  let marcos = `<g transform="translate(${px} ${f1(NIVEL - alto(terreno(PRAIA + 196)) + 8 * OY)})"><path d="M0 0v-24" stroke="#495057" stroke-width="5"/><rect x="-24" y="-46" width="48" height="26" rx="5" fill="#2b8a3e" stroke="#fff" stroke-width="2"/><path d="M-13-28l10-12 6 5 8-7" fill="none" stroke="#fff" stroke-width="3.500"/></g>`;
  // Sirene.
  const toca = alarme !== null && min >= alarme;
  marcos += `<g transform="translate(${PRAIA + 146 + 6 * OX} ${f1(NIVEL - alto(terreno(PRAIA + 146)) + 6 * OY)})"><path d="M0 0v-52" stroke="#495057" stroke-width="5"/><path d="M-12-66h24l5 16h-34z" fill="${toca ? '#e03131' : '#adb5bd'}" stroke="#14182b" stroke-width="2.500"/>${toca && min < alarme! + 22 ? [0, 1, 2].map((i) => `<path d="M${-22 - i * 9} ${-70 - i * 4}q-8 12 0 ${24 + i * 8}M${22 + i * 9} ${-70 - i * 4}q8 12 0 ${24 + i * 8}" fill="none" stroke="#e03131" stroke-width="3.500" opacity="${f1(0.35 + 0.6 * Math.abs(Math.sin(min * 9 - i)))}"/>`).join('') : ''}</g>`;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/>`;
  for (let k = FATIAS; k >= 0; k--) {
    // Terra.
    const terra = Array.from({ length: 64 }, (_, i) => PRAIA - 24 + i * 9).map((x) => `${x} ${f1(x < PRAIA ? NIVEL + (PRAIA - x) * 0.5 : chaoTerra(x) + (x > PRAIA + 200 ? 3 * Math.sin(x * 0.05 + k) : 0))}`);
    s += `<g transform="translate(${k * OX} ${k * OY})"><path d="M${terra.join('L')}V3000H${PRAIA - 24}z" fill="${k % 2 ? '#93c572' : '#9ccc7b'}"/><path d="M${terra.slice(0, 7).join('L')}" fill="none" stroke="#ecd9a0" stroke-width="13" stroke-linecap="round"/>`;
    // Mar: cada fatia tem a cor conforme a altura da onda.
    const linha = xs.filter((x) => x <= PRAIA + 4).map((x) => `${x} ${f1(agua(Math.min(x, PRAIA)))}`);
    const recuo = nivelCosta < -0.4 ? Math.min(60, 14 * Math.abs(nivelCosta) ** 0.7 * 2) : 0;
    s += `<path d="M${linha.join('L')}V${NIVEL + 40}H-602z" fill="${['#1f78bd', '#2583ca', '#2b8ed6', '#3a9ade'][k % 4]}"/><path d="M${linha.join('L')}" fill="none" stroke="#bfe3ff" stroke-width="${k ? 1.6 : 3}" opacity="${k ? 0.55 : 1}"/>`;
    if (recuo) s += `<path d="M${PRAIA + 6} ${NIVEL - 4}L${f1(PRAIA - recuo)} ${f1(NIVEL + 12)}V${NIVEL + 44}H${PRAIA + 6}z" fill="#d9c48a"/>`;
    // Água sobre a terra.
    if (naTerra > 0.3) {
      const ate = Array.from({ length: 36 }, (_, i) => PRAIA + i * 9).filter((x) => terreno(x) < naTerra);
      const fim = ate[ate.length - 1] + 5 * Math.sin(k * 2.1 + min * 6);
      s += `<path d="M${PRAIA - 10} ${NIVEL + 8}V${f1(agua(PRAIA - 10))}L${f1(Math.min(fim - 4, PRAIA + 30))} ${f1(NIVEL - alto(naTerra))}H${f1(fim)}L${f1(fim + 8)} ${f1(chaoTerra(fim) + 2)}${ate.reverse().map((x) => `L${x} ${f1(chaoTerra(x) + 3)}`).join('')}z" fill="${k ? ['#2583ca', '#2b8ed6'][k % 2] : '#1c6fb3'}"/><path d="M${PRAIA - 10} ${f1(agua(PRAIA - 10))}L${f1(Math.min(fim - 4, PRAIA + 30))} ${f1(NIVEL - alto(naTerra))}H${f1(fim)}L${f1(fim + 8)} ${f1(chaoTerra(fim) + 2)}" fill="none" opacity="${k ? 0.45 : 1}" stroke="#e6f5ff" stroke-width="${k ? 1.6 : 3}" stroke-linejoin="round"/>`;
    }
    s += '</g>';
    if (k === 7) s += marcos;
    for (const [x, kc, cor] of CASAS) if (Math.round(kc) === k) s += casa(x, kc, cor, Math.max(0, naTerra - terreno(x)), jaPassou(terreno(x) + 2));
    s += pessoas(k);
    if (m.muro) { const [a, b] = [NIVEL + 6, NIVEL - alto(MURO)]; s += `<g transform="translate(${k * OX} ${k * OY})"><path d="M${PRAIA + 4} ${a}V${f1(b)}h10V${a}z" fill="#8d959e"${k ? '' : ' stroke="#495057" stroke-width="2"'}/>${k ? `<path d="M${PRAIA + 4} ${f1(b)}h10l${-OX} ${-OY}h-10zM${PRAIA + 14} ${f1(b)}V${a}l${-OX} ${-OY}V${f1(b - OY)}z" fill="#c3cad2"/>` : ''}</g>`; }
  }
  // Corte da frente: fundo do mar, placas e água.
  const frente = xs.filter((x) => x <= PRAIA);
  const leito = frente.map((x) => `${x} ${f1(chao(x))}`);
  const fx = xDe(FOSSA);
  const fy = chao(fx);
  const terraFrente = Array.from({ length: 64 }, (_, i) => PRAIA + i * 9).map((x) => `${x} ${f1(chaoTerra(x) + (x > PRAIA + 200 ? 3 * Math.sin(x * 0.05) : 0))}`);
  s += `<path d="M${frente.map((x) => `${x} ${f1(agua(x))}`).join('L')}L${[...leito].reverse().join('L')}z" fill="#1c6fb3"/><path d="M${leito.join('L')}L${terraFrente.join('L')}V3000H-602z" fill="#c79f6d"/>
    <path d="M-602 ${f1(chao(-602))}${frente.filter((x) => x <= fx).map((x) => `L${x} ${f1(chao(x))}`).join('')}L${f1(fx + 60)} ${f1(fy + 40)}L${f1(fx + 2560)} ${f1(fy + 2040)}H${f1(fx + 2400)}L${f1(fx - 20)} ${f1(fy + 74)}L-602 ${f1(chao(-602) + 66)}z" fill="#4b5563"/>
    <path d="M-602 ${f1(chao(-602) + 66)}L${f1(fx - 20)} ${f1(fy + 74)}L${f1(fx + 2400)} ${f1(fy + 2040)}V3000H-602z" fill="url(#t-manto)"/>
    <path d="M${f1(fx)} ${f1(fy)}L${f1(fx + 60)} ${f1(fy + 40)}L${f1(fx + 2560)} ${f1(fy + 2040)}" fill="none" stroke="${min >= QUANDO && min < QUANDO + 2 ? '#ffd43b' : '#14182b'}" stroke-width="${min >= QUANDO && min < QUANDO + 2 ? 9 : 4}"/>
    <path d="M${leito.join('L')}" fill="none" stroke="#6b4f2f" stroke-width="3"/>`;
  // Marcas na placa que mergulha: mostram que ela não para de empurrar.
  const andou = empurra * (84 * aperto + 16 * alivio + Math.max(0, min - QUANDO) * 0.4);
  const dorso = `M-602 ${f1(chao(-602) + 24)}${frente.filter((x) => x <= fx - 14).map((x) => `L${x} ${f1(chao(x) + 24)}`).join('')}L${f1(fx + 36)} ${f1(fy + 56)}L${f1(fx + 1500)} ${f1(fy + 1226)}`;
  s += `<path d="${dorso}" fill="none" stroke="#aeb8c6" stroke-width="7" stroke-dasharray="26 30" stroke-dashoffset="${f1(-andou)}" stroke-linejoin="round"/>`;
  // Camadas da placa de cima: espremidas e entortadas, depois voltam de repente.
  const aperta = (x: number) => empurra * 34 * aperto * (1 - alivio) * Math.exp(-Math.max(0, x - fx) / 80);
  const naPlacaDeCima = (x: number, d: number) => x > fx + 8 + d * 1.27;
  for (const d of [22, 50, 82]) {
    const linha = Array.from({ length: 170 }, (_, i) => fx + i * 8).filter((x) => naPlacaDeCima(x, d)).map((x) => `${f1(x + aperta(x))} ${f1((x <= PRAIA ? chao(x) : NIVEL + 6) + d + Math.min(9, Math.max(0, x - PRAIA + 60) * 0.05))}`);
    s += `<path d="M${linha.join('L')}" fill="none" stroke="${d === 50 ? '#e6cda4' : '#a27a48'}" stroke-width="7"/>`;
  }
  for (let x = Math.ceil(fx / 34) * 34; x < PRAIA; x += 34) { const pts = [4, 24, 48, 74, 98].filter((d) => naPlacaDeCima(x, d)); if (pts.length > 1) s += `<path d="M${pts.map((d) => `${f1(x + aperta(x) * (1 - d / 160))} ${f1(chao(x) + d)}`).join('L')}" fill="none" stroke="#7d5a30" stroke-width="2" opacity=".7"/>`; }
  if (min < QUANDO && empurra) s += `<path d="M${f1(fx + 6)} ${f1(fy + 5)}L${f1(fx + 60)} ${f1(fy + 40)}L${f1(fx + 130)} ${f1(fy + 96)}" fill="none" stroke="#e03131" stroke-width="${f1(4 + 9 * aperto)}" stroke-linecap="round" opacity="${f1(0.25 + 0.75 * aperto)}"/>`;
  // Setas do choque: sempre à vista enquanto as placas se empurram.
  if (empurra && min < QUANDO + 6) {
    const bate = min < QUANDO ? 5 * Math.sin(min * 16) : 0;
    s += `<g stroke="#14182b" stroke-width="3" stroke-linejoin="round"><path transform="translate(${f1(fx - 86 + bate)} ${f1(chao(fx - 86) + 40)})" d="M-40-12H8v-15L46 0 8 27V12h-48z" fill="#fff"/>${min < QUANDO ? `<path transform="translate(${f1(fx + 176 - bate)} ${f1(chao(fx + 176) + 62)}) scale(-1 1)" d="M-40-12H8v-15L46 0 8 27V12h-48z" fill="#fff"/>` : `<path transform="translate(${f1(fx + 84)} ${f1(chao(fx + 84) + 58)}) rotate(-118)" d="M-40-12H8v-15L46 0 8 27V12h-48z" fill="#ffe066"/>`}</g>`;
  }
  if (min >= QUANDO && min < QUANDO + 5) s += [0, 1, 2].map((i) => { const r = (min - QUANDO) * 70 - i * 26; return r > 0 ? `<circle cx="${f1(fx + 60)}" cy="${f1(fy + 40)}" r="${f1(r)}" fill="none" stroke="#fff" stroke-width="5" opacity="${f1(Math.max(0, 1 - r / 260))}"/>` : ''; }).join('');
  if (mostrar.has('setas') || (m.falha === 'lado' && min < QUANDO + 6)) s += `<g fill="#fff" stroke="#14182b" stroke-width="2.500">${m.falha === 'sobe' ? '' : `<circle cx="${f1(fx - 60)}" cy="${f1(fy + 14)}" r="13"/><path d="M${f1(fx - 68)} ${f1(fy + 6)}l16 16m0-16l-16 16"/>`}${solto && m.falha === 'sobe' ? `<path transform="translate(${f1(xDe(FOSSA + 26))} ${f1(chao(xDe(FOSSA + 26)) - 34)}) rotate(-90)" d="M-26-7H4v-11L28 0 4 18V7h-30z"/>` : ''}${m.falha === 'lado' ? `<circle cx="${f1(fx + 96)}" cy="${f1(fy - 18)}" r="13"/><circle cx="${f1(fx + 96)}" cy="${f1(fy - 18)}" r="4" fill="#14182b"/>` : ''}</g>`;
  // Barco no mar fundo e boia de alerta: mal sobem.
  const barco = xDe(70);
  s += `<g transform="translate(${f1(barco + 36)} ${f1(agua(barco) - 30)})"><path d="M-30-6H30L21 9h-42z" fill="#e8590c" stroke="#14182b" stroke-width="2.500"/><path d="M-14-6v-13h22v13" fill="#fff" stroke="#14182b" stroke-width="2.500"/><path d="M-3-19v-11h8v11" fill="#343a40"/></g>`;
  const boia = xDe(262);
  s += `<g transform="translate(${f1(boia + 30)} ${f1(agua(boia) - 26)})"><path d="M-9 0h18l-4-24h-10z" fill="#ffd43b" stroke="#14182b" stroke-width="2.500"/><circle cy="-29" r="5" fill="${o.maximo > 0.5 && min > QUANDO + 5 ? '#e03131' : '#2b8a3e'}" stroke="#14182b" stroke-width="2"/></g>`;
  // Alturas e velocidade.
  if (mostrar.has('velocidade') && min > QUANDO + 3 && zoom(o, min, camera) < 0.4) for (const km of [70, 250, 338]) { const h = profundidade(km, m.fundo); s += texto(`${Math.round(kmPorHora(h) / 10) * 10} km/h`, xDe(km), Math.min(fundoY(km, m.fundo) - 14, NIVEL + 74)); }
  if (mostrar.has('nomes') && zoom(o, min, camera) < 0.4) s += (m.falha === 'sobe' ? texto('fossa', fx - 4, fy - 40) : '') + texto(m.falha === 'sobe' ? 'placa de baixo' : 'uma placa', m.falha === 'sobe' ? (min < QUANDO + 3 ? 264 : 246) : 186, fundoY(20, m.fundo) + (m.falha === 'sobe' ? 88 : 40)) + texto(m.falha === 'sobe' ? 'placa de cima' : 'outra placa', xDe(262) + 30, 500) + texto('boia', boia + 30, agua(boia) - 68);
  // Câmera: aproxima da cidade sem mexer nos painéis.
  const z = zoom(o, min, camera);
  const e = 1 + 1.15 * z;
  // No começo, a câmera mostra o choque de perto e depois abre.
  const perto = camera === 'auto' ? Math.min(1, Math.max(0, 1 - (min - QUANDO - 1.5) / 3)) : 0;
  const c = perto * perto * (3 - 2 * perto);
  const ec = 1 + 0.75 * c;
  s = `<g transform="translate(${f1((500 - (fx + 70) * ec) * c)} ${f1((372 - 478 * ec) * c)}) scale(${ec.toFixed(3)})">${s}</g>`;
  s = `<g transform="translate(${f1((500 - 712 * e) * z)} ${f1((412 - 268 * e) * z)}) scale(${e.toFixed(3)})">${s}</g>`;
  // Painel: registros da boia e do porto.
  const grafico = (y: number, nome: string, cor: string, valor: (q: number) => number, escala: number) => {
    let d = '';
    for (let q = 0; q <= min; q += 0.25) d += `${d ? 'L' : 'M'}${f1(262 + (q / MINUTOS) * 400)} ${f1(y - Math.max(-24, Math.min(24, valor(q) * escala)))}`;
    const agora = valor(min);
    return `<path d="M262 ${y}H662" stroke="#e3e7f2" stroke-width="2"/><path d="${d || `M262 ${y}`}" fill="none" stroke="${cor}" stroke-width="3" stroke-linejoin="round"/><text x="162" y="${y + 6}" class="miudo">${nome}</text><text x="762" y="${y + 7}" text-anchor="end">${(Math.abs(agora) < 0.05 ? 0 : agora).toFixed(1).replace('.', ',').replace('-', '−')} m</text>`;
  };
  const maior = Math.max(1, o.maximo, -o.recuo);
  if (c > 0.5 && empurra) {
    const nivel = min < QUANDO ? aperto : Math.max(0, 1 - (min - QUANDO) * 2.5);
    s += `<rect x="226" y="10" width="548" height="78" rx="13" fill="#fff" fill-opacity=".97" stroke="#c5cee8" stroke-width="2"/><text x="244" y="36">tensão entre as placas</text><text x="756" y="36" text-anchor="end" class="miudo">${min < QUANDO ? `${Math.round(aperto * 300)} anos` : 'soltou!'}</text><rect x="244" y="50" width="512" height="24" rx="12" fill="#e9ecf5"/><rect x="244" y="50" width="${f1(Math.max(8, 512 * nivel))}" height="24" rx="12" fill="${nivel < 0.5 ? '#37b24d' : nivel < 0.8 ? '#f59f00' : '#e03131'}"/>`;
  } else s += `<rect x="146" y="6" width="630" height="104" rx="12" fill="#fff" fill-opacity=".95" stroke="#c5cee8" stroke-width="2"/>${grafico(36, 'boia', '#d08700', (q) => alturaEm(o, 262, q), 23 / maior)}${grafico(88, 'porto', '#1c7ed6', (q) => naCosta(o, q), 23 / maior)}`;
  const fase = min < QUANDO ? (m.falha === 'lado' ? 'As placas se esfregam de lado' : aperto < 0.55 ? 'As placas se chocam: uma mergulha' : 'Travadas! A de cima entorta como uma mola') : min < QUANDO + 2 ? 'TERREMOTO!' : m.muro && o.maximo >= 1.5 && o.maximo <= MURO && o.chegada !== null && min >= o.chegada ? 'O muro segurou a onda desta vez' : m.falha === 'lado' || o.maximo < 0.5 ? 'O fundo quase não subiu: sem tsunami perigoso' : nivelCosta < -0.4 && min < (o.chegada ?? 99) ? 'O mar recua! Hora de correr para o alto' : o.chegada !== null && min < o.chegada ? 'A onda cruza o mar, rápida e baixa' : naTerra > 1.5 ? 'A onda chegou e invade a cidade' : 'Outras ondas ainda podem chegar';
  s += `<rect x="200" y="552" width="600" height="42" rx="13" fill="#fff" stroke="#c5cee8" stroke-width="2"/><text x="500" y="580" text-anchor="middle">${fase}</text>`;
  return `<g transform="translate(${f1(treme)} 0)">${s}</g>`;
}
