import { suave } from '../../base/animar';
import { tx } from '../mat6/svg';
import { amplitude, DE_ONIBUS, media, num, PONTO, setores, soma, tombo, TOTAL } from './calculos';

const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const placa = (texto: string, x: number, y: number, larg: number, cor = '#14182b') =>
  `<rect x="${x - larg / 2}" y="${y - 28}" width="${larg}" height="42" rx="11" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, x, y, '', cor)}`;
export const NOMES = ['Ana', 'Bia', 'Caio', 'Davi', 'Edu'];

/* ---------- Nivelar ---------- */
export const COL = { x0: 190, passo: 128, chao: 480, u: 36 };
const LIVROS = ['#4dabf7', '#ff922b', '#69db7c', '#da77f2', '#ffd43b'];
/** Livros que mudam de pilha para todas ficarem iguais; null quando a média não é inteira. */
function trocas(v: number[]) {
  const m = media(v);
  if (!Number.isInteger(m)) return null;
  const agora = [...v];
  const lista: Array<{ de: number; ate: number; nivelDe: number; nivelAte: number }> = [];
  for (;;) {
    const de = agora.findIndex((x) => x > m);
    const ate = agora.findIndex((x) => x < m);
    if (de < 0 || ate < 0) return lista;
    agora[de]--;
    lista.push({ de, ate, nivelDe: agora[de], nivelAte: agora[ate] });
    agora[ate]++;
  }
}
/** Durante a repartição, cada livro voa da pilha mais alta para uma mais baixa. */
function repartindo(v: number[], t: number, mostrar: ReadonlySet<string>) {
  const { x0, passo, chao, u } = COL;
  const lista = trocas(v)!;
  const q = t * lista.length;
  const feitas = Math.floor(q);
  const pilhas = v.map((n, i) => Array.from({ length: n }, () => i));
  for (const { de, ate } of lista.slice(0, feitas)) pilhas[ate].push(pilhas[de].pop()!);
  const vez = lista[feitas];
  const livro = (x: number, y: number, dono: number, giro = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)} 46 18)"><rect width="92" height="${u}" rx="4" fill="${LIVROS[dono]}" stroke="#14182b" stroke-width="2.5"/><path d="M12 0v${u}" stroke="#14182b" stroke-width="2" opacity=".5"/></g>`;
  let voa = '';
  if (vez) {
    const f = suave(q - feitas);
    const dono = pilhas[vez.de].pop()!;
    const [xa, ya] = [x0 + vez.de * passo, chao - (vez.nivelDe + 1) * u];
    const [xb, yb] = [x0 + vez.ate * passo, chao - (vez.nivelAte + 1) * u];
    voa = livro(xa + (xb - xa) * f, ya + (yb - ya) * f - 90 * Math.sin(Math.PI * f), dono, 14 * Math.sin(2 * Math.PI * f));
  }
  return pilhas.map((p, i) => p.map((dono, k) => livro(x0 + i * passo, chao - (k + 1) * u, dono)).join('') + (mostrar.has('valores') ? tx(p.length, x0 + i * passo + 46, chao - p.length * u - 22, 'halo') : '') + tx(NOMES[i], x0 + i * passo + 46, chao + 50)).join('') + voa;
}

/** `t` de 0 (cada um com o seu) a 1 (todos com a média). */
export function cenaNivelar(v: number[], t: number, mostrar: ReadonlySet<string>) {
  const { x0, passo, chao, u } = COL;
  const m = media(v);
  let s = fundo('#fff4e6') + `<rect x="150" y="${chao}" width="700" height="20" rx="6" fill="#8a5a22"/>`;
  const emVoo = t > 0 && t < 1 && trocas(v) !== null;
  if (emVoo) s += repartindo(v, t, mostrar);
  else v.forEach((valor, i) => {
    const alto = valor + (m - valor) * t;
    const x = x0 + i * passo;
    for (let k = 0; k < Math.ceil(alto - 1e-9); k++) {
      const h = Math.min(1, alto - k) * u;
      const cor = LIVROS[i];
      // Cada bloco é um livro.
      s += `<rect x="${x}" y="${chao - k * u - h}" width="92" height="${h}" rx="4" fill="${cor}" stroke="#14182b" stroke-width="2.5"/>` + (h > 20 ? `<path d="M${x + 12} ${chao - k * u - h}v${h}" stroke="#14182b" stroke-width="2" opacity=".5"/>` : '');
    }
    s += tx(NOMES[i], x + 46, chao + 50);
    if (mostrar.has('valores')) s += tx(num(alto), x + 46, chao - alto * u - 22, 'halo');
  });
  if (mostrar.has('linha')) s += `<path d="M160 ${chao - m * u}H840" stroke="#c92a2a" stroke-width="5" stroke-dasharray="14 8"/>` + tx(`média ${num(m)}`, 842, chao - m * u - 10, 'p halo', '#c92a2a', 'end');
  s += tx('livros lidos no semestre', 500, 40);
  if (mostrar.has('conta')) s += placa(`(${v.join(' + ')}) ÷ ${v.length} = ${soma(v)} ÷ ${v.length} = ${num(m)}`, 500, 578, 470, '#6b21a8');
  return s;
}

