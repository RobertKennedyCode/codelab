/** Cenas de vacinas e saúde pública em SVG (texto). Coordenadas 1000 × 600. */
import { ANOS_CIDADE, anticorpos, CIDADES, DIA_CONTATO, DIAS, doente, INDICADORES, MARCOS, temMemoria, virus, type Estado, type Indicador } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const anticorpo = (x: number, y: number, giro: number) => `<path d="M0 10V0L-7-9M0 0L7-9" transform="translate(${x} ${y}) rotate(${giro})" fill="none" stroke="#1864ab" stroke-width="4" stroke-linecap="round"/>`;
const germe = (x: number, y: number, giro: number, cor = '#c92a2a') => `<g transform="translate(${x} ${y}) rotate(${giro})">${[0, 45, 90, 135].map((a) => `<path d="M-15 0H15" transform="rotate(${a})" stroke="${cor}" stroke-width="3"/>`).join('')}<circle r="9" fill="${cor}"/></g>`;
const celula = (x: number, y: number, cor: string, letra: string) => `<circle cx="${x}" cy="${y}" r="23" fill="${cor}" stroke="#14182b" stroke-width="3"/><circle cx="${x - 5}" cy="${y + 4}" r="11" fill="#fff" opacity=".55"/>${texto(letra, x, y + 7)}`;

/** Posição que passeia suavemente, sempre igual para o mesmo tempo. */
const solto = (i: number, dia: number): [number, number] => {
  const a = (i * 0.618) % 1;
  const b = (i * 0.414 + 0.21) % 1;
  return [200 + a * 600 + 22 * Math.sin(dia * 0.7 + i), 300 + b * 230 + 18 * Math.cos(dia * 0.9 + i * 2)];
};

/** Quem está com a gente nessa história: saudável, sendo vacinado ou doente. */
function paciente(dia: number, vacinado: boolean) {
  const mal = doente(dia, vacinado);
  const vacina = vacinado && dia < 3;
  const treme = mal ? 2 * Math.sin(dia * 20) : 0;
  return `<g transform="translate(${(500 + treme).toFixed(1)} 150)" stroke="#14182b" stroke-width="4" stroke-linejoin="round"><path d="M-74 104q0-70 74-70t74 70z" fill="${mal ? '#a5d8ff' : '#2b8a3e'}"/><circle cy="-20" r="54" fill="#8d5a3b"/><path d="M-55-26q0-52 55-50t55 50q-20-26-55-22t-55 22z" fill="#14182b"/>
  ${mal ? '<circle cx="-28" cy="0" r="12" fill="#e03131" opacity=".55" stroke="none"/><circle cx="28" cy="0" r="12" fill="#e03131" opacity=".55" stroke="none"/><path d="M-28-20h18M10-20h18" fill="none"/><path d="M-12 16q12-12 24 0" fill="none"/><path d="M8 14l52-20" stroke="#fff" stroke-width="11"/><path d="M8 14l36-14" stroke="#e03131" stroke-width="5"/>' : '<circle cx="-18" cy="-18" r="5" fill="#14182b"/><circle cx="18" cy="-18" r="5" fill="#14182b"/><path d="M-16 8q16 16 32 0" fill="none"/>'}</g>
  ${vacina ? `<g transform="translate(${618 - 30 * Math.min(1, dia)} 218) rotate(24)"><rect x="0" y="-11" width="70" height="22" rx="4" fill="#e7f5ff" stroke="#14182b" stroke-width="3"/><rect x="3" y="-8" width="${(44 * (1 - Math.min(1, dia / 2))).toFixed(1)}" height="16" fill="#f76707"/><path d="M0 0h-26M70 0h22M92-13v26" stroke="#14182b" stroke-width="4"/></g>` : ''}
  ${texto(mal ? 'com febre' : vacina ? 'recebendo a vacina' : 'sem sintomas', 300, 160)}`;
}
/** Glóbulos vermelhos levados pelo sangue. */
const hemacias = (dia: number) => Array.from({ length: 13 }, (_, i) => { const x = ((i * 0.618034) % 1) * 1240 - 120 + dia * (9 + (i % 4) * 3); const px = (((x + 120) % 1240) + 1240) % 1240 - 120; return `<g transform="translate(${px.toFixed(1)} ${(318 + ((i * 0.754877) % 1) * 225).toFixed(1)}) rotate(${(i * 40 + dia * 8) % 360})"><ellipse rx="25" ry="17" fill="#ff8787" stroke="#e03131" stroke-width="3"/><ellipse rx="11" ry="6" fill="#fa5252" opacity=".6"/></g>`; }).join('');

