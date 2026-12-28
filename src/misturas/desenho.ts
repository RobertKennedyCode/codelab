/** As cenas do laboratório: béquer, lupa e montagens de separação. */
import { svg } from '../base/dom';
import { homogenea, MATERIAIS, type Material, type Metodo } from './calculos';
import { becher, fogo, funil, funilDeSeparacao, imaFerradura, sombra, suporte, type Camada } from './vidraria';

/** Posições "espalhadas", sempre iguais a cada desenho. */
const espalhar = (i: number) => [(i * 0.618034) % 1, (i * 0.754877) % 1] as const;

/** Um grão com volume, no formato do seu material. */
function grao(material: Material, x: number, y: number, i: number, classe = ''): SVGElement {
  const cor = MATERIAIS[material].cor;
  const contorno = { stroke: '#57534e', 'stroke-width': 0.6 };
  const giro = `rotate(${(i * 53) % 180} ${x} ${y})`;
  let forma: SVGElement;
  if (material === 'ferro') forma = svg('rect', { x: x - 5, y: y - 1.5, width: 10, height: 3, rx: 1, fill: i % 3 ? cor : '#9ca3af', transform: giro, ...contorno });
  else if (material === 'sal') forma = svg('rect', { x: x - 2.8, y: y - 2.8, width: 5.6, height: 5.6, rx: 0.8, fill: cor, transform: giro, ...contorno });
  else forma = svg('circle', { cx: x, cy: y, r: material === 'areia' ? 3 + (i % 3) * 0.6 : 3, fill: material === 'areia' && i % 4 === 0 ? '#a9793f' : cor, ...contorno });
  return svg('g', { class: classe, style: `animation-delay:${(i % 10) * 0.04}s` }, forma);
}

/** Um montinho de grãos apoiado em `base`. */
function monte(material: Material, cx: number, base: number, largura: number, altura: number, quantos: number, semente = 0, classe = '') {
  return Array.from({ length: quantos }, (_, i) => {
    const [u, v] = espalhar(i + 1 + semente);
    const lado = u * 2 - 1;
    return grao(material, cx + (lado * largura) / 2, base - v * altura * (1 - lado * lado * 0.85), i + semente, classe);
  });
}

/** Dois sólidos secos num monte só, com os grãos alternados (e não em camadas). */
function monteMisturado(a: Material, b: Material, cx: number, base: number, largura: number, altura: number, quantos: number) {
  return Array.from({ length: quantos }, (_, i) => {
    const [u, v] = espalhar(i + 1);
    const lado = u * 2 - 1;
    // Sorteio fixo, independente da posição, para os dois materiais se espalharem por igual.
    const material = (i * 0.381966 * 7) % 1 < 0.5 ? a : b;
    return grao(material, cx + (lado * largura) / 2, base - v * altura * (1 - lado * lado * 0.85), i, 'caindo');
  });
}

function texto(conteudo: string, x: number, y: number): SVGElement {
  const t = svg('text', { x, y, class: 'etiqueta' });
  t.textContent = conteudo;
  return t;
}

const cena = (rotulo: string, largura: number, ...partes: SVGElement[]) =>
  svg('svg', { viewBox: `0 0 ${largura} 280`, class: 'copo', role: 'img', 'aria-label': rotulo }, ...partes) as SVGSVGElement;

