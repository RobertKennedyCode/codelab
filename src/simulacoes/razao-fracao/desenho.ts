/** Cenas: jarras de suco em camadas de copos e pizzas repartidas. */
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
export function jarra(x: number, suco: number, agua: number, m: number, nome = '') {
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
  if (m > 0 && total) s += `<rect x="${x - 70}" y="${BASE - altura}" width="140" height="${altura}" fill="${mistura(suco / total)}" opacity="${m}"/>`;
  s += `<path d="M${x - 76} 60v420a14 14 0 0 0 14 14h124a14 14 0 0 0 14-14V60" fill="none" stroke="#495057" stroke-width="7"/><path d="M${x + 76} 150q56 6 50 80t-50 90" fill="none" stroke="#495057" stroke-width="14"/><path d="M${x - 58} 76v360" stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round"/>`;
  if (nome) s += `<rect x="${x - 60}" y="508" width="120" height="34" rx="10" fill="#fff"/>` + tx(nome, x, 532);
  return s;
}

const igual = (n: number, d: number) => `${aproximado(n, d) ? '≈ ' : ''}${decimal(n, d)}`;

export function cenaSuco(suco: number, agua: number, m: number, mostrar: ReadonlySet<string>) {
  let s = cozinha() + jarra(360, suco, agua, m);
  const [n, d] = doTodo(suco, agua);
  s += `<rect x="520" y="24" width="336" height="470" rx="18" fill="#fff" opacity=".95"/>`;
  s += tx('Receita', 688, 60, '', '#14182b') + tx(`${suco} de concentrado`, 688, 96, 'p', '#a84300') + tx(`${agua} de água`, 688, 124, 'p', '#1864ab');
  if (mostrar.has('razao')) {
    const [a, b] = simplificar(suco, agua);
    s += tx('Razão suco : água', 688, 172, 'p') + tx(`${suco} : ${agua}${a !== suco ? ` = ${a} : ${b}` : ''}`, 688, 210, 'g', '#5f3dc4');
  }
  if (mostrar.has('fracao')) s += tx('Fração da jarra que é suco', 688, 262, 'p') + fracaoSvg(suco, suco + agua, 648, 312, 'g', '#a84300') + (d !== suco + agua ? tx('=', 692, 322, 'g') + fracaoSvg(n, d, 736, 312, 'g', '#a84300') : '');
  if (mostrar.has('decimal')) s += tx('Em decimal e porcentagem', 688, 390, 'p') + tx(`${igual(n, d)} → ${decimal(100 * n, d)}%`, 688, 428, '', '#1864ab');
  return s;
}

export function cenaComparar(s1: number, a1: number, s2: number, a2: number, m: number, mostrar: ReadonlySet<string>) {
  let s = cozinha() + jarra(270, s1, a1, m, 'Jarra A') + jarra(680, s2, a2, m, 'Jarra B');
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
  if (mostrar.has('cada')) {
    const [n, d] = simplificar(pizzas, pessoas);
    s += `<rect x="260" y="560" width="480" height="40" rx="12" fill="#fff"/>` + tx(`Cada pessoa: ${pizzas} ÷ ${pessoas} = ${pizzas}/${pessoas}${d !== pessoas ? ` = ${d === 1 ? n : `${n}/${d}`}` : ''} de pizza`, 500, 587);
  }
  return s;
}
