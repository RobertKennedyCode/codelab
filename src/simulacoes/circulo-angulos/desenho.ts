/** Cenas: circunferência num quadro de desenho e duas ruas paralelas com uma transversal. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { arcoOposto, CENTRO, inscrito, medidaNasParalelas, naCircunferencia, PARES, RAIO, volta, type Par } from './calculos';

const quadro = `${fundo('#14532d')}<path d="${Array.from({ length: 25 }, (_, i) => `M${20 + i * 40} -500V1100`).join('')}${Array.from({ length: 16 }, (_, i) => `M-500 ${20 + i * 40}H1500`).join('')}" stroke="#1f6b3d" stroke-width="1.5"/>`;

const ponto = (p: { x: number; y: number }) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
/** Setor marcando um ângulo: de `de` girando `quanto` graus no sentido anti-horário. */
export function setor(x: number, y: number, r: number, de: number, quanto: number, cor: string, opacidade = 0.75) {
  const p = (a: number) => `${x + r * Math.cos((a * Math.PI) / 180)} ${y - r * Math.sin((a * Math.PI) / 180)}`;
  return `<path d="M${x} ${y}L${p(de)}A${r} ${r} 0 ${quanto > 180 ? 1 : 0} 0 ${p(de + quanto)}z" fill="${cor}" fill-opacity="${opacidade}" stroke="${cor}" stroke-width="2"/>`;
}

/** Direção, em graus, de um ponto visto de outro. */
const direcao = (de: { x: number; y: number }, ate: { x: number; y: number }) => volta((Math.atan2(de.y - ate.y, ate.x - de.x) * 180) / Math.PI);
/** Começo e abertura do ângulo menor que 180° entre duas direções. */
const abertura = (u: number, v: number): [number, number] => (volta(v - u) <= 180 ? [u, volta(v - u)] : [v, volta(u - v)]);

export function cenaCirculo(a: number, b: number, p: number, mostrar: ReadonlySet<string>, rastro: number[] = []) {
  const [A, B, P] = [a, b, p].map((v) => naCircunferencia(v));
  const O = CENTRO;
  const arco = arcoOposto(a, b, p);
  // O arco oposto começa em A ou em B, o que o percorre sem passar por P.
  const inicio = volta(p - a) < volta(b - a) ? b : a;
  let s = quadro + `<circle cx="${O.x}" cy="${O.y}" r="${RAIO}" fill="#f8f9fa" fill-opacity=".08" stroke="#f8f9fa" stroke-width="4"/>`;
  const [de, ate] = [naCircunferencia(inicio), naCircunferencia(inicio + arco)];
  s += `<path d="M${ponto(de)}A${RAIO} ${RAIO} 0 ${arco > 180 ? 1 : 0} 0 ${ponto(ate)}" fill="none" stroke="#ffd43b" stroke-width="10" stroke-linecap="round"/>`;
  for (const q of rastro) {
    const Q = naCircunferencia(q);
    s += `<path d="M${ponto(A)}L${ponto(Q)}L${ponto(B)}" fill="none" stroke="#a5d8ff" stroke-width="2" opacity=".55"/>`;
  }
  if (mostrar.has('central')) s += setor(O.x, O.y, 46, inicio, arco, '#ff922b') + `<path d="M${ponto(A)}L${ponto(O)}L${ponto(B)}" fill="none" stroke="#ff922b" stroke-width="4"/>`;
  s += setor(P.x, P.y, 52, ...abertura(direcao(P, A), direcao(P, B)), '#4dabf7');
  s += `<path d="M${ponto(A)}L${ponto(P)}L${ponto(B)}" fill="none" stroke="#4dabf7" stroke-width="4"/>`;
  s += `<circle cx="${O.x}" cy="${O.y}" r="7" fill="#fff"/>` + tx('O', O.x + 16, O.y + 28, '', '#fff');
  for (const [nome, v] of [['A', a], ['B', b], ['P', p]] as const) {
    const q = naCircunferencia(v, RAIO + 34);
    s += tx(nome, q.x, q.y + 8, 'g', '#fff');
  }
  if (mostrar.has('inscrito')) s += cartao(150, 24, 170, 70, '#1864ab') + tx('inscrito APB', 235, 50, 'p', '#1864ab') + tx(`${num(inscrito(a, b, p), 1)}°`, 235, 82, '', '#1864ab');
  if (mostrar.has('central')) s += cartao(680, 24, 170, 70, '#a84300') + tx('central AOB', 765, 50, 'p', '#a84300') + tx(`${arco}°`, 765, 82, '', '#a84300');
  if (mostrar.has('arco')) s += cartao(150, 506, 170, 70, '#8a6d00') + tx('arco AB', 235, 532, 'p', '#6b5200') + tx(`${arco}°`, 235, 564, '', '#6b5200');
  return s;
}