export function cenaCorpo({ dia, vacinado, mostrar }: { dia: number; vacinado: boolean; mostrar: ReadonlySet<string> }) {
  const nV = Math.round(virus(dia, vacinado) / 4);
  const nA = Math.round(anticorpos(dia, vacinado) / 2.5);
  // Pedaço inofensivo do germe (antígeno da vacina), que some em alguns dias.
  const nAg = vacinado && dia > 0 && dia < 14 ? Math.round(10 * (1 - dia / 14)) : 0;
  const nM = temMemoria(dia, vacinado) ? 5 : 0;
  const x = (d: number) => 230 + (d / DIAS) * 580;
  const y = (v: number) => 200 - v * 1.35;
  const linha = (f: (d: number) => number, cor: string, traco: string) => `<path d="${Array.from({ length: Math.floor(dia * 2) + 1 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 2).toFixed(1)} ${y(f(i / 2)).toFixed(1)}`).join('')}" fill="none" stroke="${cor}" stroke-width="5" stroke-dasharray="${traco}"/>`;
  const itens = [
    ...Array.from({ length: nV }, (_, i) => germe(...solto(i + 1, dia), dia * 30 + i * 20)),
    ...Array.from({ length: nAg }, (_, i) => { const [px, py] = solto(i + 3, dia); return `<path d="M${px} ${py - 9}l9 16h-18z" fill="#f76707" stroke="#7f2704" stroke-width="2"/>`; }),
    ...Array.from({ length: nA }, (_, i) => anticorpo(...solto(i + 40, dia), i * 47 + dia * 9)),
    ...[0, 1, 2].map((i) => celula(...solto(i * 17 + 91, dia / 4), '#d0bfff', 'B')),
    ...Array.from({ length: nM }, (_, i) => celula(...solto(i * 13 + 120, dia / 4), '#ffd43b', 'M')),
  ].join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#ffe8d6"/>${mostrar.has('grafico') ? '' : paciente(dia, vacinado)}
  <path d="M-2000 262Q300 244 500 262T3000 258V600Q500 588 300 600T-2000 596z" fill="#ffc9c9" stroke="#c92a2a" stroke-width="12"/>${hemacias(dia)}${itens}
  ${mostrar.has('grafico') ? `<rect x="180" y="8" width="660" height="228" rx="14" fill="#fff" opacity=".95"/><path d="M230 50V200H810" fill="none" stroke="#14182b" stroke-width="3"/>
  <path d="M${x(DIA_CONTATO)} 50V200" stroke="#495057" stroke-width="2" stroke-dasharray="6 5"/>${linha((d) => virus(d, vacinado), '#c92a2a', '1 0')}${linha((d) => anticorpos(d, vacinado), '#1864ab', '12 5')}
  ${texto('vírus ━', 330, 36, 'style="fill:#c92a2a"')}${texto('anticorpos ╍', 690, 36, 'style="fill:#1864ab"')}${texto('contato', x(DIA_CONTATO), 36)}${[0, 15, 30, 45, 60].map((d) => texto(String(d), x(d), 228)).join('')}${texto('dia', 198, 228)}` : ''}
  ${texto(`Dia ${Math.floor(dia)} · ${vacinado ? 'pessoa vacinada no dia 0' : 'pessoa não vacinada'}`, 500, 298, 'style="font-size:22px"')}
  ${mostrar.has('nomes') ? texto(`B: linfócito B · M: célula de memória · Y azul: anticorpo${nAg ? ' · ▲ antígeno da vacina' : ''}`, 500, 580, 'style="font-size:17px"') : ''}
  ${mostrar.has('sintomas') && mostrar.has('grafico') ? texto(doente(dia, vacinado) ? 'doente, com febre' : 'sem sintomas de doença', 500, 326) : ''}`;
}

const COR: Record<Estado, string> = { suscetivel: '#ced4da', protegido: '#1c7ed6', 'vacinado-sem-protecao': '#a5d8ff', doente: '#e03131', recuperado: '#7950f2' };
/** Cada situação tem cor e sinal próprios. */
const sinal: Record<Estado, string> = { suscetivel: '', protegido: '<path d="M-4 3l3 4 6-8" fill="none" stroke="#fff" stroke-width="2.5"/>', 'vacinado-sem-protecao': '<circle cx="0" cy="4" r="3" fill="#14182b"/>', doente: '<path d="M-4 0l8 8M4 0l-8 8" stroke="#fff" stroke-width="2.5"/>', recuperado: '<path d="M-5 4h10" stroke="#fff" stroke-width="3"/>' };
const pessoa = (e: Estado) => `<circle cy="-8" r="6" fill="${COR[e]}"/><path d="M-10 12q0-15 10-15t10 15z" fill="${COR[e]}"/>${sinal[e]}`;

/** `depois` e `f`: a próxima rodada e quanto dela já passou, para ver o vírus passando de pessoa a pessoa. */
export function cenaPopulacao({ quadro, rodada, casos, mostrar, depois, f = 0 }: { quadro: Estado[]; rodada: number; casos: number; mostrar: ReadonlySet<string>; depois?: Estado[]; f?: number }) {
  const onde = (i: number) => [172 + (i % 20) * 34.5, 92 + Math.floor(i / 20) * 37];
  const gente = quadro.map((e, i) => {
    const cx = 172 + (i % 20) * 34.5;
    const cy = 92 + Math.floor(i / 20) * 37;
    return `<g transform="translate(${cx} ${cy})">${e === 'doente' ? '<circle cy="-1" r="17" fill="#ffe3e3" stroke="#e03131" stroke-width="2"/>' : ''}${pessoa(e)}</g>`;
  }).join('');
  const legenda = ([['suscetivel', 'sem vacina'], ['protegido', 'imune (vacina)'], ['vacinado-sem-protecao', 'vacina não pegou'], ['doente', 'doente'], ['recuperado', 'já teve']] as Array<[Estado, string]>)
    .map(([e, t], i) => `<g transform="translate(${[180, 400, 180, 650, 650][i]} ${i === 2 || i === 4 ? 580 : 545})">${pessoa(e)}<text x="16" y="6" fill="#14182b">${t}</text></g>`).join('');
  let viagens = '';
  if (depois && f > 0.02) {
    const fontes = quadro.flatMap((e, i) => (e === 'doente' ? [i] : []));
    const alvos = depois.flatMap((e, i) => (e === 'doente' && quadro[i] !== 'doente' ? [i] : []));
    if (fontes.length) viagens = alvos.slice(0, 70).map((alvo, k) => {
      const perto = fontes.length < 12 ? fontes[k % fontes.length] : fontes.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a));
      const [[xa, ya], [xb, yb]] = [onde(perto), onde(alvo)];
      return `<g transform="translate(0 0) scale(1)">${germe(xa + (xb - xa) * f, ya + (yb - ya) * f - 26 * Math.sin(Math.PI * f), f * 300)}</g>`;
    }).join('');
  }
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f9fa"/>${texto(`Rodada ${rodada} de contágio`, 360, 42)}${gente}${viagens}${legenda}${mostrar.has('contagem') ? texto(`${casos} de ${quadro.length} adoeceram`, 690, 42) : ''}`;
}