/** O béquer antes (cada material no seu frasco) ou depois de misturar. */
export function copo(a: Material, b: Material, misturado: boolean): SVGSVGElement {
  const [x, y] = [MATERIAIS[a], MATERIAIS[b]];

  if (!misturado) {
    const frascos = [a, b].flatMap((m, i) => {
      const cx = 70 + i * 140;
      const liquido = MATERIAIS[m].liquido;
      return [svg('g', { class: `pote pote-${i}` },
        becher({ cx, topo: 135, largura: 100, altura: 100, graduado: false, camadas: liquido ? [{ cor: MATERIAIS[m].cor, altura: 66 }] : [], dentro: liquido ? [] : monte(m, cx, 238, 84, 46, 90, i * 31, 'grao') }),
      ), texto(MATERIAIS[m].nome, cx, 270)];
    });
    return cena(`${x.nome} e ${y.nome}, cada um no seu béquer`, 280, ...frascos);
  }

  const solidos = [a, b].filter((m) => !MATERIAIS[m].liquido);
  const liquidos = [a, b].filter((m) => MATERIAIS[m].liquido);
  let camadas: Camada[] = [];
  let dentro: SVGElement[] = [];
  if (homogenea(a, b)) {
    camadas = [{ cor: MATERIAIS.agua.cor, altura: 135 }];
    dentro = monte(solidos[0], 130, 236, 130, 110, 40, 0, 'dissolvendo');
  } else if (liquidos.length === 2) {
    camadas = [{ cor: MATERIAIS.agua.cor, altura: 95 }, { cor: MATERIAIS.oleo.cor, altura: 46 }];
  } else if (liquidos.length === 1) {
    camadas = [{ cor: MATERIAIS[liquidos[0]].cor, altura: 135 }];
    dentro = monte(solidos[0], 130, 244, 140, 44, 130, 0, 'caindo');
  } else {
    dentro = monteMisturado(a, b, 130, 244, 140, 80, 260);
  }

  const bastao = svg('g', { class: 'colher' }, svg('rect', { x: 127, y: 18, width: 8, height: 205, rx: 4, fill: '#e0f2fe', stroke: '#64748b', 'stroke-width': 2 }));
  const bolhas = liquidos.length ? [0, 1, 2, 3, 4].map((i) => svg('circle', { cx: 85 + i * 22, cy: 225, r: 3 + (i % 3), class: 'bolha', style: `animation-delay:${i * 0.18}s` })) : [];
  return cena(`Béquer com ${x.nome} e ${y.nome} misturados`, 260, becher({ cx: 130, topo: 60, largura: 170, altura: 185, camadas, dentro: [...dentro, ...bolhas, bastao] }));
}

/** "Lupa": modelo das partículas. Não está em escala. */
export function lupa(a: Material, b: Material): SVGSVGElement {
  const uma = homogenea(a, b);
  // A mesma ordem do béquer: óleo por cima, água no meio, sólidos no fundo.
  const posicao = (m: Material) => (m === 'oleo' ? 0 : m === 'agua' ? 1 : 2);
  const [emCima, embaixo] = posicao(a) <= posicao(b) ? [a, b] : [b, a];
  // Dois sólidos secos: grãos dos dois misturados, sem formar camadas.
  const secos = !MATERIAIS[a].liquido && !MATERIAIS[b].liquido;
  const particulas = Array.from({ length: 56 }, (_, i) => {
    const col = i % 8;
    const lin = Math.floor(i / 8);
    // Homogênea: os dois ficam intercalados. Heterogênea: cada um de um lado.
    const segundo = uma ? (col * 3 + lin * 5) % 7 < 2 : secos ? (col * 3 + lin * 5) % 7 < 3 : lin < 4;
    const material: Material = uma ? (segundo ? (a === 'agua' ? b : a) : 'agua') : secos ? (segundo ? a : b) : segundo ? emCima : embaixo;
    const [x, y] = [24 + col * 16 + (lin % 2) * 5, 24 + lin * 16];
    const comum = { fill: MATERIAIS[material].cor, class: 'particula', style: `animation-delay:${(i % 7) * 0.2}s` };
    // Sal é cúbico, para não se confundir com o açúcar.
    return secos && material === 'sal' ? svg('rect', { x: x - 6, y: y - 6, width: 12, height: 12, rx: 1, ...comum }) : svg('circle', { cx: x, cy: y, r: 7, ...comum });
  });
  return svg(
    'svg',
    { viewBox: '0 0 190 190', class: 'lupa', role: 'img', 'aria-label': uma ? 'Modelo ampliado: partículas intercaladas por igual' : secos ? 'Modelo ampliado: grãos dos dois materiais misturados' : 'Modelo ampliado: cada material ocupa uma região' },
    svg('rect', { x: 130, y: 130, width: 62, height: 20, rx: 9, fill: '#7c4a1e', transform: 'rotate(45 130 130)' }),
    svg('circle', { cx: 82, cy: 82, r: 76, fill: '#f8fafc', stroke: '#475569', 'stroke-width': 9 }),
    ...particulas,
    svg('path', { d: 'M32 56 A58 58 0 0 1 70 24', class: 'reflexo' }),
  ) as SVGSVGElement;
}

