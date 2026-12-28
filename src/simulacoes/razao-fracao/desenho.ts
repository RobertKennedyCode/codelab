/** Cenas: jarras de suco em camadas de copos e pizzas repartidas. */
import { suave } from '../../base/animar';
import { fracaoSvg, tx } from '../mat6/svg';
import { aproximado, comparar, decimal, doTodo, simplificar } from './calculos';

const LARANJA = '#f76707';
const AGUA = '#a5d8ff';

const cozinha = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff4e6"/>
  ${Array.from({ length: 22 }, (_, i) => `<path d="M${-340 + i * 80} -2000V440" stroke="#ffe8cc" stroke-width="3"/>`).join('')}
  ${[120, 200, 280, 360].map((y) => `<path d="M-2000 ${y}H3000" stroke="#ffe8cc" stroke-width="3"/>`).join('')}
  <rect x="-2000" y="500" width="5000" height="2500" fill="#c08552"/><path d="M-2000 500H3000" stroke="#8a5a22" stroke-width="10"/>`;

const mistura = (f: number) => {
  // De um amarelo bem claro (quase só água) ao laranja do concentrado.
  const de = [255, 236, 204];
  const para = [247, 103, 7];
  return `rgb(${de.map((c, i) => Math.round(c + (para[i] - c) * f)).join(',')})`;
};

export const COPO = 34;
export const BASE = 486;

/** Jarra com `suco` copos de concentrado e `agua` copos de água; `m` de 0 a 1 é quanto já misturou. */
export function jarra(x: number, suco: number, agua: number, m: number, nome = '', copo?: { suco: boolean; f: number }) {
  const total = suco + agua;
  const altura = total * COPO;
  let s = '';
  for (let i = 0; i < total; i++) {
    const y = BASE - (i + 1) * COPO;
    const eSuco = i < suco;
    s += `<rect x="${x - 70}" y="${y}" width="140" height="${COPO}" fill="${eSuco ? LARANJA : AGUA}"/>`;
    // Marca de suco (bolinhas) e de água (onda): a cor não é a única pista.
    s += eSuco ? `<circle cx="${x - 48}" cy="${y + 17}" r="5" fill="#ffd8a8"/><circle cx="${x + 48}" cy="${y + 17}" r="5" fill="#ffd8a8"/>` : `<path d="M${x - 58} ${y + 18}q7-9 14 0t14 0M${x + 30} ${y + 18}q7-9 14 0t14 0" fill="none" stroke="#1864ab" stroke-width="3"/>`;
    s += `<path d="M${x - 70} ${y}h140" stroke="#fff" stroke-width="2"/>`;
  }
  if (copo && copo.f < 1) {
    // Copo novo sendo despejado: o de cima ainda está enchendo.
    const topo = BASE - altura + COPO * (1 - copo.f);
    const cor = copo.suco ? LARANJA : AGUA;
    s += `<rect x="${x - 70}" y="${BASE - altura - 1}" width="140" height="${topo - BASE + altura + 1}" fill="#fff4e6"/><path d="M${x + 6} 74V${topo}" stroke="${cor}" stroke-width="16"/><g transform="translate(${x + 40} 44) rotate(-105)"><path d="M-24-34h48l-7 66h-34z" fill="#e7f5ff" stroke="#14182b" stroke-width="4"/><path d="M-20 0h40l-4 28h-32z" fill="${cor}"/></g>`;
  }
  if (m > 0 && total) s += `<rect x="${x - 70}" y="${BASE - altura}" width="140" height="${altura}" fill="${mistura(suco / total)}" opacity="${m}"/>`;
  s += `<path d="M${x - 76} 60v420a14 14 0 0 0 14 14h124a14 14 0 0 0 14-14V60" fill="none" stroke="#495057" stroke-width="7"/><path d="M${x + 76} 150q56 6 50 80t-50 90" fill="none" stroke="#495057" stroke-width="14"/><path d="M${x - 58} 76v360" stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round"/>`;
  if (m > 0 && m < 1) {
    // Colher mexendo.
    const g = Math.sin(m * 8 * Math.PI) * 34;
    s += `<path d="M${x + g * 0.3} 24L${x + g} ${BASE - 40}" stroke="#868e96" stroke-width="10" stroke-linecap="round"/><ellipse cx="${x + g}" cy="${BASE - 34}" rx="15" ry="22" fill="#ced4da" stroke="#495057" stroke-width="4"/><path d="M${x - 50} ${BASE - altura + 14}q${25 + g * 0.4} 16 50 0t50 0" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`;
  }
  if (nome) s += `<rect x="${x - 60}" y="508" width="120" height="34" rx="10" fill="#fff"/>` + tx(nome, x, 532);
  return s;
}

