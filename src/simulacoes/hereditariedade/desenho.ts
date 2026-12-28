/** Ervilhas, cobaias, gametas e quadro de Punnett, em SVG (texto). */
import { alelos, escrever, fenotipo, letraDo, proporcoes, quadro, type Caracteristica, type Genotipo } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

/** Pé de ervilha no vaso, só para compor a estufa. */
const pe = (x: number, base: number, k: number) => `<g transform="translate(${x} ${base}) scale(${k})"><path d="M-34-54h68l-9 54h-50z" fill="#c2622d" stroke="#14182b" stroke-width="3"/><path d="M0-54Q-14-120 4-170T0-270" fill="none" stroke="#2b8a3e" stroke-width="7"/>${[[-90, -1], [-130, 1], [-175, -1], [-215, 1], [-250, -1]].map(([y, d]) => `<ellipse cx="${d * 30}" cy="${y}" rx="28" ry="14" transform="rotate(${d * -25} ${d * 30} ${y})" fill="#51a866" stroke="#2b8a3e" stroke-width="2"/>`).join('')}<path d="M8-150q44 6 50 44-40-2-50-44z" fill="#8fce3f" stroke="#2b8a3e" stroke-width="3"/><circle cx="26" cy="-132" r="4.500" fill="#5c940d"/><circle cx="37" cy="-122" r="4.500" fill="#5c940d"/></g>`;
/** Estufa para as ervilhas; galpão com feno para as cobaias. */
export function lugar(c: Caracteristica) {
  const todo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
  if (c.organismo === 'cobaia') return `${todo('#f6e7cf')}<path d="${Array.from({ length: 30 }, (_, i) => `M${-700 + i * 80}-1000V2000`).join('')}" stroke="#e8d3b0" stroke-width="4"/><rect x="-2000" y="556" width="5000" height="2000" fill="#e3b04b"/><path d="${Array.from({ length: 70 }, (_, i) => `M${-600 + i * 32} ${566 + (i % 3) * 12}l${18 - (i % 5) * 7}-14`).join('')}" stroke="#b8862b" stroke-width="4"/>`;
  return `${todo('#e4f5ec')}<path d="${Array.from({ length: 20 }, (_, i) => `M${-700 + i * 130}-1000V556`).join('')}M-2000 40H3000M-2000 300H3000" stroke="#c3e3d2" stroke-width="7"/><rect x="-2000" y="556" width="5000" height="2000" fill="#b77f48"/><rect x="-2000" y="556" width="5000" height="9" fill="#d9a066"/>${pe(70, 558, 1.1)}${pe(930, 558, 1.25)}`;
}

/** Semente, flor ou cobaia com o fenótipo, centrada em (x, y). */
export function ser(c: Caracteristica, g: Genotipo, x: number, y: number, k = 1) {
  const d = g > 0;
  let f = '';
  if (c.id === 'cor') f = `<circle r="30" fill="${d ? '#fcc419' : '#51cf66'}" stroke="#14182b" stroke-width="3"/><circle cx="-10" cy="-10" r="7" fill="#fff" opacity=".6"/>`;
  if (c.id === 'forma') f = d ? '<circle r="30" fill="#c0eb75" stroke="#14182b" stroke-width="3"/><circle cx="-10" cy="-10" r="7" fill="#fff" opacity=".6"/>'
    : `<path d="${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; const r = i % 2 ? 23 : 32; return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('')}z" fill="#c0eb75" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/><path d="M-12-6q8 8 2 16M8-10q-6 9 4 17" fill="none" stroke="#5c940d" stroke-width="2.5"/>`;
  if (c.id === 'flor') f = `<path d="M0 6v34" stroke="#2b8a3e" stroke-width="6"/><path d="M0 34q-22-4-26-20q22 0 26 20z" fill="#40c057"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-20" rx="13" ry="18" transform="rotate(${a})" fill="${d ? '#9c36b5' : '#ffffff'}" stroke="#14182b" stroke-width="2.5"/>`).join('')}<circle r="8" fill="#ffd43b" stroke="#14182b" stroke-width="2"/>`;
  if (c.id === 'pelo') {
    const cor = d ? '#343a40' : '#ffffff';
    f = `<ellipse cx="2" cy="6" rx="40" ry="24" fill="${cor}" stroke="#14182b" stroke-width="3"/><circle cx="-30" cy="-8" r="19" fill="${cor}" stroke="#14182b" stroke-width="3"/><ellipse cx="-25" cy="-25" rx="8" ry="10" fill="#faa2c1" stroke="#14182b" stroke-width="2"/><circle cx="-37" cy="-11" r="3.5" fill="${d ? '#fff' : '#14182b'}"/><circle cx="-48" cy="-4" r="3" fill="#e64980"/><path d="M-14 28v8M22 28v8" stroke="#14182b" stroke-width="7" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${f}</g>`;
}

export function gameta(c: Caracteristica, dom: boolean, x: number, y: number) {
  return `<circle cx="${x}" cy="${y}" r="20" fill="${dom ? '#4263eb' : '#ffffff'}" stroke="#14182b" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" fill="${dom ? '#fff' : '#14182b'}" style="font-size:23px">${letraDo(c, dom)}</text>`;
}

