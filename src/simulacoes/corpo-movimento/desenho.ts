/** Braço em corte e caminho do impulso em SVG (texto). */
import { bicepsComprimento, CAMINHOS, esforco, etapaEm, inicioDoMovimento, total, REGUA_CM, tricepsComprimento, type Caminho, type Musculo, type No } from './calculos';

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
  return `${tendao(a)}${tendao(b)}<path d="M${s.x} ${s.y}Q${mx + grosso} ${my} ${f.x} ${f.y}Q${mx - grosso} ${my} ${s.x} ${s.y}z" fill="${ativo ? '#e03131' : '#ffa8a8'}" stroke="#862e2e" stroke-width="4"/><path d="M${s.x} ${s.y}Q${mx} ${my} ${f.x} ${f.y}" fill="none" stroke="#862e2e" stroke-width="2" opacity=".6"/>${ativo ? [s, f].map((q) => {
    // Setas para o meio: músculo só puxa.
    const [dx, dy] = [mx - q.x, my - q.y];
    const n = Math.hypot(dx, dy);
    const [ux, uy] = [dx / n, dy / n];
    const [x0, y0, x1, y1] = [q.x + ux * 12, q.y + uy * 12, q.x + ux * 50, q.y + uy * 50];
    return `<path d="M${x0} ${y0}L${x1} ${y1}M${x1 - ux * 14 - uy * 10} ${y1 - uy * 14 + ux * 10}L${x1} ${y1}L${x1 - ux * 14 + uy * 10} ${y1 - uy * 14 - ux * 10}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('') : ''}`;
}