const igual = (n: number, d: number) => `${aproximado(n, d) ? '≈ ' : ''}${decimal(n, d)}`;

/** Quem prova: a cara depende da fração de concentrado, e só aparece depois de misturar. */
function provador(f: number, m: number) {
  const pronto = m >= 1;
  const [fala, boca] = !pronto ? ['', 'M-9 13h18'] : f < 0.24 ? ['aguado…', 'M-11 17q11-10 22 0'] : f <= 0.5 ? ['delícia!', 'M-13 9q13 18 26 0z'] : ['forte demais!', 'M-12 14q6-8 12 0t12 0'];
  const balao = fala ? `<path d="M150 226h140q10 0 10 10v34q0 10-10 10h-54l-14 18-6-18h-66q-10 0-10-10v-34q0-10 10-10z" fill="#fff" stroke="#14182b" stroke-width="3"/>${tx(fala, 220, 260, 'p')}` : '';
  return `<g transform="translate(212 372)"><path d="M-46 128q0-72 46-72t46 72z" fill="#2b8a3e" stroke="#14182b" stroke-width="4"/><circle r="40" fill="#8d5a3b" stroke="#14182b" stroke-width="4"/><path d="M-40-4q-2-42 40-42t40 42q-14-22-40-20t-40 20z" fill="#14182b"/>${pronto && f > 0.5 ? '<path d="M-20-4l12 5-12 5M20-4l-12 5 12 5" fill="none" stroke="#14182b" stroke-width="4"/>' : '<circle cx="-14" cy="0" r="4.5"/><circle cx="14" cy="0" r="4.5"/>'}<path d="${boca}" fill="${pronto && f >= 0.24 && f <= 0.5 ? '#fff' : 'none'}" stroke="#14182b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>${balao}`;
}

export function cenaSuco(suco: number, agua: number, m: number, mostrar: ReadonlySet<string>, copo?: { suco: boolean; f: number }) {
  let s = cozinha() + provador(suco / (suco + agua), m) + jarra(400, suco, agua, m, '', copo);
  const [n, d] = doTodo(suco, agua);
  s += `<rect x="552" y="24" width="304" height="470" rx="18" fill="#fff" opacity=".95"/>`;
  s += tx('Receita', 704, 60, '', '#14182b') + tx(`${suco} de concentrado`, 704, 96, 'p', '#a84300') + tx(`${agua} de água`, 704, 124, 'p', '#1864ab');
  if (mostrar.has('razao')) {
    const [a, b] = simplificar(suco, agua);
    s += tx('Razão suco : água', 704, 172, 'p') + tx(`${suco} : ${agua}${a !== suco ? ` = ${a} : ${b}` : ''}`, 704, 210, 'g', '#5f3dc4');
  }
  if (mostrar.has('fracao')) s += tx('Fração da jarra que é suco', 704, 262, 'p') + fracaoSvg(suco, suco + agua, 660, 312, 'g', '#a84300') + (d !== suco + agua ? tx('=', 706, 322, 'g') + fracaoSvg(n, d, 752, 312, 'g', '#a84300') : '');
  if (mostrar.has('decimal')) s += tx('Em decimal e porcentagem', 704, 390, 'p') + tx(`${igual(n, d)} → ${decimal(100 * n, d)}%`, 704, 428, '', '#1864ab');
  return s;
}

export function cenaComparar(s1: number, a1: number, s2: number, a2: number, m: number, mostrar: ReadonlySet<string>, copo?: { suco: boolean; f: number; b: boolean }) {
  let s = cozinha() + jarra(270, s1, a1, m, 'Jarra A', copo && !copo.b ? copo : undefined) + jarra(680, s2, a2, m, 'Jarra B', copo?.b ? copo : undefined);
  const t1 = s1 + a1;
  const t2 = s2 + a2;
  if (mostrar.has('fracoes')) s += `<rect x="420" y="56" width="110" height="200" rx="14" fill="#fff"/>` + tx('suco', 475, 84, 'p') + fracaoSvg(s1, t1, 448, 138, '', '#a84300') + tx('A', 448, 196, 'p') + fracaoSvg(s2, t2, 502, 138, '', '#a84300') + tx('B', 502, 196, 'p');
  if (mostrar.has('mesmo')) s += `<rect x="400" y="268" width="150" height="130" rx="14" fill="#fff"/>` + tx('partes iguais', 475, 294, 'p') + tx(`A: ${s1 * t2}/${t1 * t2}`, 475, 336, '', '#14182b') + tx(`B: ${s2 * t1}/${t1 * t2}`, 475, 374, '', '#14182b');
  if (mostrar.has('veredito')) {
    const c = comparar(s1, a1, s2, a2);
    s += `<rect x="270" y="556" width="410" height="42" rx="12" fill="#fff" stroke="#5f3dc4" stroke-width="3"/>` + tx(c === 0 ? 'Mesmo sabor!' : `A jarra ${c > 0 ? 'A' : 'B'} tem gosto mais forte`, 475, 584);
  }
  return s;
}