/* ---------- Equilíbrio ---------- */
export const RETA = { x0: 200, u: 60, y: 350 };
export const naReta = (x: number) => RETA.x0 + x * RETA.u;
export function cenaEquilibrio(v: number[], apoio: number, mostrar: ReadonlySet<string>, muda?: { de: number; f: number }) {
  const { y } = RETA;
  const m = media(v);
  const inclina = (t: number) => Math.max(-9, Math.min(9, t * 1.4));
  const parado = inclina(tombo(v, apoio));
  // A tábua passa do ponto e volta, como uma gangorra de verdade.
  const giro = muda ? parado + (inclina(muda.de) - parado) * Math.cos(muda.f * 3 * Math.PI) * (1 - muda.f) ** 2 : parado;
  const px = naReta(apoio);
  let s = fundo('#e7f5ff') + `<path d="M-2000 ${y + 120}H3000V3000H-2000z" fill="#ced4da"/>`;
  s += `<path d="M${px} ${y + 14}L${px - 48} ${y + 120}H${px + 48}z" fill="#7048e8" stroke="#14182b" stroke-width="4"/>`;
  let tabua = `<rect x="${naReta(0) - 20}" y="${y}" width="${10 * RETA.u + 40}" height="16" rx="6" fill="#e8b36b" stroke="#14182b" stroke-width="3"/>`;
  for (let k = 0; k <= 10; k++) tabua += `<path d="M${naReta(k)} ${y + 16}v10" stroke="#14182b" stroke-width="3"/>` + tx(k, naReta(k), y + 48, 'p halo');
  const pilha = new Map<number, number>();
  v.forEach((valor, i) => {
    const andar = pilha.get(valor) ?? 0;
    pilha.set(valor, andar + 1);
    tabua += `<circle cx="${naReta(valor)}" cy="${y - 24 - andar * 46}" r="22" fill="#ff922b" stroke="#14182b" stroke-width="3"/>` + tx(NOMES[i][0], naReta(valor), y - 17 - andar * 46, 'p');
  });
  s += `<g transform="rotate(${giro} ${px} ${y + 14})">${tabua}</g>`;
  s += placa(parado === 0 ? 'Equilibrada!' : parado < 0 ? 'Pende para a esquerda' : 'Pende para a direita', 500, 50, 320, parado === 0 ? '#146c2e' : '#a61e1e');
  s += tx(`apoio em ${num(apoio)}`, px, y + 150, 'halo', '#5f3dc4');
  if (mostrar.has('media')) s += placa(`média: ${soma(v)} ÷ ${v.length} = ${num(m)}`, 330, 556, 320, '#6b21a8');
  if (mostrar.has('amplitude')) {
    const [a, b] = [Math.min(...v), Math.max(...v)];
    s += `<path d="M${naReta(a)} 112H${naReta(b)}M${naReta(a)} 100v24M${naReta(b)} 100v24" stroke="#c92a2a" stroke-width="5"/>` + tx(`amplitude: ${b} − ${a} = ${amplitude(v)}`, (naReta(a) + naReta(b)) / 2, 94, 'halo', '#c92a2a') + '';
  }
  return s;
}

/* ---------- Setores ---------- */
export const ESPORTES = ['Futebol', 'Vôlei', 'Queimada', 'Basquete'];
const CORES = ['#4dabf7', '#ff922b', '#69db7c', '#da77f2'];
const MARCA = ['F', 'V', 'Q', 'B'];
export function cenaSetores(c: number[], mostrar: ReadonlySet<string>) {
  const total = soma(c);
  const partes = setores(c);
  const cx = mostrar.has('barras') ? 330 : 420;
  const cy = 300;
  const R = 170;
  let s = fundo('#f3f0ff') + '<rect x="140" y="24" width="720" height="552" rx="16" fill="#fff" stroke="#7048e8" stroke-width="4"/>';
  s += tx(`Esporte preferido · ${total} estudantes`, 500, 66);
  let de = -90;
  const p = (g: number, r: number) => `${cx + r * Math.cos((g * Math.PI) / 180)} ${cy + r * Math.sin((g * Math.PI) / 180)}`;
  partes.forEach((parte, i) => {
    if (!c[i]) return;
    const ate = de + parte.graus;
    s += parte.graus >= 359.99 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${CORES[i]}" stroke="#14182b" stroke-width="3"/>` : `<path d="M${cx} ${cy}L${p(de, R)}A${R} ${R} 0 ${parte.graus > 180 ? 1 : 0} 1 ${p(ate, R)}z" fill="${CORES[i]}" stroke="#14182b" stroke-width="3"/>`;
    const meio = de + parte.graus / 2;
    const [lx, ly] = p(meio, R * 0.62).split(' ').map(Number);
    const rotulo = mostrar.has('porcento') ? `${num(parte.fracao * 100)}%` : mostrar.has('graus') ? `${num(parte.graus)}°` : MARCA[i];
    if (parte.graus > 18) s += tx(rotulo, lx, ly + 7, 'halo') + (mostrar.has('porcento') && mostrar.has('graus') ? tx(`${num(parte.graus)}°`, lx, ly + 30, 'p halo') : '');
    de = ate;
  });
  if (!total) s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f1f3f5" stroke="#14182b" stroke-width="3"/>` + tx('sem votos', cx, cy);
  if (mostrar.has('barras')) {
    ESPORTES.forEach((_, i) => {
      const x = 550 + i * 72;
      s += `<rect x="${x}" y="${470 - c[i] * 15}" width="48" height="${c[i] * 15}" fill="${CORES[i]}" stroke="#14182b" stroke-width="2.5"/>` + tx(c[i], x + 24, 460 - c[i] * 15, 'p') + tx(MARCA[i], x + 24, 494, 'p');
    });
    s += '<path d="M535 470H840" stroke="#14182b" stroke-width="3"/>';
  }
  ESPORTES.forEach((nome, i) => {
    const x = 158 + i * 172;
    s += `<rect x="${x}" y="524" width="24" height="24" fill="${CORES[i]}" stroke="#14182b" stroke-width="2"/>` + tx(`${MARCA[i]}: ${nome} (${c[i]})`, x + 30, 543, 'p', '#14182b', 'start');
  });
  return s;
}

