/** Mapa quadriculado com os quatro quadrantes. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { catetos, classificar, distancia, escreverDistancia, escreverPar, LIMITE, perimetro, pontoMedio, type P } from './calculos';

export const U = 40;
/** Altura do eixo x: sobra um respiro entre o mapa e o cartão de baixo. */
const MEIO = 276;
export const tela = ([x, y]: P) => ({ x: 500 + x * U, y: MEIO - y * U });
export const noPlano = (p: { x: number; y: number }): P => [(p.x - 500) / U, (MEIO - p.y) / U];
const xy = (p: P) => `${tela(p).x} ${tela(p).y}`;

function mapa() {
  let s = fundo('#cfe8c8') + `<rect x="166" y="22" width="668" height="508" rx="10" fill="#fbf6e6" stroke="#8a6d3b" stroke-width="4"/>`;
  for (let x = -LIMITE.x; x <= LIMITE.x; x++) s += `<path d="M${tela([x, 0]).x} 36V516" stroke="#d9ceb0" stroke-width="1.5"/>`;
  for (let y = -LIMITE.y; y <= LIMITE.y; y++) s += `<path d="M180 ${tela([0, y]).y}H820" stroke="#d9ceb0" stroke-width="1.5"/>`;
  s += `<path d="M180 ${MEIO}H824M500 516V32" stroke="#495057" stroke-width="3"/><path d="M816 ${MEIO - 7}l12 7-12 7M493 40l7-12 7 12" fill="none" stroke="#495057" stroke-width="3"/>`;
  for (let x = -8; x <= 8; x += 2) if (x) s += tx(num(x), tela([x, 0]).x, MEIO + 26, 'p halo', '#495057');
  for (let y = -6; y <= 6; y += 2) if (y) s += tx(num(y), 488, tela([0, y]).y + 7, 'p halo', '#495057', 'end');
  return s + tx('x', 822, MEIO - 14) + tx('y', 518, 48);
}

const rotulo = (nome: string, p: P, pares: boolean, cor: string) => {
  const t = tela(p);
  const texto = pares ? `${nome} ${escreverPar(p)}` : nome;
  return tx(texto, Math.min(770, Math.max(230, t.x)), t.y > 76 ? t.y - 22 : t.y + 38, 'halo', cor);
};

/** Triângulo retângulo auxiliar entre dois pontos. */
function auxiliar(a: P, b: P, medidas: boolean) {
  const { h, v } = catetos(a, b);
  const c: P = [b[0], a[1]];
  let s = `<path d="M${xy(a)}L${xy(c)}L${xy(b)}" fill="none" stroke="#e8590c" stroke-width="5" stroke-dasharray="10 7"/>`;
  if (h && v) s += `<path d="M${tela(c).x + (a[0] < b[0] ? -14 : 14)} ${tela(c).y}v${b[1] > a[1] ? -14 : 14}h${a[0] < b[0] ? 14 : -14}" fill="none" stroke="#e8590c" stroke-width="3"/>`;
  if (medidas && h) s += tx(h, (tela(a).x + tela(c).x) / 2, tela(c).y + (b[1] >= a[1] ? 28 : -12), 'halo', '#a84300');
  if (medidas && v) s += tx(v, tela(c).x + (b[0] >= a[0] ? 20 : -20), (tela(c).y + tela(b).y) / 2 + 7, 'halo', '#a84300');
  return s;
}

export function cenaDistancia(a: P, b: P, mostrar: ReadonlySet<string>) {
  let s = mapa();
  if (mostrar.has('catetos')) s += auxiliar(a, b, true);
  s += `<path d="M${xy(a)}L${xy(b)}" stroke="#5f3dc4" stroke-width="6"/>`;
  s += rotulo('A', a, mostrar.has('pares'), '#a61e1e') + rotulo('B', b, mostrar.has('pares'), '#1864ab');
  const { h, v } = catetos(a, b);
  if (mostrar.has('conta')) s += cartao(166, 544, 668, 44, '#5f3dc4') + tx(`d² = ${h}² + ${v}² = ${h * h + v * v} · d = ${escreverDistancia(a, b)}`, 500, 573, '', '#5f3dc4');
  return s;
}

