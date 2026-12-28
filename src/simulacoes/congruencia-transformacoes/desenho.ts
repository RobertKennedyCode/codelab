import { cartao, fundo, num, tx } from '../mat8/ui';
import { angulo, girarEm, lado, type P } from './calculos';

export const U = 40;
export const tela = ([x, y]: P): P => [500 + x * U, 300 - y * U];
const pontos = (f: P[]) => f.map((p) => tela(p).join(',')).join(' ');

function malha(eixos: boolean) {
  let s = fundo('#f8f9ff');
  for (let x = -9; x <= 9; x++) s += `<path d="M${500 + x * U} -100V700" stroke="#dbe4ff" stroke-width="1"/>`;
  for (let y = -7; y <= 7; y++) s += `<path d="M-100 ${300 - y * U}H1100" stroke="#dbe4ff" stroke-width="1"/>`;
  if (eixos) s += `<path d="M-100 300H1100M500 -100V700" stroke="#495057" stroke-width="3"/>` + tx('x', 840, 290, 'p') + tx('y', 515, 40, 'p') + tx('O', 486, 322, 'p halo');
  return s;
}

export function cenaTransformar(original: P[], imagem: P[], alvo: P[] | null, mostrar: ReadonlySet<string>) {
  let s = malha(true);
  if (alvo) s += `<polygon points="${pontos(alvo)}" fill="#b2f2bb" fill-opacity=".6" stroke="#2b8a3e" stroke-width="4" stroke-dasharray="10 6"/>`;
  s += `<polygon points="${pontos(original)}" fill="none" stroke="#868e96" stroke-width="3" stroke-dasharray="4 4"/>`;
  s += `<polygon points="${pontos(imagem)}" fill="#748ffc" fill-opacity=".85" stroke="#364fc7" stroke-width="4"/>`;
  const marca = tela(imagem[0]);
  s += `<circle cx="${marca[0]}" cy="${marca[1]}" r="6" fill="#ffd43b" stroke="#14182b" stroke-width="2"/>`;
  if (mostrar.has('coordenadas'))
    imagem.forEach((p) => {
      const [x, y] = tela(p);
      s += tx(`(${p[0]}; ${p[1]})`, x, y - 8, 'pp halo');
    });
  if (mostrar.has('medidas')) s += cartao(170, 16, 660, 44) + tx('lados da imagem: ' + imagem.map((p, i) => num(lado(p, imagem[(i + 1) % imagem.length]), 1)).join(' · '), 500, 45, 'p');
  return s;
}

export type Quad = 'paralelogramo' | 'retangulo' | 'losango';

export const PROVA: string[] = [
  'Hipótese: AB ∥ CD e AD ∥ BC. Trace a diagonal AC.',
  'BÂC = DĈA (alternos internos, AB ∥ CD).',
  'BĈA = DÂC (alternos internos, AD ∥ BC).',
  'AC é lado comum: pelo caso ALA, △ABC ≡ △CDA.',
  'Logo AB = CD, BC = DA e os ângulos B e D são iguais.',
];
export const EXTRA: Record<Quad, string> = {
  paralelogramo: 'Com os triângulos da outra diagonal: as diagonais se cortam ao meio.',
  retangulo: 'No retângulo, △ABC ≡ △BAD (LAL): as diagonais têm a mesma medida.',
  losango: 'No losango, os quatro triângulos são congruentes (LLL): diagonais perpendiculares.',
};

export function cenaCongruencia(v: [P, P, P, P], tipo: Quad, giro: number, passo: number, mostrar: ReadonlySet<string>) {
  const [a, b, c, d] = v;
  const m: P = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  let s = malha(false);
  s += `<polygon points="${pontos(v)}" fill="#fff" stroke="#14182b" stroke-width="4"/>`;
  s += `<polygon points="${pontos([a, c, d])}" fill="#ffd8a8"/>`;
  s += `<polygon points="${pontos([a, b, c].map((p) => girarEm(p, m, giro)))}" fill="#74c0fc" fill-opacity=".75" stroke="#1864ab" stroke-width="4"/>`;
  s += `<path d="M${tela(a).join(' ')}L${tela(c).join(' ')}" stroke="#14182b" stroke-width="3" stroke-dasharray="8 5"/>`;
  if (passo >= 4) s += `<path d="M${tela(b).join(' ')}L${tela(d).join(' ')}" stroke="#c2255c" stroke-width="3" stroke-dasharray="3 5"/>`;
  const [mx, my] = tela(m);
  s += `<circle cx="${mx}" cy="${my}" r="6" fill="#c2255c"/>` + tx('M', mx + 14, my + 20, 'p halo');
  ['A', 'B', 'C', 'D'].forEach((nome, i) => {
    const [x, y] = tela(v[i]);
    s += tx(nome, x + (i === 0 || i === 3 ? -18 : 18), y + (i < 2 ? 26 : -10), 'halo');
  });
  if (mostrar.has('medidas')) {
    v.forEach((p, i) => {
      const q = v[(i + 1) % 4];
      const [x, y] = tela([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      s += tx(num(lado(p, q), 2), x, y + 6, 'p halo', '#1864ab');
    });
    s += tx(`B = ${num(angulo(a, b, c), 0)}°   D = ${num(angulo(c, d, a), 0)}°`, 500, 585, 'p halo', '#5f3dc4') + tx(`AC = ${num(lado(a, c), 2)}   BD = ${num(lado(b, d), 2)}`, 500, 562, 'p halo', '#c2255c');
  }
  s += cartao(165, 8, 670, 56, '#5f3dc4') + tx(passo < PROVA.length ? PROVA[passo] : EXTRA[tipo], 500, 42, 'p');
  return s;
}