/* ---------- Amostra ---------- */
const lugar = (i: number) => {
  // As três primeiras fileiras são a fila do ponto de ônibus.
  const x = 186 + (i % 20) * 33;
  const y = 96 + Math.floor(i / 20) * 31 + (i >= PONTO ? 18 : 0);
  return [x, y];
};
export function cenaAmostra(pop: boolean[], escolhidos: number[], t: number, historico: number[], mostrar: ReadonlySet<string>) {
  let s = fundo('#e6fcf5') + '<rect x="160" y="60" width="680" height="372" rx="14" fill="#fff" stroke="#087f5b" stroke-width="4"/>';
  s += '<rect x="168" y="78" width="664" height="96" rx="10" fill="#fff3bf"/>' + tx('ponto de ônibus', 826, 74, 'p', '#8a6500', 'end') + tx(`${TOTAL} estudantes da escola`, 174, 46, 'p', '#14182b', 'start');
  const ate = Math.round(escolhidos.length * t);
  const vistos = new Set(escolhidos.slice(0, ate));
  for (let i = 0; i < TOTAL; i++) {
    const [x, y] = lugar(i);
    const sorteado = vistos.has(i);
    // Só se descobre a resposta de quem foi entrevistado (ou de todos, no censo).
    const revela = sorteado || mostrar.has('censo');
    // Cada estudante: quem vai de ônibus tem a cabeça quadrada, além da cor.
    const cor = !revela ? '#adb5bd' : pop[i] ? '#e8590c' : '#1c7ed6';
    s += `<path d="M${x - 9} ${y + 11}q0-11 9-11t9 11z" fill="${cor}"/>` + (revela && pop[i] ? `<rect x="${x - 5.5}" y="${y - 11}" width="11" height="11" rx="2" fill="${cor}"/>` : `<circle cx="${x}" cy="${y - 5.5}" r="5.5" fill="${cor}"/>`);
    if (sorteado) s += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#14182b" stroke-width="2.5"/>`;
  }
  const sim = [...vistos].filter((i) => pop[i]).length;
  s += `<rect x="180" y="444" width="16" height="16" rx="3" fill="#e8590c"/>` + tx('ônibus', 204, 458, 'p', '#14182b', 'start') + '<circle cx="300" cy="452" r="9" fill="#1c7ed6"/>' + tx('outro transporte', 316, 458, 'p', '#14182b', 'start');
  if (ate) s += tx(`amostra: ${sim} de ${ate} = ${num((sim / ate) * 100)}%`, 830, 458, '', '#14182b', 'end');
  if (mostrar.has('censo')) s += placa(`censo: ${DE_ONIBUS} de ${TOTAL} = ${num((DE_ONIBUS / TOTAL) * 100)}%`, 500, 494, 340, '#087f5b');
  // Resultados das últimas amostras numa reta de 0 a 100%.
  const X = (p: number) => 200 + p * 6;
  s += `<path d="M200 560H800" stroke="#14182b" stroke-width="3"/>`;
  for (let p = 0; p <= 100; p += 20) s += `<path d="M${X(p)} 554v12" stroke="#14182b" stroke-width="3"/>` + tx(`${p}%`, X(p), 588, 'p');
  if (mostrar.has('censo')) s += `<path d="M${X(40)} 512V566" stroke="#087f5b" stroke-width="4" stroke-dasharray="7 5"/>`;
  const pilha = new Map<number, number>();
  for (const h of historico) {
    const k = Math.round(h / 3);
    const n = pilha.get(k) ?? 0;
    pilha.set(k, n + 1);
    s += `<circle cx="${X(h)}" cy="${548 - n * 10}" r="7" fill="#7048e8" stroke="#fff" stroke-width="2"/>`;
  }
  s += tx('resultados das amostras', 200, 524, 'p', '#5f3dc4', 'start');
  return s;
}
