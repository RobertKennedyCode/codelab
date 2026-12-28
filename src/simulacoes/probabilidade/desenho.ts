/** Cenas de probabilidade: mesa de lançamentos, barras de frequência e evolução. */
import { tx } from '../mat6/svg';
import { evolucao, frequencias, percentual, teorica, valor, valores, type Evento, type Experimento } from './calculos';

export const LADO: [string, string] = ['cara', 'coroa'];
/** Centro do objeto parado sobre a mesa. */
export const MESA = { x: 285, y: 205 };

function moeda(x: number, y: number, lado: number, r = 62, achatar = 1) {
  const cara = lado === 0;
  // Desenho próprio: sol sorridente na cara, estrela na coroa; a palavra também diz o lado.
  const figura = cara
    ? `${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-30v-9"/>`).join('')}<circle r="25" fill="#ffec99"/><circle cx="-9" cy="-6" r="3" fill="#7a5200"/><circle cx="9" cy="-6" r="3" fill="#7a5200"/><path d="M-11 6q11 12 22 0" fill="none"/>`
    : '<path d="M0-36l10 23 25 2-19 17 6 25-22-13-22 13 6-25-19-17 25-2z" fill="#f1f3f5"/>';
  return `<g transform="translate(${x} ${y}) scale(${r / 62} ${(r / 62) * achatar})"><circle r="62" fill="${cara ? '#fab005' : '#adb5bd'}" stroke="${cara ? '#a86f00' : '#5c636a'}" stroke-width="6"/><circle r="50" fill="${cara ? '#ffd43b' : '#ced4da'}" stroke="${cara ? '#a86f00' : '#5c636a'}" stroke-width="2"/>
    <g stroke="${cara ? '#a86f00' : '#495057'}" stroke-width="3" stroke-linecap="round">${figura}</g></g>`;
}

const PONTOS: Record<number, Array<[number, number]>> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
function dado(x: number, y: number, face: number, lado = 110, giro = 0, cor = '#fff', ponto = '#14182b') {
  const d = lado * 0.27;
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="${-lado / 2}" y="${-lado / 2}" width="${lado}" height="${lado}" rx="${lado * 0.18}" fill="${cor}" stroke="#343a40" stroke-width="${Math.max(2, lado / 24)}"/>
    ${PONTOS[face].map(([a, b]) => `<circle cx="${a * d}" cy="${b * d}" r="${lado * 0.085}" fill="${ponto}"/>`).join('')}</g>`;
}

const objeto = (e: Experimento, lance: number[], x: number, y: number, giro = 0, achatar = 1) =>
  e === 'moeda' ? moeda(x, y, lance[0], 62, achatar) : e === 'dado' ? dado(x, y, lance[0], 112, giro) : dado(x - 66, y, lance[0], 96, giro, '#ffc9c9') + dado(x + 66, y, lance[1], 96, -giro * 1.3, '#a5d8ff');

export interface Situacao {
  e: Experimento;
  lista: number[][];
  /** Número de lançamentos com fração: a parte fracionária é o objeto no ar. */
  t: number;
  evento: Evento;
  mostrar: ReadonlySet<string>;
  semGiro: boolean;
}

