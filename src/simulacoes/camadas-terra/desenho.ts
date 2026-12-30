/** Fatia do planeta, atmosfera e ondas sísmicas em SVG (texto). Coordenadas 1000 × 600. */
import { ATMOSFERA, camadaEm, INTERIOR, RAIO_KM, yDaAltitude } from './calculos';

export const CENTRO = { x: 450, y: 560 };
export const R = 500;
export const yDaProfundidade = (km: number) => CENTRO.y - R * (1 - km / RAIO_KM);
export const profundidadeEmY = (y: number) => Math.min(RAIO_KM, Math.max(0, (1 - (CENTRO.y - y) / R) * RAIO_KM));
const raioDe = (km: number) => R * (1 - km / RAIO_KM);

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const DEFS = `<radialGradient id="c-nucleo" gradientUnits="userSpaceOnUse" cx="${CENTRO.x}" cy="${CENTRO.y}" r="${raioDe(5150)}"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffd43b"/></radialGradient>
  <radialGradient id="c-externo" gradientUnits="userSpaceOnUse" cx="${CENTRO.x}" cy="${CENTRO.y}" r="${raioDe(2890)}"><stop offset=".35" stop-color="#ffc078"/><stop offset="1" stop-color="#e8590c"/></radialGradient>
  <radialGradient id="c-manto" gradientUnits="userSpaceOnUse" cx="${CENTRO.x}" cy="${CENTRO.y}" r="${R}"><stop offset=".55" stop-color="#8b1a1a"/><stop offset=".86" stop-color="#d9480f"/><stop offset="1" stop-color="#f08c2e"/></radialGradient>
  <linearGradient id="c-ar" gradientUnits="userSpaceOnUse" x1="0" y1="520" x2="0" y2="40"><stop offset="0" stop-color="#c5e8ff"/><stop offset=".22" stop-color="#74c0fc"/><stop offset=".47" stop-color="#4263eb"/><stop offset=".66" stop-color="#1c2566"/><stop offset="1" stop-color="#050816"/></linearGradient>`;

const estrelas = (tempo: number) => Array.from({ length: 70 }, (_, i) => {
  const x = ((i * 137.5) % 1300) - 150;
  const y = (i * 71.3) % 190;
  return `<circle cx="${x}" cy="${y - 20}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="${0.45 + 0.45 * Math.sin(tempo * 2 + i)}"/>`;
}).join('');

/** Fatia de 80° em escala verdadeira de raios. */
const meio = (40 * Math.PI) / 180;
const fatia = (raio: number, cor: string, extra = '') => {
  const dx = raio * Math.sin(meio);
  const dy = raio * Math.cos(meio);
  return `<path d="M${CENTRO.x} ${CENTRO.y}L${CENTRO.x - dx} ${CENTRO.y - dy}A${raio} ${raio} 0 0 1 ${CENTRO.x + dx} ${CENTRO.y - dy}Z" fill="${cor}" ${extra}/>`;
};
const polar = (raio: number, angulo: number) => [CENTRO.x + raio * Math.sin(angulo), CENTRO.y - raio * Math.cos(angulo)];

/** Celas de convecção: pontos que circulam num anel entre dois raios. */
function conveccao(de: number, ate: number, tempo: number, velocidade: number, cor: string) {
  const rm = (raioDe(de) + raioDe(ate)) / 2;
  const meia = (raioDe(de) - raioDe(ate)) * 0.32;
  return [-0.44, 0, 0.44].map((a, c) => {
    const s = c % 2 ? -1 : 1;
    return Array.from({ length: 9 }, (_, i) => {
      const f = (i / 9) * 2 * Math.PI + s * tempo * velocidade;
      const [x, y] = polar(rm + meia * Math.sin(f), a + 0.17 * Math.cos(f));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${cor}" opacity=".8"/>`;
    }).join('');
  }).join('');
}

