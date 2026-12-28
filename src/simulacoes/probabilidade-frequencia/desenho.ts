import { tx } from '../mat6/svg';
import { contar, historico, pct } from './calculos';

const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const placa = (texto: string, x: number, y: number, larg: number, cor = '#14182b') =>
  `<rect x="${x - larg / 2}" y="${y - 28}" width="${larg}" height="42" rx="11" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, x, y, '', cor)}`;

/** Contagens e gráfico da frequência relativa ao longo das tentativas. */
function grafico(s: boolean[], n: number, sim: string, nao: string, mostrar: ReadonlySet<string>, teoria?: number) {
  const x0 = 470;
  const x1 = 830;
  const y0 = 440;
  const y1 = 140;
  const fim = Math.max(20, n);
  const X = (i: number) => x0 + (i / fim) * (x1 - x0);
  const Y = (f: number) => y0 - f * (y0 - y1);
  const k = contar(s, n);
  let g = `<rect x="408" y="60" width="452" height="500" rx="16" fill="#fff" stroke="#495057" stroke-width="3"/>`;
  g += tx(`frequência de “${sim}”`, 634, 98);
  for (let p = 0; p <= 1; p += 0.25) g += `<path d="M${x0} ${Y(p)}H${x1}" stroke="#dee2e6" stroke-width="2"/>` + tx(`${p * 100}%`, x0 - 6, Y(p) + 6, 'p', '#495057', 'end');
  g += `<path d="M${x0} ${y1}V${y0}H${x1}" fill="none" stroke="#14182b" stroke-width="3"/>` + tx('0', x0, y0 + 24, 'p') + tx(fim, x1, y0 + 24, 'p') + tx('tentativas', (x0 + x1) / 2, y0 + 24, 'p');
  if (teoria !== undefined && mostrar.has('teoria')) g += `<path d="M${x0} ${Y(teoria)}H${x1}" stroke="#2b8a3e" stroke-width="4" stroke-dasharray="10 7"/>` + tx(`teórica ${pct(teoria)}`, x1, Y(teoria) - 8, 'p halo', '#2b8a3e', 'end');
  const h = historico(s, n);
  if (h.length) {
    g += `<polyline points="${h.map((f, i) => `${X(i + 1).toFixed(1)},${Y(f).toFixed(1)}`).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${X(n)}" cy="${Y(h[n - 1])}" r="7" fill="#c92a2a"/>`;
  }
  g += tx(`${sim}: ${k}`, 520, 506, '', '#14182b') + tx(`${nao}: ${n - k}`, 740, 506);
  // A conta ocupa o lugar do total: abaixo do cartão ela saía da tela.
  if (!mostrar.has('fracao')) g += tx(`total: ${n}`, 634, 534, 'p');
  if (mostrar.has('fracao')) g += placa(n ? `${k} ÷ ${n} = ${pct(k / n)}` : 'nenhuma tentativa', 634, 545, 300, '#c92a2a');
  return g;
}

/** Quanto a última tentativa já andou (0 a 1). */
const fase = (tempo: number) => (tempo === 0 ? 0 : tempo - Math.floor(tempo) || 1);