function mesa({ e, lista, t, semGiro }: Situacao) {
  const n = Math.floor(t + 1e-6);
  const f = semGiro ? 0 : Math.max(0, t - n);
  let s = `<ellipse cx="${MESA.x}" cy="272" rx="148" ry="44" fill="#2f9e44" stroke="#8a5a22" stroke-width="10"/><ellipse cx="${MESA.x}" cy="268" rx="120" ry="30" fill="#40c057"/>`;
  if (f > 0.02) {
    const alto = 4 * f * (1 - f);
    const pousando = f > 0.8;
    const passo = Math.floor(f * 14);
    const lance = pousando ? lista[n] : e === 'moeda' ? [passo % 2] : [1 + ((passo + n) % 6), 1 + ((passo * 5 + n) % 6)];
    s += `<ellipse cx="${MESA.x}" cy="268" rx="${70 - 35 * alto}" ry="12" fill="#0004"/>`;
    s += objeto(e, lance, MESA.x, MESA.y - alto * 110, pousando ? 0 : f * 540, pousando || e !== 'moeda' ? 1 : Math.max(0.12, Math.abs(Math.cos(f * Math.PI * 8))));
  } else s += `<ellipse cx="${MESA.x}" cy="268" rx="70" ry="12" fill="#0004"/>` + objeto(e, n ? lista[n - 1] : e === 'moeda' ? [0] : [1, 6], MESA.x, MESA.y);
  const ultimo = n ? (e === 'moeda' ? LADO[lista[n - 1][0]] : e === 'dado' ? `face ${lista[n - 1][0]}` : `${lista[n - 1][0]} + ${lista[n - 1][1]} = ${valor(lista[n - 1])}`) : 'arraste para lançar';
  s += `<rect x="${MESA.x - 130}" y="8" width="260" height="70" rx="12" fill="#fff" stroke="#5f3dc4" stroke-width="3"/>` + tx(`Lançamentos: ${n}`, MESA.x, 36, '', '#14182b') + tx(f > 0.02 ? '…' : ultimo, MESA.x, 66, 'p');
  // Os últimos resultados, do mais antigo ao mais novo.
  for (let i = Math.max(0, n - 8), k = 0; i < n; i++, k++) {
    const x = 180 + k * 30;
    s += e === 'moeda' ? moeda(x, 332, lista[i][0], 13) : e === 'dado' ? dado(x, 332, lista[i][0], 25) : `<circle cx="${x}" cy="332" r="14" fill="#fff" stroke="#343a40" stroke-width="2"/>${tx(valor(lista[i]), x, 338, 'p')}`;
  }
  return s;
}

function barras({ e, lista, t, evento, mostrar }: Situacao) {
  const n = Math.floor(t + 1e-6);
  const conta = frequencias(e, lista, n);
  const vs = valores(e);
  const total = teorica(e, evento).possiveis;
  const chance = (v: number) => (e === 'dados' ? (6 - Math.abs(v - 7)) / total : 1 / vs.length);
  const teto = Math.max(e === 'moeda' ? 0.75 : e === 'dado' ? 0.3 : 0.25, ...vs.map((v) => (n ? conta.get(v)! / n : 0)));
  const x0 = 470;
  const w = 380 / vs.length;
  const base = 280;
  const Y = (r: number) => base - (r / teto) * 175;
  let s = `<rect x="450" y="14" width="410" height="326" rx="16" fill="#fff" stroke="#adb5bd" stroke-width="2"/>${tx(e === 'dados' ? 'Frequência de cada soma' : 'Frequência de cada resultado', 655, 44, 'p')}<path d="M462 ${base}H850" stroke="#343a40" stroke-width="3"/>`;
  vs.forEach((v, i) => {
    const r = n ? conta.get(v)! / n : 0;
    const x = x0 + i * w;
    const destaque = evento.vale(v);
    s += `<rect x="${x + w * 0.12}" y="${Y(r)}" width="${w * 0.76}" height="${base - Y(r)}" fill="${destaque ? '#f76707' : '#4c6ef5'}"/>`;
    if (destaque) s += `<path d="M${x + w * 0.12} ${base + 34}h${w * 0.76}" stroke="#f76707" stroke-width="7"/>`;
    s += tx(e === 'moeda' ? LADO[v] : v, x + w / 2, base + 26, 'p');
    if (mostrar.has('teorica')) s += `<path d="M${x + 2} ${Y(chance(v))}h${w - 4}" stroke="#14182b" stroke-width="4" stroke-dasharray="7 4"/>`;
    // A contagem fica acima da barra e do traço teórico, para não se cruzarem.
    if (mostrar.has('numeros')) s += tx(conta.get(v)!, x + w / 2, Math.min(Y(r), mostrar.has('teorica') ? Y(chance(v)) : base) - 8, 'p halo');
  });
  if (mostrar.has('teorica')) s += tx('- - -  probabilidade teórica', 655, 70, 'p', '#495057');
  return s;
}

