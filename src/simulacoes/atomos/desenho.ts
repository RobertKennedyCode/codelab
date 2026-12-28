/** Átomo, modelos históricos e moléculas, em SVG (texto). */
import { camadas, LIGACOES, type Atomo, type Molecula, type Simbolo } from './calculos';
import { casa, classe, lugar, MONTAVEIS, NOME_CLASSE, ONDE, TABELA, type Classe } from './elementos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const CENTRO = { x: 510, y: 285 };
export const RAIO_LENTE = 240;
const ANEL = (i: number) => 80 + i * 42;
export const CORES = { p: '#e03131', n: '#adb5bd', e: '#1c7ed6' };
const bola = (x: number, y: number, r: number, cor: string, sinal = '') =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${cor}" stroke="#14182b" stroke-width="1.5"/><ellipse cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.5).toFixed(1)}" rx="${(r * 0.38).toFixed(1)}" ry="${(r * 0.22).toFixed(1)}" fill="#fff" opacity=".45"/>${sinal ? `<path d="M${(x - r / 2).toFixed(1)} ${y.toFixed(1)}h${r}${sinal === '+' ? `M${x.toFixed(1)} ${(y - r / 2).toFixed(1)}v${r}` : ''}" stroke="#fff" stroke-width="${Math.max(1.5, r / 5).toFixed(1)}"/>` : ''}`;
export const particula = (tipo: 'p' | 'n' | 'e', x: number, y: number, r = tipo === 'e' ? 8 : 13) =>
  bola(x, y, r, CORES[tipo], tipo === 'p' ? '+' : tipo === 'e' ? '-' : '');

/** Prótons e nêutrons intercalados numa espiral compacta; `treme` aumenta a agitação. */
export function nucleo(p: number, n: number, cx: number, cy: number, t: number, r = 12, treme = 0.8) {
  let ip = 0;
  return Array.from({ length: p + n }, (_, i) => {
    const proton = ip < p && (i - ip >= n || Math.floor(((i + 1) * p) / (p + n)) > ip);
    if (proton) ip++;
    const d = r * 0.95 * Math.sqrt(i);
    const a = i * 2.4;
    return particula(proton ? 'p' : 'n', cx + d * Math.cos(a) + Math.sin(t * 9 + i) * treme, cy + d * Math.sin(a) + Math.cos(t * 8 + i * 2) * treme, r);
  }).join('');
}

const LETRAS = 'KLMN';
export function atomo(a: Atomo, t: number, { camadas: comCamadas = false, instavel = false } = {}) {
  const c = camadas(a.e);
  const ultima = c.length - 1;
  const aneis = Array.from({ length: Math.max(c.length, 1) }, (_, i) => {
    const forte = comCamadas && i === ultima;
    return `<circle cx="${CENTRO.x}" cy="${CENTRO.y}" r="${ANEL(i)}" fill="none" stroke="${forte ? '#ffd43b' : '#91a7ff'}" stroke-width="${forte ? 4 : 2}" stroke-dasharray="7 7"/>`;
  }).join('');
  const eletrons = c.map((q, i) => Array.from({ length: q }, (_, j) => {
    const ang = (2 * Math.PI * j) / q + (t * (i % 2 ? -0.7 : 1)) / (i + 1);
    return particula('e', CENTRO.x + ANEL(i) * Math.cos(ang), CENTRO.y + ANEL(i) * Math.sin(ang), 10);
  }).join('')).join('');
  // O núcleo encolhe no desenho para caber dentro da primeira camada.
  const r = Math.min(13, 56 / (0.95 * Math.sqrt(a.p + a.n) + 1));
  const letras = comCamadas ? c.map((q, i) => {
    const [x, y] = [CENTRO.x + ANEL(i) * 0.5, CENTRO.y - ANEL(i) * 0.866];
    return `<rect x="${x - 25}" y="${y - 13}" width="50" height="26" rx="6" fill="#0b2545" stroke="${i === ultima ? '#ffd43b' : '#91a7ff'}" stroke-width="2"/>${letra(`${LETRAS[i]} ${q}`, x, y + 7, 19, '#fff')}`;
  }).join('') : '';
  return aneis + nucleo(a.p, a.n, CENTRO.x, CENTRO.y, t, r, instavel ? 3.5 : 0.8) + eletrons + letras;
}

