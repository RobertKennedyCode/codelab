/** Vidraria e equipamentos de laboratório desenhados em SVG (desenhos originais). */
import { svg } from '../base/dom';

let contador = 0;

/** Degradê com nome único, para várias imagens na mesma página. */
function degrade(cores: Array<[number, string, number]>, horizontal = true) {
  const id = `degrade-${++contador}`;
  const def = svg(
    'linearGradient',
    { id, x1: 0, y1: 0, x2: horizontal ? 1 : 0, y2: horizontal ? 0 : 1 },
    ...cores.map(([ponto, cor, opacidade]) => svg('stop', { offset: ponto, 'stop-color': cor, 'stop-opacity': opacidade })),
  );
  return { def: svg('defs', {}, def), url: `url(#${id})` };
}

const VIDRO: Array<[number, string, number]> = [
  [0, '#7dd3fc', 0.45],
  [0.18, '#ffffff', 0.55],
  [0.3, '#ffffff', 0.05],
  [0.8, '#e0f2fe', 0.12],
  [1, '#38bdf8', 0.4],
];

export const sombra = (cx: number, cy: number, rx: number) => svg('ellipse', { cx, cy, rx, ry: rx * 0.13, class: 'sombra' });

export interface Camada {
  cor: string;
  /** Altura da camada, de baixo para cima. */
  altura: number;
  classe?: string;
}

interface Becher {
  cx: number;
  topo: number;
  largura: number;
  altura: number;
  camadas?: Camada[];
  /** Grãos e outras coisas que ficam dentro do vidro. */
  dentro?: SVGElement[];
  graduado?: boolean;
}

export function becher({ cx, topo, largura, altura, camadas = [], dentro = [], graduado = true }: Becher): SVGElement {
  const [rx, ry] = [largura / 2, largura * 0.11];
  const [e, d, base] = [cx - rx, cx + rx, topo + altura];
  const corpo = (y: number, fundo: number) => `M${e} ${y} L${e} ${fundo} A${rx} ${ry} 0 0 0 ${d} ${fundo} L${d} ${y}`;
  const grupo = svg('g', {}, sombra(cx, base + ry * 0.7, rx * 1.15));

  // Parte de trás da boca, antes do conteúdo.
  grupo.append(svg('ellipse', { cx, cy: topo, rx, ry, class: 'boca' }));

  let fundo = base;
  camadas.forEach((c) => {
    const nivel = fundo - c.altura;
    const volume = degrade([[0, '#000000', 0.18], [0.25, '#ffffff', 0.35], [0.55, '#ffffff', 0], [1, '#000000', 0.22]]);
    const camada = svg(
      'g',
      { class: c.classe ?? 'liquido' },
      volume.def,
      svg('path', { d: `${corpo(nivel, fundo)} Z`, fill: c.cor, 'fill-opacity': 0.88 }),
      svg('path', { d: `${corpo(nivel, fundo)} Z`, fill: volume.url }),
      svg('ellipse', { cx, cy: nivel, rx: rx - 1, ry: ry - 1, fill: c.cor, class: 'superficie' }),
    );
    grupo.append(camada);
    fundo = nivel;
  });
  grupo.append(...dentro);

  const vidro = degrade(VIDRO);
  grupo.append(
    vidro.def,
    svg('path', { d: `${corpo(topo, base)}`, fill: vidro.url, class: 'vidro' }),
    // Borda da frente, com o bico para despejar.
    svg('path', { d: `M${e - 7} ${topo - 5} Q${e - 1} ${topo - 1} ${e} ${topo} A${rx} ${ry} 0 0 0 ${d} ${topo}`, class: 'borda-vidro' }),
    svg('path', { d: `M${e + largura * 0.14} ${topo + ry + 8} V${base - 14}`, class: 'reflexo' }),
  );
  if (graduado) {
    for (let i = 1; i <= 6; i++) {
      const y = base - (altura * 0.78 * i) / 6;
      const traco = i % 2 === 0 ? 18 : 10;
      grupo.append(svg('path', { d: `M${d - 6 - traco} ${y} q${traco / 2} 3 ${traco} -1`, class: 'graduacao' }));
      if (i % 2 === 0) {
        const n = svg('text', { x: d - 28, y: y + 3, class: 'volume' });
        n.textContent = String(i * 25);
        grupo.append(n);
      }
    }
  }
  return grupo;
}