/** Montagem de cada método, parada ou funcionando. */
export function aparelho(metodo: Metodo, materiais: [Material, Material], funcionando: boolean): SVGSVGElement {
  const [a, b] = materiais;
  const rotulo = funcionando ? 'Separação em andamento' : 'Mistura esperando a separação';
  const solido = [a, b].find((m) => !MATERIAIS[m].liquido) ?? a;
  const agua = MATERIAIS.agua.cor;
  const recolhe = (cx: number, topo: number) =>
    becher({ cx, topo, largura: 90, altura: 262 - topo, graduado: false, camadas: funcionando ? [{ cor: agua, altura: 34, classe: 'enchendo' }] : [] });
  const gotas = (cx: number, cy: number) =>
    funcionando ? [0, 1, 2, 3].map((i) => svg('path', { d: `M${cx} ${cy} q5 8 0 11 q-5 -3 0 -11 Z`, fill: '#38bdf8', class: 'gota', style: `animation-delay:${i * 0.3}s` })) : [];

  if (metodo === 'filtracao' || metodo === 'dissolucao') {
    const retido = metodo === 'filtracao' ? solido : 'areia';
    return cena(rotulo, 240, suporte(92), recolhe(124, 188), funil(124, 60, monte(retido, 124, 108, 52, 30, 55)), ...gotas(124, 172));
  }
  if (metodo === 'decantacao') {
    const cima = a === 'oleo' || b === 'oleo' ? MATERIAIS.oleo.cor : agua;
    const camadas = [
      svg('rect', { x: 60, y: 62, width: 130, height: 36, fill: cima }),
      svg('rect', { x: 60, y: 98, width: 130, height: 60, fill: agua, class: funcionando ? 'escoando' : '' }),
      ...(a === 'areia' || b === 'areia' ? monte('areia', 124, 154, 50, 22, 40) : []),
    ];
    return cena(rotulo, 240, suporte(96), recolhe(124, 204), funilDeSeparacao(124, camadas, funcionando), ...gotas(124, 190));
  }
  if (metodo === 'ima') {
    const [outro, ferro] = a === 'ferro' ? [b, a] : [a, b];
    return cena(
      rotulo,
      240,
      becher({ cx: 120, topo: 175, largura: 150, altura: 75, graduado: false, dentro: [...monte(outro, 120, 252, 120, 40, 110), ...monte(ferro, 120, 246, 110, 40, 60, 80, funcionando && ferro === 'ferro' ? 'atraido' : '')] }),
      imaFerradura(funcionando ? 'ima' : ''),
    );
  }
  const vapor = funcionando
    ? [0, 1, 2, 3, 4, 5].map((i) => svg('circle', { cx: 78 + i * 17, cy: 112, r: 9, class: 'vapor', style: `animation-delay:${(i % 3) * 0.5}s` }))
    : [];
  return cena(
    rotulo,
    240,
    sombra(120, 272, 70),
    fogo(funcionando),
    becher({
      cx: 120,
      topo: 100,
      largura: 120,
      altura: 68,
      graduado: false,
      camadas: [{ cor: agua, altura: 42, classe: funcionando ? 'escoando' : 'liquido' }],
      dentro: monte(solido, 120, 172, 96, 18, 55, 0, funcionando && solido === 'sal' ? 'aparecendo' : ''),
    }),
    ...vapor,
  );
}