/* ---------- Laboratório ---------- */

/** Texto liso, com tamanho igual em qualquer tela. */
export const letra = (t: string, x: number, y: number, tam: number, cor = '#14182b', ancora = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancora}" fill="${cor}" style="font-size:${tam}px">${t}</text>`;

const parede = () =>
  `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><path d="${Array.from({ length: 41 }, (_, i) => `M${-1000 + i * 75} -1000V2000`).join('')}${Array.from({ length: 30 }, (_, i) => `M-2000 ${-995 + i * 75}H3000`).join('')}" stroke="#d2dff0" stroke-width="2"/>`;
const bancadaDeMadeira = (y = 532) => `<rect x="-2000" y="${y}" width="5000" height="2000" fill="#b77f48"/><rect x="-2000" y="${y}" width="5000" height="12" fill="#d9a066"/>`;
const frasco = (x: number, base: number, cor: string, nivel = 34) =>
  `<path d="M${x - 11 - nivel * 0.5} ${base - nivel}h${22 + nivel}l${(52 - nivel) * 0.32} ${nivel - 6}q4 6-5 6H${x - 32}q-9 0-5-6z" fill="${cor}"/><path d="M${x - 10} ${base - 84}v30L${x - 38} ${base - 8}q-4 8 6 8h64q10 0 6-8L${x + 10} ${base - 54}v-30" fill="#fff" fill-opacity=".35" stroke="#5c7c99" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 15} ${base - 85}h30" stroke="#5c7c99" stroke-width="5" stroke-linecap="round"/>`;
const tubos = (x: number, base: number) =>
  ['#e8590c', '#2f9e44', '#1c7ed6'].map((cor, i) => `<rect x="${x + i * 26}" y="${base - 50}" width="14" height="44" rx="7" fill="${cor}"/><rect x="${x + i * 26}" y="${base - 82}" width="14" height="76" rx="7" fill="#fff" fill-opacity=".35" stroke="#5c7c99" stroke-width="2.5"/>`).join('')
  + `<path d="M${x - 14} ${base - 58}h94M${x - 14} ${base - 4}h94M${x - 10} ${base - 58}v54M${x + 76} ${base - 58}v54" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>`;
