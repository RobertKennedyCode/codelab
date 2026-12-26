/** Braço em corte e caminho do impulso em SVG (texto). */
import { bicepsComprimento, CAMINHOS, etapaEm, inicioDoMovimento, total, tricepsComprimento, type Caminho, type Musculo, type No } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const OMBRO = { x: 320, y: 140 };
export const COTOVELO = { x: 350, y: 410 };
const ANTEBRACO = 270;
/** Posição da mão para um ângulo de flexão. */
export const mao = (a: number) => {
  const r = (a * Math.PI) / 180;
  // 0°: antebraço quase esticado para baixo; 90°: horizontal.
  return { x: COTOVELO.x + ANTEBRACO * Math.sin(r), y: COTOVELO.y + ANTEBRACO * Math.cos(r) * 0.62 };
};
export const anguloDoPonto = (x: number, y: number) => (Math.atan2(x - COTOVELO.x, (y - COTOVELO.y) / 0.62) * 180) / Math.PI;

const osso = (a: { x: number; y: number }, b: { x: number; y: number }, l: number) =>
  `<g stroke-linecap="round"><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#8d7b4f" stroke-width="${l + 6}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#f8efd4" stroke-width="${l}"/><circle cx="${a.x}" cy="${a.y}" r="${l * 0.75}" fill="#f8efd4" stroke="#8d7b4f" stroke-width="3"/><circle cx="${b.x}" cy="${b.y}" r="${l * 0.65}" fill="#f8efd4" stroke="#8d7b4f" stroke-width="3"/></g>`;

/** Músculo entre duas inserções, mais grosso quando encurta, curvado para fora em `lado`. */
function musculo(a: { x: number; y: number }, b: { x: number; y: number }, encurtado: number, lado: number, ativo: boolean) {
  const grosso = 30 + (1 - encurtado) * 130;
  const mx = (a.x + b.x) / 2 + lado * 34;
  const my = (a.y + b.y) / 2;
  const tendao = (p: { x: number; y: number }) => `<path d="M${p.x} ${p.y}L${mx + (p.x - mx) * 0.72} ${my + (p.y - my) * 0.72}" stroke="#e9ecef" stroke-width="10" stroke-linecap="round"/>`;
  const s = { x: mx + (a.x - mx) * 0.75, y: my + (a.y - my) * 0.75 };
  const f = { x: mx + (b.x - mx) * 0.75, y: my + (b.y - my) * 0.75 };
  return `${tendao(a)}${tendao(b)}<path d="M${s.x} ${s.y}Q${mx + grosso} ${my} ${f.x} ${f.y}Q${mx - grosso} ${my} ${s.x} ${s.y}z" fill="${ativo ? '#e03131' : '#ffa8a8'}" stroke="#862e2e" stroke-width="4"/><path d="M${s.x} ${s.y}Q${mx} ${my} ${f.x} ${f.y}" fill="none" stroke="#862e2e" stroke-width="2" opacity=".6"/>`;
}

export function braco(angulo: number, ativo: Musculo | null, mostrar: ReadonlySet<string>) {
  const h = mao(angulo);
  const ux = (h.x - COTOVELO.x) / Math.hypot(h.x - COTOVELO.x, h.y - COTOVELO.y);
  const uy = (h.y - COTOVELO.y) / Math.hypot(h.x - COTOVELO.x, h.y - COTOVELO.y);
  const radio = { x: COTOVELO.x + ux * 60, y: COTOVELO.y + uy * 60 };
  const olecrano = { x: COTOVELO.x - ux * 32 - 8, y: COTOVELO.y - uy * 32 + 8 };
  const nervo = mostrar.has('nervos')
    ? `<path d="M${OMBRO.x - 90} ${OMBRO.y - 60}Q${OMBRO.x + 10} ${OMBRO.y} ${OMBRO.x + 42} 270T${COTOVELO.x + 14} ${COTOVELO.y - 6}L${h.x} ${h.y - 8}" fill="none" stroke="#fab005" stroke-width="7" stroke-linecap="round"/>`
    : '';
  const nomes = mostrar.has('nomes')
    ? texto('bíceps', 480, 250) + texto('tríceps', 200, 290) + texto('úmero', 210, 190) + texto('cotovelo', 250, 470) + texto('antebraço', (COTOVELO.x + h.x) / 2 + 40, (COTOVELO.y + h.y) / 2 + 55) + texto('tendão', 440, 110) + (mostrar.has('nervos') ? texto('nervo', 210, 55) : '')
    : '';
  return `<path d="M${OMBRO.x - 110} 60Q${OMBRO.x + 100} 70 ${OMBRO.x + 105} 260T${COTOVELO.x + 30} ${COTOVELO.y - 40}L${h.x} ${h.y - 40}Q${h.x + 50} ${h.y} ${h.x} ${h.y + 35}L${COTOVELO.x - 20} ${COTOVELO.y + 55}Q${OMBRO.x - 120} 390 ${OMBRO.x - 110} 60z" fill="#f1c27d" fill-opacity=".45" stroke="#a9744f" stroke-width="4"/>
    ${musculo({ x: OMBRO.x - 30, y: OMBRO.y - 10 }, olecrano, tricepsComprimento(angulo), -1, ativo === 'triceps')}
    ${osso(OMBRO, COTOVELO, 30)}${osso(olecrano, h, 17)}${osso(radio, { x: h.x, y: h.y - 14 }, 13)}
    ${musculo({ x: OMBRO.x + 20, y: OMBRO.y - 12 }, radio, bicepsComprimento(angulo), 1, ativo === 'biceps')}${nervo}
    <circle cx="${h.x}" cy="${h.y}" r="30" fill="#f1c27d" stroke="#a9744f" stroke-width="4"/>${nomes}`;
}