const mistura = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

/** Cruzamento animado: pares se separam nos gametas, que se unem no quadro. t de 0 a 6. */
export function cruzamento(c: Caracteristica, a: Genotipo, b: Genotipo, t: number, ver: ReadonlySet<string>) {
  const cel = 120;
  const x0 = 420;
  const y0 = 240;
  const cx = (i: number) => x0 + i * cel + cel / 2;
  const cy = (j: number) => y0 + j * cel + cel / 2;
  const separa = t / 1.5;
  const viaja = (t - 2) / 1.5;
  let g = `<rect x="${x0}" y="${y0}" width="${cel * 2}" height="${cel * 2}" fill="#fff" stroke="#14182b" stroke-width="4"/><path d="M${x0 + cel} ${y0}v${cel * 2}M${x0} ${y0 + cel}h${cel * 2}" stroke="#14182b" stroke-width="3"/>`;
  // Genitores: um em cima (colunas) e um à esquerda (linhas).
  g += ser(c, a, 540, 75) + ser(c, b, 225, 360) + txt('genitor 1', 670, 70) + txt('genitor 2', 225, 432);
  alelos(a).forEach((al, i) => (g += gameta(c, al, mistura(520 + i * 40, cx(i), separa), mistura(140, y0 - 34, separa))));
  alelos(b).forEach((al, j) => (g += gameta(c, al, mistura(205 + j * 40, x0 - 34, separa), mistura(295, cy(j), separa))));
  if (t > 2) {
    const q = quadro(a, b);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const gen = q[i * 2 + j];
      const ga = alelos(a)[i];
      const gb = alelos(b)[j];
      if (viaja < 1) g += gameta(c, ga, mistura(cx(i), cx(i) - 18, viaja), mistura(y0 - 34, cy(j), viaja)) + gameta(c, gb, mistura(x0 - 34, cx(i) + 18, viaja), cy(j));
      else {
        const nasce = Math.min(1, t - 3.5);
        g += ser(c, gen, cx(i), cy(j) - 12, 0.3 + 0.7 * nasce) + txt(escrever(c, gen), cx(i), cy(j) + 50);
      }
    }
  }
  if (ver.has('genotipos')) g += txt(escrever(c, a), 430, 70) + txt(escrever(c, b), 225, 465);
  if (ver.has('proporcoes') && t >= 4.5) {
    const p = proporcoes(a, b);
    g += txt(`${c.dominante}: ${p.dominante * 100}%`, 755, 330) + txt(`${c.recessivo}: ${p.recessivo * 100}%`, 755, 370)
      + txt(`${c.letra}${c.letra}: ${p.AA * 100}% · ${c.letra}${c.letra.toLowerCase()}: ${p.Aa * 100}% · ${c.letra.toLowerCase()}${c.letra.toLowerCase()}: ${p.aa * 100}%`, 540, 530);
  }
  return g;
}

