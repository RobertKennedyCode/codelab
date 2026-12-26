/** Desenhos originais: copo, lupa e aparelhos de separação. */
import { svg } from '../base/dom';
import { homogenea, MATERIAIS, type Material, type Metodo } from './calculos';

/** Posições "espalhadas", sempre iguais a cada desenho. */
const espalhar = (i: number) => [(i * 0.618034) % 1, (i * 0.754877) % 1] as const;

function graos(material: Material, quantos: number, x: number, y: number, l: number, a: number, semente = 0, classe = '') {
  return Array.from({ length: quantos }, (_, i) => {
    const [u, v] = espalhar(i + 1 + semente);
    const atributos = { fill: MATERIAIS[material].cor, stroke: '#3f3a33', 'stroke-width': 0.5, class: classe };
    const [px, py] = [x + u * l, y + v * a];
    return material === 'ferro'
      ? svg('rect', { x: px, y: py, width: 7, height: 2.5, transform: `rotate(${i * 53} ${px} ${py})`, ...atributos })
      : svg('circle', { cx: px, cy: py, r: material === 'areia' ? 3.2 : 2.6, ...atributos });
  });
}

const vidro = () => svg('path', { d: 'M30 30 L40 225 Q42 232 50 232 L150 232 Q158 232 160 225 L170 30', class: 'vidro' });
const liquido = (cor: string, y: number, altura: number) => svg('rect', { x: 39, y, width: 122, height: altura, fill: cor, class: 'liquido' });

/** O copo antes (materiais separados em cima) ou depois de misturar. */
export function copo(a: Material, b: Material, misturado: boolean): SVGSVGElement {
  const conteudo: SVGElement[] = [];
  const [x, y] = [MATERIAIS[a], MATERIAIS[b]];
  const liq = [a, b].filter((m) => MATERIAIS[m].liquido);
  const sol = [a, b].filter((m) => !MATERIAIS[m].liquido);

  if (!misturado) {
    // Dois potinhos, um de cada material, sobre o copo vazio.
    [a, b].forEach((m, i) => {
      const esquerda = 30 + i * 80;
      conteudo.push(svg('rect', { x: esquerda, y: 40, width: 60, height: 50, rx: 8, class: 'pote' }));
      if (MATERIAIS[m].liquido) conteudo.push(svg('rect', { x: esquerda + 3, y: 55, width: 54, height: 32, rx: 5, fill: MATERIAIS[m].cor }));
      else conteudo.push(...graos(m, 40, esquerda + 6, 58, 46, 26, i * 17));
    });
  } else if (homogenea(a, b)) {
    conteudo.push(liquido(MATERIAIS.agua.cor, 110, 120), ...graos(sol[0], 30, 45, 120, 108, 100, 0, 'dissolvendo'));
  } else if (liq.length === 2) {
    conteudo.push(liquido(MATERIAIS.oleo.cor, 110, 40), liquido(MATERIAIS.agua.cor, 150, 80));
  } else if (liq.length === 1) {
    conteudo.push(liquido(MATERIAIS[liq[0]].cor, 110, 120), ...graos(sol[0], 110, 45, 196, 106, 30, 0, 'caindo'));
  } else {
    conteudo.push(...graos(a, 110, 45, 170, 106, 56, 0, 'caindo'), ...graos(b, 110, 45, 170, 106, 56, 57, 'caindo'));
  }

  const colher = svg('path', { d: 'M128 10 L96 190 q -6 18 8 16 q 10 -2 4 -18 Z', class: 'colher' });
  return svg(
    'svg',
    { viewBox: '0 0 200 240', class: 'copo', role: 'img', 'aria-label': misturado ? `Copo com ${x.nome} e ${y.nome} misturados` : `${x.nome} e ${y.nome} antes de misturar` },
    ...conteudo,
    ...(misturado ? [colher] : []),
    vidro(),
  ) as SVGSVGElement;
}

