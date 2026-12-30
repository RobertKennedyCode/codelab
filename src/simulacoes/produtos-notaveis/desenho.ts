/** Cenas com áreas: quadrado da soma, recorte da diferença, peças de álgebra e produto nulo. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { avaliar, fatorLinear, trinomio } from './calculos';

/** Quadrado de lado a + b, no maior tamanho que cabe acima do cartão. */
export const quadro = (a: number, b: number) => {
  const u = Math.min(62, 408 / (a + b));
  return { x: 500 - ((a + b) * u) / 2, y: 76 + (408 - (a + b) * u) / 2, u };
};
const papel = `${fundo('#f3f0ff')}<path d="${Array.from({ length: 24 }, (_, i) => `M150 ${20 + i * 24}H850`).join('')}" stroke="#e5dbff" stroke-width="1.5"/>`;
const bloco = (x: number, y: number, w: number, h: number, cor: string, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}" stroke="#14182b" stroke-width="3" ${extra}/>`;
const quadriculado = (x: number, y: number, w: number, h: number, u: number) =>
  `<path d="${Array.from({ length: Math.floor(w / u - 0.01) }, (_, i) => `M${x + (i + 1) * u} ${y}v${h}`).join('')}${Array.from({ length: Math.floor(h / u - 0.01) }, (_, i) => `M${x} ${y + (i + 1) * u}h${w}`).join('')}" stroke="#14182b" stroke-opacity=".18" fill="none"/>`;

export function cenaSoma(a: number, b: number, mostrar: ReadonlySet<string>) {
  const { x, y, u } = quadro(a, b);
  const [A, B] = [a * u, b * u];
  let s = papel + bloco(x, y, A, A, '#74c0fc') + bloco(x + A, y, B, A, '#ffd43b') + bloco(x, y + A, A, B, '#ffd43b') + bloco(x + A, y + A, B, B, '#8ce99a');
  s += quadriculado(x, y, A + B, A + B, u);
  if (mostrar.has('medidas')) s += tx(`a = ${a}`, x + A / 2, y - 16, '', '#1864ab') + tx(`b = ${b}`, x + A + B / 2, y - 16, '', '#2b8a3e') + tx(a, x - 22, y + A / 2 + 7, '', '#1864ab') + tx(b, x - 22, y + A + B / 2 + 7, '', '#2b8a3e');
  if (mostrar.has('areas')) {
    s += tx(`a² = ${a * a}`, x + A / 2, y + A / 2 + 7, 'halo') + tx(`ab = ${a * b}`, x + A + B / 2, y + A / 2 + 7, 'p halo') + tx(`ab = ${a * b}`, x + A / 2, y + A + B / 2 + 7, 'p halo') + tx(`b² = ${b * b}`, x + A + B / 2, y + A + B / 2 + 7, 'p halo');
  }
  s += cartao(180, 534, 640, 52, '#5f3dc4') + tx(mostrar.has('formula') ? `(${a} + ${b})² = ${a * a} + 2·${a * b} + ${b * b} = ${(a + b) ** 2}` : `(${a} + ${b})² = ?`, 500, 568, '', '#5f3dc4');
  return s;
}

/** `t` de 0 a 1: corta a tira de baixo e a encosta ao lado, formando um retângulo. */
export function cenaDiferenca(a: number, b: number, t: number, mostrar: ReadonlySet<string>) {
  const u = Math.min(56, 370 / a, 600 / (a + b));
  const [A, B] = [a * u, b * u];
  const x = 500 - ((a + b) * u) / 2;
  const y = 80 + (370 - A) / 2;
  const d = A - B;
  let s = papel + bloco(x + d, y + d, B, B, 'none', 'stroke-dasharray="7 7" opacity=".6"');
  s += bloco(x, y, A, d, '#74c0fc') + quadriculado(x, y, A, d, u);
  // A tira (lado b × altura a−b invertidos) gira 90° e vai para a direita do retângulo de cima.
  const k = Math.min(1, t);
  const de = { cx: x + d / 2, cy: y + d + B / 2 };
  const para = { cx: x + A + B / 2, cy: y + d / 2 };
  const cx = de.cx + (para.cx - de.cx) * k;
  const cy = de.cy + (para.cy - de.cy) * k;
  s += `<g transform="translate(${cx} ${cy}) rotate(${90 * k})">${bloco(-d / 2, -B / 2, d, B, '#ffa94d')}${quadriculado(-d / 2, -B / 2, d, B, u)}</g>`;
  if (mostrar.has('medidas')) {
    s += tx(`a = ${a}`, x + A / 2, y - 16, '', '#1864ab');
    s += t >= 1 ? tx(`b = ${b}`, x + A + B / 2, y - 16, '', '#a84300') + tx(`a − b = ${a - b}`, x - 12, y + d / 2 + 7, 'p', '#14182b', 'end') : tx(`b = ${b}`, x + d + B / 2, y + d + B / 2 + 7, 'p', '#495057') + tx(a, x - 22, y + A / 2 + 7);
  }
  if (mostrar.has('areas')) s += tx(t >= 1 ? `área: ${a + b} × ${a - b} = ${(a + b) * (a - b)}` : `área: ${a * a} − ${b * b} = ${a * a - b * b}`, 500, 514, '', '#14182b');
  s += cartao(180, 534, 640, 52, '#5f3dc4') + tx(mostrar.has('formula') ? `a² − b² = (a + b)(a − b)` : `${a}² − ${b}² = ?`, 500, 568, '', '#5f3dc4');
  return s;
}

