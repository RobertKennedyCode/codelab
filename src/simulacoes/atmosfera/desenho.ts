/** Cenas da atmosfera em SVG (texto). Coordenadas 1000 × 600. */
import { AR_SECO, retencao, type Evento } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

/** Vai e volta dentro de um intervalo, como uma molécula batendo nas paredes. */
const quicar = (p: number, min: number, max: number) => {
  const l = max - min;
  const r = (((p % (2 * l)) + 2 * l) % (2 * l));
  return min + (r > l ? 2 * l - r : r);
};
const bola = (x: number, y: number, r: number, cor: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" stroke="#fff" stroke-width="1.5"/>`;
const MOLECULAS = {
  n2: bola(-5, 0, 8, '#4c6ef5') + bola(5, 0, 8, '#4c6ef5'),
  o2: bola(-5, 0, 8, '#e03131') + bola(5, 0, 8, '#e03131'),
  ar: bola(0, 0, 10, '#9c36b5'),
  co2: bola(-11, 0, 7, '#e03131') + bola(11, 0, 7, '#e03131') + bola(0, 0, 8, '#343a40'),
  h2o: bola(-7, 5, 5, '#f1f3f5') + bola(7, 5, 5, '#f1f3f5') + bola(0, -1, 8, '#e03131'),
  fuligem: bola(0, 0, 7, '#495057') + bola(7, 4, 5, '#343a40') + bola(-2, 7, 4, '#212529'),
  so2: bola(-9, 5, 7, '#e03131') + bola(9, 5, 7, '#e03131') + bola(0, -1, 9, '#f2c037'),
};
type Mol = keyof typeof MOLECULAS;

const EXTRAS: Record<Evento, Array<[Mol, number]>> = {
  limpo: [['co2', 1]],
  umido: [['co2', 1], ['h2o', 4]],
  queimada: [['co2', 7], ['fuligem', 9], ['h2o', 3]],
  combustiveis: [['co2', 7], ['fuligem', 4], ['so2', 3]],
  vulcao: [['co2', 3], ['fuligem', 8], ['so2', 6], ['h2o', 4]],
  floresta: [['h2o', 3]],
};

export function cenaAr({ evento, tempo, mostrar }: { evento: Evento; tempo: number; mostrar: ReadonlySet<string> }) {
  // 100 bolinhas: 78 de N₂, 21 de O₂ e 1 de argônio, mais as do evento.
  const lista: Mol[] = [...Array<Mol>(78).fill('n2'), ...Array<Mol>(21).fill('o2'), 'ar', ...EXTRAS[evento].flatMap(([m, n]) => Array<Mol>(n).fill(m))];
  const moleculas = lista.map((m, i) => {
    const x = quicar(((i * 0.618034) % 1) * 1120 + tempo * (18 + (i % 7) * 7), 190, 810);
    const y = quicar(((i * 0.754877) % 1) * 560 + tempo * (14 + (i % 5) * 8), 70, 350);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 57 + tempo * 25 * (i % 2 ? 1 : -1)) % 360})">${MOLECULAS[m]}</g>`;
  }).join('');
  const fonte: Record<Evento, string> = {
    limpo: `<path d="M250 480v-30M268 480v-30" stroke="#343a40" stroke-width="8"/><path d="M240 454q0-34 19-34t19 34z" fill="#e8590c"/><circle cx="259" cy="404" r="16" fill="#8d5a3b"/><path d="M276 432q60-10 ${120 + 12 * Math.sin(tempo)} ${-42 + 8 * Math.cos(tempo)}" fill="none" stroke="#495057" stroke-width="2"/><g transform="translate(${396 + 12 * Math.sin(tempo)} ${388 + 8 * Math.cos(tempo)}) rotate(${(16 * Math.sin(tempo * 1.4)).toFixed(1)})"><path d="M0-26L20 0 0 26-20 0z" fill="#ffd43b" stroke="#8a5a00" stroke-width="3"/><path d="M0 26q10 12 0 24" fill="none" stroke="#e03131" stroke-width="4"/></g>${[660, 750].map((x, i) => `<path d="M${x} 480v-34" stroke="#6b4423" stroke-width="9"/><circle cx="${x}" cy="${430 + 2 * Math.sin(tempo * 2 + i)}" r="26" fill="#51a35c"/>`).join('')}`, umido: [240, 500, 760].map((x) => `<path d="M${x} ${420 + ((tempo * 40 + x) % 60)}q10 16 0 22q-10-6 0-22z" fill="#4dabf7"/>`).join(''),
    queimada: [230, 320, 690, 780].map((x, i) => `<path d="M${x - 30} 480q-8-30 18-${52 + 8 * Math.sin(tempo * 9 + i)}q0 24 16 22q-4-28 16-40q2 32 18 40q6 20-6 34z" fill="#ff922b" stroke="#e8590c" stroke-width="4"/>`).join(''),
    combustiveis: `<path d="M220 480v-90h30v90zM262 480v-70h26v70zM300 480v-45h80v45z" fill="#868e96"/><path d="M660 478v-28l24-6 20-24h52l26 26 26 6v26z" fill="#1c7ed6"/>${bola(690, 480, 14, '#14182b')}${bola(780, 480, 14, '#14182b')}`,
    vulcao: `<path d="M180 500l90-112h40l90 112z" fill="#6b4c3b"/><path d="M270 388q20 ${-18 - 8 * Math.sin(tempo * 6)} 40 0z" fill="#ff6b35"/>`,
    floresta: [220, 300, 680, 760].map((x, i) => `<path d="M${x} 480v-40" stroke="#6b4423" stroke-width="10"/>${bola(x, 426 + 2 * Math.sin(tempo * 2 + i), 30, '#2f9e44')}`).join('') + '<circle cx="880" cy="50" r="30" fill="#ffd43b"/>',
  };
  const barras = mostrar.has('composicao') ? AR_SECO.map((g, i) => {
    const y = 506 + i * 28;
    return `<rect x="420" y="${y - 14}" width="${Math.max(2, g.pct * 3)}" height="18" fill="${g.cor}"/><text x="410" y="${y + 2}" text-anchor="end" fill="#14182b">${g.gas}</text><text x="${430 + Math.max(2, g.pct * 3)}" y="${y + 2}" fill="#14182b">${String(g.pct).replace('.', ',')}%</text>`;
  }).join('') : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${{ limpo: '#d0ebff', umido: '#c3d9e8', queimada: '#e8cfb4', combustiveis: '#d3d3cd', vulcao: '#d8c4bb', floresta: '#d0ebff' }[evento]}"/><path d="M-2000 480V440H-60q170-60 340-14t300-24 330 24 400-10V480z" fill="#a9d5a2"/><rect x="-2000" y="480" width="5000" height="3000" fill="#f1f3f5"/><rect x="-2000" y="480" width="5000" height="8" fill="#74b85a"/>
  ${fonte[evento]}<rect x="175" y="52" width="650" height="316" rx="18" fill="#fff" opacity=".65" stroke="#495057" stroke-width="4"/>${moleculas}${texto('amostra do ar vista bem de perto', 500, 36)}${barras}`;
}

/** Raio de luz: onda curta com ponta de seta no sentido em que viaja. */
const luz = (x: number, y: number, cor: string, dx: number, dy: number) => {
  const giro = (Math.atan2(dy, dx) * 180) / Math.PI;
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="M-44 0q6-11 11 0t11 0t11 0t11 0" fill="none" stroke="${cor}" stroke-width="5" stroke-linecap="round"/><path d="M12 0L-2-9v18z" fill="${cor}"/></g>`;
};

