/** Laboratório de vulcão: origem, viscosidade e gás do magma decidem o tipo de erupção e a forma da montanha. */
import { texto } from './mapa';

export type Origem = 'subducao' | 'quente' | 'dorsal';
export interface Magma { origem: Origem; /** 0 fluido, 1 médio, 2 espesso */ espesso: number; /** 0 pouco, 1 médio, 2 muito */ gas: number }
export const ORIGENS: Record<Origem, { nome: string; espesso: number; gas: number; porque: string }> = {
  dorsal: { nome: 'Placas que se afastam', espesso: 0, gas: 0, porque: 'As duas placas se separam e abrem uma fenda. O manto quente sobe para ocupar o espaço, derrete porque a pressão diminui, e o magma sai.' },
  subducao: { nome: 'Placa que mergulha', espesso: 2, gas: 2, porque: 'A placa que afunda solta água, e a água faz o manto derreter. O magma sai espesso e cheio de gás.' },
  quente: { nome: 'Ponto quente', espesso: 0, gas: 1, porque: 'Rocha muito quente sobe do fundo do manto e derrete perto da superfície. O magma sai fluido.' },
};
/** Um ciclo: a câmara enche (séculos) e o vulcão entra em erupção (horas a meses, esticados na tela). */
export const CICLO_V = 16;
export const ENCHE = 8;
export const VEZES = 5;
export const estadoEm = (t: number) => {
  const n = Math.min(VEZES - 1, Math.floor(t / CICLO_V));
  const p = t - n * CICLO_V;
  return { feitas: n, enchendo: p < ENCHE, pressao: Math.min(1, p / ENCHE), f: Math.max(0, Math.min(1, (p - ENCHE) / (CICLO_V - ENCHE))) };
};
/** De 0 (lava calma) a 4 (explosão com coluna de cinzas): gás preso em magma espesso. */
export const explosao = (m: Magma) => m.espesso + m.gas;
export const TIPOS_V = [
  { nome: 'Erupção calma', iev: 'IEV 0 a 1', como: 'A lava fluida escorre longe. O gás escapa fácil.', exemplo: 'Kilauea, no Havaí' },
  { nome: 'Fontes de lava', iev: 'IEV 1', como: 'O gás joga lava para o alto, e ela escorre rápido.', exemplo: 'Mauna Loa, no Havaí' },
  { nome: 'Explosões pequenas', iev: 'IEV 2', como: 'Bolhas estouram e lançam pedaços de lava.', exemplo: 'Stromboli, na Itália' },
  { nome: 'Explosão forte', iev: 'IEV 3 a 4', como: 'O magma espesso prende o gás, a pressão cresce e tudo explode.', exemplo: 'Sakurajima, no Japão' },
  { nome: 'Explosão gigante', iev: 'IEV 5 a 6', como: 'A coluna de cinzas passa de 25 km, e nuvens ardentes descem a encosta a mais de 100 km/h.', exemplo: 'Pinatubo, nas Filipinas, em 1991' },
];

/* ---------- Forma da montanha ---------- */
const CX = 412;
const BASE = 408;
const MAR_V = 262;
/** Largura e altura ganhas por erupção: lava fluida espalha, magma espesso empilha. */
const FORMA = [{ larg: 282, por: 15, base: 52, p: 0.95 }, { larg: 262, por: 23, base: 88, p: 1.12 }, { larg: 226, por: 25, base: 112, p: 1.3 }];
export function altura(m: Magma, erupcoes: number) {
  const f = FORMA[m.espesso];
  return (m.origem === 'dorsal' ? 20 + 44 * erupcoes : f.base + f.por * erupcoes);
}
const perfil = (m: Magma, h: number, d: number, larg: number) => h * Math.max(0, 1 - Math.abs(d) / larg) ** (m.origem === 'dorsal' ? 1.1 : FORMA[m.espesso].p);
const f1 = (v: number) => v.toFixed(1);
const CORES_LAVA = [['#ff7a1a', '#ffe066'], ['#f4511e', '#ffc04d'], ['#c62f12', '#ff9d3c']];

