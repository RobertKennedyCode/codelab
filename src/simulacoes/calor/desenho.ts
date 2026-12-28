/** Cenas de calor em SVG (texto), coordenadas 1000 × 600. */
import { CONDUTORES, MATERIAIS, quedaDaCera, type Barra, type Garrafa, type Material } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;
const nf = (v: number) => Math.round(v).toString();

export const DEFS = `<linearGradient id="ca-sala" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3e3"/><stop offset="1" stop-color="#f3dfc1"/></linearGradient>
<radialGradient id="ca-chama" cx=".5" cy=".75" r=".65"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#ffa94d"/><stop offset="1" stop-color="#e8590c"/></radialGradient>
<linearGradient id="ca-bancada" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9713d"/><stop offset="1" stop-color="#6b4423"/></linearGradient>
<linearGradient id="ca-espelho" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#868e96"/><stop offset=".35" stop-color="#f8f9fa"/><stop offset="1" stop-color="#adb5bd"/></linearGradient>`;

const fundo = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#ca-sala)"/>
<rect x="-2000" y="500" width="5000" height="3000" fill="url(#ca-bancada)"/><rect x="-2000" y="496" width="5000" height="10" fill="#c99561"/>`;

/** Cor que vai do azul (frio) ao vermelho (quente), sempre acompanhada do número. */
export const corQuente = (t: number) => {
  const f = Math.max(0, Math.min(1, t / 100));
  return `hsl(${Math.round(215 - 215 * f)} 75% 50%)`;
};

const termometro = (x: number, y: number, t: number, rotulo = `${nf(t)} °C`) => {
  const h = Math.max(4, Math.min(1, t / 150) * 150);
  return `<g transform="translate(${x} ${y})"><rect x="-9" y="-170" width="18" height="170" rx="9" fill="#fff" stroke="#495057" stroke-width="3"/><rect x="-5" y="${-h - 6}" width="10" height="${h + 8}" fill="#e03131"/><circle cy="10" r="17" fill="#e03131" stroke="#495057" stroke-width="3"/>${texto(rotulo, 0, -182)}</g>`;
};

const chama = (x: number, y: number, tempo: number, acesa: boolean) => {
  const f = acesa ? 1 + 0.12 * Math.sin(tempo * 17) : 0;
  return `<rect x="${x - 40}" y="${y}" width="80" height="22" rx="4" fill="#495057"/>${f ? `<path d="M${x - 30} ${y}q-6-24 16-40q0 18 14 16q-4-24 12-38q0 26 14 36q8 14 4 26z" fill="url(#ca-chama)" transform="translate(${x} ${y}) scale(1 ${f}) translate(${-x} ${-y})"/>` : ''}`;
};

/** Partículas que vibram: quanto mais quente, maior a agitação. */
const particulas = (x: number, y: number, l: number, a: number, t: number, tempo: number, cor: string) => {
  const amp = 1 + (Math.min(t, 300) / 100) * 6;
  let s = '';
  for (let i = 0; i < 30; i++) {
    const col = i % 6;
    const lin = Math.floor(i / 6);
    const px = x + ((col + 0.5) * l) / 6 + amp * Math.sin(tempo * (6 + (i % 5)) + i * 2.1);
    const py = y + ((lin + 0.5) * a) / 5 + amp * Math.cos(tempo * (7 + (i % 4)) + i * 1.3);
    s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="${cor}" stroke="#14182b" stroke-width="1.5"/>`;
  }
  return s;
};

export interface Amostra {
  material: Material;
  massa: number;
  temp: number;
}

export function cenaAquecer({ amostras, tempo, ligado, mostrar }: { amostras: Amostra[]; tempo: number; ligado: boolean; mostrar: ReadonlySet<string> }) {
  return fundo() + amostras.map((a, i) => {
    const x = i ? 640 : 320;
    const m = MATERIAIS[a.material];
    const ferve = a.material === 'agua' && a.temp >= 100;
    const bolhas = ferve ? Array.from({ length: 8 }, (_, k) => `<circle cx="${x - 70 + k * 20}" cy="${400 - ((tempo * 60 + k * 37) % 150)}" r="6" fill="#fff" opacity=".8"/>`).join('') : '';
    return `<rect x="${x - 90}" y="240" width="180" height="180" fill="${m.cor}" opacity=".35"/>
    <path d="M${x - 92} 210V422H${x + 92}V210" fill="none" stroke="#495057" stroke-width="6"/>
    ${mostrar.has('particulas') ? particulas(x - 84, 260, 168, 150, a.temp, tempo, m.cor) : ''}${bolhas}
    <path d="M${x - 70} 426v60M${x + 70} 426v60M${x - 90} 426h180" stroke="#343a40" stroke-width="7"/>
    ${chama(x, 478, tempo, ligado)}
    ${termometro(x + 120, 380, a.temp, mostrar.has('temperatura') ? `${nf(a.temp)} °C` : '')}
    ${texto(`${m.nome} · ${a.massa} g`, x, 540)}${ferve ? texto('fervendo', x, 200) : ''}`;
  }).join('');
}