export function amostra(c: Caracteristica, lista: Genotipo[], esperado: number, ver: ReadonlySet<string>) {
  const dom = lista.filter((g) => g > 0).length;
  const rec = lista.length - dom;
  let g = '<rect x="160" y="70" width="460" height="460" rx="16" fill="#fff" stroke="#14182b" stroke-width="3"/>';
  // Mostra até 400 descendentes; a contagem considera todos.
  g += lista.slice(0, 400).map((x, i) => ser(c, x, 182 + (i % 20) * 22, 94 + Math.floor(i / 20) * 22, 0.3)).join('');
  const barra = (x: number, n: number, genot: Genotipo, nome: string) => {
    const h = lista.length ? (n / lista.length) * 300 : 0;
    return `<rect x="${x}" y="${450 - h}" width="80" height="${h}" fill="#748ffc" stroke="#14182b" stroke-width="2"/>${ser(c, genot, x + 40, 495, 0.8)}${txt(nome, x + 40, 550)}${ver.has('contagem') ? txt(`${n}`, x + 40, 440 - h) : ''}`;
  };
  g += barra(655, dom, 2, c.dominante) + barra(755, rec, 0, c.recessivo);
  if (ver.has('esperado')) g += `<path d="M650 ${450 - esperado * 300}h90M750 ${450 - (1 - esperado) * 300}h90" stroke="#e8590c" stroke-width="5" stroke-dasharray="10 6"/>`;
  g += txt(`${lista.length} descendentes`, 390, 50);
  if (ver.has('contagem') && lista.length) g += txt(`${Math.round((dom / lista.length) * 100)}% : ${Math.round((rec / lista.length) * 100)}%`, 745, 90, 'style="font-size:28px"');
  return g;
}

/** As três gerações do experimento de Mendel. */
export function geracoes(c: Caracteristica, etapa: number, ver: ReadonlySet<string>) {
  const tabua = (y: number) => `<rect x="262" y="${y + 40}" width="400" height="10" rx="3" fill="#9a6534"/>`;
  /** Antes da hora, a geração é só uma pergunta. */
  const espera = (y: number, nome: string) => txt(nome, 200, y + 8, 'style="font-size:30px"') + tabua(y) + [0, 1, 2, 3].map((i) => `<circle cx="${320 + i * 95}" cy="${y}" r="29" fill="#fff" fill-opacity=".7" stroke="#868e96" stroke-width="3" stroke-dasharray="8 6"/>${txt('?', 320 + i * 95, y + 8)}`).join('');
  const linha = (y: number, nome: string, seres: Genotipo[], x: number, passo: number) =>
    tabua(y) + txt(nome, 200, y + 8, 'style="font-size:30px"') + seres.map((g, i) => ser(c, g, x + i * passo, y) + (ver.has('genotipos') ? txt(escrever(c, g), x + i * passo, y + 72) : '')).join('');
  let g = linha(90, 'P', [2, 0], 370, 180) + txt('×', 460, 102, 'style="font-size:40px"') + txt('linhagens puras', 762, 98, 'style="font-size:20px"');
  if (etapa < 1) g += espera(270, 'F1');
  if (etapa < 2) g += espera(470, 'F2');
  if (etapa >= 1) g += linha(270, 'F1', [1, 1, 1, 1], 320, 95) + '<path d="M462 172v36m-10-12l10 12 10-12" fill="none" stroke="#14182b" stroke-width="4"/>';
  if (etapa >= 2) g += linha(470, 'F2', [2, 1, 1, 0], 320, 95) + '<path d="M462 354v36m-10-12l10 12 10-12" fill="none" stroke="#14182b" stroke-width="4"/>' + txt('F1 × F1', 560, 375);
  if (ver.has('proporcoes') && etapa >= 1) g += txt(`100% ${c.dominante}`, 745, 278) + (etapa >= 2 ? txt(`${c.dominante} : ${fenotipo(c, 0)} = 3 : 1`, 462, 575) : '');
  return g;
}
