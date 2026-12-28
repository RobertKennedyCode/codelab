/** Desenhos originais: globo com ventos, estação meteorológica com mapa, planeta e cidade. */
import { numero } from '../../base/palco/medidas';
import { alagamento, aquecimento, calorDaCidade, chuvaAcumulada, climaTipico, insolacao, rumoDoVento, tempoEm, type Acao, type Obra } from './calculos';

const texto = (t: string, x: number, y: number, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;
const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const seta = (x: number, y: number, dx: number, dy: number, cor: string, fase: number, largura = 6) => {
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  const n = Math.hypot(dx, dy);
  return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-n / 2} 0H${n / 2}" stroke="${cor}" stroke-width="${largura}" stroke-dasharray="14 7" stroke-dashoffset="${-((fase * 30) % 21)}" fill="none"/><path d="M${n / 2 + 20} 0L${n / 2 - 4} -9V9z" fill="${cor}"/></g>`;
};

/* ---------- Ventos ---------- */
export const GLOBO = { x: 420, y: 300, r: 240 };
export const yDaLatitude = (lat: number) => GLOBO.y - GLOBO.r * Math.sin((lat * Math.PI) / 180);
export const latitudeDoY = (y: number) => Math.round((Math.asin(Math.min(1, Math.max(-1, (GLOBO.y - y) / GLOBO.r))) * 180) / Math.PI);
export const xDaBorda = (lat: number) => GLOBO.x - GLOBO.r * Math.cos((lat * Math.PI) / 180);
const meia = (lat: number) => GLOBO.r * Math.cos((lat * Math.PI) / 180);

