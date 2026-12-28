/** Quadro de ordens com peças e a parede dos sistemas de numeração. */
import { tx } from '../mat6/svg';
import { suave, trecho } from '../../base/animar';
import { digitos, egipcio, escrever, ORDENS, partesRomanas, porOrdens, type Evento } from './calculos';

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
/** Fundo claro e cor escura de cada ordem, iguais às das peças. */
const TOM = [['#fff0f6', '#a61e4d'], ['#fff9db', '#7a5600'], ['#ebfbee', '#1b6b2f'], ['#e7f5ff', '#1864ab'], ['#f3f0ff', '#5f3dc4'], ['#fff4e6', '#a84300']];
const topo = (n: number) => COLUNA.base - n * COLUNA.passo;
const plural = (i: number) => ORDENS[i].nome;

/** `passo`: a troca que está acontecendo e quanto dela já passou (0 a 1). */
export function cenaQuadro(c: number, mostrar: ReadonlySet<string>, passo?: { e: Evento; f: number }) {
  const { e, f } = passo ?? {};
  // Peças paradas em cada coluna; as que se mexem são desenhadas à parte.
  const d = e ? [...e.antes] : digitos(c);
  let voo = '';
  let legenda = '';
  if (e && f !== undefined) {
    const i = e.ordem;
    const lugar = (k: number, n: number): [number, number] => [centro(k), topo(n)];
    const vai = ([x0, y0]: [number, number], [x1, y1]: [number, number], q: number, alto = 60): [number, number] => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - alto * 4 * q * (1 - q)];
    if (e.tipo === 'cai') {
      const [x, y] = lugar(i, d[i]);
      voo = peca(i, x, -20 + (y + 20) * f * f);
    } else if (e.tipo === 'sai') {
      d[i]--;
      const [x, y] = lugar(i, d[i]);
      voo = `<g opacity="${1 - f}">${peca(i, x, y - 160 * suave(f))}</g>`;
    } else if (e.tipo === 'junta') {
      // As dez se apertam, brilham e viram uma só, que vai para a casa vizinha.
      d[i] = 0;
      const meio: [number, number] = [centro(i), topo(4.5)];
      const aperta = suave(trecho(f, 0.12, 0.45));
      if (f < 0.48) for (let k = 0; k < 10; k++) { const [x, y] = lugar(i, k); voo += peca(i, x, y + (meio[1] - y) * aperta); }
      else { const [x, y] = vai(meio, lugar(i - 1, d[i - 1]), suave(trecho(f, 0.55, 1))); voo = peca(i - 1, x, y); }
      const luz = 1 - Math.abs(f - 0.48) / 0.2;
      if (luz > 0) voo = `<circle cx="${meio[0]}" cy="${meio[1] - 10}" r="${64 * luz}" fill="#ffe066" opacity=".8"/>` + voo;
      legenda = `10 ${plural(i)} viram 1 ${ORDENS[i - 1].um}`;
    } else {
      // O caminho contrário: uma peça vai para a direita e se abre em dez.
      d[i]--;
      const meio: [number, number] = [centro(i + 1), topo(4.5)];
      if (f < 0.5) { const [x, y] = vai(lugar(i, d[i]), meio, suave(trecho(f, 0, 0.45))); voo = peca(i, x, y); }
      else { const q = suave(trecho(f, 0.55, 0.95)); for (let k = 0; k < 10; k++) { const [x, y] = lugar(i + 1, d[i + 1] + k); voo += peca(i + 1, x, meio[1] + (y - meio[1]) * q); } }
      legenda = `1 ${ORDENS[i].um} vira 10 ${plural(i + 1)}`;
    }
  }
  const visor = e && f !== undefined ? (f > 0.75 ? e.depois : e.antes) : d;
  let s = parede('#eee9ff') + `<path d="M-2000 ${COLUNA.base + 8}H3000V3000H-2000z" fill="#d9b78f"/><path d="M-2000 ${COLUNA.base + 8}H3000v9H-2000z" fill="#b98d5e"/>`;
  ORDENS.forEach((o, i) => {
    const x = centro(i);
    const cheia = visor[i] >= 10;
    s += `<rect x="${x - 54}" y="92" width="108" height="${COLUNA.base - 80}" rx="12" fill="${TOM[i][0]}" stroke="${cheia ? '#e03131' : TOM[i][1]}" stroke-width="${cheia ? 7 : 3}"/>` + tx(o.curto, x, 80, 'halo', TOM[i][1]);
    for (let k = 0; k < d[i]; k++) s += peca(i, x, topo(k));
    s += `<rect x="${x - 34}" y="426" width="68" height="62" rx="10" fill="${cheia ? '#c92a2a' : '#14182b'}"/>` + tx(visor[i], x, 470, 'g', '#fff');
  });
  s += tx(',', (centro(3) + centro(4)) / 2, 486, 'gg') + voo;
  if (mostrar.has('numero') && !e) s += `<rect x="330" y="4" width="340" height="50" rx="12" fill="#14182b"/>` + tx(escrever(c), 500, 41, 'g', '#fff');
  if (legenda) s += `<rect x="250" y="2" width="500" height="54" rx="12" fill="#ffe066" stroke="#14182b" stroke-width="4"/>${tx(legenda, 500, 38)}`;
  // O valor de cada algarismo fica embaixo da casa dele.
  if (mostrar.has('decomposicao')) s += ORDENS.map((o, i) => (visor[i] ? `<rect x="${centro(i) - 54}" y="498" width="108" height="40" rx="10" fill="#fff" stroke="${TOM[i][1]}" stroke-width="3"/>${tx(escrever(visor[i] * o.valor), centro(i), 526, '', TOM[i][1])}` : '')).join('');
  if (mostrar.has('leitura') && !e) {
    const inteira = porOrdens(c);
    s += faixa(548, inteira.length > 52 ? inteira.replace(/(milhar|centena|dezena|unidade|décimo|centésimo)(es|s)?/g, (p) => `${p.slice(0, 3)}.`) : inteira);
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

/** Cada letra (ou dupla que subtrai) em uma ficha, com o valor embaixo. */
function letras(n: number, valores: boolean, f: number) {
  const l = partesRomanas(n);
  const largo = (t: string) => (t.length > 1 ? 62 : 42);
  const total = l.reduce((s, x) => s + largo(x.letras) + 4, 0);
  let x = 500 - total / 2;
  return l.map((q, i) => {
    const w = largo(q.letras);
    const cor = q.valor >= 900 ? TOM[0] : q.valor >= 90 ? TOM[1] : q.valor >= 9 ? TOM[2] : TOM[3];
    const cai = trecho(f, (i / l.length) * 0.7, (i / l.length) * 0.7 + 0.3);
    const s = cai > 0 ? `<g transform="translate(0 ${(-26 * (1 - cai)).toFixed(1)})" opacity="${cai}"><rect x="${x}" y="170" width="${w}" height="80" rx="8" fill="${cor[0]}" stroke="${cor[1]}" stroke-width="${q.letras.length > 1 ? 5 : 3}"/>${tx(q.letras, x + w / 2, valores ? 206 : 221, 'g', cor[1])}${valores ? tx(q.valor === 1000 ? 'mil' : q.valor, x + w / 2, 239, 'p', cor[1]) : ''}</g>` : '';
    x += w + 4;
    return s;
  }).join('');
}

/** `f` de 0 a 1: os símbolos vão sendo escritos. */
export function cenaSistemas(n: number, mostrar: ReadonlySet<string>, f = 1) {
  let s = parede('#f5deb3') + Array.from({ length: 12 }, (_, i) => `<path d="M-2000 ${i * 55}H3000" stroke="#e8c98d" stroke-width="3"/>`).join('');
  const placa = (y: number, h: number, t: string) => `<rect x="150" y="${y}" width="700" height="${h}" rx="14" fill="#fffaf0" stroke="#8a5a22" stroke-width="4"/>${tx(t, 166, y + 30, '', '#5c3a12', 'start')}`;
  s += placa(16, 100, 'Nosso sistema (base 10, posicional)') + tx(n.toLocaleString('pt-BR'), 500, 98, 'gg');
  s += placa(126, 134, 'Romano (soma e subtrai letras)') + letras(n, mostrar.has('valores'), f);
  s += placa(270, 214, 'Egípcio antigo (só soma)');
  const grupos = egipcio(n).filter((g) => g.vezes);
  const simbolos = grupos.reduce((t, g) => t + g.vezes, 0);
  // Tamanho que faz tudo caber em até três fileiras.
  const w = simbolos > 24 ? 32 : 40;
  const fila = simbolos > 24 ? 46 : 52;
  let [x, y, feitos] = [186, 336, 0];
  grupos.forEach(({ valor, vezes }) => {
    if (x + vezes * w > 846) { x = 186; y += fila; }
    for (let k = 0; k < vezes; k++) if (feitos++ / simbolos <= f) s += `<g transform="translate(${x + k * w} ${y + 12}) scale(${w / 28})">${simbolo(valor, 0, 0)}</g>`;
    x += vezes * w + 22;
  });
  if (mostrar.has('valores')) {
    [1, 10, 100, 1000].forEach((v, i) => {
      const bx = 180 + i * 170;
      s += simbolo(v, bx, 515) + tx(`= ${v.toLocaleString('pt-BR')}`, bx + 24, 524, '', '#14182b', 'start');
    });
    s += tx('I = 1   V = 5   X = 10   L = 50   C = 100   D = 500   M = 1.000', 500, 572, 'p halo');
  }
  return s;
}
