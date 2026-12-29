/** Laboratório de vulcão: origem, viscosidade e gás do magma decidem o tipo de erupção e a forma da montanha. */
import { texto } from './mapa';

export type Origem = 'subducao' | 'quente' | 'dorsal';
export interface Magma { origem: Origem; /** 0 fluido, 1 médio, 2 espesso */ espesso: number; /** 0 pouco, 1 médio, 2 muito */ gas: number }
export const ORIGENS: Record<Origem, { nome: string; espesso: number; gas: number; porque: string }> = {
  subducao: { nome: 'Placa que mergulha', espesso: 2, gas: 2, porque: 'A placa que afunda solta água, e a água faz o manto derreter. O magma sai espesso e cheio de gás.' },
  quente: { nome: 'Ponto quente', espesso: 0, gas: 1, porque: 'Rocha muito quente sobe do fundo do manto e derrete perto da superfície. O magma sai fluido.' },
  dorsal: { nome: 'Placas que se afastam, no mar', espesso: 0, gas: 0, porque: 'O manto sobe no espaço aberto e derrete porque a pressão diminui. A lava esfria na água e pode formar uma ilha.' },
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

export function cenaVulcao(m: Magma, t: number, mostrar: ReadonlySet<string>) {
  const { feitas, enchendo, pressao, f } = estadoEm(t);
  const e = explosao(m);
  const mar = m.origem === 'dorsal';
  const larg = mar ? 250 : FORMA[m.espesso].larg;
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
  const cinzaNoCeu = !mar && e >= 3 ? (enchendo ? Math.max(0, feitas ? 0.6 - pressao * 2 : 0) : Math.min(1, f * 1.6)) : 0;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#t-ceu)"/><rect x="-2000" y="-2000" width="5000" height="2600" fill="#4a4f5c" opacity="${f1(cinzaNoCeu * 0.6)}"/>`;
  s += `<path d="M-800 ${BASE}V330Q60 270 260 330T760 320T1300 330V${BASE}z" fill="${mar ? '#7cb9e8' : '#a8c99a'}" opacity="${mar ? 0 : 0.8}"/>`;
  // Coluna de cinzas, atrás da montanha.
  if (e >= 2 && !mar && !enchendo) {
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
  s += `<rect x="-800" y="${BASE - 50}" width="2600" height="60" fill="${mar ? '#4a5563' : '#9cc07f'}"/><path d="M-800 ${BASE - 50}H1800" stroke="${mar ? '#5d6979' : '#86ad6a'}" stroke-width="2"/>`;
  for (let k = 7; k >= 1; k--) {
    const linha = xs.filter((d) => topo(d, k) > 0.4).map((d) => `${CX + d + k * 8} ${f1(BASE - topo(d, k) - k * 7 + Math.min(1, topo(d, k) / 20) * 3 * Math.sin(d * 0.11 + k * 2))}`).join('L');
    s += `<path d="M${linha}z" fill="${mar ? ['#46505e', '#495463'][k % 2] : e >= 3 ? ['#8b8478', '#8f887c'][k % 2] : ['#7f8a5c', '#838e60'][k % 2]}"/>`;
  }
  // Corte: subsolo, câmara e camadas das erupções anteriores.
  s += `<rect x="-800" y="${BASE}" width="2600" height="400" fill="#b98f63"/><path d="M-800 ${BASE + 48}H1800M-800 ${BASE + 104}H1800" stroke="#a2794f" stroke-width="20"/><rect x="-800" y="560" width="2600" height="3000" fill="#a8320e"/>`;
  const camadas = feitas + (enchendo ? 0 : 1);
  for (let c = camadas; c >= 0; c--) {
    const hc = c > feitas ? h : altura(m, c);
    const linha = xs.filter((d) => Math.abs(d) <= larg).map((d) => `${CX + d} ${f1(BASE - Math.min(perfil(m, hc, d, larg), topo(d)))}`);
    s += `<path d="M${linha.join('L')}z" fill="${mar ? ['#5b6675', '#6a7686'][c % 2] : m.espesso === 0 ? ['#6f6259', '#81736a'][c % 2] : c % 2 ? '#c9b79c' : '#7d6e63'}" stroke="#3b2f27" stroke-width="1.200"/>`;
  }
  // Câmara de magma: incha quando enche.
  const cheia = enchendo ? pressao : 1 - f * 0.75;
  const [rx, ry] = [66 + 22 * cheia, 26 + 12 * cheia];
  const cy = 512;
  if (m.origem === 'subducao') s += `<path d="M-300 484L300 660L700 778H420L-300 566z" fill="#4b5563"/><path d="M-300 484L300 660" stroke="#8fd0ff" stroke-width="5" stroke-dasharray="4 14" stroke-dashoffset="${f1(-t * 9)}"/>`;
  if (m.origem === 'quente') s += `<path d="M${CX - 46} 660Q${CX - 24} 600 ${CX - 60} 552h120Q${CX + 24} 600 ${CX + 46} 660z" fill="#ffb347"/>`;
  if (mar) s += `<path d="M-800 ${BASE + 60}H${CX - 40}L${CX - 90} 560H-300zM1400 ${BASE + 60}H${CX + 40}L${CX + 90} 560H1800z" fill="#4b5563" opacity=".75"/>`;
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
  if (e <= 2 || mar) {
    const ate = enchendo ? 0 : Math.min(1, f * 1.5) * (m.espesso === 0 ? larg * 0.97 : larg * 0.72);
    for (const lado of [-1, 1]) {
      const pts = xs.filter((d) => d * lado >= boca - 3 && d * lado <= ate).map((d) => `${CX + d} ${f1(BASE - topo(d) - 2)}`);
      if (pts.length > 1) { const d = `M${(lado < 0 ? pts.reverse() : pts).join('L')}`; const o = f > 0.85 ? (1 - f) / 0.15 : 1; s += `<path d="${d}" fill="none" stroke="#4a2417" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${lava}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(o)}"/><path d="${d}" fill="none" stroke="${brilho}" stroke-width="4" stroke-dasharray="16 12" stroke-dashoffset="${f1(-t * (m.espesso ? 12 : 34))}" opacity="${f1(o)}"/>`; }
    }
  }
  // Fontes e pedaços lançados: voo de projétil.
  const jorro = mar ? (h > BASE - MAR_V ? 0.8 : 0) : [0.35, 1, 1.1, 1.35, 1.6][e];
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
  if (grande && !mar && f > 0.42 && f < 0.95) {
    const q = Math.min(1, (f - 0.42) * 3.4);
    const o = Math.min(1, (0.95 - f) * 7);
    for (const lado of [-1, 1]) for (let i = 0; i < 22; i++) {
      const d = lado * (boca + (i / 21) * q * (larg + 90));
      const y = BASE - topo(d);
      s += `<circle cx="${f1(CX + d + 9 * Math.sin(i * 3.7))}" cy="${f1(y - 9 - 20 * Math.abs(Math.sin(i * 1.6 + t * 4)) * (0.4 + i / 30))}" r="${f1(13 + 13 * (i / 21) + 6 * Math.sin(i * 2.2 + t * 5))}" fill="${['#8d857c', '#a39a90', '#776f67'][i % 3]}" opacity="${f1(o * 0.93)}"/>`;
    }
  }
  // Vila e mar.
  if (mar) {
    const ilha = xs.filter((d) => topo(d) > BASE - MAR_V);
    const esq = ilha.length ? CX + ilha[0] : null;
    const dir = ilha.length ? CX + ilha[ilha.length - 1] : null;
    const onda = `M-800 ${MAR_V}H1800V${BASE}H-300z`;
    s += `<path d="${onda}" fill="#2f8fd6" fill-opacity=".5"/>${esq !== null ? `<path d="M${xs.filter((d) => topo(d) > BASE - MAR_V - 4).map((d) => `${CX + d} ${f1(BASE - topo(d))}`).join('L')}z" fill="#5b6675" stroke="#3b2f27" stroke-width="2"/>` : ''}<path d="M-800 ${MAR_V}H${esq ?? 1400}${dir !== null ? `M${dir} ${MAR_V}H1800` : ''}" stroke="#e6f5ff" stroke-width="4" fill="none"/>`;
    if (forca) for (let i = 0; i < 12; i++) { const q = (i / 12 + t * 0.4) % 1; const y = h < BASE - MAR_V ? yBoca - q * (yBoca - MAR_V) : MAR_V - q * 90; s += `<circle cx="${f1(CX + 20 * Math.sin(i * 2 + t))}" cy="${f1(y - 6)}" r="${f1(6 + q * 14)}" fill="#fff" opacity="${f1(0.8 * (1 - q * 0.7))}"/>`; }
    s += `<g transform="translate(790 ${f1(MAR_V - 3 + 2 * Math.sin(t * 1.4))})"><path d="M-30-6H30L21 9h-42z" fill="#e8590c" stroke="#14182b" stroke-width="2.500"/><path d="M-14-6v-13h22v13" fill="#fff" stroke="#14182b" stroke-width="2.500"/></g>`;
  } else {
    const cinza = e >= 3 ? (enchendo ? (feitas ? Math.max(0, 1 - pressao * 1.4) : 0) : Math.min(1, Math.max(0, (f - 0.3) * 2))) : 0;
    s += [[726, '#e03131'], [768, '#1971c2'], [812, '#2b8a3e'], [850, '#e8590c']].map(([x, cor]) => casinha(x as number, BASE + 1, cor as string, cinza)).join('');
    if (cinza && !enchendo) s += Array.from({ length: 46 }, (_, i) => `<circle cx="${f1(560 + ((i * 53 + t * 30) % 340))}" cy="${f1(110 + ((i * 71 + t * 95) % 290))}" r="2.400" fill="#5a6068"/>`).join('');
    s += `<path d="M640 ${BASE}H1800" stroke="${cinza > 0.2 ? '#8d939a' : '#6fa552'}" stroke-width="${f1(5 + cinza * 6)}"/>`;
  }
  if (mostrar.has('nomes')) s += texto('câmara de magma', CX + 196, 520) + texto('conduto', CX + 66, BASE + 56) + texto('cratera', CX - 70, yBoca - 8) + (mar ? '' : texto('vila', 790, BASE + 28)) + texto({ subducao: 'a placa que afunda solta água', quente: 'coluna de rocha quente', dorsal: 'as placas se afastam' }[m.origem], m.origem === 'subducao' ? 310 : CX + 200, 584) + (camadas > 1 && !mar ? texto('camadas de erupções antigas', CX - 150, BASE + 26) : '');
  if (!mar && enchendo) s += [0, 1, 2, 3].map((i) => { const q = (i / 4 + t * 0.12) % 1; return `<circle cx="${f1(CX + 10 * Math.sin(q * 6 + i) + q * 26)}" cy="${f1(yBoca - 4 - q * 62)}" r="${f1(5 + q * 13)}" fill="#fff" opacity="${f1((0.35 + pressao * 0.5) * (1 - q))}"/>`; }).join('');
  // Medidor de pressão e situação.
  const cor = pressao < 0.5 ? '#37b24d' : pressao < 0.8 ? '#f59f00' : '#e03131';
  const nivel = enchendo ? pressao : 1 - f;
  s += `<rect x="146" y="${mar || e < 4 ? 12 : 12}" width="318" height="84" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="162" y="40">${enchendo ? 'pressão do gás' : 'EM ERUPÇÃO!'}</text><rect x="162" y="54" width="286" height="24" rx="12" fill="#e9ecf5"/><rect x="162" y="54" width="${f1(Math.max(8, 286 * nivel))}" height="24" rx="12" fill="${enchendo ? cor : '#e03131'}"/>`;
  s += `<rect x="560" y="12" width="294" height="60" rx="13" fill="#fff" fill-opacity=".96" stroke="#c5cee8" stroke-width="2"/><text x="707" y="38" text-anchor="middle">${mar ? (h > BASE - MAR_V ? 'Nasceu uma ilha!' : 'Vulcão submarino') : enchendo && !feitas ? 'Vulcão em repouso' : TIPOS_V[e].nome}</text><text x="707" y="61" text-anchor="middle" class="miudo">${feitas + (enchendo ? 0 : 1)} erupç${feitas + (enchendo ? 0 : 1) === 1 ? 'ão' : 'ões'}${mar || (enchendo && !feitas) ? '' : ` · ${TIPOS_V[e].iev}`}</text>`;
  return `<g transform="translate(${f1(treme)} ${f1(treme * 0.5)})">${s}</g>`;
}