/** Vida na superfície: mostra como a crosta é fina perto do resto. */
function superficie(tempo: number) {
  const em = (a: number, desenho: string) => { const [x, y] = polar(R, a); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)})">${desenho}</g>`; };
  const arvore = '<path d="M0 0v-14" stroke="#7a4a21" stroke-width="5"/><circle cy="-20" r="11" fill="#37b24d" stroke="#1b6b2c" stroke-width="2"/>';
  const [m0, m1] = [polar(R - 1, 0.4), polar(R - 1, 0.69)];
  const fumaca = [0, 1, 2].map((i) => { const f = (tempo * 0.35 + i / 3) % 1; return `<circle cx="${(Math.sin(f * 5 + i) * 6 + f * 10).toFixed(1)}" cy="${(-34 - f * 44).toFixed(1)}" r="${(5 + f * 10).toFixed(1)}" fill="#ced4da" opacity="${(0.75 * (1 - f)).toFixed(2)}"/>`; }).join('');
  return `<path d="M${m0.join(' ')}A${R} ${R} 0 0 1 ${m1.join(' ')}" fill="none" stroke="#1c7ed6" stroke-width="11"/>
    ${em(-0.28, `<path d="M-30 2L-8-32H8L30 2z" fill="#8d6e47" stroke="#5c3d1e" stroke-width="2.5"/><path d="M-8-32H8L4-18-2-24-6-12z" fill="#ff6b00"/>${fumaca}`)}${em(-0.58, arvore)}${em(-0.5, arvore)}${em(-0.42, arvore)}${em(0.14, arvore)}
    ${em(0.24, '<rect x="-15" y="-20" width="30" height="21" fill="#ffe8cc" stroke="#862e2e" stroke-width="2.5"/><path d="M-20-19L0-37 20-19z" fill="#e03131" stroke="#862e2e" stroke-width="2.5"/><rect x="-4" y="-11" width="8" height="12" fill="#5c3d1e"/>')}
    ${em(0.52 + 0.025 * Math.sin(tempo * 0.5), `<g transform="rotate(${(4 * Math.sin(tempo * 2)).toFixed(1)})"><path d="M-20-8H20L13 3H-13z" fill="#e8590c" stroke="#5c1e00" stroke-width="2.5"/><path d="M0-9V-36L17-13z" fill="#fff" stroke="#495057" stroke-width="2"/></g>`)}`;
}

