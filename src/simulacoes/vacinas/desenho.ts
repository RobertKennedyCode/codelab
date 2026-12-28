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
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#ffe3e3"/>
  <path d="M-2000 265Q300 245 500 265T3000 260V3000H-2000z" fill="#ffc9c9"/>${itens}
  ${mostrar.has('grafico') ? `<rect x="180" y="8" width="660" height="228" rx="14" fill="#fff" opacity=".95"/><path d="M230 50V200H810" fill="none" stroke="#14182b" stroke-width="3"/>
  <path d="M${x(DIA_CONTATO)} 50V200" stroke="#495057" stroke-width="2" stroke-dasharray="6 5"/>${linha((d) => virus(d, vacinado), '#c92a2a', '1 0')}${linha((d) => anticorpos(d, vacinado), '#1864ab', '12 5')}
  ${texto('vírus ━', 330, 36, 'style="fill:#c92a2a"')}${texto('anticorpos ╍', 690, 36, 'style="fill:#1864ab"')}${texto('contato', x(DIA_CONTATO), 36)}${[0, 15, 30, 45, 60].map((d) => texto(String(d), x(d), 228)).join('')}${texto('dia', 208, 228)}` : ''}
  ${texto(`Dia ${Math.floor(dia)} · ${vacinado ? 'pessoa vacinada no dia 0' : 'pessoa não vacinada'}`, 500, 285, 'style="font-size:22px"')}
  ${mostrar.has('nomes') ? texto(`B: linfócito B · M: célula de memória · Y azul: anticorpo${nAg ? ' · ▲ antígeno da vacina' : ''}`, 500, 580, 'style="font-size:17px"') : ''}
  ${mostrar.has('sintomas') ? texto(doente(dia, vacinado) ? '🌡 doente, com febre' : 'sem sintomas de doença', 500, 312) : ''}`;
}

const COR: Record<Estado, string> = { suscetivel: '#ced4da', protegido: '#1c7ed6', 'vacinado-sem-protecao': '#a5d8ff', doente: '#e03131', recuperado: '#7950f2' };
/** Cada situação tem cor e sinal próprios. */
const sinal: Record<Estado, string> = { suscetivel: '', protegido: '<path d="M-4 3l3 4 6-8" fill="none" stroke="#fff" stroke-width="2.5"/>', 'vacinado-sem-protecao': '<circle cx="0" cy="4" r="3" fill="#14182b"/>', doente: '<path d="M-4 0l8 8M4 0l-8 8" stroke="#fff" stroke-width="2.5"/>', recuperado: '<path d="M-5 4h10" stroke="#fff" stroke-width="3"/>' };
const pessoa = (e: Estado) => `<circle cy="-8" r="6" fill="${COR[e]}"/><path d="M-10 12q0-15 10-15t10 15z" fill="${COR[e]}"/>${sinal[e]}`;

export function cenaPopulacao({ quadro, rodada, casos, mostrar }: { quadro: Estado[]; rodada: number; casos: number; mostrar: ReadonlySet<string> }) {
  const gente = quadro.map((e, i) => {
    const cx = 172 + (i % 20) * 34.5;
    const cy = 92 + Math.floor(i / 20) * 37;
    return `<g transform="translate(${cx} ${cy})">${e === 'doente' ? '<circle cy="-1" r="17" fill="#ffe3e3" stroke="#e03131" stroke-width="2"/>' : ''}${pessoa(e)}</g>`;
  }).join('');
  const legenda = ([['suscetivel', 'sem vacina'], ['protegido', 'imune (vacina)'], ['vacinado-sem-protecao', 'vacina não pegou'], ['doente', 'doente'], ['recuperado', 'já teve']] as Array<[Estado, string]>)
    .map(([e, t], i) => `<g transform="translate(${[180, 400, 180, 650, 650][i]} ${i === 2 || i === 4 ? 580 : 545})">${pessoa(e)}<text x="16" y="6" fill="#14182b">${t}</text></g>`).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f9fa"/>${texto(`Rodada ${rodada} de contágio`, 360, 42)}${gente}${legenda}${mostrar.has('contagem') ? texto(`${casos} de ${quadro.length} adoeceram`, 690, 42) : ''}`;
}

export function cenaCidades({ indicador, ano }: { indicador: Indicador; ano: number }) {
  const d = INDICADORES[indicador];
  const i = ANOS_CIDADE.indexOf(ano);
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><rect x="-2000" y="470" width="5000" height="3000" fill="#adb5bd"/>
  ${texto(`${d.nome} em ${ano}`, 500, 50, 'style="font-size:26px"')}${texto(`(${d.unidade}; dados inventados)`, 500, 80)}
  ${CIDADES.map((c, k) => {
    const x = k ? 660 : 340;
    const v = c.dados[indicador][i];
    const h = (v / d.max) * 330;
    const cor = k ? '#e8590c' : '#1c7ed6';
    return `<rect x="${x - 70}" y="${470 - h}" width="140" height="${h}" rx="8" fill="${cor}"/>${texto(String(v), x, 458 - h, 'style="font-size:28px"')}${texto(c.nome, x, 510, 'style="font-size:22px"')}
    <path d="${c.dados[indicador].map((n, j) => `${j ? 'L' : 'M'}${x - 50 + j * 50} ${580 - (n / d.max) * 45}`).join('')}" fill="none" stroke="${cor}" stroke-width="5"/><circle cx="${x - 50 + i * 50}" cy="${580 - (v / d.max) * 45}" r="7" fill="#14182b"/>`;
  }).join('')}`;
}

export const xAno = (ano: number) => 190 + ((ano - 1790) / 240) * 620;
export const anoDeX = (x: number) => Math.round(Math.max(1790, Math.min(2030, 1790 + ((x - 190) / 620) * 240)));

export function cenaHistoria({ ano }: { ano: number }) {
  const i = MARCOS.reduce((n, m, j) => (m[0] <= ano ? j : n), -1);
  const gotas = i >= 5 ? `<g transform="translate(500 250)"><path d="M-55 40q-25-100 55-130q80 30 55 130q-55 30-110 0z" fill="#fff" stroke="#1c7ed6" stroke-width="7"/><circle cx="-20" cy="-10" r="7"/><circle cx="20" cy="-10" r="7"/><path d="M-22 20q22 20 44 0" fill="none" stroke="#14182b" stroke-width="5"/></g>`
    : `<g transform="translate(500 240) rotate(-35)"><rect x="-90" y="-24" width="150" height="48" rx="6" fill="#e7f5ff" stroke="#495057" stroke-width="5"/><rect x="-86" y="-20" width="70" height="40" fill="#74c0fc"/><path d="M60 0h60" stroke="#495057" stroke-width="4"/><path d="M-90 0h-40M-130-30v60" stroke="#495057" stroke-width="9"/></g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff4e6"/>${gotas}${texto(i < 0 ? 'Antes das vacinas, a varíola matava milhões' : `${MARCOS[i][0]}: ${MARCOS[i][1]}`, 500, 80, 'style="font-size:28px"')}
  <path d="M190 440H810" stroke="#14182b" stroke-width="8"/>${MARCOS.map((m, j) => `<circle cx="${xAno(m[0])}" cy="440" r="${j === i ? 14 : 9}" fill="${j === i ? '#ffd43b' : '#fff'}" stroke="#14182b" stroke-width="3"/>`).join('')}${[1800, 1900, 2000].map((a) => texto(String(a), xAno(a), 560)).join('')}`;
}