/** `antes` e `f`: valores de antes e andamento, enquanto as barras mudam. */
export function cenaCidades({ indicador, ano, antes, f = 1 }: { indicador: Indicador; ano: number; antes?: number[]; f?: number }) {
  const d = INDICADORES[indicador];
  const i = ANOS_CIDADE.indexOf(ano);
  const predio = (x: number, h: number, cor: string) => `<rect x="${x}" y="${470 - h}" width="44" height="${h}" fill="${cor}"/>${Array.from({ length: Math.floor(h / 30) }, (_, j) => `<path d="M${x + 9} ${482 - h + j * 28}h9M${x + 26} ${482 - h + j * 28}h9" stroke="#fff" stroke-width="9"/>`).join('')}`;
  const cidades = `<g opacity=".55">${predio(150, 110, '#74c0fc')}${predio(202, 70, '#91a7ff')}${predio(424, 90, '#74c0fc')}${[176, 448].map((x) => `<circle cx="${x + 60}" cy="452" r="18" fill="#51cf66"/>`).join('')}${predio(530, 120, '#adb5bd')}${predio(744, 80, '#adb5bd')}${predio(796, 130, '#ced4da')}<path d="M548 350v-46h16v46M812 340v-60h16v60" fill="#868e96"/>${[[560, 290], [578, 262], [824, 266], [844, 236]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#868e96"/>`).join('')}</g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><rect x="-2000" y="470" width="5000" height="3000" fill="#adb5bd"/>${cidades}
  ${texto(`${d.nome} em ${ano}`, 500, 50, 'style="font-size:26px"')}${texto(`(${d.unidade}; dados inventados)`, 500, 80)}
  ${CIDADES.map((c, k) => {
    const x = k ? 660 : 340;
    const real = c.dados[indicador][i];
    const parte = real / d.max;
    const h = (antes ? antes[k] + (parte - antes[k]) * f : parte) * 330;
    const v = f < 1 ? Math.round((h / 330) * d.max) : real;
    const cor = k ? '#e8590c' : '#1c7ed6';
    return `<rect x="${x - 70}" y="${470 - h}" width="140" height="${h}" rx="8" fill="${cor}"/>${texto(String(v), x, 458 - h, 'style="font-size:28px"')}${texto(c.nome, x, 510, 'style="font-size:22px"')}
    <path d="${c.dados[indicador].map((n, j) => `${j ? 'L' : 'M'}${x - 50 + j * 50} ${580 - (n / d.max) * 45}`).join('')}" fill="none" stroke="${cor}" stroke-width="5"/><circle cx="${x - 50 + i * 50}" cy="${580 - (v / d.max) * 45}" r="7" fill="#14182b"/>`;
  }).join('')}`;
}

export const xAno = (ano: number) => 190 + ((ano - 1790) / 240) * 620;
export const anoDeX = (x: number) => Math.round(Math.max(1790, Math.min(2030, 1790 + ((x - 190) / 620) * 240)));

/** Um desenho para cada marco da linha do tempo, centrado em (0, 0). */
const ILUSTRACOES = [
  // Vaca: “vacina” vem de “vaca”.
  '<path d="M-96 78V20M-60 78V24M40 78V24M74 78V20" fill="none" stroke-width="16"/><path d="M-110-34h170q24 0 24 26v36q0 14-16 14H-96q-18 0-18-18z" fill="#fff"/><path d="M-80-34q30 44 60 0zM10 40q20-44 50-20v20z" fill="#343a40"/><path d="M70-50l54-8q20 26 2 52-26 14-52-2z" fill="#fff"/><path d="M78-54l-16-20M118-60l12-20" fill="none"/><circle cx="104" cy="-32" r="5" fill="#14182b"/><path d="M106-4q12 4 18-4" fill="none"/><path d="M-114-20q-22 20-14 52" fill="none"/>',
  // Multidão e barricada na rua.
  '<rect x="-190" y="40" width="380" height="36" rx="6" fill="#b08968"/><path d="M-150 40l40-46M-60 40l30-46M40 40l40-46M130 40l30-46" stroke="#7a5230" stroke-width="12"/>' + [-150, -80, -10, 60, 130].map((x, i) => `<path d="M${x - 24} 38q0-54 24-54t24 54z" fill="${['#e03131', '#1971c2', '#f59f00', '#2b8a3e', '#862e9c'][i]}"/><circle cx="${x}" cy="-36" r="19" fill="${['#8d5a3b', '#f2c29b', '#6f4221', '#e0ac69', '#8d5a3b'][i]}"/><path d="M${x + 16} 0L${x + 32} -46" fill="none" stroke-width="8"/>`).join(''),
  // Frasco e conta-gotas.
  '<rect x="-90" y="-50" width="80" height="120" rx="12" fill="#ffd8a8"/><rect x="-80" y="-76" width="60" height="28" rx="6" fill="#1971c2"/><path d="M-78 0h56M-78 22h40" fill="none"/><path d="M50-80h40v40l-10 40v40l-10 14-10-14V0l-10-40z" fill="#fff"/><path d="M46-86q0-34 24-34t24 34z" fill="#e03131"/><path d="M70 74q12 18 0 26q-12-8 0-26z" fill="#4dabf7"/>',
  // Posto de saúde.
  '<rect x="-130" y="-40" width="260" height="116" fill="#fff"/><path d="M-146-40h292l-26-36h-240z" fill="#2b8a3e"/><path d="M-14-18h28v18h18v26h-18v18h-28V26h-18V0h18z" fill="#e03131"/><rect x="-108" y="-10" width="44" height="40" fill="#a5d8ff"/><rect x="70" y="8" width="40" height="68" fill="#8d6e47"/>',
  // Planeta livre da varíola.
  '<circle r="84" fill="#4dabf7"/><path d="M-50-46q36-24 56 4t-10 36q-36 0-46-40zM16 28q40-14 48 8-22 44-48-8zM-40 40q20-10 26 8t-16 16z" fill="#51cf66"/><circle cx="84" cy="56" r="40" fill="#2b8a3e"/><path d="M64 56l14 16 26-32" fill="none" stroke="#fff" stroke-width="10"/>',
  '',
  // Caderneta de vacinação com alerta.
  '<rect x="-110" y="-72" width="150" height="148" rx="8" fill="#fff3bf"/><path d="M-88-46h106" fill="none" stroke-width="8"/>' + [0, 1, 2, 3].map((k) => `<rect x="-90" y="${-24 + k * 24}" width="16" height="16" fill="#fff" stroke-width="3"/><path d="M-62 ${-16 + k * 24}h${k > 1 ? 40 : 70}" fill="none" stroke="#868e96" stroke-width="5"/>${k < 2 ? `<path d="M-88 ${-16 + k * 24}l6 6 10-14" fill="none" stroke="#2b8a3e"/>` : ''}`).join('') + '<path d="M100-60l62 108H38z" fill="#ffd43b"/><path d="M100-22v32M100 28v3" fill="none" stroke-width="10"/>',
];

export function cenaHistoria({ ano }: { ano: number }) {
  const i = MARCOS.reduce((n, m, j) => (m[0] <= ano ? j : n), -1);
  const gotas = i >= 0 && i !== 5 ? `<g transform="translate(500 250)" stroke="#14182b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${ILUSTRACOES[i]}</g>` : i >= 5 ? `<g transform="translate(500 250)"><path d="M-55 40q-25-100 55-130q80 30 55 130q-55 30-110 0z" fill="#fff" stroke="#1c7ed6" stroke-width="7"/><circle cx="-20" cy="-10" r="7"/><circle cx="20" cy="-10" r="7"/><path d="M-22 20q22 20 44 0" fill="none" stroke="#14182b" stroke-width="5"/></g>`
    : `<g transform="translate(500 240) rotate(-35)"><rect x="-90" y="-24" width="150" height="48" rx="6" fill="#e7f5ff" stroke="#495057" stroke-width="5"/><rect x="-86" y="-20" width="70" height="40" fill="#74c0fc"/><path d="M60 0h60" stroke="#495057" stroke-width="4"/><path d="M-90 0h-40M-130-30v60" stroke="#495057" stroke-width="9"/></g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff4e6"/>${gotas}${texto(i < 0 ? 'Antes das vacinas, a varíola matava milhões' : `${MARCOS[i][0]}: ${MARCOS[i][1]}`, 500, 80, 'style="font-size:28px"')}
  <path d="M190 440H810" stroke="#14182b" stroke-width="8"/>${MARCOS.map((m, j) => `<circle cx="${xAno(m[0])}" cy="440" r="${j === i ? 14 : 9}" fill="${j === i ? '#ffd43b' : '#fff'}" stroke="#14182b" stroke-width="3"/>`).join('')}${[1800, 1900, 2000].map((a) => texto(String(a), xAno(a), 560)).join('')}`;
}