/** Setas onduladas de calor, correndo de x1 para x2. */
const fluxo = (x1: number, x2: number, y: number, tempo: number, forca: number) => {
  if (forca < 0.02) return '';
  const s = Math.sign(x2 - x1);
  return [-40, 0, 40].map((dy) => `<path d="M${x1} ${y + dy}q${s * 20}-18 ${s * 40} 0t${s * 40} 0t${s * 40} 0" fill="none" stroke="#e8590c" stroke-width="${2 + forca * 8}" stroke-dasharray="14 8" stroke-dashoffset="${-tempo * 40}"/><path d="M${x1 + s * 138} ${y + dy}l${-s * 18}-11v22z" fill="#e8590c"/>`).join('');
};

export function cenaEquilibrio({ quente, fria, t1, t2, forca, tempo, mostrar }: { quente: Amostra; fria: Amostra; t1: number; t2: number; forca: number; tempo: number; mostrar: ReadonlySet<string> }) {
  const bloco = (x: number, a: Amostra, t: number) => {
    const lado = 120 + Math.sqrt(a.massa) * 4;
    const y = 490 - lado;
    return `<rect x="${x - lado / 2}" y="${y}" width="${lado}" height="${lado}" rx="10" fill="${corQuente(t)}" opacity=".45" stroke="#343a40" stroke-width="4"/>
    ${mostrar.has('particulas') ? particulas(x - lado / 2 + 8, y + 10, lado - 16, lado - 20, t, tempo, MATERIAIS[a.material].cor) : ''}
    ${termometro(x, y - 30, t, `${t.toFixed(1).replace('.', ',')} °C`)}${texto(`${MATERIAIS[a.material].nome} · ${a.massa} g`, x, 535)}`;
  };
  return fundo() + bloco(300, quente, t1) + bloco(700, fria, t2) + (mostrar.has('fluxo') ? fluxo(430, 570, 410, tempo, forca) + (forca < 0.02 ? texto('equilíbrio térmico: sem fluxo de calor', 500, 120) : texto('calor', 500, 340)) : '');
}

export function cenaConducao({ barra, tempo, mostrar }: { barra: Barra; tempo: number; mostrar: ReadonlySet<string> }) {
  const m = CONDUTORES[barra];
  const pingos = [0.3, 0.55, 0.8, 1].map((p, i) => {
    const x = 270 + p * 470;
    const t = tempo - quedaDaCera(barra, p);
    const y = t > 0 ? Math.min(486, 330 + 500 * t * t) : 330;
    return `<path d="M${x} ${y - 14}q16 20 0 30q-16-10 0-30z" fill="#fff3bf" stroke="#b08900" stroke-width="2.5"/>${texto(String(i + 1), x, 270)}`;
  }).join('');
  const frente = Math.min(1, Math.sqrt((tempo * Math.sqrt(m.k / 4)) / 40));
  return `${fundo()}<path d="M230 312V496M770 312V496" stroke="#495057" stroke-width="10"/>
  <rect x="200" y="292" width="560" height="26" rx="8" fill="${m.cor}" stroke="#343a40" stroke-width="3"/>
  ${mostrar.has('fluxo') ? `<rect x="200" y="296" width="${frente * 560}" height="18" rx="6" fill="#e03131" opacity=".55"/>` : ''}
  ${chama(240, 476, tempo, true)}${pingos}${texto(`Barra de ${m.nome.toLowerCase()} com quatro pingos de cera`, 500, 200)}`;
}