/** "Lupa": modelo das partículas. Não está em escala. */
export function lupa(a: Material, b: Material): SVGSVGElement {
  const uma = homogenea(a, b);
  const particulas = Array.from({ length: 56 }, (_, i) => {
    const col = i % 8;
    const lin = Math.floor(i / 8);
    // Homogênea: os dois ficam intercalados. Heterogênea: cada um de um lado.
    const deA = uma ? (col * 3 + lin * 5) % 7 < 2 : lin >= 4;
    return svg('circle', { cx: 22 + col * 17 + (lin % 2) * 5, cy: 24 + lin * 17, r: 7, fill: MATERIAIS[deA ? (uma && a === 'agua' ? b : a) : uma ? 'agua' : b].cor, stroke: '#14182b', 'stroke-width': 1 });
  });
  return svg(
    'svg',
    { viewBox: '0 0 160 150', class: 'lupa', role: 'img', 'aria-label': uma ? 'Modelo ampliado: partículas intercaladas por igual' : 'Modelo ampliado: cada material ocupa uma região' },
    svg('rect', { x: 4, y: 4, width: 152, height: 142, rx: 70, fill: '#eef2ff', stroke: '#2b3fb8', 'stroke-width': 5 }),
    ...particulas,
  ) as SVGSVGElement;
}

/** Aparelho de cada método, parado ou funcionando. */
export function aparelho(metodo: Metodo, materiais: [Material, Material], funcionando: boolean): SVGSVGElement {
  const [a, b] = materiais;
  const partes: SVGElement[] = [];
  const recipiente = (y: number, altura: number) => svg('path', { d: `M50 ${y} v${altura} q0 8 8 8 h84 q8 0 8 -8 v-${altura}`, class: 'vidro' });
  const solido = [a, b].find((m) => !MATERIAIS[m].liquido) ?? a;

  if (metodo === 'filtracao' || metodo === 'dissolucao') {
    partes.push(svg('path', { d: 'M40 40 L160 40 L108 120 L108 140 L92 140 L92 120 Z', class: 'filtro' }));
    partes.push(...graos(metodo === 'filtracao' ? solido : 'areia', 50, 70, 48, 58, 34));
    if (funcionando) {
      for (let i = 0; i < 5; i++) partes.push(svg('circle', { cx: 100, cy: 145, r: 4, fill: MATERIAIS.agua.cor, class: 'gota', style: `animation-delay:${i * 0.25}s` }));
      partes.push(svg('rect', { x: 53, y: 205, width: 94, height: 30, fill: MATERIAIS.agua.cor, class: 'enchendo' }));
    }
    partes.push(recipiente(170, 65));
  } else if (metodo === 'decantacao') {
    partes.push(svg('rect', { x: 62, y: 40, width: 76, height: 45, fill: MATERIAIS[b === 'oleo' ? 'oleo' : 'agua'].cor }));
    partes.push(svg('rect', { x: 62, y: 85, width: 76, height: 55, fill: MATERIAIS.agua.cor, class: funcionando ? 'escoando' : '' }));
    if (b === 'areia' || a === 'areia') partes.push(...graos('areia', 40, 66, 120, 66, 16));
    partes.push(svg('path', { d: 'M62 25 v115 l30 25 v20 h16 v-20 l30 -25 v-115', class: 'vidro' }));
    if (funcionando) partes.push(svg('rect', { x: 53, y: 205, width: 94, height: 30, fill: MATERIAIS.agua.cor, class: 'enchendo' }));
    partes.push(recipiente(190, 45));
  } else if (metodo === 'ima') {
    const [outro, ferro] = a === 'ferro' ? [b, a] : [a, b];
    partes.push(...graos(outro, 80, 58, 195, 82, 35));
    partes.push(...graos(ferro, 45, 58, 195, 82, 35, 80, funcionando && ferro === 'ferro' ? 'atraido' : ''));
    partes.push(recipiente(150, 85));
    partes.push(svg('path', { d: 'M75 20 h50 v55 h-16 v-38 h-18 v38 h-16 Z', fill: '#dc2626', class: funcionando ? 'ima' : '' }));
  } else {
    partes.push(svg('rect', { x: 53, y: 120, width: 94, height: 60, fill: MATERIAIS.agua.cor, class: funcionando ? 'escoando' : '' }));
    partes.push(...graos(solido, 45, 58, 162, 82, 16));
    partes.push(recipiente(90, 90));
    if (funcionando) {
      for (let i = 0; i < 6; i++) partes.push(svg('circle', { cx: 65 + i * 14, cy: 105, r: 6, class: 'vapor', style: `animation-delay:${(i % 3) * 0.4}s` }));
    }
    for (let i = 0; i < 4; i++) partes.push(svg('path', { d: `M${70 + i * 20} 232 q-10 -18 2 -34 q14 18 6 34 Z`, fill: '#f97316', class: 'chama' }));
  }
  return svg('svg', { viewBox: '0 0 200 240', class: 'copo', role: 'img', 'aria-label': funcionando ? 'Separação em andamento' : 'Mistura esperando a separação' }, ...partes) as SVGSVGElement;
}