export function cenaEstufa({ co2, temp, estufa, tempo, mostrar }: { co2: number; temp: number; estufa: boolean; tempo: number; mostrar: ReadonlySet<string> }) {
  const volta = retencao(co2, estufa);
  let raios = '';
  for (let i = 0; i < 9; i++) {
    const f = (tempo / 4 + i / 9) % 1;
    const x = 210 + ((i * 263) % 560);
    raios += luz(x + f * 60, 40 + f * 410, '#f08c00', 1, 7);
  }
  for (let i = 0; i < 18; i++) {
    const f = (tempo / 5 + i / 18) % 1;
    const x = 200 + ((i * 197) % 600);
    // Espalha os retidos de modo uniforme entre os raios.
    const retido = ((i * 7) % 18) / 18 < volta;
    if (retido) raios += f < 0.5 ? luz(x, 470 - f * 2 * 250, '#c92a2a', 0, -1) : luz(x + (f - 0.5) * 90, 220 + (f - 0.5) * 2 * 250, '#c92a2a', 0.4, 1);
    else raios += luz(x + f * 30, 470 - f * 500, '#c92a2a', 0.1, -1);
  }
  const n = estufa ? Math.round(co2 / 40) : 0;
  const gases = Array.from({ length: n }, (_, i) => `<g transform="translate(${160 + ((i * 0.618) % 1) * 680 + 10 * Math.sin(tempo + i)} ${180 + ((i * 0.414) % 1) * 110})">${MOLECULAS.co2}</g>`).join('');
  const calor = Math.max(0, Math.min(1, (temp - 8) / 14));
  const chao = temp < 0 ? '#e7f5ff' : `hsl(${Math.round(100 - calor * 65)} 45% 50%)`;
  // O que vive ali muda com a temperatura média.
  const vida = temp < 0
    ? `<g transform="translate(${430 + 20 * Math.sin(tempo * 0.5)} 482)" stroke="#495057" stroke-width="3" stroke-linejoin="round"><path d="M-46 8V-18q4-26 40-26h30q20 0 22-16l22-4q14 4 12 18l-18 12V8h-13V-14H-26V8z" fill="#fff"/><circle cx="62" cy="-52" r="3" fill="#14182b"/></g><path d="M250 484l24-46 20 30 22-22 26 38z" fill="#fff" stroke="#a5d8ff" stroke-width="4"/>`
    : temp > 16.5
      ? `<path d="M250 486v-44m0 14l-18-20m18 8l20-22m-20 8l-6-18" fill="none" stroke="#7a5236" stroke-width="7" stroke-linecap="round"/><path d="M380 500l22-12 10 14 26-10 14 12M480 498l18-10 22 14" fill="none" stroke="#7a5236" stroke-width="4"/><path d="M430 486v-46M430 462h-16v-16M430 454h16v-14" fill="none" stroke="#2f7d4f" stroke-width="12" stroke-linecap="round"/>`
      : `${[240, 300, 440, 520].map((x, i) => `<path d="M${x} 484v-34" stroke="#6b4423" stroke-width="8"/><circle cx="${x + 2 * Math.sin(tempo * 2 + i)}" cy="436" r="${22 + (i % 2) * 6}" fill="${i % 2 ? '#2f9e44' : '#51a35c'}"/>`).join('')}`;
  // Termômetro do planeta: só com “Temperatura” ligada.
  const nivel = Math.max(6, Math.min(170, ((temp + 25) / 50) * 170));
  const termometro = mostrar.has('temperatura') ? `<rect x="826" y="196" width="26" height="190" rx="13" fill="#fff" stroke="#14182b" stroke-width="4"/><rect x="833" y="${382 - nivel}" width="12" height="${nivel + 12}" fill="${temp < 0 ? '#1c7ed6' : '#e03131'}"/><circle cx="839" cy="400" r="21" fill="${temp < 0 ? '#1c7ed6' : '#e03131'}" stroke="#14182b" stroke-width="4"/>` : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#cfe8ff"/><rect x="-2000" y="-2000" width="5000" height="2040" fill="#14182b"/>
  <rect x="-2000" y="160" width="5000" height="150" fill="#fff" opacity=".45"/>
  <circle cx="190" cy="40" r="44" fill="#ffd43b"/><path d="M-2000 480Q300 455 500 475T3000 470V3000H-2000z" fill="${chao}"/>
  <path d="M640 474v-46l30-24 30 24v46zM720 474v-30h60v30z" fill="#e8590c" stroke="#7f2704" stroke-width="3"/>
  ${vida}${gases}${raios}${termometro}
  ${mostrar.has('legenda') ? texto('laranja: luz do Sol · vermelho: infravermelho (calor)', 500, 535) + texto(estufa ? 'gases de efeito estufa' : 'sem gases de efeito estufa', 640, 150) : ''}
  ${mostrar.has('temperatura') ? texto(`média do planeta: ${temp.toFixed(1).replace('.', ',')} °C`, 500, 575, 'style="font-size:26px"') : ''}`;
}

export function cenaFuturo({ ano, co2, temp, serie, mostrar, acoes = new Set(), tempo = 0 }: { ano: number; co2: number; temp: number; serie: number[]; mostrar: ReadonlySet<string>; acoes?: ReadonlySet<string>; tempo?: number }) {
  const x = (a: number) => 250 + ((a - 2025) / 75) * 560;
  const y = (v: number) => 500 - ((v - 350) / 350) * 400;
  // Cada ação escolhida aparece acontecendo.
  const FIGURAS: Record<string, string> = {
    energia: `<path d="M0 50V-10" stroke="#868e96" stroke-width="8"/><g transform="translate(0 -12) rotate(${(tempo * 40) % 360})">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0Q10-20 0-46Q-7-20 0 0z" fill="#fff" stroke="#495057" stroke-width="3"/>`).join('')}<circle r="6" fill="#495057"/></g>`,
    florestas: [-24, 4, 28].map((x, i) => `<path d="M${x} 50V20" stroke="#6b4423" stroke-width="7"/><circle cx="${x}" cy="${8 - (i % 2) * 8}" r="${(17 * Math.min(1, 0.4 + tempo / 40)).toFixed(1)}" fill="${i % 2 ? '#2f9e44' : '#51a35c'}"/>`).join(''),
    transporte: `<g transform="translate(${(6 * Math.sin(tempo * 0.6)).toFixed(1)} 0)"><rect x="-40" y="-6" width="80" height="46" rx="8" fill="#1c7ed6" stroke="#14182b" stroke-width="3"/><path d="M-30 6h16M-7 6h16M17 6h14" stroke="#d0ebff" stroke-width="14"/><circle cx="-22" cy="42" r="9" fill="#14182b"/><circle cx="22" cy="42" r="9" fill="#14182b"/></g>`,
    consumo: '<path d="M-22-8a22 22 0 1 1 44 0q0 14-10 24v14h-24V16q-10-10-10-24z" fill="#ffe066" stroke="#8a5a00" stroke-width="3"/><path d="M-10 38h20M-7 47h14" stroke="#495057" stroke-width="6"/>',
  };
  const figuras = [...acoes].map((a, i) => `<g transform="translate(${310 + i * 100} 150)"><circle r="0"/><rect x="-46" y="-64" width="92" height="124" rx="12" fill="#fff" stroke="#2b8a3e" stroke-width="3"/>${FIGURAS[a] ?? ''}</g>`).join('');
  const passados = serie.slice(0, Math.floor((ano - 2025) / 5) + 1);
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f1f8ff"/>
  <path d="M250 80V500H820" fill="none" stroke="#14182b" stroke-width="4"/>${[400, 500, 600, 700].map((v) => `<path d="M250 ${y(v)}H810" stroke="#ced4da" stroke-width="2"/>${texto(String(v), 210, y(v) + 6)}`).join('')}
  <path d="M250 ${y(425)}H810" stroke="#495057" stroke-width="2" stroke-dasharray="8 6"/>${texto('hoje', 845, y(425) + 6)}
  <path d="${passados.map((v, i) => `${i ? 'L' : 'M'}${x(2025 + i * 5)} ${y(v)}`).join('')}L${x(ano)} ${y(co2)}" fill="none" stroke="#c92a2a" stroke-width="7"/><circle cx="${x(ano)}" cy="${y(co2)}" r="11" fill="#c92a2a"/>
  ${[2025, 2050, 2075, 2100].map((a) => texto(String(a), x(a), 535)).join('')}${figuras}${texto('CO₂ no ar (ppm)', 330, 55)}${texto(`${ano}: ${co2} ppm`, 640, 55, 'style="font-size:26px"')}
  ${mostrar.has('temperatura') ? texto(`temperatura de equilíbrio: ${temp.toFixed(1).replace('.', ',')} °C`, 500, 580) : ''}`;
}

export function cenaOzonio({ ano, o3, uv, tempo, mostrar }: { ano: number; o3: number; uv: number; tempo: number; mostrar: ReadonlySet<string> }) {
  const n = Math.round(o3 * 0.9);
  const ozonios = Array.from({ length: n }, (_, i) => {
    const x = -100 + ((i * 0.618034) % 1) * 1200 + 8 * Math.sin(tempo + i);
    const y = 175 + ((i * 0.754877) % 1) * 90;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${bola(-7, 5, 7, '#228be6')}${bola(7, 5, 7, '#228be6')}${bola(0, -6, 7, '#228be6')}</g>`;
  }).join('');
  // De 12 raios UV-B, quantos atravessam cresce quando falta ozônio.
  const passam = Math.min(12, Math.max(1, Math.round(uv * 2)));
  const raios = Array.from({ length: 12 }, (_, i) => {
    const f = (tempo / 3 + (i * 5) / 12) % 1;
    const x = 200 + i * 54;
    const atravessa = (i * 5) % 12 < passam;
    const y = 30 + f * 430;
    return y > 215 && !atravessa ? '' : luz(x, y, '#7048e8', 0, 1);
  }).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#bfe3ff"/><rect x="-2000" y="-2000" width="5000" height="2300" fill="#1b2559"/>
  <rect x="-2000" y="165" width="5000" height="115" fill="#74c0fc" opacity="${0.12 + (o3 / 100) * 0.25}"/>${ozonios}${raios}
  <path d="M-2000 440h5000v60h-5000z" fill="#1c7ed6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${100 + i * 160 + 12 * Math.sin(tempo * 3 + i)} 454q16-9 32 0t32 0" fill="none" stroke="#a5d8ff" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M-2000 470h5000v2500h-5000z" fill="#f2d089"/><g transform="translate(280 478)"><circle cy="-46" r="15" fill="${uv > 1.6 ? '#e8590c' : '#c68642'}"/><path d="M-16-30h32l5 42h-42z" fill="${uv > 1.6 ? '#e8590c' : '#c68642'}"/><path d="M-17-10h34l3 22h-40z" fill="#2f9e44"/><path d="M-9 12v26M9 12v26" stroke="${uv > 1.6 ? '#e8590c' : '#c68642'}" stroke-width="9"/><path d="M-26-54h52L16-60q-16-16-32 0z" fill="#ffd43b" stroke="#8a5a00" stroke-width="2.5"/>${uv > 1.6 ? '<path d="M-34-64l-10-8M34-64l10-8M0-78v-12" stroke="#c92a2a" stroke-width="5" stroke-linecap="round"/>' : ''}</g>
  <path d="M700 475v-90" stroke="#495057" stroke-width="7"/><path d="M620 395q80-70 160 0z" fill="#e8590c" stroke="#7f2704" stroke-width="3"/><circle cx="670" cy="430" r="14" fill="#a0673f"/><path d="M658 446h24l8 34h-40z" fill="#1c7ed6"/>
  ${mostrar.has('nomes') ? texto('camada de ozônio (O₃), na estratosfera', 500, 155) + texto('raios ultravioleta (UV-B)', 500, 325) : ''}
  ${mostrar.has('valores') ? texto(`ozônio: ${Math.round(o3)}% do nível de 1970`, 400, 525) + texto(`UV-B no chão: ${uv.toFixed(1).replace('.', ',')}×`, 400, 560) : ''}${texto(`Ano ${ano}`, 500, 70, 'style="font-size:30px"')}`;
}