const NOS: Record<No, { x: number; y: number; nome: string }> = {
  olho: { x: 455, y: 145, nome: 'olho' },
  cerebro: { x: 370, y: 100, nome: 'cérebro' },
  medula: { x: 370, y: 300, nome: 'medula' },
  pele: { x: 650, y: 420, nome: 'pele' },
  musculo: { x: 510, y: 305, nome: 'músculo' },
};

/** Corpo sentado à mesa: os sinais andam pelos nervos conforme o tempo (ms). */
export function cenaImpulso(c: Caminho, ms: number, comecou: boolean, mostrar: ReadonlySet<string>) {
  const { indice, fracao } = etapaEm(c, ms);
  const etapa = CAMINHOS[c][indice];
  const movimento = Math.min(1, Math.max(0, (ms - inicioDoMovimento(c)) / (total(c) - inicioDoMovimento(c)) * 2));
  // No voluntário a mão vai até o copo; no reflexo, foge da panela.
  const m = c === 'voluntario' ? { x: 600 + 70 * movimento, y: 390 + 25 * movimento } : { x: 660 - 100 * movimento, y: 415 - 70 * movimento };
  const no = (k: No) => (k === 'pele' ? m : NOS[k]);
  const via = (de: No, para: No) => `M${no(de).x} ${no(de).y}L${no(para).x} ${no(para).y}`;
  const vias = CAMINHOS[c].filter((e) => e.de !== e.para);
  const nervos = mostrar.has('nervos') ? vias.map((e) => `<path d="${via(e.de, e.para)}" fill="none" stroke="#fab005" stroke-width="7" stroke-linecap="round"/>`).join('') : '';
  let pulso = '';
  if (comecou) {
    const a = no(etapa.de);
    const b = no(etapa.para);
    pulso = etapa.de === etapa.para
      ? `<circle cx="${a.x}" cy="${a.y}" r="${20 + 25 * ((fracao * 3) % 1)}" fill="none" stroke="#e8590c" stroke-width="7"/>`
      : `<path d="${via(etapa.de, etapa.para)}" stroke="#e8590c" stroke-width="5" stroke-dasharray="4 10" fill="none"/><circle cx="${a.x + (b.x - a.x) * fracao}" cy="${a.y + (b.y - a.y) * fracao}" r="14" fill="#ffd43b" stroke="#e8590c" stroke-width="5"/>`;
  }
  const objeto = c === 'voluntario'
    ? '<path d="M695 385h48l-6 60h-36z" fill="#a5d8ff" stroke="#14182b" stroke-width="3"/>'
    : '<path d="M650 440h100v30q0 10-10 10h-80q-10 0-10-10z" fill="#868e96" stroke="#14182b" stroke-width="3"/><path d="M750 450h60" stroke="#14182b" stroke-width="10"/><path d="M670 505q-12-14 0-26 12 12 0 26zM700 505q-12-14 0-26 12 12 0 26zM730 505q-12-14 0-26 12 12 0 26z" fill="#ff922b"/>';
  const nomes = mostrar.has('nomes') ? texto('cérebro', 250, 80) + texto('medula', 280, 310) + texto('músculo', 540, 265) + texto(c === 'voluntario' ? 'copo' : 'panela quente', 710, 550) : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>
    <path d="M330 195q50-14 90 8l20 230H320z" fill="#4c6ef5" stroke="#14182b" stroke-width="3"/><path d="M320 430h170v120h-45v-80H320z" fill="#343a40"/>
    <ellipse cx="390" cy="120" rx="78" ry="82" fill="#f1c27d" stroke="#14182b" stroke-width="3"/><path d="M322 75q50-70 126-28 24 24 18 50-40 0-58-32-30 30-90 40z" fill="#3b2314"/>
    <path d="M335 100q-8-40 35-40 45-4 45 30 6 30-35 32-44 4-45-22z" fill="#f783ac" stroke="#a61e4d" stroke-width="3"/><circle cx="452" cy="140" r="8" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="454" cy="140" r="3"/>
    <path d="M368 130L370 420" stroke="#f783ac" stroke-width="16" stroke-linecap="round"/>
    <path d="M400 230L500 330L${m.x} ${m.y}" fill="none" stroke="#f1c27d" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="520" y="${c === 'voluntario' ? 445 : 505}" width="340" height="18" fill="#8d6e47"/>${objeto}<circle cx="${m.x}" cy="${m.y}" r="26" fill="#f1c27d" stroke="#a9744f" stroke-width="4"/>
    ${nervos}${pulso}${nomes}${texto(`tempo: ${Math.round(ms)} ms (em câmera muito lenta)`, 500, 585)}`;
}