/** Suporte universal com argola na altura pedida. */
export function suporte(argola: number): SVGElement {
  const metal = degrade([[0, '#475569', 1], [0.4, '#e2e8f0', 1], [1, '#334155', 1]]);
  return svg(
    'g',
    {},
    metal.def,
    sombra(52, 272, 40),
    svg('rect', { x: 18, y: 258, width: 70, height: 12, rx: 3, fill: '#334155' }),
    svg('rect', { x: 32, y: 12, width: 8, height: 248, rx: 3, fill: metal.url }),
    svg('rect', { x: 36, y: argola - 3, width: 82, height: 6, rx: 3, fill: '#475569' }),
    svg('rect', { x: 29, y: argola - 9, width: 14, height: 18, rx: 3, fill: '#1e293b' }),
  );
}

/** Funil de vidro com papel de filtro; `dentro` fica preso no papel. */
export function funil(cx: number, topo: number, dentro: SVGElement[]): SVGElement {
  const vidro = degrade(VIDRO);
  return svg(
    'g',
    {},
    vidro.def,
    svg('ellipse', { cx, cy: topo, rx: 58, ry: 11, class: 'boca' }),
    svg('path', { d: `M${cx - 50} ${topo + 2} L${cx - 4} ${topo + 68} L${cx + 4} ${topo + 68} L${cx + 50} ${topo + 2} Q${cx} ${topo + 16} ${cx - 50} ${topo + 2} Z`, class: 'papel' }),
    ...dentro,
    svg('path', { d: `M${cx - 58} ${topo} L${cx - 7} ${topo + 74} V${topo + 112} L${cx + 7} ${topo + 104} V${topo + 74} L${cx + 58} ${topo}`, fill: vidro.url, class: 'vidro' }),
    svg('path', { d: `M${cx - 58} ${topo} A58 11 0 0 0 ${cx + 58} ${topo}`, class: 'borda-vidro' }),
  );
}

/** Funil de separação (decantação), com torneira. */
export function funilDeSeparacao(cx: number, camadas: SVGElement[], aberto: boolean): SVGElement {
  const vidro = degrade(VIDRO);
  const recorte = `recorte-${++contador}`;
  const pera = `M${cx - 14} 26 V44 C${cx - 62} 68 ${cx - 52} 120 ${cx - 7} 156 H${cx + 7} C${cx + 52} 120 ${cx + 62} 68 ${cx + 14} 44 V26`;
  return svg(
    'g',
    {},
    vidro.def,
    svg('defs', {}, svg('clipPath', { id: recorte }, svg('path', { d: `${pera} Z` }))),
    svg('g', { 'clip-path': `url(#${recorte})` }, ...camadas),
    svg('path', { d: pera, fill: vidro.url, class: 'vidro' }),
    svg('rect', { x: cx - 18, y: 14, width: 36, height: 14, rx: 5, fill: '#64748b' }),
    svg('path', { d: `M${cx - 7} 156 V196 L${cx + 7} 188 V156`, fill: vidro.url, class: 'vidro' }),
    svg('rect', { x: cx - 22, y: 162, width: 44, height: 9, rx: 4, fill: '#dc2626', class: aberto ? 'torneira aberta' : 'torneira' }),
    svg('path', { d: `M${cx - 34} 72 q-10 26 6 50`, class: 'reflexo' }),
  );
}

/** Tripé com tela e bico de gás. */
export function fogo(aceso: boolean): SVGElement {
  const chama = (classe: string, d: string) => svg('path', { d, class: classe });
  return svg(
    'g',
    {},
    sombra(120, 272, 70),
    svg('path', { d: 'M62 176 L48 270 M178 176 L192 270 M120 176 V250', class: 'tripe' }),
    svg('rect', { x: 96, y: 262, width: 48, height: 10, rx: 3, fill: '#334155' }),
    svg('rect', { x: 112, y: 226, width: 16, height: 38, fill: '#94a3b8' }),
    ...(aceso
      ? [chama('chama', 'M120 180 C98 204 102 226 120 226 C138 226 142 204 120 180 Z'), chama('chama azul', 'M120 202 C110 214 112 226 120 226 C128 226 130 214 120 202 Z')]
      : []),
    svg('rect', { x: 52, y: 172, width: 136, height: 7, rx: 3, fill: '#475569' }),
    svg('rect', { x: 84, y: 170, width: 72, height: 5, rx: 2, fill: '#cbd5e1' }),
  );
}

/** Ímã em ferradura. */
export function imaFerradura(classe: string): SVGElement {
  return svg(
    'g',
    { class: classe },
    svg('path', { d: 'M82 92 V52 A38 38 0 0 1 158 52 V92 H136 V54 A16 16 0 0 0 104 54 V92 Z', fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 3 }),
    svg('rect', { x: 82, y: 92, width: 22, height: 18, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2 }),
    svg('rect', { x: 136, y: 92, width: 22, height: 18, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2 }),
    svg('path', { d: 'M90 56 A30 30 0 0 1 112 24', class: 'reflexo' }),
  );
}