const boneco = (p: { x: number; y: number }, cor: string) =>
  `<g transform="translate(${p.x} ${p.y})"><circle r="11" fill="${cor}" stroke="#fff" stroke-width="3"/><path d="M-4-2h.1M4-2h.1M-5 4q5 4 10 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>`;

/** `t` de 0 a 1: dois caminhantes saem de A e de B, no mesmo passo, e se encontram no meio. */
export function cenaMeio(a: P, b: P, palpite: P, t: number, mostrar: ReadonlySet<string>) {
  const m = pontoMedio(a, b);
  const entre = (p: P): P => [p[0] + (m[0] - p[0]) * t, p[1] + (m[1] - p[1]) * t];
  let s = mapa() + `<path d="M${xy(a)}L${xy(b)}" stroke="#5f3dc4" stroke-width="5"/>`;
  if (mostrar.has('projecoes')) s += auxiliar(a, b, false) + `<path d="M${xy(m)}V${tela([0, a[1]]).y}M${xy(m)}H${tela([b[0], 0]).x}" stroke="#2b8a3e" stroke-width="3" stroke-dasharray="6 6"/>`;
  s += rotulo('A', a, mostrar.has('pares'), '#a61e1e') + rotulo('B', b, mostrar.has('pares'), '#1864ab');
  if (t > 0) s += boneco(tela(entre(a)), '#c92a2a') + boneco(tela(entre(b)), '#1c7ed6');
  const g = tela(palpite);
  s += `<path d="M${g.x - 13} ${g.y - 13}l26 26m0-26l-26 26" stroke="#14182b" stroke-width="3"/>`;
  if (mostrar.has('medio')) s += `<circle cx="${tela(m).x}" cy="${tela(m).y}" r="10" fill="#2b8a3e" stroke="#fff" stroke-width="3"/>` + rotulo('M', m, true, '#1e6b30');
  if (mostrar.has('conta')) {
    const par = (i: 0 | 1) => `(${num(a[i])} + ${num(b[i])}) ÷ 2 = ${num(m[i])}`.replace('+ −', '− ');
    s += cartao(166, 544, 668, 44, '#2b8a3e') + tx(`x: ${par(0)} · y: ${par(1)}`, 500, 573, 'p', '#1e6b30');
  }
  return s;
}

export function cenaTriangulo(a: P, b: P, c: P, mostrar: ReadonlySet<string>) {
  let s = mapa() + `<path d="M${xy(a)}L${xy(b)}L${xy(c)}z" fill="#b197fc" fill-opacity=".3" stroke="#5f3dc4" stroke-width="5"/>`;
  const lados: Array<[P, P]> = [[a, b], [b, c], [c, a]];
  if (mostrar.has('catetos')) s += lados.map(([p, q]) => auxiliar(p, q, false)).join('');
  if (mostrar.has('lados'))
    for (const [p, q] of lados) {
      const meio = tela(pontoMedio(p, q));
      s += tx(num(distancia(p, q)), meio.x, meio.y + 7, 'halo', '#5f3dc4');
    }
  s += rotulo('A', a, mostrar.has('pares'), '#a61e1e') + rotulo('B', b, mostrar.has('pares'), '#1864ab') + rotulo('C', c, mostrar.has('pares'), '#1e6b30');
  if (mostrar.has('tipo')) {
    const k = classificar(a, b, c);
    s += cartao(166, 544, 668, 44, '#5f3dc4') + tx(k.triangulo ? `Triângulo ${k.lados}${k.retangulo ? ' e retângulo' : ''} · perímetro ≈ ${num(perimetro(a, b, c))}` : 'Os três pontos estão alinhados: não há triângulo', 500, 573, 'p', '#5f3dc4');
  }
  return s;
}