const L = 150;
const U = 30;
/** Peças: um quadrado x², tiras x e quadradinhos 1, formando (x + m)(x + n). */
export function cenaPecas(m: number, n: number, alvo: { b: number; c: number }, mostrar: ReadonlySet<string>) {
  const w = L + m * U;
  const h = L + n * U;
  const x = 500 - w / 2;
  const y = 118 + (330 - h) / 2;
  let s = papel + cartao(250, 24, 500, 56, '#c92a2a') + tx(`Monte: ${trinomio(alvo.b, alvo.c)}`, 500, 61, 'g', '#a61e1e');
  // As peças crescem até ocupar bem o papel.
  const f = Math.min(1.7, 330 / h, 600 / w);
  s += `<g transform="translate(500 288) scale(${f}) translate(-500 -283)">`;
  s += bloco(x, y, L, L, '#74c0fc') + tx('x²', x + L / 2, y + L / 2 + 8, 'g');
  for (let i = 0; i < m; i++) s += bloco(x + L + i * U, y, U, L, '#8ce99a') + tx('x', x + L + i * U + U / 2, y + L / 2 + 6, 'p');
  for (let j = 0; j < n; j++) s += bloco(x, y + L + j * U, L, U, '#8ce99a') + tx('x', x + L / 2, y + L + j * U + 22, 'p');
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) s += bloco(x + L + i * U, y + L + j * U, U, U, '#ffd43b');
  if (mostrar.has('lados')) s += tx(`x + ${m}`, 500, y - 12, '', '#5f3dc4') + tx(`x + ${n}`, x - 14, y + h / 2 + 7, '', '#5f3dc4', 'end');
  s += '</g>';
  if (mostrar.has('contagem')) s += tx(`Peças: 1 de x², ${m + n} de x, ${m * n} de 1`, 500, 510, '', '#14182b');
  const igual = m + n === alvo.b && m * n === alvo.c;
  s += cartao(180, 534, 640, 52, '#5f3dc4') + tx(mostrar.has('formula') ? `(x + ${m})(x + ${n}) = ${trinomio(m + n, m * n)}${igual ? '  ✔' : ''}` : 'Que lados formam o retângulo pedido?', 500, 568, '', '#5f3dc4');
  return s;
}

/** Balança do produto nulo: os dois fatores calculados para o x escolhido, e a parábola opcional. */
export function cenaEquacao(p: number, q: number, b: number, c: number, x: number, r: number, t: number, mostrar: ReadonlySet<string>) {
  let s = papel + cartao(250, 24, 500, 56, '#c92a2a') + tx(`${trinomio(b, c)} = 0`, 500, 61, 'g', '#a61e1e');
  const fator = (cx: number, raiz: number, cor: string) => cartao(cx - 110, 100, 220, 96, cor) + tx(fatorLinear(raiz), cx, 138, 'g', cor) + tx(`vale ${num(x - raiz)}`, cx, 178, '', '#14182b');
  s += fator(330, r, '#1864ab') + tx('×', 500, 160, 'gg') + fator(670, t, '#2b8a3e');
  s += tx(`Seus fatores em x = ${num(x)}: ${num((x - r) * (x - t))}`, 500, 228, '', '#5f3dc4');
  s += tx(`Equação em x = ${num(x)}: ${num(avaliar(b, c, x))}`, 500, 258, '', '#a61e1e');
  const X = (v: number) => 500 + v * 42;
  const Y = (v: number) => 430 - v * 4;
  s += `<path d="M${X(-7)} ${Y(0)}H${X(7)}" stroke="#14182b" stroke-width="4"/>`;
  for (let v = -6; v <= 6; v++) s += `<path d="M${X(v)} ${Y(0) - 8}v16" stroke="#14182b" stroke-width="2"/>` + tx(num(v), X(v), Y(0) + 36, 'p');
  if (mostrar.has('grafico')) {
    let d = '';
    let dentro = false;
    for (let v = -7; v <= 7; v += 0.1) {
      const y = avaliar(b, c, v);
      if (y > 35 || y < -30) { dentro = false; continue; }
      d += `${dentro ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(y).toFixed(1)}`;
      dentro = true;
    }
    s += `<path d="${d}" fill="none" stroke="#e8590c" stroke-width="5"/>`;
  }
  s += `<circle cx="${X(x)}" cy="${Y(0)}" r="11" fill="#5f3dc4" stroke="#fff" stroke-width="3"/>`;
  if (mostrar.has('raizes')) for (const v of [p, q]) s += `<circle cx="${X(v)}" cy="${Y(0)}" r="17" fill="none" stroke="#c92a2a" stroke-width="5"/>`;
  s += tx('Um produto só é zero se um dos fatores for zero.', 500, 575, 'p', '#495057');
  return s;
}
export const EIXO = { x: (v: number) => 500 + v * 42, y: 430 };