export function cenaVentos(latitude: number, t: number, mostrar: ReadonlySet<string>): string {
  const { x, y, r } = GLOBO;
  const faixas = [[90, 60, '#dbe9ff'], [60, 30, '#b7e4c7'], [30, -30, '#ffe8a3'], [-30, -60, '#b7e4c7'], [-60, -90, '#dbe9ff']] as const;
  const faixa = faixas.map(([a, b, cor]) => `<rect x="${x - r}" y="${yDaLatitude(a)}" width="${2 * r}" height="${yDaLatitude(b) - yDaLatitude(a)}" fill="${cor}"/>`).join('');
  // Continentes muito simplificados (América do Sul à esquerda, África à direita).
  const terras = `<g fill="#8fbf6b" stroke="#4f772d" stroke-width="3"><path d="M248 268q42-24 84-6l80 50q-8 34-44 50l-12 40-26 24-14 66-14-4-6-92-22-52-30-42z"/><path d="M470 165q60-20 110 18l28 72q-14 16-34 26l-18 70-26 84q-24 14-30-10l-6-86q-4-38-20-52l-42-10q-24-48 16-92z"/></g>`;
  const ventos = [75, 45, 15, -15, -45, -75].map((lat) => {
    const v = rumoDoVento(lat);
    const w = meia(lat);
    const colunas = Math.abs(lat) > 70 ? [0] : [-0.55, 0, 0.55];
    return colunas.map((c) => seta(x + c * w, yDaLatitude(lat), 48 * v.leste, -30 * v.norte, '#1d3557', t)).join('');
  }).join('');
  const correntes = `${seta(420, 385, -12, 56, '#e03131', t, 9)}${seta(494, 395, -10, -62, '#1971c2', t, 9)}${seta(266, 405, -10, -66, '#1971c2', t, 9)}
    ${texto('do Brasil (quente)', 420, 478, 'class="comodo"')}${texto('de Benguela (fria)', 545, 436, 'class="comodo"')}${texto('de Humboldt (fria)', 250, 462, 'class="comodo"')}`;
  // Perfil das células de circulação, à direita do globo (visto de lado).
  const celula = (a: number, b: number, sobe: number, nome: string) => {
    const ya = yDaLatitude(Math.max(a, b));
    const yb = yDaLatitude(Math.min(a, b));
    // Junto ao chão (lado do globo), o ar vai de onde desce para onde sobe.
    const sobeEm = yDaLatitude(sobe);
    const sinal = sobeEm < (ya + yb) / 2 ? 1 : -1;
    const ponta = (px: number, para: number) => `<path d="M${px} ${(ya + yb) / 2 + 9 * para}l${-9} ${-16 * para}h18z" fill="#c2410c"/>`;
    const pontas = yb - ya > 30 ? ponta(690, -sinal) + ponta(760, sinal) : '';
    return `<rect x="690" y="${ya + 3}" width="70" height="${yb - ya - 6}" rx="${Math.min(22, (yb - ya - 6) / 2)}" fill="none" stroke="#e8590c" stroke-width="5" stroke-dasharray="14 8" stroke-dashoffset="${-sinal * ((t * 30) % 22)}"/>${pontas}${texto(nome, 812, (ya + yb) / 2 + 6, 'class="comodo"')}`;
  };
  const celulas = `${celula(-30, 0, 0, 'Hadley')}${celula(0, 30, 0, 'Hadley')}${celula(-60, -30, -60, 'Ferrel')}${celula(30, 60, 60, 'Ferrel')}${celula(-88, -60, -60, 'polar')}${celula(60, 88, 60, 'polar')}
    ${texto('ar sobe', 725, yDaLatitude(0) + 6, 'class="comodo"')}${texto('desce', 725, yDaLatitude(30) + 6, 'class="comodo"')}${texto('desce', 725, yDaLatitude(-30) + 6, 'class="comodo"')}`;
  // Nuvens: muitas onde o ar sobe (Equador e perto de 60°), poucas onde desce (30° e polos).
  const nuvens = [[4, 7], [-6, 7], [56, 5], [-56, 5], [44, 3], [-44, 3], [28, 1], [-28, 1]].map(([lat, quantas], k) => Array.from({ length: quantas }, (_, i) => {
    const anda = (((i + 0.5 * (k % 2)) / quantas + (rumoDoVento(lat).leste * t) / 40) % 1 + 1) % 1;
    const px = x + (anda * 2 - 1) * (meia(lat) + 40);
    return `<g transform="translate(${px.toFixed(1)} ${yDaLatitude(lat).toFixed(1)}) scale(.62)" fill="#fff" opacity=".88"><ellipse rx="34" ry="13"/><circle cx="-10" cy="-9" r="13"/><circle cx="10" cy="-12" r="15"/></g>`;
  }).join('')).join('');
  const i = insolacao(latitude);
  const sol = [-60, -30, 0, 30, 60].map((lat) => `<path d="M138 ${yDaLatitude(lat)}H${xDaBorda(lat) - 34}m-14-9l14 9-14 9" fill="none" stroke="#f59f00" stroke-width="${2 + 5 * insolacao(lat)}"/>`).join('');
  return `${fundo('#eef6ff')}${mostrar.has('sol') ? sol + texto('Sol (março/setembro)', 248, 52, 'class="comodo"') : ''}
    <clipPath id="recorte-globo"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#recorte-globo)">${faixa}${terras}
    ${[60, 30, 0, -30, -60].map((l) => `<path d="M${x - r} ${yDaLatitude(l)}H${x + r}" stroke="#4a5070" stroke-width="${l === 0 ? 3 : 1.5}" stroke-dasharray="${l === 0 ? '' : '7 6'}"/>`).join('')}${mostrar.has('nuvens') ? nuvens : ''}</g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1d3557" stroke-width="5"/>
    ${mostrar.has('ventos') ? ventos : ''}${mostrar.has('correntes') ? correntes : ''}${mostrar.has('celulas') ? celulas : ''}
    ${mostrar.has('latitudes') ? [60, 30, 0, -30, -60].map((l) => texto(l === 0 ? 'Equador' : `${Math.abs(l)}° ${l > 0 ? 'N' : 'S'}`, x + 0.27 * meia(l), yDaLatitude(l) - 6, 'class="comodo"')).join('') : ''}
    ${texto(`${Math.abs(latitude)}° ${latitude > 0 ? 'N' : latitude < 0 ? 'S' : ''}: ${Math.round(i * 100)}% da energia por área`, 500, 590)}`;
}
export const textoLatitude = (lat: number) => climaTipico(lat);

