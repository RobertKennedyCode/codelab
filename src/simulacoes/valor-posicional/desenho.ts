/** Quadro de ordens com peças e a parede dos sistemas de numeração. */
import { tx } from '../mat6/svg';
import { decompor, digito, egipcio, escrever, ORDENS, porOrdens, romano } from './calculos';

export const COLUNA = { x0: 146, w: 118, base: 400, passo: 29 };
/** Centro da coluna; as casas decimais ficam um pouco afastadas para caber a vírgula. */
export const centro = (i: number) => COLUNA.x0 + i * COLUNA.w + COLUNA.w / 2 + (i > 3 ? 8 : -4);

/** Peças apenas ilustrativas: o tamanho não segue a escala real. */
const peca = (i: number, x: number, y: number) => {
  const t = (fill: string, stroke: string) => `fill="${fill}" stroke="${stroke}" stroke-width="2"`;
  if (i === 0) return `<path d="M${x - 30} ${y - 22}h46v24h-46z" ${t('#f783ac', '#a61e4d')}/><path d="M${x - 30} ${y - 22}l14-7h46l-14 7zM${x + 16} ${y - 22}l14-7v24l-14 7z" ${t('#faa2c1', '#a61e4d')}/>`;
  if (i === 1) return `<rect x="${x - 28}" y="${y - 24}" width="56" height="26" ${t('#ffd43b', '#8a6100')}/><path d="M${x - 14} ${y - 24}v26M${x} ${y - 24}v26M${x + 14} ${y - 24}v26M${x - 28} ${y - 11}h56" stroke="#8a6100"/>`;
  if (i === 2) return `<rect x="${x - 36}" y="${y - 14}" width="72" height="16" rx="3" ${t('#69db7c', '#1b6b2f')}/><path d="M${x - 18} ${y - 14}v16M${x} ${y - 14}v16M${x + 18} ${y - 14}v16" stroke="#1b6b2f"/>`;
  if (i === 3) return `<rect x="${x - 12}" y="${y - 22}" width="24" height="24" rx="4" ${t('#74c0fc', '#1864ab')}/>`;
  if (i === 4) return `<circle cx="${x}" cy="${y - 11}" r="13" ${t('#b197fc', '#5f3dc4')}/>`;
  return `<path d="M${x} ${y - 24}l11 13-11 13-11-13z" ${t('#ffa94d', '#a84300')}/>`;
};

const parede = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const faixa = (y: number, t: string) => `<rect x="150" y="${y}" width="700" height="40" rx="10" fill="#fff"/>${tx(t, 500, y + 29)}`;

export function cenaQuadro(c: number, mostrar: ReadonlySet<string>) {
  let s = parede('#e5dbff') + `<path d="M-2000 ${COLUNA.base + 8}H3000V3000H-2000z" fill="#c9a37a"/>`;
  ORDENS.forEach((o, i) => {
    const x = centro(i);
    const d = digito(c, i);
    s += `<rect x="${x - 54}" y="92" width="108" height="${COLUNA.base - 80}" rx="12" fill="#fff" stroke="#5f3dc4" stroke-width="3"/>` + tx(o.curto, x, 78, 'halo');
    for (let k = 0; k < d; k++) s += peca(i, x, COLUNA.base - k * COLUNA.passo);
    s += `<rect x="${x - 32}" y="426" width="64" height="62" rx="10" fill="#14182b"/>` + tx(d, x, 470, 'g', '#fff');
  });
  s += tx(',', (centro(3) + centro(4)) / 2, 486, 'gg');
  if (mostrar.has('numero')) s += `<rect x="330" y="8" width="340" height="50" rx="12" fill="#14182b"/>` + tx(escrever(c), 500, 45, 'g', '#fff');
  // As duas faixas podem aparecer juntas; a leitura longa é abreviada.
  if (mostrar.has('decomposicao')) s += faixa(500, decompor(c));
  if (mostrar.has('leitura')) {
    const inteira = porOrdens(c);
    const curta = inteira.length > 52 ? inteira.replace(/(milhar|centena|dezena|unidade|décimo|centésimo)(es|s)?/g, (p) => `${p.slice(0, 3)}.`) : inteira;
    s += faixa(mostrar.has('decomposicao') ? 544 : 500, curta);
  }
  return s;
}

/* ---------- Sistemas ---------- */
const simbolo = (v: number, x: number, y: number) => {
  const linha = 'fill="none" stroke="#5c3a12" stroke-width="4" stroke-linecap="round"';
  if (v === 1) return `<path d="M${x} ${y - 14}v28" ${linha}/>`;
  if (v === 10) return `<path d="M${x - 9} ${y + 13}v-14a9 11 0 0 1 18 0v14" ${linha}/>`;
  if (v === 100) return `<path d="M${x + 2} ${y}a4 4 0 1 1 1 1m-1-1a9 9 0 1 1-9 9q-3 3-4 6" ${linha}/>`;
  return `<path d="M${x} ${y + 15}v-16m0 0q-14-2-11-14 8 2 11 14 3-12 11-14 3 12-11 14zm0 0v-15" ${linha}/>`;
};

export function cenaSistemas(n: number, mostrar: ReadonlySet<string>) {
  let s = parede('#f5deb3') + Array.from({ length: 12 }, (_, i) => `<path d="M-2000 ${i * 55}H3000" stroke="#e8c98d" stroke-width="3"/>`).join('');
  const placa = (y: number, h: number, t: string) => `<rect x="150" y="${y}" width="700" height="${h}" rx="14" fill="#fffaf0" stroke="#8a5a22" stroke-width="4"/>${tx(t, 166, y + 30, '', '#5c3a12', 'start')}`;
  s += placa(30, 110, 'Nosso sistema (base 10, posicional)') + tx(n.toLocaleString('pt-BR'), 500, 115, 'gg');
  s += placa(164, 110, 'Romano (soma e subtrai letras)') + tx(romano(n), 500, 248, romano(n).length > 11 ? '' : 'g');
  s += placa(298, 190, 'Egípcio antigo (só soma)');
  let y = 350;
  let x = 180;
  for (const { valor, vezes } of egipcio(n)) {
    if (x + vezes * 26 > 830) {
      x = 180;
      y += 46;
    }
    for (let k = 0; k < vezes; k++) s += simbolo(valor, x + k * 26, y + 14);
    if (vezes) x += vezes * 26 + 28;
  }
  if (mostrar.has('valores')) {
    [1, 10, 100, 1000].forEach((v, i) => {
      const bx = 180 + i * 170;
      s += simbolo(v, bx, 515) + tx(`= ${v.toLocaleString('pt-BR')}`, bx + 24, 524, '', '#14182b', 'start');
    });
    s += tx('I = 1   V = 5   X = 10   L = 50   C = 100   D = 500   M = 1.000', 500, 572, 'p halo');
  }
  return s;
}