export function cenaConveccao({ tempo, mostrar }: { tempo: number; mostrar: ReadonlySet<string> }) {
  const forca = Math.min(1, tempo / 6);
  let bolinhas = '';
  for (let i = 0; i < 28; i++) {
    const lado = i % 2 ? 1 : -1;
    const fase = (i * 0.618 + tempo * 0.09 * forca) % 1;
    const ang = fase * 2 * Math.PI;
    const r = 0.55 + (i % 7) / 16;
    // Sobe pelo meio, desce pelas bordas.
    const x = 500 + lado * (90 - 78 * r * Math.cos(ang));
    const y = 330 - 85 * r * Math.sin(ang);
    const quente = Math.cos(ang) > 0 ? 80 : 30;
    bolinhas += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${corQuente(20 + (quente - 20) * forca)}" stroke="#fff" stroke-width="2"/>`;
  }
  const setas = mostrar.has('fluxo') && tempo > 0 ? `<g fill="none" stroke="#14182b" stroke-width="5"><path d="M488 400V260q-10-35-70-25M512 400V260q10-35 70-25"/><path d="M350 260v130M650 260v130"/></g><g fill="#14182b"><path d="M416 236l20-14v26zM584 236l-20-14v26zM350 400l-12-20h24zM650 400l-12-20h24z"/></g>${texto('água quente sobe', 500, 200)}${texto('água fria desce', 750, 330)}` : '';
  return `${fundo()}<rect x="320" y="220" width="360" height="210" fill="#d0ebff"/>${bolinhas}<path d="M316 190V434H684V190" fill="none" stroke="#343a40" stroke-width="8"/>${setas}<path d="M320 438h360" stroke="#495057" stroke-width="10"/>${chama(500, 478, tempo, true)}`;
}

export function cenaIrradiacao({ temps, tempo, mostrar }: { temps: [number, number]; tempo: number; mostrar: ReadonlySet<string> }) {
  const lata = (x: number, cor: string, nome: string, t: number) => `<rect x="${x - 55}" y="340" width="110" height="156" rx="10" fill="${cor}" stroke="#343a40" stroke-width="4"/>${termometro(x, 330, t, `${t.toFixed(1).replace('.', ',')} °C`)}${texto(nome, x, 540)}`;
  const ondas = mostrar.has('fluxo') && tempo > 0 ? [[300, 370], [300, 450], [700, 370], [700, 450]].map(([x, y]) => `<path d="M500 140Q${(500 + x) / 2} ${y - 160} ${x + (x < 500 ? 56 : -56)} ${y}" fill="none" stroke="#f08c00" stroke-width="5" stroke-dasharray="12 16" stroke-dashoffset="${-tempo * 40}"/>`).join('') : '';
  return `${fundo()}${ondas}<path d="M500 0V90" stroke="#343a40" stroke-width="6"/><path d="M450 130q50-80 100 0z" fill="#495057"/><circle cx="500" cy="142" r="26" fill="#ffe066" stroke="#f08c00" stroke-width="4"/>${lata(300, '#212529', 'lata preta', temps[0])}${lata(700, 'url(#ca-espelho)', 'lata prateada', temps[1])}`;
}

export function cenaGarrafa({ g, temp, horas, mostrar }: { g: Garrafa; temp: number; horas: number; mostrar: ReadonlySet<string> }) {
  const onda = (d: string) => `<path d="${d}" fill="none" stroke="#e8590c" stroke-width="6" stroke-dasharray="12 9" stroke-dashoffset="${-horas * 60}"/>`;
  const perdas = mostrar.has('fluxo')
    ? `${onda(`M430 330H${g.vacuo ? 385 : 270}`)}${texto(g.vacuo ? 'vácuo: quase sem condução' : 'condução e convecção', 295, 300)}${onda(`M570 420H${g.espelhada ? 618 : 730}`)}${texto(g.espelhada ? 'espelho reflete' : 'irradiação', 740, 450)}${g.tampa ? texto('tampa segura o vapor', 700, 130) : onda('M500 150q-30-40 0-70t0-60') + texto('vapor leva calor', 660, 110)}`
    : '';
  return `${fundo()}
  <rect x="390" y="180" width="220" height="316" rx="30" fill="#c92a2a" stroke="#7f1d1d" stroke-width="5"/>
  <rect x="408" y="192" width="184" height="286" rx="22" fill="${g.vacuo ? '#f8f9fa' : '#ced4da'}"/>
  <rect x="434" y="205" width="132" height="254" rx="18" fill="${g.espelhada ? 'url(#ca-espelho)' : '#d0ebff'}" stroke="#495057" stroke-width="3"/>
  <rect x="446" y="240" width="108" height="207" rx="10" fill="#6f4518"/>
  ${g.tampa ? '<rect x="448" y="148" width="104" height="58" rx="10" fill="#343a40"/>' : ''}
  ${perdas}${termometro(820, 400, temp, `${nf(temp)} °C`)}${texto(`${horas.toFixed(1).replace('.', ',')} h depois`, 500, 545)}`;
}