export const Y_CIMA = 200;
export const Y_BAIXO = 400;
/** Onde a transversal, que passa pelo meio do desenho, cruza a altura y. */
export const xNaTransversal = (t: number, y: number) => 500 + (300 - y) / Math.tan((t * Math.PI) / 180);

export function cenaParalelas(t: number, par: Par, andamento: number, mostrar: ReadonlySet<string>) {
  const cima = { x: xNaTransversal(t, Y_CIMA), y: Y_CIMA };
  const baixo = { x: xNaTransversal(t, Y_BAIXO), y: Y_BAIXO };
  const onde = (n: number) => (n <= 4 ? cima : baixo);
  const inicio = (n: number) => [0, t, 180, 180 + t][(n - 1) % 4];
  const { angulos: [i, j], nome, relacao } = PARES[par];
  let s = quadro;
  for (const y of [Y_CIMA, Y_BAIXO]) s += `<path d="M-2000 ${y}H3000" stroke="#f8f9fa" stroke-width="6"/><path d="M790 ${y - 11}l22 11-22 11" fill="none" stroke="#f8f9fa" stroke-width="4"/>`;
  s += tx('r', 165, Y_CIMA - 14, 'g', '#fff') + tx('s', 165, Y_BAIXO - 14, 'g', '#fff');
  s += `<path d="M${xNaTransversal(t, 70)} 70L${xNaTransversal(t, 530)} 530" stroke="#ffd43b" stroke-width="6" stroke-linecap="round"/>`;
  s += setor(onde(i).x, onde(i).y, 46, inicio(i), medidaNasParalelas(i, t), '#4dabf7') + setor(onde(j).x, onde(j).y, 46, inicio(j), medidaNasParalelas(j, t), '#ff922b');
  // Demonstração: uma cópia do ângulo desliza pela transversal (ou gira meia volta) até o outro.
  if (andamento > 0) {
    const k = andamento;
    if (par === 'correspondentes') s += setor(cima.x + (baixo.x - cima.x) * k, cima.y + (baixo.y - cima.y) * k, 62, inicio(1), t, '#fff', 0.35);
    else if (par === 'alternos') s += setor(cima.x + (baixo.x - cima.x) * k, cima.y + (baixo.y - cima.y) * k, 62, inicio(3) + 180 * k, t, '#fff', 0.35);
    else if (par === 'opostos') s += setor(cima.x, cima.y, 62, inicio(1) + 180 * k, t, '#fff', 0.35);
    else s += setor(cima.x + (baixo.x - cima.x) * k, cima.y + (baixo.y - cima.y) * k, 62, inicio(4), 180 - t, '#fff', 0.35);
  }
  for (let n = 1; n <= 8; n++) {
    const meio = ((inicio(n) + medidaNasParalelas(n, t) / 2) * Math.PI) / 180;
    const c = onde(n);
    const x = c.x + 84 * Math.cos(meio);
    const y = c.y - 66 * Math.sin(meio) + 7;
    const texto = mostrar.has('medidas') ? `${medidaNasParalelas(n, t)}°` : String(n);
    s += tx(texto, x, y, n === i || n === j ? '' : 'p', n === i ? '#a5d8ff' : n === j ? '#ffc078' : '#fff');
  }
  s += cartao(230, 540, 540, 48, '#f8f9fa') + tx(mostrar.has('relacao') ? `${nome}: ${relacao === 'iguais' ? 'iguais' : 'somam 180°'}` : `${nome}: ângulos ${i} e ${j}`, 500, 572);
  return s;
}