/* ---------- Previsão do tempo ---------- */
export const yDaFrente = (p: number) => 470 - 330 * p;
export const frenteDoY = (yy: number) => Math.min(1, Math.max(0, (470 - yy) / 330));
export function cenaTempo(h: number, mostrar: ReadonlySet<string>): string {
  const d = tempoEm(h);
  // A hora 0 é meio-dia: o Sol e a Lua se revezam no céu.
  const claro = 0.5 + 0.5 * Math.cos((h / 24) * 2 * Math.PI);
  const ceu = d.chuva > 1 ? '#8a94a6' : d.nuvens > 0.55 ? '#b4c2d6' : '#cfe8fa';
  const rotulo = (t: string, v: string, x: number, y: number) => texto(t, x, y, 'class="comodo"') + (mostrar.has('valores') ? texto(v, x, y + 24) : '');
  const nuvem = (x: number, y: number) => `<g transform="translate(${x} ${y})" fill="${d.chuva > 1 ? '#5c677d' : '#fff'}" opacity="${Math.min(1, d.nuvens + 0.15)}"><circle r="26"/><circle cx="28" cy="-10" r="32"/><circle cx="62" r="24"/></g>`;
  const gotas = d.chuva > 0.3 ? Array.from({ length: Math.ceil(d.chuva * 4) }, (_, i) => `<path d="M${160 + (i * 61) % 310} ${120 + (i * 37 + h * 400) % 260}l-5 16" stroke="#a5d8ff" stroke-width="4"/>`).join('') : '';
  const giro = (h * d.vento * 7) % 360;
  const rumo = { norte: 180, noroeste: 135, sudoeste: 45, sul: 0 }[d.direcao];
  const mm = chuvaAcumulada(h);
  const chart = (valor: (x: number) => number, min: number, max: number, cor: string) => `<polyline fill="none" stroke="${cor}" stroke-width="4" points="${Array.from({ length: Math.floor(h) + 1 }, (_, i) => `${155 + i * 4.4},${585 - ((valor(i) - min) / (max - min)) * 70}`).join(' ')}"/>`;
  const raio = d.chuva > 6 ? '<path d="M300 118l-22 40h20l-16 40 44-52h-20l14-28z" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>' : '';
  // Casa e morador: guarda-chuva na chuva, casaco no frio, bandeira conforme o vento.
  const frio = d.temperatura < 17;
  const morador = `<g transform="translate(552 546)">${d.chuva > 0.3 ? '<path d="M14 4v-74" stroke="#22283f" stroke-width="4"/><path d="M-22-66q36-46 72 0z" fill="#c2255c" stroke="#22283f" stroke-width="3"/>' : ''}<path d="M-7 34V10M7 34V10" stroke="#343a40" stroke-width="9"/><rect x="-14" y="-26" width="28" height="42" rx="10" fill="${frio ? '#5f3dc4' : '#f59f00'}"/>${frio ? '<path d="M-12-24h24" stroke="#e03131" stroke-width="8" stroke-linecap="round"/>' : ''}<circle cy="-40" r="14" fill="#8d5a3b"/><path d="M-14-42q0-16 14-15t14 15q-14-8-28 0z" fill="#14182b"/></g>`;
  return `${fundo(ceu)}<rect x="-2000" y="-2000" width="5000" height="2420" fill="#1b2550" opacity="${(0.5 * (1 - claro)).toFixed(2)}"/><rect x="-2000" y="420" width="5000" height="2000" fill="#8ab66a"/>
    ${d.nuvens > 0.35 ? '' : claro > 0.4 ? '<circle cx="190" cy="80" r="38" fill="#ffd43b"/>' : '<circle cx="190" cy="80" r="30" fill="#f4efd8"/><circle cx="180" cy="72" r="6" fill="#cfc9b0"/><circle cx="200" cy="90" r="4" fill="#cfc9b0"/>'}${nuvem(250, 90)}${d.nuvens > 0.4 ? nuvem(380, 70) + nuvem(160, 130) : ''}${raio}${gotas}${morador}
    <g transform="translate(14 -44)"><g><rect x="166" y="190" width="26" height="170" rx="13" fill="#fff" stroke="#22283f" stroke-width="4"/><circle cx="179" cy="370" r="22" fill="#e03131"/><rect x="173" y="${360 - d.temperatura * 4.5}" width="12" height="${d.temperatura * 4.5 + 5}" fill="#e03131"/></g>${rotulo('termômetro', `${numero(d.temperatura, 1)} °C`, 185, 415)}
    <g transform="translate(290 300)"><circle r="46" fill="#fff" stroke="#22283f" stroke-width="5"/><path d="M0 0V-34" transform="rotate(${(d.pressao - 1012) * 9})" stroke="#e8590c" stroke-width="6" stroke-linecap="round"/><circle r="6"/></g>${rotulo('barômetro', `${Math.round(d.pressao)} hPa`, 290, 375)}
    <g transform="translate(400 300)"><path d="M0 120V-20" stroke="#495057" stroke-width="8"/><g transform="translate(0 -26) rotate(${giro})">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0H38" stroke="#22283f" stroke-width="4"/><circle transform="rotate(${a})" cx="40" r="10" fill="#e8590c"/>`).join('')}</g></g>${rotulo('anemômetro', `${d.vento} km/h`, 400, 445)}
    <g transform="translate(500 280)"><circle r="42" fill="#fff" stroke="#22283f" stroke-width="3"/><text y="-23" text-anchor="middle" class="comodo">N</text><g transform="rotate(${rumo})"><path d="M0 26V-18" stroke="#1d3557" stroke-width="6"/><path d="M0-30l-10 16h20z" fill="#1d3557"/></g></g>${rotulo('vem do', d.direcao, 500, 350)}
    <g transform="translate(498 380)"><path d="M0 0V70H34V0" fill="#fff" fill-opacity=".5" stroke="#22283f" stroke-width="4"/><rect x="3" y="${68 - Math.min(64, mm * 1.6)}" width="28" height="${Math.min(64, mm * 1.6)}" fill="#4dabf7"/></g>${rotulo('pluviômetro', `${Math.round(mm)} mm`, 518, 470)}
    ${rotulo('umidade', `${d.umidade}%`, 290, 445)}</g>
    <rect x="590" y="60" width="265" height="480" rx="16" fill="#a5d8ff" stroke="#22283f" stroke-width="4"/>
    <path d="M620 70h220l-10 140-50 80-40 120-50 60-20-70 6-90-60-80z" fill="#d8f5a2" stroke="#4f772d" stroke-width="3"/>
    <circle cx="715" cy="${yDaFrente(0.5)}" r="10" fill="#e8590c" stroke="#fff" stroke-width="3"/>${texto('cidade', 715, yDaFrente(0.5) - 20, 'class="comodo"')}
    ${texto('mapa (norte no alto)', 722, 565, 'class="comodo"')}
    ${mostrar.has('grafico') ? `<rect x="145" y="488" width="335" height="104" rx="8" fill="#fff"/>${chart((i) => tempoEm(i).temperatura, 8, 30, '#e03131')}${chart((i) => tempoEm(i).pressao, 998, 1024, '#7048e8')}<text x="155" y="508" class="comodo" style="fill:#c92a2a">temperatura</text><text x="340" y="508" class="comodo" style="fill:#5f3dc4">pressão</text>` : ''}
    ${texto(`hora ${Math.floor(h)} de 72`, 370, 36, 'stroke="#fff" stroke-width="5" paint-order="stroke"')}`;
}
/** A frente fria no mapa: linha azul com triângulos apontando para onde avança. */
export const frenteNoMapa = `<path d="M-115 30Q0-12 115-30" fill="none" stroke="#1c7ed6" stroke-width="7"/>${[-80, -35, 10, 55].map((x, i) => `<path d="M${x} ${[14, 3, -8, -18][i]}l13-23 13 17z" fill="#1c7ed6"/>`).join('')}<rect x="-115" y="-34" width="230" height="68" fill="#fff" fill-opacity=".001"/>`;

/* ---------- Planeta ---------- */
/** Em volta do planeta: chaminés enquanto nada muda; cada ação ligada traz a sua figura. */
function emblemas(acoes: ReadonlySet<Acao>, ano: number) {
  const arvore = '<path d="M0 0v-14" stroke="#7a5236" stroke-width="6"/><circle cy="-24" r="14" fill="#2b8a3e"/>';
  const chamine = `<path d="M-16 0v-20h12v-22h12v42z" fill="#5c5f66"/>${[0, 1, 2].map((i) => { const s = (ano * 0.35 + i / 3) % 1; return `<circle cx="${2 + s * 10}" cy="${-46 - s * 34}" r="${6 + s * 10}" fill="#868e96" opacity="${(0.8 * (1 - s)).toFixed(2)}"/>`; }).join('')}`;
  const cata = `<path d="M0 0v-46" stroke="#868e96" stroke-width="6"/><g transform="translate(0 -46) rotate(${(ano * 100) % 360})">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0l5-6 2-22-7 4z" fill="#fff" stroke="#495057" stroke-width="2"/>`).join('')}</g>`;
  const onibus = '<rect x="-26" y="-28" width="52" height="24" rx="6" fill="#f59f00" stroke="#22283f" stroke-width="3"/><path d="M-20-22h12v8h-12zM-4-22H8v8H-4zM12-22h9v8h-9z" fill="#d0ebff"/><circle cx="-13" cy="-3" r="5"/><circle cx="13" cy="-3" r="5"/>';
  const boi = '<ellipse cy="-14" rx="20" ry="11" fill="#fff" stroke="#22283f" stroke-width="3"/><path d="M-12-5v8M12-5v8" stroke="#22283f" stroke-width="5"/><circle cx="22" cy="-22" r="8" fill="#fff" stroke="#22283f" stroke-width="3"/><path d="M-8-20q8 4 4 10" stroke="#22283f" stroke-width="5" fill="none"/>';
  const em = (angulo: number, arte: string) => `<g transform="translate(260 290) rotate(${angulo}) translate(0 -119)">${arte}</g>`;
  return (acoes.has('renovaveis') ? em(14, cata) + em(34, cata) : em(12, chamine) + em(32, chamine))
    + (acoes.has('desmatamento') ? em(-36, arvore) + em(-48, arvore) : em(-38, '<path d="M-8 0v-10h16v10z" fill="#a9713f"/>') + em(-50, '<path d="M-8 0v-10h16v10z" fill="#a9713f"/>'))
    + (acoes.has('restaurar') ? em(-62, arvore) + em(-74, arvore) + em(-86, arvore) : '') + (acoes.has('transporte') ? em(74, onibus) : '') + (acoes.has('metano') ? em(110, boi) : '');
}

