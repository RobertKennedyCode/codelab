import { cartao, fundo, num, tx } from '../mat8/ui';
import type { Relacao } from './calculos';

export const G = { x0: 215, x1: 560, y0: 480, y1: 150 };
const topo = (r: Relacao) => Math.max(r.f(r.min), r.f(r.max)) * 1.08;
export const px = (r: Relacao, x: number) => G.x0 + (x / r.max) * (G.x1 - G.x0);
const py = (r: Relacao, y: number) => G.y0 - (y / topo(r)) * (G.y0 - G.y1);
export const xDoPonto = (r: Relacao, p: number) => ((p - G.x0) / (G.x1 - G.x0)) * r.max;

function cenario(r: Relacao, x: number) {
  const vezes = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
  if (r.id === 'feira') return vezes(x, (i) => `<circle cx="${240 + i * 46}" cy="80" r="19" fill="#e03131" stroke="#7a0b0b" stroke-width="2"/><path d="M${240 + i * 46} 62q4-12 14-12-2 11-14 12" fill="#2f9e44"/>`);
  if (r.id === 'obra') return vezes(x, (i) => `<g transform="translate(${236 + i * 50} 82)"><circle cy="-30" r="13" fill="#c68863"/><path d="M-15-36q15-22 30 0z" fill="#ffd43b"/><path d="M-14-14h28v36h-28z" fill="#1c7ed6"/><path d="M14-8l14-22" stroke="#495057" stroke-width="4"/><rect x="21" y="-40" width="14" height="10" fill="#e8590c"/></g>`);
  if (r.id === 'taxi' || r.id === 'viagem') {
    const pos = 230 + ((x - r.min) / (r.max - r.min)) * 540;
    return `<rect x="180" y="100" width="660" height="22" fill="#495057"/><path d="M190 111h640" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/><g transform="translate(${pos} 92)"><path d="M-40 0v-18l16-4 12-18h28l14 18 14 4v18z" fill="${r.id === 'taxi' ? '#ffd43b' : '#e03131'}" stroke="#14182b" stroke-width="3"/><circle cx="-20" cy="2" r="10" fill="#14182b"/><circle cx="24" cy="2" r="10" fill="#14182b"/></g>`;
  }
  if (r.id === 'quadrado') return `<rect x="470" y="${118 - x * 10}" width="${x * 10}" height="${x * 10}" fill="#ffc078" stroke="#a84300" stroke-width="3"/>`;
  const boneco = (cx: number, idade: number, cor: string, nome: string) => {
    const h = 30 + idade * 3.6;
    return `<circle cx="${cx}" cy="${120 - h}" r="13" fill="#c68863"/><rect x="${cx - 13}" y="${134 - h}" width="26" height="${h - 14}" rx="10" fill="${cor}"/>` + tx(nome, cx + 55, 115, 'p');
  };
  return boneco(400, x, '#2f9e44', 'Caio') + boneco(560, x + 4, '#9c36b5', 'Bia');
}