const casinha = (x: number, y: number, cor: string, cinza: number) => `<g transform="translate(${x} ${y})"><rect x="-13" y="-20" width="26" height="21" fill="#fff3e0" stroke="#14182b" stroke-width="2"/><path d="M-18-20L0-35 18-20z" fill="${cor}" stroke="#14182b" stroke-width="2"/>${cinza > 0.05 ? `<path d="M-18-21L0-36 18-21l-3 ${f1(3 + cinza * 9)}L0 ${f1(-34 + cinza * 9)}L-15 ${f1(-18 + cinza * 7)}z" fill="#868e96"/>` : ''}<rect x="-4" y="-12" width="8" height="13" fill="#7a5236"/></g>`;

/** Quanto cada placa anda, no desenho, a cada ciclo. */
const PASSO_D = 19;
/** Afastamento de cada placa: anda enquanto a fenda abre e para enquanto o magma a preenche. */
export const afastamento = (t: number) => { const e = estadoEm(t); return PASSO_D * (e.feitas + (e.enchendo ? e.pressao : 1)); };

/** Placas que se afastam: a fenda abre, o magma sobe do manto, sai e vira rocha nova. */
function cenaDorsal(m: Magma, t: number, mostrar: ReadonlySet<string>) {
  const { feitas, enchendo, pressao, f } = estadoEm(t);
  const D = afastamento(t);
  const fenda = PASSO_D * (enchendo ? pressao : 1);
  const X = 500;
  const PLACA = BASE + 92; // fundo das placas
  const quente = enchendo ? 0 : f < 0.75 ? 1 : Math.max(0, 1 - (f - 0.75) / 0.25);
  const largura = (d: number) => 150 + d;
  const forma = (h: number, d: number, w: number) => h * Math.max(0, 1 - Math.abs(d) / w) ** 1.1;
  const hAntes = altura(m, feitas);
  const h = altura(m, feitas + (enchendo ? 0 : Math.min(1, f * 1.3)));
  const W = largura(D);
  const topo = (d: number) => (enchendo ? forma(hAntes, Math.abs(d) - fenda, largura(D - fenda)) : forma(h, d, W));
  const treme = enchendo ? (pressao > 0.85 ? (pressao - 0.85) * 9 * Math.sin(t * 40) : 0) : 1.6 * quente * Math.sin(t * 47);
  const ds = Array.from({ length: 101 }, (_, i) => i * 3.5);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/><rect x="-800" y="${MAR_V}" width="2600" height="400" fill="#5fb0e6"/><path d="M-800 ${BASE}V356Q-300 340 100 358T700 352T1800 360V${BASE}z" fill="#3f7fae"/>`;
  // Manto: sobe no meio e se abre para os lados, arrastando as placas.
  s += `<rect x="-800" y="${BASE + 20}" width="2600" height="3000" fill="#d9551a"/><rect x="-800" y="560" width="2600" height="3000" fill="#b23c10"/><path d="M${X - 210} 640Q${X - 70} 600 ${X - 46} ${PLACA}H${X + 46}Q${X + 70} 600 ${X + 210} 640z" fill="#ff8a2a"/><path d="M${X - 90} 640Q${X - 26} 590 ${X - 20} ${PLACA}H${X + 20}Q${X + 26} 590 ${X + 90} 640z" fill="#ffc04d"/>`;
  for (let i = 0; i < 5; i++) for (const l of [-1, 1]) {
    const q = (i / 5 + t * 0.07) % 1;
    // Sobe até a base das placas e depois segue para o lado.
    const [x, y, g] = q < 0.35 ? [X + l * 34, 600 - (q / 0.35) * 70, -90] : [X + l * (34 + ((q - 0.35) / 0.65) * 330), 530 + ((q - 0.35) / 0.65) * 14, l > 0 ? 0 : 180];
    s += `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${g})" d="M-13-8L11 0-13 8-6 0z" fill="#ffe8a3" opacity="${f1(Math.min(1, q * 6, (1 - q) * 6))}"/>`;
  }
  // As duas placas e as faixas de rocha nova, cada vez mais longe do meio.
  for (const l of [-1, 1]) {
    const lado = (a: number, b: number, cor: string, risco = '#1f2630') => `<path d="M${f1(X + l * a)} ${BASE}H${f1(X + l * b)}V${PLACA}H${f1(X + l * a)}z" fill="${cor}" stroke="${risco}" stroke-width="1.500"/>`;
    s += lado(D, 1300, '#46505e');
    for (let i = 0; i < 16; i++) s += `<path d="M${f1(X + l * (D + 34 + i * 62))} ${BASE + 14}v${PLACA - BASE - 28}" stroke="#5f6b7b" stroke-width="5" stroke-linecap="round"/>`;
    for (let c = 0; c < feitas; c++) s += lado(D - (c + 1) * PASSO_D, D - c * PASSO_D, c % 2 ? '#7a6358' : '#91786a');
  }
  // Rocha empilhada em erupções antigas: foi dividida ao meio e levada embora.
  if (!enchendo) s += `<path d="M${X - W} ${BASE}${ds.filter((d) => d <= W).reverse().map((d) => `L${f1(X - d)} ${f1(BASE - topo(d))}`).join('')}${ds.filter((d) => d <= W).map((d) => `L${f1(X + d)} ${f1(BASE - topo(d))}`).join('')}L${X + W} ${BASE}z" fill="${quente > 0.05 ? '#8a3b1e' : '#91786a'}" stroke="#2f241e" stroke-width="1.500"/>`;
  for (let c = feitas; c >= 0; c--) {
    const nasceu = PASSO_D * c;
    const [hc, wc, fora] = [altura(m, c), largura(nasceu), D - nasceu];
    for (const l of [-1, 1]) {
      const pts = ds.filter((d) => d <= wc).map((d) => `${f1(X + l * (d + fora))} ${f1(BASE - Math.min(forma(hc, d, wc), topo(d + fora) + (enchendo ? 1 : 0)))}`);
      s += `<path d="M${f1(X + l * fora)} ${BASE}L${pts.join('L')}L${f1(X + l * (wc + fora))} ${BASE}z" fill="${c % 2 ? '#6d5a50' : '#5b6675'}" stroke="#2a2f38" stroke-width="1.300"/>`;
    }
  }
  // Magma: sobe do manto pela fenda, transborda e esfria.
  const boca = BASE - topo(0) - (enchendo ? 0 : 1);
  const nivel = enchendo ? PLACA + 6 - (PLACA + 6 - (BASE - forma(hAntes, 0, 1) + 16)) * Math.max(0, pressao - 0.12) / 0.88 : boca;
  const mf = Math.max(1.5, fenda);
  const corMagma = quente || enchendo ? '#ff6a1a' : '#91786a';
  if (enchendo) s += `<path d="M${f1(X - mf)} ${PLACA}V${f1(BASE - hAntes)}H${f1(X + mf)}V${PLACA}z" fill="#1b3a57"/>`;
  s += `<path d="M${f1(X - mf - 5)} ${PLACA + 14}L${f1(X - mf)} ${PLACA - 8}V${f1(nivel)}Q${X} ${f1(nivel - 7)} ${f1(X + mf)} ${f1(nivel)}V${PLACA - 8}L${f1(X + mf + 5)} ${PLACA + 14}z" fill="${corMagma}"/>`;
  if (enchendo || quente) {
    s += `<path d="M${X} ${PLACA + 40}V${f1(nivel + 5)}" stroke="#ffe066" stroke-width="${f1(Math.max(2, mf * 0.55))}" stroke-dasharray="14 11" stroke-dashoffset="${f1(-t * (enchendo ? 26 : 60))}" stroke-linecap="round" opacity="${f1(enchendo ? 1 : quente)}"/>`;
    for (let i = 0; i < 9; i++) { const q = (i / 9 + t * (enchendo ? 0.09 : 0.3)) % 1; s += `<circle cx="${f1(X + mf * 0.6 * Math.sin(i * 2.4))}" cy="${f1(PLACA + 30 - q * (PLACA + 30 - nivel))}" r="${f1(2 + 2.5 * q)}" fill="#fff3bf" opacity="${f1(enchendo ? 0.9 : quente)}"/>`; }
  }
  const naAgua = boca > MAR_V;
  if (!enchendo) {
    // Lava em almofadas: escorre para os dois lados e escurece ao esfriar.
    const ate = Math.min(1, f * 1.7) * W * 0.9;
    for (const l of [-1, 1]) for (let d = 6, i = 0; d < ate; d += 13, i++) {
      const idade = Math.max(0, f * 1.7 - d / (W * 0.9));
      const frio = Math.min(1, idade * 1.1 + (1 - quente));
      const y = BASE - topo(d) - 3;
      s += `<ellipse cx="${f1(X + l * d)}" cy="${f1(y)}" rx="10" ry="7" fill="#4a3a33"/><ellipse cx="${f1(X + l * d)}" cy="${f1(y)}" rx="${f1(9 - 1.5 * (i % 2))}" ry="6" fill="${i % 3 ? '#ff6a1a' : '#ff9d3c'}" opacity="${f1(1 - frio * 0.95)}"/>`;
    }
    if (quente) {
      s += `<circle cx="${X}" cy="${f1(boca)}" r="${f1(30 * quente)}" fill="url(#t-magma)"/>`;
      const jorro = naAgua ? 0.45 : 0.95;
      for (let i = 0; i < 22; i++) { const q = (t + i * 0.29) % 1.5; const vx = Math.sin(i * 12.9) * 40; const vy = (60 + 30 * Math.abs(Math.sin(i * 7.3))) * jorro; const [x, y] = [X + vx * q, boca - 1.7 * vy * q + 62 * q * q]; if (y < BASE - topo(x - X) + 4) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${3 + (i % 3)}" fill="${i % 2 ? '#ff7a1a' : '#ffe066'}" opacity="${f1(quente)}"/>`; }
    }
  }
  // Água por cima, vapor e ilha.
  const ilha = ds.filter((d) => topo(d) > BASE - MAR_V && (!enchendo || d > fenda));
  s += `<rect x="-800" y="${MAR_V}" width="2600" height="${BASE - MAR_V}" fill="#2f8fd6" fill-opacity=".2"/>`;
  const margem = ilha.length ? ilha[ilha.length - 1] : 0;
  s += `<path d="M-800 ${MAR_V}H${f1(X - margem)}M${f1(X + margem)} ${MAR_V}H1800" stroke="#e6f5ff" stroke-width="4"/>`;
  if (!enchendo && quente) for (let i = 0; i < 14; i++) { const q = (i / 14 + t * 0.4) % 1; const y = naAgua ? boca - q * (boca - MAR_V) : boca - q * 80; s += `<circle cx="${f1(X + (14 + q * 20) * Math.sin(i * 2 + t))}" cy="${f1(y - 8)}" r="${f1(4 + q * 11)}" fill="#fff" opacity="${f1(0.75 * quente * (1 - q * 0.7))}"/>`; }
  // Marcos presos às placas: dá para ver que elas andam.
  for (const [l, letra, cor] of [[-1, 'A', '#e03131'], [1, 'B', '#1971c2']] as const) {
    const x = X + l * (D + 214);
    s += `<path d="M${f1(x)} ${BASE}v-54" stroke="#14182b" stroke-width="4"/><path d="M${f1(x)} ${BASE - 54}h32l-8 11 8 11h-32z" fill="${cor}" stroke="#14182b" stroke-width="1.500"/><text x="${f1(x + 12)}" y="${BASE - 37}" text-anchor="middle" style="fill:#fff;font-size:16px">${letra}</text>`;
    const alga = X + l * (D + 268);
    s += `<path d="M${f1(alga)} ${BASE}q${f1(7 * Math.sin(t))}-16 0-30M${f1(alga + 9)} ${BASE}q${f1(6 * Math.sin(t + 1))}-12 0-22" stroke="#2f9e44" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    // Seta grande: cheia enquanto a placa anda.
    s += `<path transform="translate(${f1(X + l * (D + 118))} ${BASE + 46}) scale(${l} 1)" d="M-34-11H10v-14L44 0 10 25V11h-44z" fill="${enchendo ? '#fff' : '#aeb6c2'}" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/>`;
  }
  s += `<g transform="translate(790 ${f1(MAR_V - 3 + 2 * Math.sin(t * 1.4))})"><path d="M-30-6H30L21 9h-42z" fill="#e8590c" stroke="#14182b" stroke-width="2.500"/><path d="M-14-6v-13h22v13" fill="#fff" stroke="#14182b" stroke-width="2.500"/></g>`;
  if (mostrar.has('nomes')) s += texto('placa', X - D - 196, BASE + 78) + texto('placa', X + D + 196, BASE + 78) + texto('o manto quente sobe', X, 590) + (enchendo ? (pressao > 0.3 ? texto('a fenda abre', X, BASE - hAntes - 16) : '') : texto('rocha nova', X + W * 0.62, BASE - topo(W * 0.62) - 18));
  const cor = pressao < 0.5 ? '#37b24d' : pressao < 0.8 ? '#f59f00' : '#e03131';
  s += `<rect x="146" y="12" width="318" height="84" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="162" y="40">${enchendo ? 'as placas se afastam' : 'o magma sai!'}</text><rect x="162" y="54" width="286" height="24" rx="12" fill="#e9ecf5"/><rect x="162" y="54" width="${f1(Math.max(8, 286 * (enchendo ? pressao : 1 - f)))}" height="24" rx="12" fill="${enchendo ? cor : '#e03131'}"/>`;
  const vezes = feitas + (enchendo ? 0 : 1);
  s += `<rect x="560" y="12" width="294" height="60" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="707" y="38" text-anchor="middle">${naAgua ? 'Vulcão submarino' : 'Nasceu uma ilha!'}</text><text x="707" y="61" text-anchor="middle" class="miudo">${vezes} erupç${vezes === 1 ? 'ão' : 'ões'}</text>`;
  return `<g transform="translate(${f1(treme)} ${f1(treme * 0.5)})">${s}</g>`;
}

export function cenaVulcao(m: Magma, t: number, mostrar: ReadonlySet<string>) {
  if (m.origem === 'dorsal') return cenaDorsal(m, t, mostrar);
  const { feitas, enchendo, pressao, f } = estadoEm(t);
  const e = explosao(m);
  const larg = FORMA[m.espesso].larg;
  const [lava, brilho] = CORES_LAVA[m.espesso];
  const grande = e >= 4;
  const h = altura(m, feitas + (enchendo ? 0 : f));
  // Na explosão gigante, o topo desaba e fica uma caldeira.
  const boca = grande ? (feitas > 0 ? 34 : 14) + (enchendo ? 0 : 26 * f) : m.espesso === 0 ? 20 : 13;
  const topo = (d: number, k = 0) => { const kk = k / 9; const alt = perfil(m, h * (1 - kk * kk * 0.9), d, larg * (1 - kk * 0.25)); const teto = perfil(m, h, boca, larg) - (Math.abs(d) < boca ? 9 * (1 - Math.abs(d) / boca) + 3 : 0); return Math.min(alt, Math.abs(d) < boca ? teto : 999); };
  const yBoca = BASE - topo(0);
  const ativa = !enchendo && f > 0.01 && f < 0.94;
  const forca = ativa ? Math.min(1, f * 6) * Math.min(1, (0.96 - f) * 5) : 0;
  const treme = enchendo ? (pressao > 0.75 ? (pressao - 0.75) * 7 * Math.sin(t * 40) : 0) : forca * (1 + e) * 1.1 * Math.sin(t * 47);
  const cinzaNoCeu = e >= 3 ? (enchendo ? Math.max(0, feitas ? 0.6 - pressao * 2 : 0) : Math.min(1, f * 1.6)) : 0;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/><rect x="-2000" y="-2000" width="5000" height="2600" fill="#4a4f5c" opacity="${f1(cinzaNoCeu * 0.6)}"/>`;
  s += `<path d="M-800 ${BASE}V330Q60 270 260 330T760 320T1300 330V${BASE}z" fill="#a8c99a" opacity="0.8"/>`;
  // Coluna de cinzas, atrás da montanha.
  if (e >= 2 && !enchendo) {
    const alto = Math.min(1, f * 3.2) * [0, 0, 90, 190, 330][e];
    const n = [0, 0, 9, 16, 30][e];
    const viva = Math.min(1, (1 - f) * 5);
    for (let i = 0; i < n; i++) {
      const q = ((i / n + t * 0.22) % 1);
      const y = yBoca - q * alto;
      const abre = e === 4 && y < 74 ? (74 - y) * 1.9 : 0;
      const lado = i % 2 ? 1 : -1;
      const r = (12 + q * [0, 0, 18, 32, 50][e]) * (0.85 + 0.25 * Math.sin(i * 2.4));
      s += `<circle cx="${f1(CX + 10 * Math.sin(i * 1.7 + t) * q + lado * abre + q * q * 60)}" cy="${f1(Math.max(y, e === 4 ? 26 : -40))}" r="${f1(r)}" fill="${['#5a6068', '#6d747d', '#4b5057', '#80878f'][i % 4]}" opacity="${f1(viva * (0.95 - q * 0.25))}"/>`;
    }
    if (e === 4 && f > 0.25 && f < 0.85) { // nuvem em guarda-chuva levada pelo vento
      const a = Math.min(1, (f - 0.25) * 2.4);
      for (let i = 0; i < 16; i++) s += `<ellipse cx="${f1(CX - 170 * a + (i / 15) * (560 * a))}" cy="${f1(40 + 9 * Math.sin(i * 1.9 + t * 0.7))}" rx="52" ry="${f1(26 + 7 * Math.sin(i))}" fill="${['#5a6068', '#6d747d', '#747b84'][i % 3]}" opacity=".9"/>`;
      if ((t * 0.55) % 1 < 0.16) s += `<path d="M${CX + 26} 90l-15 34h15l-18 40" fill="none" stroke="#fff3bf" stroke-width="4"/>`;
    }
  }
  // Montanha: fatias do fundo para a frente.
  const xs = Array.from({ length: 121 }, (_, i) => -360 + i * 6);
  s += `<rect x="-800" y="${BASE - 50}" width="2600" height="60" fill="#9cc07f"/><path d="M-800 ${BASE - 50}H1800" stroke="#86ad6a" stroke-width="2"/>`;
  for (let k = 7; k >= 1; k--) {
    const linha = xs.filter((d) => topo(d, k) > 0.4).map((d) => `${CX + d + k * 3} ${f1(BASE - topo(d, k) - k * 7 + Math.min(1, topo(d, k) / 20) * 3 * Math.sin(d * 0.11 + k * 2))}`).join('L');
    s += `<path d="M${linha}z" fill="${e >= 3 ? ['#8b8478', '#8f887c'][k % 2] : ['#7f8a5c', '#838e60'][k % 2]}"/>`;
  }
  // Corte: subsolo, câmara e camadas das erupções anteriores.
  s += `<rect x="-800" y="${BASE}" width="2600" height="400" fill="#b98f63"/><path d="M-800 ${BASE + 48}H1800M-800 ${BASE + 104}H1800" stroke="#a2794f" stroke-width="20"/><rect x="-800" y="560" width="2600" height="3000" fill="#a8320e"/>`;
  const camadas = feitas + (enchendo ? 0 : 1);
  for (let c = camadas; c >= 0; c--) {
    const hc = c > feitas ? h : altura(m, c);
    const linha = xs.filter((d) => Math.abs(d) <= larg).map((d) => `${CX + d} ${f1(BASE - Math.min(perfil(m, hc, d, larg), topo(d)))}`);
    s += `<path d="M${linha.join('L')}z" fill="${m.espesso === 0 ? ['#6f6259', '#81736a'][c % 2] : c % 2 ? '#c9b79c' : '#7d6e63'}" stroke="#3b2f27" stroke-width="1.200"/>`;
  }
  // Câmara de magma: incha quando enche.
  const cheia = enchendo ? pressao : 1 - f * 0.75;
  const [rx, ry] = [66 + 22 * cheia, 26 + 12 * cheia];
  const cy = 512;
  if (m.origem === 'subducao') s += `<path d="M-300 484L300 660L700 778H420L-300 566z" fill="#4b5563"/><path d="M-300 484L300 660" stroke="#8fd0ff" stroke-width="5" stroke-dasharray="4 14" stroke-dashoffset="${f1(-t * 9)}"/>`;
  if (m.origem === 'quente') s += `<path d="M${CX - 46} 660Q${CX - 24} 600 ${CX - 60} 552h120Q${CX + 24} 600 ${CX + 46} 660z" fill="#ffb347"/>`;
  for (let i = 0; i < 6; i++) { const q = (i / 6 + t * 0.08) % 1; const x0 = m.origem === 'subducao' ? CX - 60 + i * 24 : CX + (i % 3 - 1) * 16; s += `<ellipse cx="${f1(x0 + (CX - x0) * q)}" cy="${f1(640 - q * 104)}" rx="${f1(6 + 3 * q)}" ry="${f1(9 + 3 * q)}" fill="${lava}" stroke="${brilho}" stroke-width="2" opacity="${f1(Math.min(1, q * 5, (1 - q) * 5))}"/>`; }
  const larguraTubo = 9 + 3 * m.espesso;
  s += `<ellipse cx="${CX}" cy="${cy}" rx="${f1(rx + 9)}" ry="${f1(ry + 8)}" fill="#7a2e0b"/><ellipse cx="${CX}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${lava}"/><ellipse cx="${CX - 12}" cy="${cy - 5}" rx="${f1(rx * 0.6)}" ry="${f1(ry * 0.5)}" fill="${brilho}" opacity=".7"/>`;
  const sobeAte = enchendo ? cy - ry - (cy - ry - yBoca - 34) * Math.max(0, pressao - 0.25) / 0.75 : yBoca + 5;
  s += `<path d="M${CX} ${cy - ry}V${f1(yBoca + 4)}" stroke="#3b2f27" stroke-width="${larguraTubo + 7}"/><path d="M${CX} ${f1(cy - ry + 6)}V${f1(sobeAte)}" stroke="${lava}" stroke-width="${larguraTubo}" stroke-linecap="round"/>`;
  const bolhas = [5, 12, 22][m.gas];
  for (let i = 0; i < bolhas; i++) {
    const q = (i / bolhas + t * (enchendo ? 0.06 : 0.32) * (m.espesso === 2 && enchendo ? 0.5 : 1)) % 1;
    const y = cy + ry * 0.6 - q * (cy + ry * 0.6 - sobeAte);
    const dentroDaCamara = y > cy - ry;
    s += `<circle cx="${f1(CX + (dentroDaCamara ? 0.75 * rx * Math.sin(i * 2.7) * Math.max(0.1, 1 - Math.abs(y - cy) / ry * 0.6) : 4 * Math.sin(i * 3)))}" cy="${f1(y)}" r="${f1(2 + 3.4 * q * (y < cy ? 1.3 : 1))}" fill="#fff8e1" stroke="${lava}" stroke-width="1"/>`;
  }
  // Lava que escorre na frente.
  if (e <= 2) {
    const ate = enchendo ? 0 : Math.min(1, f * 1.5) * (m.espesso === 0 ? larg * 0.97 : larg * 0.72);
    for (const lado of [-1, 1]) {
      const pts = xs.filter((d) => d * lado >= boca - 3 && d * lado <= ate).map((d) => `${CX + d} ${f1(BASE - topo(d) - 2)}`);
      if (pts.length > 1) { const d = `M${(lado < 0 ? pts.reverse() : pts).join('L')}`; const o = f > 0.85 ? (1 - f) / 0.15 : 1; s += `<path d="${d}" fill="none" stroke="#4a2417" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${lava}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(o)}"/><path d="${d}" fill="none" stroke="${brilho}" stroke-width="4" stroke-dasharray="16 12" stroke-dashoffset="${f1(-t * (m.espesso ? 12 : 34))}" opacity="${f1(o)}"/>`; }
    }
  }
  // Fontes e pedaços lançados: voo de projétil.
  const jorro = [0.35, 1, 1.1, 1.35, 1.6][e];
  if (forca && jorro) for (let i = 0; i < 18 + e * 7; i++) {
    const ciclo = 1.7;
    const q = ((t + i * 0.37) % ciclo);
    const vx = Math.sin(i * 12.9) * (24 + 22 * e);
    const vy = (62 + 26 * Math.abs(Math.sin(i * 7.3))) * jorro;
    const [x, y] = [CX + vx * q, yBoca - 1.75 * vy * q + 62 * q * q];
    if (y < BASE - topo(x - CX) + 6) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1((e >= 3 ? 4.5 : 3.6) + (i % 3))}" fill="${e >= 3 && i % 2 ? '#3f3a37' : i % 2 ? lava : brilho}"${e >= 3 ? ' stroke="#ff7a1a" stroke-width="1.500"' : ''} opacity="${f1(forca)}"/>`;
  }
  if (forca) s += `<circle cx="${CX}" cy="${f1(yBoca)}" r="${f1(22 + 9 * e * forca)}" fill="url(#t-magma)" opacity=".9"/>`;
  // Nuvem ardente desce as encostas na explosão gigante.
  if (grande && f > 0.42 && f < 0.95) {
    const q = Math.min(1, (f - 0.42) * 3.4);
    const o = Math.min(1, (0.95 - f) * 7);
    for (const lado of [-1, 1]) for (let i = 0; i < 22; i++) {
      const d = lado * (boca + (i / 21) * q * (larg + 90));
      const y = BASE - topo(d);
      s += `<circle cx="${f1(CX + d + 9 * Math.sin(i * 3.7))}" cy="${f1(y - 9 - 20 * Math.abs(Math.sin(i * 1.6 + t * 4)) * (0.4 + i / 30))}" r="${f1(13 + 13 * (i / 21) + 6 * Math.sin(i * 2.2 + t * 5))}" fill="${['#8d857c', '#a39a90', '#776f67'][i % 3]}" opacity="${f1(o * 0.93)}"/>`;
    }
  }
  // Vila.
  const cinza = e >= 3 ? (enchendo ? (feitas ? Math.max(0, 1 - pressao * 1.4) : 0) : Math.min(1, Math.max(0, (f - 0.3) * 2))) : 0;
  s += [[726, '#e03131'], [768, '#1971c2'], [812, '#2b8a3e'], [850, '#e8590c']].map(([x, cor]) => casinha(x as number, BASE + 1, cor as string, cinza)).join('');
  if (cinza && !enchendo) s += Array.from({ length: 46 }, (_, i) => `<circle cx="${f1(560 + ((i * 53 + t * 30) % 340))}" cy="${f1(110 + ((i * 71 + t * 95) % 290))}" r="2.400" fill="#5a6068"/>`).join('');
  s += `<path d="M640 ${BASE}H1800" stroke="${cinza > 0.2 ? '#8d939a' : '#6fa552'}" stroke-width="${f1(5 + cinza * 6)}"/>`;
  if (mostrar.has('nomes')) s += texto('câmara de magma', CX + 196, 520) + texto('conduto', CX + 66, BASE + 56) + texto('cratera', CX - 70, yBoca - 8) + texto('vila', 790, BASE + 28) + texto({ subducao: 'a placa que afunda solta água', quente: 'coluna de rocha quente' }[m.origem], m.origem === 'subducao' ? 310 : CX + 200, 584) + (camadas > 1 ? texto('camadas de erupções antigas', CX - 150, BASE + 26) : '');
  if (enchendo) s += [0, 1, 2, 3].map((i) => { const q = (i / 4 + t * 0.12) % 1; return `<circle cx="${f1(CX + 10 * Math.sin(q * 6 + i) + q * 26)}" cy="${f1(yBoca - 4 - q * 62)}" r="${f1(5 + q * 13)}" fill="#fff" opacity="${f1((0.35 + pressao * 0.5) * (1 - q))}"/>`; }).join('');
  // Medidor de pressão e situação.
  const cor = pressao < 0.5 ? '#37b24d' : pressao < 0.8 ? '#f59f00' : '#e03131';
  const nivel = enchendo ? pressao : 1 - f;
  s += `<rect x="146" y="12" width="318" height="84" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="162" y="40">${enchendo ? 'pressão do gás' : 'EM ERUPÇÃO!'}</text><rect x="162" y="54" width="286" height="24" rx="12" fill="#e9ecf5"/><rect x="162" y="54" width="${f1(Math.max(8, 286 * nivel))}" height="24" rx="12" fill="${enchendo ? cor : '#e03131'}"/>`;
  s += `<rect x="560" y="12" width="294" height="60" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="707" y="38" text-anchor="middle">${enchendo && !feitas ? 'Vulcão em repouso' : TIPOS_V[e].nome}</text><text x="707" y="61" text-anchor="middle" class="miudo">${feitas + (enchendo ? 0 : 1)} erupç${feitas + (enchendo ? 0 : 1) === 1 ? 'ão' : 'ões'}${enchendo && !feitas ? '' : ` · ${TIPOS_V[e].iev}`}</text>`;
  return `<g transform="translate(${f1(treme)} ${f1(treme * 0.5)})">${s}</g>`;
}