export function cenaPlaneta(ano: number, acoes: ReadonlySet<Acao>, mostrar: ReadonlySet<string>): string {
  const t = aquecimento(ano, acoes);
  const px = (a: number) => 430 + ((a - 2025) / 75) * 400;
  const py = (v: number) => 500 - ((v - 1) / 2.5) * 400;
  const pontos = (ac: ReadonlySet<Acao>, ate: number) => Array.from({ length: Math.floor((ate - 2025) / 5) + 1 }, (_, i) => 2025 + i * 5).concat(ate).map((a) => `${px(a)},${py(aquecimento(a, ac))}`).join(' ');
  const quente = (t - 1.3) / 1.7;
  const gelo = Math.max(0.2, 1 - quente * 0.8);
  return `${fundo('#eef2ff')}
    <circle cx="260" cy="290" r="120" fill="#4dabf7"/><path d="M200 220q50-30 90 10t-10 70-30 80-40-60-10-100z" fill="${quente > 0.6 ? '#c9a227' : '#51cf66'}"/>
    <path d="M${260 - 75 * gelo} ${290 - 120 + 30 * (1 - gelo)}q${75 * gelo} ${-28 * gelo} ${150 * gelo} 0 q${-75 * gelo} ${44 * gelo} ${-150 * gelo} 0z" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
    <circle cx="260" cy="290" r="${128 + 16 * Math.max(0, quente)}" fill="none" stroke="#ff922b" stroke-width="${6 + 14 * Math.max(0, quente)}" opacity=".45"/>
    ${emblemas(acoes, ano)}
    ${texto(`ano ${Math.floor(ano)}`, 260, 90)}${texto(`+${numero(t, 1)} °C`, 260, 480)}${texto('desde antes das indústrias', 260, 506, 'class="comodo"')}
    <path d="M430 90V500H840" fill="none" stroke="#22283f" stroke-width="4"/>
    ${[1.5, 2, 3].map((v) => `<path d="M430 ${py(v)}H830" stroke="#868e96" stroke-width="2" stroke-dasharray="6 6"/><text x="422" y="${py(v) + 6}" text-anchor="end" class="comodo">+${String(v).replace('.', ',')}</text>`).join('')}
    ${[2025, 2050, 2075, 2100].map((a) => texto(String(a), px(a), 528, 'class="comodo"')).join('')}
    ${mostrar.has('comparar') ? `<polyline points="${pontos(new Set(), 2100)}" fill="none" stroke="#e03131" stroke-width="4" stroke-dasharray="10 8"/>${texto('sem novas ações', 760, py(3) - 14, 'class="comodo"')}` : ''}
    <polyline points="${pontos(acoes, ano)}" fill="none" stroke="#7048e8" stroke-width="7"/><circle cx="${px(ano)}" cy="${py(t)}" r="10" fill="#ffd43b" stroke="#22283f" stroke-width="4"/>
    ${texto('modelo ilustrativo', 640, 564, 'class="comodo"')}`;
}