/** Mão fechada, virada na direção do antebraço, com ou sem halter. */
function punho(x: number, y: number, graus: number, peso: number) {
  const disco = 24 + peso * 5;
  const halter = peso ? `<path d="M-64 0H64" stroke="#495057" stroke-width="13" stroke-linecap="round"/>${[-58, 58].map((d) => `<rect x="${d - 11}" y="${-disco}" width="22" height="${disco * 2}" rx="7" fill="#343a40" stroke="#14182b" stroke-width="3"/>`).join('')}` : '';
  return `<g transform="translate(${x} ${y}) rotate(${graus})">${halter}<rect x="-30" y="-30" width="60" height="56" rx="20" fill="#f1c27d" stroke="#a9744f" stroke-width="4"/>${[-15, 0, 15].map((d) => `<path d="M${d} 4V22" stroke="#a9744f" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M-27-12Q-6-24 14-10" fill="none" stroke="#a9744f" stroke-width="4" stroke-linecap="round"/></g>`;
}
/** Sala de treino ao fundo: espelho, faixa e estante de pesos. */
const sala = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff4e6"/><rect x="-2000" y="556" width="5000" height="2000" fill="#c08a53"/><path d="M-2000 556H3000" stroke="#8a5a22" stroke-width="6"/><path d="M-2000 470H3000" stroke="#ffd8a8" stroke-width="14"/>
  <g opacity=".75"><rect x="690" y="430" width="210" height="12" rx="4" fill="#868e96"/><rect x="690" y="512" width="210" height="12" rx="4" fill="#868e96"/><path d="M704 410V556M886 410V556" stroke="#495057" stroke-width="10"/>${[728, 786, 844].map((x, i) => `<circle cx="${x}" cy="${412 - i * 2}" r="${15 + i * 2}" fill="${['#4dabf7', '#69db7c', '#ff8787'][i]}" stroke="#495057" stroke-width="3"/><circle cx="${x}" cy="${492 - i * 2}" r="${17 + i * 2}" fill="${['#ffd43b', '#b197fc', '#ff922b'][i]}" stroke="#495057" stroke-width="3"/>`).join('')}</g>`;

export function braco(angulo: number, ativo: Musculo | null, mostrar: ReadonlySet<string>, peso = 0) {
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
  const e = esforco(peso, angulo);
  const barra = peso ? `${texto('esforço do bíceps', 700, 150)}<rect x="590" y="164" width="220" height="26" rx="13" fill="#fff" stroke="#14182b" stroke-width="3"/><rect x="594" y="168" width="${(212 * e).toFixed(1)}" height="18" rx="9" fill="${e > 0.66 ? '#e03131' : e > 0.33 ? '#f08c00' : '#2f9e44'}"/>` : '';
  return `${sala}${barra}<path d="M${OMBRO.x - 110} 60Q${OMBRO.x + 100} 70 ${OMBRO.x + 105} 260T${COTOVELO.x + 30} ${COTOVELO.y - 40}L${h.x} ${h.y - 40}Q${h.x + 50} ${h.y} ${h.x} ${h.y + 35}L${COTOVELO.x - 20} ${COTOVELO.y + 55}Q${OMBRO.x - 120} 390 ${OMBRO.x - 110} 60z" fill="#f1c27d" fill-opacity=".45" stroke="#a9744f" stroke-width="4"/>
    ${musculo({ x: OMBRO.x - 30, y: OMBRO.y - 10 }, olecrano, tricepsComprimento(angulo), -1, ativo === 'triceps')}
    ${osso(OMBRO, COTOVELO, 30)}${osso(olecrano, h, 17)}${osso(radio, { x: h.x, y: h.y - 14 }, 13)}
    ${musculo({ x: OMBRO.x + 20, y: OMBRO.y - 12 }, radio, bicepsComprimento(angulo), 1, ativo === 'biceps')}${nervo}
    ${punho(h.x, h.y, (Math.atan2(uy, ux) * 180) / Math.PI - 90, peso)}${nomes}`;
}

/** Teste da régua: `cm` é quanto ela já caiu; os dedos ficam parados. */
export interface TesteDaRegua { estado: 'parado' | 'espera' | 'cai' | 'pegou' | 'cedo' | 'caiu'; cm: number; ms: number; tentativas: number[] }
export function cenaRegua({ estado, cm, ms, tentativas }: TesteDaRegua) {
  const DEDOS = 440;
  const y = DEDOS - 400 + Math.min(REGUA_CM + 60, cm) * 4;
  const marcas = Array.from({ length: 51 }, (_, i) => `<path d="M318 ${400 - i * 8}h${i % 5 ? 12 : 26}" stroke="#5c3d00" stroke-width="2.5"/>${i % 5 === 0 && i ? `<text x="352" y="${Math.max(18, 407 - i * 8)}" fill="#14182b" style="font-size:20px;font-weight:700">${i * 2}</text>` : ''}`).join('');
  const regua = `<g transform="translate(0 ${y})"><rect x="318" y="0" width="74" height="400" rx="4" fill="#ffd43b" stroke="#8a6500" stroke-width="4"/>${marcas}</g>`;
  const solta = cm > 0 ? 26 : 0;
  const emCima = `<g fill="#8d5a3b" stroke="#4a2c1a" stroke-width="4"><rect x="${258 - solta}" y="20" width="66" height="34" rx="16"/><rect x="${386 + solta}" y="20" width="66" height="34" rx="16"/></g>`;
  const fechado = estado === 'pegou' || estado === 'caiu' || estado === 'cedo';
  const vao = fechado && estado !== 'caiu' ? 0 : fechado ? 34 : 22;
  const embaixo = `<g fill="#f1c27d" stroke="#a9744f" stroke-width="4"><path d="M${314 - vao} ${DEDOS - 17}h-70q-50 10-90 80h90l40-40h30q18-2 18-20t-18-20z"/><rect x="${396 + vao}" y="${DEDOS - 17}" width="80" height="38" rx="18"/></g>`;
  const quadro = (t: string, cor: string, linha2 = '') => `<rect x="540" y="60" width="320" height="${linha2 ? 120 : 76}" rx="14" fill="${cor}" stroke="#14182b" stroke-width="4"/>${texto(t, 700, 108, 'style="font-size:26px"')}${linha2 ? texto(linha2, 700, 150) : ''}`;
  const aviso = {
    parado: quadro('Aperte “Preparar”', '#fff'), espera: quadro('Espere a régua cair…', '#ffe066'), cai: quadro('SEGURE!', '#69db7c'),
    pegou: quadro(`${Math.round(ms)} milissegundos`, '#d3f9d8', `a régua caiu ${Math.round(cm)} cm`), cedo: quadro('Cedo demais!', '#ffc9c9', 'espere ela cair'), caiu: quadro('A régua passou!', '#ffc9c9', 'tente de novo'),
  }[estado];
  // Comparação com o caminho voluntário mostrado na aba Impulso.
  const modelo = total('voluntario');
  const media = tentativas.length ? tentativas.reduce((s, v) => s + v, 0) / tentativas.length : 0;
  const barra = (rotulo: string, v: number, yb: number, cor: string) => `${`<text x="540" y="${yb}" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke">${rotulo}</text>`}<rect x="540" y="${yb + 12}" width="${Math.min(320, v * 0.62).toFixed(0)}" height="28" rx="6" fill="${cor}" stroke="#14182b" stroke-width="3"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><rect x="-2000" y="556" width="5000" height="2000" fill="#b08968"/><path d="M-2000 556H3000" stroke="#7f5539" stroke-width="6"/>
    ${regua}${emCima}${embaixo}${aviso}${barra(`modelo: ${modelo} ms`, modelo, 250, '#ffd43b')}${media ? barra(`sua média: ${Math.round(media)} ms`, media, 350, '#4c6ef5') : ''}`;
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
  const cozinha = `<rect x="-2000" y="556" width="5000" height="2000" fill="#b08968"/><path d="M-2000 556H3000" stroke="#7f5539" stroke-width="6"/><rect x="620" y="70" width="200" height="150" rx="6" fill="#a5d8ff" stroke="#8d6e47" stroke-width="12"/><path d="M626 190q40-50 90-20t98-10v54H626z" fill="#69db7c"/><circle cx="780" cy="104" r="17" fill="#ffd43b"/><path d="M720 70v150" stroke="#8d6e47" stroke-width="8"/><path d="M534 463v93M846 463v93" stroke="#8d6e47" stroke-width="14"/><path d="M300 420v136M300 556h180" stroke="#8a5a22" stroke-width="12"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${cozinha}
    <path d="M330 195q50-14 90 8l20 230H320z" fill="#4c6ef5" stroke="#14182b" stroke-width="3"/><path d="M320 430h170v120h-45v-80H320z" fill="#343a40"/>
    <ellipse cx="390" cy="120" rx="78" ry="82" fill="#f1c27d" stroke="#14182b" stroke-width="3"/><path d="M322 75q50-70 126-28 24 24 18 50-40 0-58-32-30 30-90 40z" fill="#3b2314"/>
    <path d="M335 100q-8-40 35-40 45-4 45 30 6 30-35 32-44 4-45-22z" fill="#f783ac" stroke="#a61e4d" stroke-width="3"/><circle cx="452" cy="140" r="8" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="454" cy="140" r="3"/>
    <path d="M368 130L370 420" stroke="#f783ac" stroke-width="16" stroke-linecap="round"/>
    <path d="M400 230L500 330L${m.x} ${m.y}" fill="none" stroke="#f1c27d" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="520" y="${c === 'voluntario' ? 445 : 505}" width="340" height="18" fill="#8d6e47"/>${objeto}<circle cx="${m.x}" cy="${m.y}" r="26" fill="#f1c27d" stroke="#a9744f" stroke-width="4"/>
    ${nervos}${pulso}${nomes}${texto(`tempo: ${Math.round(ms)} ms (em câmera muito lenta)`, 500, 585)}`;
}