export function cenaInterior(tempo: number, km: number, mostrar: ReadonlySet<string>) {
  const nomes = mostrar.has('nomes')
    ? INTERIOR.map((c) => {
        const y = { crosta: 44, 'manto-sup': 104, 'manto-inf': 185, 'nucleo-ext': 370, 'nucleo-int': 505 }[c.id]!;
        return texto(c.nome, c.id === 'crosta' ? 620 : CENTRO.x + 110, y);
      }).join('') + INTERIOR.slice(0, -1).map((c) => texto(`${c.ate} km`, 312 - (c.ate > 700 ? -40 : 0), yDaProfundidade(c.ate) + (c.ate < 100 ? -8 : 7), 'style="font-size:15px"')).join('')
    : '';
  const lupa = mostrar.has('lupa')
    ? `<path d="M700 129L710 325" stroke="#fff" stroke-width="3"/><clipPath id="c-lupa"><circle cx="710" cy="405" r="82"/></clipPath><g clip-path="url(#c-lupa)">
      <rect x="620" y="320" width="180" height="70" fill="#c5e8ff"/><rect x="620" y="382" width="88" height="20" fill="#1c7ed6"/><path d="M620 402h88v12h-88z" fill="#495057"/>
      <path d="M708 382l24-34 18 22 22-10 30 20v78l-26 26h-34l-34-50z" fill="#8d6e47"/><path d="M620 414h88l34 50h34l26-26v62H620z" fill="#e8590c"/></g>
      <circle cx="710" cy="405" r="82" fill="none" stroke="#fff" stroke-width="6"/>${texto('lupa: crosta oceânica', 722, 515, 'style="font-size:15px"')}${texto('fina, continental grossa', 722, 540, 'style="font-size:15px"')}`
    : '';
  const estrela = Array.from({ length: 50 }, (_, i) => `<circle cx="${((i * 173) % 1200) - 100}" cy="${(i * 89) % 600}" r="1.5" fill="#fff" opacity=".6"/>`).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026"/>${estrela}
    ${fatia(R + 14, '#4dabf7', 'opacity=".35"')}${fatia(R, '#6b4f3a')}${fatia(R - 4, 'url(#c-manto)')}${fatia(raioDe(660), 'none', 'stroke="#ffd8a8" stroke-width="2" stroke-dasharray="6 6"')}
    ${fatia(raioDe(2890), 'url(#c-externo)')}${fatia(raioDe(5150), 'url(#c-nucleo)', 'stroke="#f08c00" stroke-width="3"')}
    ${conveccao(660, 2890, tempo, 0.35, '#ffe8cc')}${conveccao(2890, 5150, tempo, 1.3, '#fff3bf')}${superficie(tempo)}
    <circle cx="${CENTRO.x}" cy="${yDaProfundidade(km)}" r="${(38 + 5 * Math.sin(tempo * 5)).toFixed(1)}" fill="#fff3bf" opacity="${(Math.min(1, km / 5000) * 0.7).toFixed(2)}"/>
    <path d="M${CENTRO.x} ${yDaProfundidade(0)}V${yDaProfundidade(km)}" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/>
    ${nomes}${lupa}${termometro(mostrar, camadaEm(INTERIOR, km).id)}${mostrar.has('poco') ? poco() : ''}`;
}
/** O poço de Kola (12 km), em escala: quase um risco. */
function poco() {
  const [x, y] = polar(R, 0.07);
  return `<path d="M${x} ${y}v2" stroke="#f03e3e" stroke-width="4"/><path d="M${x} ${y - 46}v36m-9-11l9 11 9-11" fill="none" stroke="#ff8787" stroke-width="5" stroke-linecap="round"/>${texto('poço mais fundo:', 252, 494)}${texto('12 km, o risquinho', 252, 522)}${texto('sob a seta', 252, 550)}`;
}

/** Marca a camada onde a sonda está, na lateral direita. */
function termometro(mostrar: ReadonlySet<string>, atual: string) {
  if (!mostrar.has('regua')) return '';
  let y = 80;
  return INTERIOR.map((c) => {
    const h = Math.max(10, raioDe(c.de) - raioDe(c.ate));
    const s = `<rect x="820" y="${y}" width="34" height="${h}" fill="${c.cor}" stroke="#fff" stroke-width="${c.id === atual ? 6 : 1}"/>`;
    y += h;
    return s;
  }).join('') + texto('em escala', 815, 70, 'style="font-size:15px"');
}

export function cenaAtmosfera(tempo: number, mostrar: ReadonlySet<string>) {
  const faixas = ATMOSFERA.slice(0, -1).map((c) => `<path d="M-2000 ${yDaAltitude(c.ate)}H3000" stroke="#fff" stroke-width="2" stroke-dasharray="10 10" opacity=".6"/>`).join('');
  const nomes = mostrar.has('nomes')
    ? ATMOSFERA.map((c, i) => texto(c.nome, 235, [478, 368, 262, 150, 52][i]) + (i < 4 ? texto(`${c.ate} km`, 810, yDaAltitude(c.ate) + 6, 'style="font-size:15px"') : '')).join('')
    : '';
  const nuvem = (x: number, y: number, s: number) => {
    const px = (((x + tempo * 12 * s) % 1100) + 1100) % 1100 - 50;
    return `<g transform="translate(${px} ${y}) scale(${s})" fill="#fff" opacity=".92"><path d="M-40 10q-4-22 22-18 8-24 34-12 30-6 28 18 20 2 14 16h-90z"/></g>`;
  };
  const aurora = [0, 1, 2].map((i) => {
    const o = Math.sin(tempo * 1.2 + i * 2) * 14;
    return `<path d="M${380 + i * 70} 150q30 ${-50 + o} 60 -12t70 ${-6 - o}" fill="none" stroke="#63e6be" stroke-width="${20 - i * 4}" stroke-linecap="round" opacity="${0.35 + 0.15 * Math.sin(tempo * 2 + i)}"/>`;
  }).join('');
  const meteoros = [0, 1].map((i) => {
    const f = (tempo * 0.35 + i * 0.5) % 1;
    const x = 690 - f * 90 - i * 160;
    const y = 200 + f * 90;
    return `<path d="M${x} ${y}l${46} ${-46}" stroke="#ffd43b" stroke-width="3" opacity="${1 - f}"/><circle cx="${x}" cy="${y}" r="5" fill="#fff3bf" opacity="${1 - f}"/>`;
  }).join('');
  const iss = `<g transform="translate(${((tempo * 30 + 300) % 700) + 150} ${yDaAltitude(400)})"><path d="M-34-12h18v24h-18zM16-12h18v24H16z" fill="#4c6ef5" stroke="#fff" stroke-width="2"/><rect x="-16" y="-4" width="32" height="8" rx="4" fill="#dee2e6"/></g>`;
  const ax = ((tempo * 28) % 900) + 80;
  const aviao = `<g transform="translate(${ax} ${yDaAltitude(10)})" fill="#f8f9fa" stroke="#495057" stroke-width="1.5"><path d="M-30 0q4-6 40-5 14 1 18 5-4 5-18 5h-36l-8-14h8z"/><path d="M-4 1l-14 18h8l22-18z"/></g>`;
  const ozonio = mostrar.has('ozonio')
    ? `<rect x="-2000" y="${yDaAltitude(35)}" width="5000" height="${yDaAltitude(20) - yDaAltitude(35)}" fill="#b197fc" opacity=".55"/>${texto('camada de ozônio (≈ 20 a 35 km)', 715, yDaAltitude(27) + 6, 'style="font-size:16px"')}`
    : '';
  const perfil = mostrar.has('temperatura')
    ? `<path d="M${[[0, 15], [12, -56], [20, -56], [50, -2], [85, -90], [120, 80], [200, 600], [600, 1000]].map(([a, t]) => `${600 + (t > 15 ? 30 + t / 8 : t)} ${yDaAltitude(a)}`).join('L')}" fill="none" stroke="#ff6b6b" stroke-width="6" stroke-linejoin="round"/>${texto('temperatura →', 725, 552, 'style="font-size:15px"')}`
    : '';
  return `<rect x="-2000" y="-2000" width="5000" height="2045" fill="#050816"/><rect x="-2000" y="40" width="5000" height="480" fill="url(#c-ar)"/>${estrelas(tempo)}${aurora}${ozonio}${faixas}${meteoros}${iss}
    <g transform="translate(720 ${yDaAltitude(800)}) rotate(${(tempo * 20) % 360})"><rect x="-7" y="-7" width="14" height="14" fill="#ffd43b"/><path d="M-24-5h14v10h-14zM10-5h14v10H10z" fill="#74c0fc"/></g>
    ${nuvem(200, yDaAltitude(4), 0.9)}${nuvem(620, yDaAltitude(6), 0.6)}${nuvem(900, yDaAltitude(3), 1.1)}${aviao}
    <path d="M-2000 520H170l70-52 46 34 60-62 90 80H3000v2000H-2000z" fill="#5c940d"/><path d="M346 440l-22 24 16-6 10 10 8-8 16 8z" fill="#fff"/><rect x="-2000" y="540" width="5000" height="2000" fill="#8d6e47"/>
    ${[600, 640, 790].map((x) => `<path d="M${x} 520v-14" stroke="#5c3d1e" stroke-width="5"/><circle cx="${x}" cy="498" r="13" fill="#2b8a3e"/>`).join('')}
    ${nomes}${perfil}${texto('altura fora de escala', 700, 582)}`;
}

/* ---------- Ondas sísmicas ---------- */
const O = { x: 500, y: 305 };
const RT = 255;
const RN = RT * (1 - 2890 / RAIO_KM);
const ponto = (graus: number, raio = RT) => {
  const a = (graus * Math.PI) / 180;
  return [O.x + raio * Math.sin(a), O.y - raio * Math.cos(a)];
};
const p2 = (p: number[]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** Trajetos esquemáticos, do foco (no alto) até a estação em `angulo` graus. */
export function trajeto(angulo: number) {
  const s = Math.sign(angulo);
  const a = Math.abs(angulo);
  const de = ponto(0, RT - 3);
  const ate = ponto(angulo);
  if (a <= 104) {
    // Curvas que mergulham: quanto mais longe, mais fundo, até raspar o núcleo.
    const fundo = ponto(angulo / 2, RT - (RT - RN - 4) * (a / 104));
    const c = [2 * fundo[0] - (de[0] + ate[0]) / 2, 2 * fundo[1] - (de[1] + ate[1]) / 2];
    return `M${p2(de)}Q${p2(c)} ${p2(ate)}`;
  }
  // Pelo núcleo: entra, muda de direção e sai (só a onda P).
  const entra = 26 + (180 - a) * 0.6;
  return `M${p2(de)}Q${p2(ponto((s * entra) / 2, RT - 70))} ${p2(ponto(s * entra, RN))}L${p2(ponto(angulo - s * (180 - a) * 0.5 - s * 8, RN))}L${p2(ate)}`;
}

/** Aparelho de uma estação: a linha treme quando a onda chega (`chegada` em fração do relógio). */
function sismografo(x: number, y: number, titulo: string, fase: number, chegada: number | null) {
  const agora = Math.min(1, fase / 1.33);
  const pontos = Array.from({ length: Math.floor(agora * 90) + 1 }, (_, i) => {
    const f = (i / 90) * 1.33;
    const depois = chegada === null ? -1 : f - chegada;
    const forca = depois < 0 ? 0.8 : 25 * Math.exp(-depois * 5);
    return `${(x + 8 + i * 1.42).toFixed(1)},${(y + 45 + forca * Math.sin(i * 2.1)).toFixed(1)}`;
  }).join(' ');
  return `<rect x="${x}" y="${y}" width="146" height="90" rx="10" fill="#14182b" stroke="#fff" stroke-width="4"/><path d="M${x + 8} ${y + 45}h130" stroke="#495057" stroke-width="1.5"/><polyline points="${pontos}" fill="none" stroke="#69db7c" stroke-width="3" stroke-linejoin="round"/>${texto(titulo, x + 73, y + 114)}`;
}

export function cenaOndas(tempo: number, onda: 'P' | 'S', mostrar: ReadonlySet<string>) {
  const cor = onda === 'P' ? '#1864ab' : '#c2255c';
  const fase = (tempo % 8) / 6;
  const angulos = [20, 45, 68, 88, 104, 142, 160, 180];
  const todos = angulos.flatMap((a) => (a === 180 ? [a] : [a, -a]));
  const raios = todos.map((a) => {
    const d = trajeto(a);
    const passa = a >= -180 && (Math.abs(a) <= 104 || onda === 'P');
    // Onda S rumo ao núcleo para na fronteira líquida.
    const caminho = passa ? d : `M${p2(ponto(0, RT - 3))}L${p2(ponto((Math.sign(a) * (180 - Math.abs(a))) / 1.6, RN))}`;
    const avanco = Math.min(1, fase * (passa ? (Math.abs(a) > 104 ? 1 : 1.6 - Math.abs(a) / 200) : 1.6));
    return `<path d="${caminho}" fill="none" stroke="${cor}" stroke-width="2.5" opacity=".45"/><path d="${caminho}" fill="none" stroke="${cor}" stroke-width="5" pathLength="100" stroke-dasharray="${avanco * 100} 100"${onda === 'S' ? ' opacity=".9"' : ''}/>${!passa && avanco >= 1 ? texto('✖', ...(ponto((Math.sign(a) * (180 - Math.abs(a))) / 1.6, RN) as [number, number]), 'style="font-size:22px"') : ''}`;
  }).join('');
  const estacoes = todos.map((a) => {
    const [x, y] = ponto(a, RT + 12);
    const sente = (onda === 'P' && Math.abs(a) >= 140) || Math.abs(a) <= 104;
    const agora = sente && fase * (Math.abs(a) > 104 ? 1 : 1.6 - Math.abs(a) / 200) >= 1;
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 8V-4L0-12l9 8V8z" fill="${agora ? '#ffd43b' : '#dee2e6'}" stroke="#14182b" stroke-width="2"/></g>`;
  }).join('');
  const arco = (a: number, b: number, c: string) => `<path d="M${p2(ponto(a, RT + 26))}A${RT + 26} ${RT + 26} 0 0 1 ${p2(ponto(b, RT + 26))}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`;
  const sombra = mostrar.has('sombra')
    ? (onda === 'P' ? arco(107, 137, '#ffa94d') + arco(223, 253, '#ffa94d') : arco(108, 252, '#ffa94d')) + texto('zona de sombra', 770, 500)
    : '';
  const nomes = mostrar.has('nomes') ? texto('manto (sólido)', 500, 130) + texto('núcleo externo (líquido)', 500, 262) + texto('interno (sólido)', 500, 372) : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7ecfa"/>
    <circle cx="${O.x}" cy="${O.y}" r="${RT}" fill="#f4a460" stroke="#6b4f3a" stroke-width="5"/><circle cx="${O.x}" cy="${O.y}" r="${RN}" fill="#ffd8a8" stroke="#d9480f" stroke-width="3"/><circle cx="${O.x}" cy="${O.y}" r="${RT * (1 - 5150 / RAIO_KM)}" fill="#ffd43b" stroke="#f08c00" stroke-width="2"/>
    ${sismografo(142, 60, 'estação perto', fase, 1 / (1.6 - 45 / 200))}${sismografo(142, 432, 'estação longe', fase, onda === 'P' ? 1 : null)}
    ${raios}${estacoes}${sombra}${nomes}
    <path transform="translate(${O.x} ${O.y - RT})" d="M0-18l5 12 13 1-10 8 4 13-12-7-12 7 4-13-10-8 13-1z" fill="#ff6b00" stroke="#7a0b0b" stroke-width="2"/>${texto('terremoto', O.x - 90, 30)}
    ${texto('trajetos simplificados', 700, 590)}`;
}