/* ---------- Cidade ---------- */
export function cenaCidade(minutos: number, obras: ReadonlySet<Obra>, mostrar: ReadonlySet<string>): string {
  const agua = alagamento(minutos, obras);
  const chovendo = minutos > 0;
  const predio = (x: number, w: number, h: number) => `<rect x="${x}" y="${420 - h}" width="${w}" height="${h}" fill="#e9ecef" stroke="#495057" stroke-width="3"/><rect x="${x - 4}" y="${410 - h}" width="${w + 8}" height="14" fill="${obras.has('telhados') ? '#69db7c' : '#7a3b2e'}"/>${Array.from({ length: Math.floor(h / 45) }, (_, i) => `<path d="M${x + 14} ${440 - h + i * 45}h16v18h-16zM${x + w - 30} ${440 - h + i * 45}h16v18h-16z" fill="#74c0fc"/>`).join('')}`;
  const arvore = (x: number, y = 420) => `<g transform="translate(${x} ${y})"><path d="M0 0v-30" stroke="#7a5236" stroke-width="8"/><circle cy="-46" r="24" fill="#2f9e44"/></g>`;
  // Carro na rua: anda até a água subir. No calor, o ar treme sobre o asfalto sem sombra.
  const parado = agua > 0.35;
  const xCarro = 170 + ((minutos * 22) % 420);
  const carro = `<g transform="translate(${parado ? 380 : xCarro} ${472 - (parado ? (agua - 0.35) * 40 : 0)}) rotate(${parado ? -5 : 0})"><path d="M-36 0v-14l14-4 10-14h24l12 14 12 4V0z" fill="#e03131" stroke="#22283f" stroke-width="3"/><path d="M-8-28h8v10h-15zM5-28h6l8 10H5z" fill="#d0ebff"/><circle cx="-18" cy="1" r="8" fill="#22283f"/><circle cx="18" cy="1" r="8" fill="#22283f"/></g>`;
  const calor = !chovendo && !obras.has('arvores') ? [200, 300, 420, 540].map((x) => `<path d="M${x} 412q-9-12 0-24t0-24" fill="none" stroke="#f76707" stroke-width="5" stroke-linecap="round" opacity=".7"/>`).join('') : '';
  const ondas = [450, 490, 530].map((y, i) => `<path d="M${742 + ((minutos * 6 + i * 13) % 18)} ${y}q9-8 18 0t18 0" fill="none" stroke="#d0ebff" stroke-width="4"/>`).join('');
  const gotas = chovendo && minutos < 60 ? Array.from({ length: 70 }, (_, i) => `<path d="M${140 + (i * 89) % 730} ${40 + (i * 53 + minutos * 45) % 360}l-5 16" stroke="#1971c2" stroke-width="3"/>`).join('') : '';
  return `${fundo(chovendo ? '#adb5bd' : '#cfe8fa')}${chovendo ? '' : '<circle cx="200" cy="90" r="42" fill="#ffd43b"/>'}
    ${predio(170, 110, 220)}${predio(300, 90, 160)}${predio(410, 120, 260)}${predio(550, 90, 140)}
    <rect x="-2000" y="420" width="5000" height="2000" fill="${obras.has('parques') ? '#94a37f' : '#5c5f66'}"/>
    ${obras.has('parques') ? `<rect x="150" y="480" width="480" height="80" rx="20" fill="#74b816"/>${arvore(200, 540)}${arvore(560, 540)}` : ''}
    ${obras.has('arvores') ? [290, 400, 540, 650].map((x) => arvore(x)).join('') : ''}
    <path d="M700 420h160v180H700z" fill="${obras.has('mata') ? '#2b8a3e' : '#adb5bd'}"/><path d="M735 420h80v180h-80z" fill="#4dabf7"/>${obras.has('mata') ? [718, 840].map((x) => arvore(x, 470) + arvore(x, 540)).join('') : ''}${texto('rio', 775, 585, 'class="comodo"')}
    <path d="M628 450h60v16h-60zM636 450v16m12-16v16m12-16v16m12-16v16" fill="#22283f" stroke="#fff" stroke-width="2"/>
    ${obras.has('lixo') ? '' : '<g fill="#343a40"><circle cx="622" cy="455" r="12"/><circle cx="690" cy="462" r="10"/><path d="M640 446l14-12 10 14z"/></g>'}
    ${carro}${calor}${ondas}
    ${agua > 0.02 ? `<rect x="-2000" y="${480 - agua * 110}" width="2700" height="${agua * 110}" fill="#1c7ed6" opacity=".55"/>` : ''}${gotas}
    ${mostrar.has('medidas') ? `<rect x="150" y="24" width="700" height="50" rx="10" fill="#fff"/>${texto(chovendo ? `temporal: ${Math.floor(minutos)} min · água na rua: ${Math.round(agua * 100)} cm` : `tarde de calor: superfície a cerca de ${calorDaCidade(obras)} °C`, 500, 56)}` : ''}`;
}