export const PESSOAS = ['#4dabf7', '#ffa94d', '#69db7c', '#e599f7', '#ffe066', '#ff8787', '#63e6be', '#ced4da'];

const fatia = (cx: number, cy: number, r: number, i: number, m: number) => {
  const ponto = (k: number) => {
    const ang = (k / m) * 2 * Math.PI - Math.PI / 2;
    return `${cx + r * Math.cos(ang)} ${cy + r * Math.sin(ang)}`;
  };
  return `M${cx} ${cy}L${ponto(i)}A${r} ${r} 0 0 1 ${ponto(i + 1)}Z`;
};

/** `t` conta quantas fatias já foram entregues. Cada pizza é cortada em `pessoas` fatias. */
export function cenaRepartir(pizzas: number, pessoas: number, t: number, mostrar: ReadonlySet<string>) {
  const dadas = Math.floor(t + 1e-6);
  let s = cozinha();
  const r = Math.min(76, 340 / pizzas);
  const passo = 700 / pizzas;
  for (let p = 0; p < pizzas; p++) {
    const cx = 150 + passo * (p + 0.5);
    s += `<circle cx="${cx}" cy="130" r="${r + 8}" fill="#e8b36b" stroke="#8a5a22" stroke-width="3"/>`;
    for (let i = 0; i < pessoas; i++) {
      const foi = p * pessoas + i < dadas;
      const ang = ((i + 0.5) / pessoas) * 2 * Math.PI - Math.PI / 2;
      s += `<path d="${fatia(cx, 130, r, i, pessoas)}" fill="${foi ? PESSOAS[i] : '#ffd43b'}" stroke="#a84300" stroke-width="2"/>`;
      if (foi) s += tx(String.fromCharCode(65 + i), cx + r * 0.66 * Math.cos(ang), 137 + r * 0.66 * Math.sin(ang), 'p');
      else s += `<circle cx="${cx + r * 0.6 * Math.cos(ang)}" cy="${130 + r * 0.6 * Math.sin(ang)}" r="${Math.max(3, r / 12)}" fill="#e03131"/>`;
    }
  }
  // Um prato para cada pessoa, com as fatias que já recebeu.
  for (let i = 0; i < pessoas; i++) {
    const col = i % 4;
    const cx = 240 + col * 173;
    const cy = i < 4 ? 316 : 462;
    s += `<circle cx="${cx}" cy="${cy}" r="62" fill="#fff" stroke="#adb5bd" stroke-width="5"/>`;
    const tem = Array.from({ length: pizzas }, (_, p) => p * pessoas + i).filter((k) => k < dadas).length;
    // Fatias juntas: se passar de uma volta, começa outra por cima, menor.
    for (let k = 0; k < tem; k++) s += `<path d="${fatia(cx, cy, k < pessoas ? 52 : 30, k % pessoas, pessoas)}" fill="${PESSOAS[i]}" stroke="#495057" stroke-width="2"/>`;
    s += tx(`Pessoa ${String.fromCharCode(65 + i)}`, cx, cy + 82, 'p halo');
  }
  // A fatia da vez voa da pizza até o prato.
  const voa = t - dadas;
  if (voa > 0.02 && dadas < pizzas * pessoas) {
    const [p, i] = [Math.floor(dadas / pessoas), dadas % pessoas];
    const q = suave(voa);
    const [x0, y0] = [150 + passo * (p + 0.5), 130];
    const [x1, y1] = [240 + (i % 4) * 173, i < 4 ? 316 : 462];
    s += `<path d="${fatia(0, 0, r + (52 - r) * q, i, pessoas)}" transform="translate(${(x0 + (x1 - x0) * q).toFixed(1)} ${(y0 + (y1 - y0) * q - 50 * Math.sin(Math.PI * q)).toFixed(1)})" fill="${PESSOAS[i]}" stroke="#a84300" stroke-width="3"/>`;
  }
  if (mostrar.has('cada')) {
    const [n, d] = simplificar(pizzas, pessoas);
    s += `<rect x="260" y="560" width="480" height="40" rx="12" fill="#fff"/>` + tx(`Cada pessoa: ${pizzas} ÷ ${pessoas} = ${pizzas}/${pessoas}${d !== pessoas ? ` = ${d === 1 ? n : `${n}/${d}`}` : ''} de pizza`, 500, 587);
  }
  return s;
}