export function cenaExplorar(r: Relacao, x: number, registros: number[], mostrar: ReadonlySet<string>) {
  let s = fundo('#f8f9fa') + `<rect x="150" y="8" width="718" height="${r.id === 'taxi' || r.id === 'viagem' ? 92 : 114}" rx="14" fill="#d8efff"/><path d="M150 108h718v2q0 12-14 12H164q-14 0-14-12z" fill="#8ccf7e"/><g fill="#fff" opacity=".9"><ellipse cx="700" cy="34" rx="34" ry="12"/><ellipse cx="724" cy="27" rx="20" ry="12"/><ellipse cx="330" cy="26" rx="26" ry="9"/></g>` + cenario(r, x);
  s += `<path d="M${G.x0} ${G.y1 - 10}V${G.y0}H${G.x1 + 10}" fill="none" stroke="#14182b" stroke-width="4"/>`;
  s += tx(r.y, G.x0 + 12, G.y1 - 2, 'p halo', '#14182b', 'start') + tx(r.x, (G.x0 + G.x1) / 2, G.y0 + 80, 'p');
  for (let v = r.min; v <= r.max; v += r.passo) s += `<path d="M${px(r, v)} ${G.y0}v8" stroke="#14182b" stroke-width="2"/>` + (r.max > 100 && v % 40 ? '' : tx(v, px(r, v), G.y0 + 28, 'pp'));
  const teto = topo(r);
  for (let i = 1; i <= 4; i++) {
    const v = Math.round((teto / 4.3) * i);
    s += `<path d="M${G.x0} ${py(r, v)}H${G.x1}" stroke="#dee2e6" stroke-width="2"/>` + tx(v, G.x0 - 10, py(r, v) + 6, 'pp', '#495057', 'end');
  }
  if (mostrar.has('curva')) {
    let d = '';
    for (let i = 0; i <= 60; i++) {
      const v = r.min + ((r.max - r.min) * i) / 60;
      d += `${i ? 'L' : 'M'}${px(r, v).toFixed(1)} ${py(r, r.f(v)).toFixed(1)}`;
    }
    s += `<path d="${d}" fill="none" stroke="#7048e8" stroke-width="4"/>`;
  }
  for (const v of registros) s += `<circle cx="${px(r, v)}" cy="${py(r, r.f(v))}" r="8" fill="#e8590c" stroke="#14182b" stroke-width="2"/>`;
  const y = r.f(x);
  s += `<path d="M${px(r, x)} ${G.y0}V${py(r, y)}H${G.x0}" fill="none" stroke="#1c7ed6" stroke-width="3" stroke-dasharray="7 5"/><circle cx="${px(r, x)}" cy="${py(r, y)}" r="10" fill="#1c7ed6"/>`;
  const colunas = [['x', 640], ['y', 700], ...(mostrar.has('razao') ? [['y÷x', 765]] : []), ...(mostrar.has('produto') ? [['x·y', 832]] : [])] as Array<[string, number]>;
  s += cartao(600, 150, 268, 390);
  s += colunas.map(([t, cx]) => tx(t, cx, 182, '')).join('');
  [...registros.slice(-9), null].forEach((v, i) => {
    const a = v ?? x;
    const b = r.f(a);
    const valores: Record<string, number> = { x: a, y: b, 'y÷x': b / a, 'x·y': a * b };
    if (v === null) s += `<rect x="608" y="${198 + i * 34}" width="252" height="30" rx="8" fill="#d0ebff"/>`;
    s += colunas.map(([t, cx]) => tx(num(valores[t], 2), cx, 220 + i * 34, 'p')).join('');
  });
  if (mostrar.has('lei')) s += tx(r.lei, 420, 190, 'g', '#5f3dc4');
  return s;
}

export function cenaDobrar(r: Relacao, x: number, dobrado: boolean, mostrar: ReadonlySet<string>, f = 1) {
  let s = fundo('#fff4e6') + tx(r.nome, 500, 60, 'g');
  const x2 = 2 * x;
  const coluna = (cx: number, valor: number, maior: number, cor: string, rotulo: string, legenda: string) => {
    const h = (valor / maior) * 300;
    return `<rect x="${cx - 45}" y="${450 - h}" width="90" height="${h}" fill="${cor}" stroke="#14182b" stroke-width="3"/>` + tx(rotulo, cx, 440 - h, '') + tx(legenda, cx, 482, 'p');
  };
  const y = r.f(x);
  const y2 = r.f(x2);
  const maiorY = Math.max(y, y2);
  s += coluna(250, x, x2, '#74c0fc', num(x), 'antes') + coluna(360, dobrado ? x + x * f : x2, x2, dobrado ? '#1c7ed6' : '#d0ebff', num(dobrado && f < 1 ? Math.round(x + x * f) : x2), 'x dobrado') + tx(r.x, 305, 520, '');
  s += coluna(620, y, maiorY, '#ffc078', num(y, 2), 'antes') + coluna(730, dobrado ? y + (y2 - y) * f : 0, maiorY, '#f08c00', dobrado ? (f < 1 ? '' : num(y2, 2)) : '?', 'depois') + (dobrado ? `<path d="M665 ${450 - (y / maiorY) * 300}H790" stroke="#14182b" stroke-width="3" stroke-dasharray="7 5"/>` : '') + tx(r.y, 675, 520, '');
  s += `<path d="M180 450h240M550 450h250" stroke="#14182b" stroke-width="4"/>`;
  if (dobrado && f >= 1 && mostrar.has('fator')) s += tx(`x foi multiplicado por 2; y foi multiplicado por ${num(y2 / y, 2)}`, 500, 570, '', '#5f3dc4');
  return s;
}