function grafico({ e, lista, t, evento, mostrar }: Situacao) {
  const n = Math.floor(t + 1e-6);
  const { favoraveis, possiveis } = teorica(e, evento);
  const fim = Math.max(20, n);
  const X = (i: number) => 225 + (i / fim) * 610;
  const Y = (r: number) => 545 - r * 130;
  let s = `<rect x="150" y="378" width="710" height="210" rx="16" fill="#fff" stroke="#adb5bd" stroke-width="2"/>${tx(`Frequência de “${evento.rotulo}” ao longo dos lançamentos`, 505, 402, 'p')}`;
  for (const r of [0, 0.5, 1]) s += `<path d="M225 ${Y(r)}H835" stroke="#dee2e6" stroke-width="2"/>${tx(percentual(r), 215, Y(r) + 6, 'p', '#495057', 'end')}`;
  s += tx('0', 225, 575, 'p') + tx(fim, 835, 575, 'p', '#14182b', 'end') + tx('lançamentos', 530, 575, 'p', '#495057');
  if (mostrar.has('teorica')) s += `<path d="M225 ${Y(favoraveis / possiveis)}H835" stroke="#14182b" stroke-width="3" stroke-dasharray="9 6"/>`;
  const serie = evolucao(lista, n, evento);
  if (serie.length) {
    s += `<polyline points="${serie.map(([i, r]) => `${X(i)},${Y(r)}`).join(' ')}" fill="none" stroke="#f76707" stroke-width="4" stroke-linejoin="round"/>`;
    const [i, r] = serie[serie.length - 1];
    s += `<circle cx="${X(i)}" cy="${Y(r)}" r="7" fill="#f76707" stroke="#7a2e00" stroke-width="2"/>`;
  }
  return s;
}

/** Os 36 pares de dois dados, com os do evento marcados. */
function tabela({ evento }: Situacao) {
  let s = `<rect x="150" y="378" width="710" height="210" rx="16" fill="#fff" stroke="#adb5bd" stroke-width="2"/>`;
  for (let a = 1; a <= 6; a++) {
    s += dado(350 + a * 50, 396, a, 22, 0, '#a5d8ff') + dado(350, 397 + a * 29, a, 22, 0, '#ffc9c9');
    for (let b = 1; b <= 6; b++) {
      const sim = evento.vale(a + b);
      s += `<rect x="${326 + b * 50}" y="${383 + a * 29}" width="48" height="27" rx="5" fill="${sim ? '#ffd8a8' : '#f1f3f5'}" stroke="${sim ? '#d9480f' : '#ced4da'}" stroke-width="${sim ? 3 : 1}"/>${tx(a + b, 350 + b * 50, 403 + a * 29, 'p')}`;
    }
  }
  return s + tx('36 pares', 240, 460, '') + tx('igualmente', 240, 488, 'p') + tx('prováveis', 240, 510, 'p') + tx(evento.rotulo + ':', 755, 460, 'p') + tx('pares', 755, 484, 'p') + tx('marcados', 755, 508, 'p');
}

export function cena(sit: Situacao) {
  const fundo = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e5dbff"/><path d="M-2000 300H3000V3000H-2000z" fill="#d3a875"/><path d="M-2000 300H3000" stroke="#8a5a22" stroke-width="6"/><path d="M-300 -6Q-40 60 220 -6T740 -6T1260 -6" fill="none" stroke="#5f3dc4" stroke-width="3"/>${Array.from({ length: 32 }, (_, i) => { const x = -300 + i * 48; const y = 22 * Math.abs(Math.sin(((x + 300) / 520) * Math.PI)); return `<path d="M${x} ${y - 4}h30l-15 26z" fill="${['#ff8787', '#ffd43b', '#69db7c', '#74c0fc'][i % 4]}"/>`; }).join('')}`;
  const baixo = sit.e === 'dados' && sit.mostrar.has('espaco') ? tabela(sit) : grafico(sit);
  return fundo + mesa(sit) + barras(sit) + baixo;
}