const tampinha = (x: number, y: number, giro: number, cima: boolean) => {
  const dentes = Array.from({ length: 16 }, (_, i) => `<circle cx="${60 * Math.cos((i * Math.PI) / 8)}" cy="${60 * Math.sin((i * Math.PI) / 8)}" r="9" fill="#c92a2a"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${giro})">${dentes}<circle r="60" fill="#e03131" stroke="#7a0b0b" stroke-width="3"/>${
    cima ? '<circle r="44" fill="#ced4da" stroke="#495057" stroke-width="4"/><circle r="30" fill="#e9ecef" stroke="#868e96" stroke-width="2"/>' : '<circle r="44" fill="#ff6b6b"/><path d="M0-26L7-8H26L11 4 17 23 0 12-17 23-11 4-26-8H-7z" fill="#fff"/>'
  }</g>`;
};

export function cenaTampinha(s: boolean[], tempo: number, mostrar: ReadonlySet<string>) {
  const n = Math.ceil(tempo);
  const f = fase(tempo);
  const cima = n ? s[n - 1] : true;
  // Queda com um pulinho no fim; a face só aparece quando a tampinha assenta.
  const y = n ? 140 + 280 * Math.min(1, f * 1.6) - (f > 0.62 ? Math.sin(((f - 0.62) / 0.38) * Math.PI) * 40 : 0) : 420;
  const virando = n > 0 && f < 0.6 ? Math.floor(f * 12) % 2 === 0 : cima;
  let g = fundo('#fff4e6') + `${Array.from({ length: 24 }, (_, i) => `<path d="M${-460 + i * 90} -2000V482" stroke="#ffe8cc" stroke-width="30"/>`).join('')}` + '<path d="M-2000 482H3000V3000H-2000z" fill="#a9744f"/><ellipse cx="260" cy="486" rx="80" ry="12" fill="#0003"/>';
  g += tampinha(260, y, n ? Math.min(1, f * 1.6) * 360 : 0, virando);
  if (n && f >= 0.6) g += placa(cima ? 'boca para cima' : 'boca para baixo', 260, 70, 250, cima ? '#495057' : '#c92a2a');
  return g + grafico(s, Math.floor(tempo), 'boca para cima', 'para baixo', mostrar);
}

const bola = (x: number, y: number, vermelha: boolean, r = 24) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${vermelha ? '#e03131' : '#1c7ed6'}" stroke="#14182b" stroke-width="3"/>` + tx(vermelha ? 'V' : 'A', x, y + 7, 'p', '#fff');

export function cenaSacola(vermelhas: number, s: boolean[], tempo: number, mostrar: ReadonlySet<string>) {
  const n = Math.ceil(tempo);
  const f = fase(tempo);
  let g = fundo('#e7f5ff') + `${Array.from({ length: 24 }, (_, i) => `<path d="M${-460 + i * 90} -2000V500" stroke="#d7ecff" stroke-width="30"/>`).join('')}` + '<path d="M-2000 500H3000V3000H-2000z" fill="#74c0fc" opacity=".4"/>';
  const aberta = mostrar.has('abrir');
  g += `<path d="M180 250q-40 130-20 210 14 40 100 40t100-40q20-80-20-210z" fill="${aberta ? '#f3d9fa' : '#7048e8'}" stroke="#3b2a8a" stroke-width="5" ${aberta ? 'fill-opacity=".9"' : ''}/><path d="M180 250q80 22 160 0l12-28q-92 24-184 0z" fill="#9775fa" stroke="#3b2a8a" stroke-width="5"/>`;
  if (aberta) for (let i = 0; i < 10; i++) g += bola(200 + (i % 3) * 58 + (i === 9 ? 58 : 0), 310 + Math.floor(i / 3) * 52, i < vermelhas);
  else g += tx('?', 260, 420, 'gg', '#fff') + tx('10 bolas', 260, 465, 'p', '#fff');
  // A bola sai, é vista e volta para a sacola.
  if (n) g += bola(260, 225 - Math.sin(Math.min(1, f) * Math.PI * 0.75) * 130, s[n - 1], 34);
  if (n && f > 0.3) g += tx(s[n - 1] ? 'vermelha' : 'azul', 260, 50, '', s[n - 1] ? '#c92a2a' : '#1864ab');
  return g + grafico(s, Math.floor(tempo), 'vermelha', 'azul', mostrar, aberta ? vermelhas / 10 : undefined);
}

export function cenaRoleta(verdes: number, s: boolean[], tempo: number, mostrar: ReadonlySet<string>) {
  const n = Math.ceil(tempo);
  const f = fase(tempo);
  const [cx, cy, R] = [260, 290, 140];
  let g = fundo('#ebfbee');
  const p = (a: number, r = R) => `${cx + r * Math.sin((a * Math.PI) / 180)} ${cy - r * Math.cos((a * Math.PI) / 180)}`;
  for (let i = 0; i < 8; i++) {
    const [lx, ly] = p(i * 45 + 22.5, R * 0.68).split(' ').map(Number);
    g += `<path d="M${cx} ${cy}L${p(i * 45)}A${R} ${R} 0 0 1 ${p(i * 45 + 45)}z" fill="${i < verdes ? '#51cf66' : '#ffd43b'}" stroke="#14182b" stroke-width="3"/>` + tx(i < verdes ? '★' : '●', lx, ly + 7);
  }
  // O ponteiro para no meio de uma fatia da cor sorteada.
  let angulo = 0;
  if (n) {
    const verde = s[n - 1];
    const fatia = verde ? (n * 5) % verdes : verdes + ((n * 5) % (8 - verdes));
    angulo = fatia * 45 + 22.5 + (1 - Math.min(1, f * 1.3)) * -720;
  }
  g += `<g transform="rotate(${angulo} ${cx} ${cy})"><path d="M${cx - 9} ${cy}L${cx} ${cy - R + 8}L${cx + 9} ${cy}z" fill="#14182b"/></g><circle cx="${cx}" cy="${cy}" r="16" fill="#fff" stroke="#14182b" stroke-width="5"/>`;
  g += tx(`★ verde: ${verdes} de 8 fatias`, cx, 480) + (n && f > 0.75 ? tx(s[n - 1] ? 'saiu verde ★' : 'saiu amarelo ●', cx, 90, '') : '');
  return g + grafico(s, Math.floor(tempo), 'verde', 'amarelo', mostrar, verdes / 8);
}

/** Dez grupos repetem o experimento da tampinha `n` vezes cada. */
export function cenaGrupos(valores: number[], n: number, mostrar: ReadonlySet<string>) {
  const X = (f: number) => 220 + f * 580;
  let g = fundo('#f3f0ff') + '<rect x="150" y="30" width="700" height="548" rx="16" fill="#fff" stroke="#7048e8" stroke-width="4"/>';
  g += tx(`10 grupos, ${n} lançamentos cada`, 500, 70) + tx('frequência de “boca para cima”', 500, 98, 'p');
  for (let p = 0; p <= 1; p += 0.2) g += `<path d="M${X(p)} 118V480" stroke="#dee2e6" stroke-width="2"/>` + tx(pct(p), X(p), 506, 'p');
  g += '<path d="M220 480H800" stroke="#14182b" stroke-width="3"/>';
  valores.forEach((v, i) => {
    const y = 138 + i * 36;
    g += tx(i + 1, 190, y + 6, 'p') + `<path d="M220 ${y}H${X(v)}" stroke="#d0bfff" stroke-width="4"/><circle cx="${X(v)}" cy="${y}" r="11" fill="#7048e8" stroke="#14182b" stroke-width="2"/>`;
    if (mostrar.has('valores')) g += tx(pct(v), X(v) + 18, y + 6, 'p halo', '#14182b', 'start');
  });
  if (mostrar.has('faixa') && valores.length) {
    const [a, b] = [Math.min(...valores), Math.max(...valores)];
    g += `<rect x="${X(a)}" y="120" width="${Math.max(2, X(b) - X(a))}" height="360" fill="#ffd43b" opacity=".25"/>` + placa(`de ${pct(a)} a ${pct(b)}`, 500, 558, 300, '#e67700');
  }
  return g;
}