const livros = (x: number, base: number) =>
  [['#a51111', 104], ['#2b3fb8', 92], ['#2b8a3e', 112]].map(([cor, l], i) => `<rect x="${x - Number(l) / 2}" y="${base - 22 * (i + 1)}" width="${l}" height="22" rx="3" fill="${cor}" stroke="#14182b" stroke-width="2"/><path d="M${x - Number(l) / 2 + 12} ${base - 22 * i - 11}h${Number(l) * 0.4}" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('');
const prateleira = (y: number, nome: string) =>
  `<rect x="-60" y="${y}" width="328" height="28" fill="#9a6534"/><rect x="-60" y="${y}" width="328" height="5" fill="#d9a066"/>${letra(nome, 200, y + 22, 21, '#fff')}`;
const jarro = (y: number, tipo: 'p' | 'n' | 'e') => {
  const bolas = Array.from({ length: 13 }, (_, i) => {
    const fila = i < 5 ? 0 : i < 9 ? 1 : 2;
    const k = i - [0, 5, 9][fila];
    return particula(tipo, 200 - [40, 30, 30][fila] + k * 20, y - 13 - fila * 17, 9);
  }).join('');
  return `<rect x="146" y="${y - 98}" width="108" height="98" rx="14" fill="#fff" fill-opacity=".6"/>${bolas}<rect x="146" y="${y - 98}" width="108" height="98" rx="14" fill="none" stroke="#5c7c99" stroke-width="4"/><rect x="140" y="${y - 108}" width="120" height="14" rx="7" fill="#fff" stroke="#5c7c99" stroke-width="4"/>`;
};
const lente = () =>
  `<path d="M${CENTRO.x - 95} 540l28-44h134l28 44z" fill="#495057" stroke="#14182b" stroke-width="3"/><circle cx="${CENTRO.x}" cy="${CENTRO.y}" r="${RAIO_LENTE + 8}" fill="#adb5bd" stroke="#14182b" stroke-width="4"/><circle cx="${CENTRO.x}" cy="${CENTRO.y}" r="${RAIO_LENTE - 4}" fill="#0b2545" stroke="#14182b" stroke-width="3"/>`;
const placa = (x: number, y: number, l: number, h: number) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="8" fill="#fff" stroke="#495057" stroke-width="3"/>`;
export const PLACA = { x: 360, y: 536, l: 300, h: 58 };

/** Partes paradas de cada cena: desenhadas uma vez, quando a cena troca. */
export function cenario(vista: 'atomo' | 'tabela' | 'modelos' | 'moleculas') {
  const nomeDaLente = placa(PLACA.x, PLACA.y, PLACA.l, PLACA.h);
  if (vista === 'atomo') {
    return parede() + bancadaDeMadeira() + [146, 304, 462].map((y, i) => prateleira(y, ['prótons', 'nêutrons', 'elétrons'][i]) + jarro(y, (['p', 'n', 'e'] as const)[i])).join('')
      + frasco(60, 146, '#74c0fc') + tubos(26, 304) + livros(60, 462) + frasco(908, 536, '#69db7c', 26) + frasco(978, 536, '#ffa94d') + lente() + nomeDaLente;
  }
  if (vista === 'moleculas') {
    return parede() + bancadaDeMadeira() + [132, 254, 376, 498].map((y, i) => prateleira(y, ['hidrogênio', 'carbono', 'nitrogênio', 'oxigênio'][i])).join('')
      + tubos(26, 132) + frasco(60, 254, '#ffa94d') + livros(60, 376) + frasco(60, 498, '#74c0fc') + frasco(905, 536, '#b197fc', 26) + tubos(940, 536) + lente() + nomeDaLente;
  }
  if (vista === 'tabela') return parede() + bancadaDeMadeira(500) + '<rect x="122" y="22" width="756" height="474" rx="10" fill="#7a4a21"/><rect x="132" y="32" width="736" height="454" rx="4" fill="#f8fafc"/>' + placa(134, 512, 732, 78) + livros(40, 502) + tubos(914, 502);
  return parede() + '<rect x="-2000" y="506" width="5000" height="2000" fill="#cbd8ea"/><rect x="-2000" y="506" width="5000" height="8" fill="#fff"/><rect x="172" y="14" width="656" height="480" rx="6" fill="#7a4a21"/><rect x="186" y="28" width="628" height="452" fill="#fdfdfb" stroke="#5a3415" stroke-width="3"/>';
}

/** Ficha à direita da lente: o elemento e o equilíbrio das cargas. */
export function ficha(a: Atomo, d: { simbolo: string; z: number; a: number; carga: number }, ver: { nome: boolean; numeros: boolean; carga: boolean; lugar: boolean }) {
  const [x, l] = [756, 110];
  const meio = x + l / 2;
  const barra = (cx: number, n: number, cor: string, sobra: number) => Array.from({ length: n }, (_, i) =>
    `<rect x="${cx - 15}" y="${346 - i * 7}" width="30" height="5.500" fill="${cor}" ${i >= n - sobra ? 'stroke="#14182b" stroke-width="2"' : 'opacity=".55"'}/>`).join('');
  const c = d.carga;
  return placa(x, 36, l, 134)
    + letra(ver.nome ? d.simbolo : '?', meio, 118, 52)
    + letra(ver.numeros ? `Z ${d.z}` : 'Z ?', x + 10, 62, 20, '#14182b', 'start') + letra(ver.numeros ? `A = ${d.a}` : 'A = ?', meio, 156, 20)
    + placa(x, 184, l, 230) + letra(ver.carga ? `carga ${c > 0 ? `+${c}` : c < 0 ? `−${-c}` : '0'}` : 'cargas', meio, 207, 20)
    + barra(meio - 24, a.p, '#e03131', Math.max(0, c)) + barra(meio + 24, a.e, '#1c7ed6', Math.max(0, -c))
    + `<path d="M${x + 10} 353h${l - 20}" stroke="#14182b" stroke-width="2"/><path d="M${meio - 32} 367h16m-8-8v16M${meio + 16} 367h16" stroke="#14182b" stroke-width="4"/>`
    + letra(ver.carga ? (c > 0 ? 'cátion' : c < 0 ? 'ânion' : a.p ? 'neutro' : '–') : '?', meio, 402, 20)
    + (ver.lugar ? placa(x, 428, l, 84) + letra('na tabela', meio, 446, 17) + mapa(d.z, x + 7, 452) : '');
}
/** Miniatura dos 20 primeiros lugares da tabela, com o atual em destaque. */
function mapa(z: number, x: number, y: number) {
  return Array.from({ length: 20 }, (_, i) => {
    const { linha, coluna } = casa(i + 1, false);
    return `<rect x="${x + coluna * 12}" y="${y + linha * 13}" width="11" height="12" fill="${i + 1 === z ? '#e8590c' : '#dbe4ff'}" stroke="#495057"/>`;
  }).join('');
}

/** Álbum das moléculas já montadas. */
export function album(achadas: ReadonlySet<string>, formulas: string[], atual?: string) {
  const passo = 446 / formulas.length;
  return placa(756, 24, 110, 488) + letra(`álbum ${achadas.size}/${formulas.length}`, 811, 48, 18)
    + formulas.map((f, i) => {
      const y = 58 + i * passo;
      const tem = achadas.has(f);
      return `<rect x="764" y="${y.toFixed(1)}" width="94" height="${(passo - 4).toFixed(1)}" rx="5" fill="${f === atual ? '#ffd43b' : tem ? '#d3f9d8' : '#f1f3f5'}" stroke="${tem ? '#2b8a3e' : '#adb5bd'}" stroke-width="2"/>${letra(tem ? f : '?', 811, y + passo - 11, 20, tem ? '#14182b' : '#5c6370')}`;
    }).join('');
}

/* ---------- Tabela periódica ---------- */
const COR_CLASSE: Record<Classe, string> = { metal: '#a5d8ff', naometal: '#ffec99', gasnobre: '#d0bfff', incerto: '#dee2e6' };
export const medidas = (completa: boolean) => (completa ? { x: 140, y: 44, l: 40, h: 46, salto: 14 } : { x: 140, y: 72, l: 90, h: 102, salto: 0 });
export function posicaoDaCasa(z: number, completa: boolean) {
  const { x, y, l, h, salto } = medidas(completa);
  const { linha, coluna } = casa(z, completa);
  return { x: x + coluna * l, y: y + linha * h + (linha > 6 ? salto : 0) };
}
/** Átomo em miniatura: um anel por camada e só os elétrons da última. */
function miniAtomo(z: number, cx: number, cy: number) {
  const c = camadas(z);
  const q = c[c.length - 1];
  const raio = (i: number) => 9 + i * 7;
  return c.map((_, i) => `<circle cx="${cx}" cy="${cy}" r="${raio(i)}" fill="none" stroke="#4c5fd5" stroke-width="1.5"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="4" fill="#e03131"/>`
    + Array.from({ length: q }, (_, j) => { const a = (2 * Math.PI * j) / q - Math.PI / 2; return `<circle cx="${(cx + raio(c.length - 1) * Math.cos(a)).toFixed(1)}" cy="${(cy + raio(c.length - 1) * Math.sin(a)).toFixed(1)}" r="4" fill="#1864ab"/>`; }).join('');
}
export function celula(z: number, completa: boolean, ver: { escolhida: boolean; familia: boolean; classes: boolean; camadas: boolean }) {
  const { l, h } = medidas(completa);
  const { simbolo } = TABELA[z - 1];
  const fundo = ver.classes ? COR_CLASSE[classe(z)] : ver.familia ? '#fff3bf' : '#ffffff';
  const [cor, traco] = ver.escolhida ? ['#a84300', 5] : ver.familia ? ['#a84300', 2.5] : ['#868e96', 1.5];
  const caixa = `<rect x="${1 + traco / 2}" y="${1 + traco / 2}" width="${l - 2 - traco}" height="${h - 2 - traco}" rx="${completa ? 4 : 8}" fill="${fundo}" stroke="${cor}" stroke-width="${traco}"/>`;
  if (completa) return `${caixa}<g class="miudo">${letra(String(z), l / 2, 15, 11)}</g>${letra(simbolo, l / 2, 35, 20)}`;
  if (ver.camadas) return `${caixa}${letra(String(z), 10, 23, 17, '#14182b', 'start')}${letra(simbolo, l - 10, 27, 25, '#14182b', 'end')}${miniAtomo(z, l / 2, 64)}`;
  return `${caixa}${letra(String(z), 10, 25, 19, '#14182b', 'start')}${letra(simbolo, l / 2, 72, 40)}`;
}
/** Dados do elemento escolhido no vão do alto da tabela e na placa da bancada. */
export function detalhe(z: number, completa: boolean, ver: { classes: boolean; camadas: boolean }) {
  const { simbolo, nome } = TABELA[z - 1];
  const { periodo, grupo, serie } = lugar(z);
  const [x, y] = completa ? [232, 56] : [246, 46];
  const c = z <= MONTAVEIS ? camadas(z) : null;
  const ultima = c?.[c.length - 1];
  const linhaDeBaixo = ver.camadas ? (c ? `${c.length} camada${c.length > 1 ? 's' : ''}, ${ultima} elétron${ultima! > 1 ? 's' : ''} na última` : 'camadas: aqui, só até o cálcio (Z = 20)') : ver.classes ? NOME_CLASSE[classe(z)] : 'escolha um elemento na tabela';
  const onde = ONDE[simbolo] ? `Onde está: ${ONDE[simbolo]}` : z > 94 ? 'Feito em laboratório: não é achado na natureza' : 'Pouco presente no dia a dia';
  return `<rect x="${x}" y="${y}" width="92" height="92" rx="8" fill="#0b2545"/>${letra(simbolo, x + 46, y + 62, 46, '#fff')}${letra(nome, x + 106, y + 32, 30, '#14182b', 'start')}
    ${letra(`número atômico Z = ${z}`, x + 106, y + 59, 20, '#14182b', 'start')}${letra(`período ${periodo}, ${serie ?? `grupo ${grupo}`}`, x + 106, y + 84, 20, '#14182b', 'start')}
    ${completa ? '' : [1, 2, 13, 14, 15, 16, 17, 18].map((g, i) => (g === 1 || g === 18 ? letra(`${g}`, 185 + i * 90, 62, 18, '#495057') : letra(`${g}`, 185 + i * 90, 168, 18, '#495057'))).join('') + letra('do 21 ao 118, a tabela', 590, 425, 21, '#495057') + letra('continua: veja a completa', 590, 452, 21, '#495057')}
    ${completa ? letra('*', 240, 44 + 46 * 5 + 32, 24) + letra('**', 240, 44 + 46 * 6 + 32, 24) + letra('*', 200, 44 + 46 * 7 + 46, 24) + letra('**', 200, 44 + 46 * 8 + 46, 24) : ''}
    ${letra(onde, 500, 543, 22)}${letra(linhaDeBaixo, 500, 575, 21, '#364fc7')}`;
}

export type Modelo = 'dalton' | 'thomson' | 'rutherford' | 'bohr' | 'quantico';
/** Cada modelo aparece dentro do quadro da galeria. */
export const modelo = (m: Modelo, t: number) => `<g transform="translate(75 6) scale(.85)">${figura(m, t)}</g>`;
/** Linha do tempo com os cinco modelos; tocar em uma placa troca o quadro. */
export const galeria = (modelos: Array<[Modelo, string, string]>, atual: Modelo) => `<path d="M160 553H840" stroke="#495057" stroke-width="5"/>` + modelos.map(([id, nome, ano], i) => {
  const x = 212 + i * 144;
  return `<g data-modelo="${id}" class="placa-modelo"><rect x="${x - 66}" y="522" width="132" height="62" rx="8" fill="${id === atual ? '#ffd43b' : '#fff'}" stroke="${id === atual ? '#14182b' : '#868e96'}" stroke-width="${id === atual ? 4 : 2}"/>${letra(nome, x, 548, 21)}${letra(ano, x, 573, 19)}</g>`;
}).join('');
function figura(m: Modelo, t: number) {
  const { x, y } = { x: 500, y: 300 };
  if (m === 'dalton') return Array.from({ length: 9 }, (_, i) => `<circle cx="${x - 130 + (i % 3) * 130 + Math.sin(t * 1.3 + i) * 7}" cy="${y - 130 + Math.floor(i / 3) * 130 + Math.cos(t * 1.1 + i * 2) * 7}" r="56" fill="#f08c00" stroke="#14182b" stroke-width="4"/>`).join('') + txt('esferas maciças e indivisíveis', x, 535);
  if (m === 'thomson') return `<circle cx="${x}" cy="${y}" r="190" fill="#ffc9c9" stroke="#c92a2a" stroke-width="4"/>${Array.from({ length: 14 }, (_, i) => {
    const d = 30 + ((i * 41) % 140);
    const a = i * 2.4;
    return particula('e', x + d * Math.cos(a) + Math.sin(t * 3 + i) * 6, y + d * Math.sin(a) + Math.cos(t * 3.4 + i) * 6, 12);
  }).join('')}${[[0, -150], [130, 60], [-140, 40], [20, 120]].map(([dx, dy]) => txt('+', x + dx, y + dy, 'style="font-size:40px"')).join('')}${txt('carga positiva espalhada, com elétrons dentro', x, 535)}`;
  if (m === 'rutherford') {
    // Partículas alfa atravessando átomos: quase todas passam reto.
    const nucleos = [[470, 170], [470, 300], [470, 430]];
    const alfas = Array.from({ length: 22 }, (_, i) => {
      const linha = 90 + i * 19;
      const f = (t * 0.22 + (i * 7) % 22 / 22) % 1;
      const perto = nucleos.find(([, ny]) => Math.abs(linha - ny) < 22);
      let px = 190 + f * 630;
      let py = linha;
      if (perto && px > 450) {
        const d = linha - perto[1];
        const depois = px - 450;
        if (Math.abs(d) < 5) { px = 450 - depois; py = linha + depois * 0.12; }
        else py = linha + (Math.sign(d) * depois * 14) / Math.abs(d);
      }
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#ffd43b" stroke="#14182b" stroke-width="1.5"/>`;
    }).join('');
    return `<rect x="420" y="70" width="100" height="460" fill="#ffec99" opacity=".45"/>${nucleos.map(([nx, ny]) => `<circle cx="${nx}" cy="${ny}" r="62" fill="none" stroke="#748ffc" stroke-dasharray="6 6"/>${bola(nx, ny, 9, '#e03131')}`).join('')}${alfas}
      ${txt('lâmina de ouro', 470, 52)}${txt('partículas alfa →', 240, 62)}${txt('núcleo pequeno e denso; o átomo é quase vazio', 500, 541)}`;
  }
  if (m === 'bohr') {
    const salto = Math.floor(t / 3) % 2;
    const fase = (t % 3) / 3;
    const raio = salto ? 190 : 110;
    return [110, 190].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#748ffc" stroke-width="3"/>`).join('') + nucleo(3, 4, x, y, t)
      + particula('e', x + raio * Math.cos(t * (salto ? 0.8 : 1.6)), y + raio * Math.sin(t * (salto ? 0.8 : 1.6)), 14)
      + (!salto && fase < 0.5 ? '' : salto === 0 ? `<path d="M${x + 205} ${y - 120 - fase * 60}q15 -12 30 0t30 0t30 0" fill="none" stroke="#9c36b5" stroke-width="5"/>${txt('luz emitida', x + 260, y - 190)}` : '')
      + txt('elétrons só em níveis de energia permitidos', x, 540);
  }
  const nuvem = Array.from({ length: 420 }, (_, i) => {
    const u = (i * 0.61803 + Math.floor(t * 6 + i) * 0.137) % 1;
    const d = -70 * Math.log(1 - u * 0.95);
    const a = i * 2.39996 + Math.floor(t * 6 + i) * 1.7;
    return `<circle cx="${(x + d * Math.cos(a)).toFixed(1)}" cy="${(y + d * Math.sin(a)).toFixed(1)}" r="3" fill="#1c7ed6" opacity=".55"/>`;
  }).join('');
  return nuvem + nucleo(1, 1, x, y, t, 9) + txt('nuvem: onde é mais provável achar o elétron', x, 540);
}

const NA_LENTE = (x: number, y: number) => [CENTRO.x + x, CENTRO.y + y];
export const COR_ATOMO: Record<Simbolo, [string, number]> = { H: ['#f1f3f5', 30], C: ['#495057', 42], N: ['#1c7ed6', 40], O: ['#e03131', 40] };
export const atomoSolto = (s: Simbolo, x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="${COR_ATOMO[s][1]}" fill="${COR_ATOMO[s][0]}" stroke="${s === 'H' ? '#14182b' : '#fff'}" stroke-width="3"/><ellipse cx="${x - COR_ATOMO[s][1] * 0.3}" cy="${y - COR_ATOMO[s][1] * 0.55}" rx="${COR_ATOMO[s][1] * 0.35}" ry="${COR_ATOMO[s][1] * 0.18}" fill="#fff" opacity=".45"/><text x="${x}" y="${y + 9}" text-anchor="middle" fill="${s === 'H' ? '#14182b' : '#fff'}" style="font-size:26px">${s}</text>`;

export function ligada(m: Molecula, t: number) {
  const L = 100;
  const pos = m.atomos.map(([, x, y], i) => NA_LENTE(x * L + Math.sin(t * 6 + i * 2) * 3, y * L + Math.cos(t * 5 + i * 3) * 3));
  const ligacoes = m.ligacoes.map(([a, b, n]) => {
    const [x1, y1] = pos[a];
    const [x2, y2] = pos[b];
    const c = Math.hypot(x2 - x1, y2 - y1);
    return Array.from({ length: n }, (_, i) => {
      const d = (i - (n - 1) / 2) * 16;
      const ox = (-(y2 - y1) / c) * d;
      const oy = ((x2 - x1) / c) * d;
      return `<path d="M${x1 + ox} ${y1 + oy}L${x2 + ox} ${y2 + oy}" stroke="#ced4da" stroke-width="9"/>`;
    }).join('');
  }).join('');
  return ligacoes + m.atomos.map(([s], i) => atomoSolto(s, pos[i][0], pos[i][1])).join('');
}

/** Átomos ainda soltos na lente; com `bracos`, mostra quantas ligações cada um pode fazer. */
export const soltosNaLente = (lista: Simbolo[], t: number, bracos: boolean) => lista.map((s, i) => {
  const raio = lista.length > 1 ? 125 : 0;
  const a = (2 * Math.PI * i) / Math.max(1, lista.length) - Math.PI / 2;
  const [x, y] = NA_LENTE(raio * Math.cos(a) + Math.sin(t + i) * 14, raio * Math.sin(a) + Math.cos(t * 1.2 + i) * 14);
  const n = LIGACOES[s];
  const r = COR_ATOMO[s][1];
  const pontas = bracos ? Array.from({ length: n }, (_, k) => {
    const b = (2 * Math.PI * k) / n - Math.PI / 2;
    return `<path d="M${x} ${y}L${(x + Math.cos(b) * (r + 20)).toFixed(1)} ${(y + Math.sin(b) * (r + 20)).toFixed(1)}" stroke="#ffd43b" stroke-width="8" stroke-linecap="round"/>`;
  }).join('') : '';
  return pontas + atomoSolto(s, x, y);
}).join('');
