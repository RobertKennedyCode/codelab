/** Desenhos originais da simulação: pizza e barra de chocolate, em SVG. */
export type Sabor = 'calabresa' | 'marguerita' | 'portuguesa';

export const SABORES: Array<[Sabor, string]> = [
  ['calabresa', 'Calabresa'],
  ['marguerita', 'Marguerita'],
  ['portuguesa', 'Portuguesa'],
];

export function svg(nome: string, atributos: Record<string, string | number> = {}, ...filhos: SVGElement[]): SVGElement {
  const e = document.createElementNS('http://www.w3.org/2000/svg', nome);
  for (const [chave, valor] of Object.entries(atributos)) e.setAttribute(chave, String(valor));
  e.append(...filhos);
  return e;
}

const ponto = (raio: number, volta: number) => {
  const a = volta * 2 * Math.PI - Math.PI / 2;
  return [50 + raio * Math.cos(a), 50 + raio * Math.sin(a)] as const;
};

/** Setor circular número i de n, começando no alto. */
function setor(raio: number, i: number, n: number, classe: string): SVGElement {
  if (n === 1) return svg('circle', { cx: 50, cy: 50, r: raio, class: classe });
  const d = `M 50 50 L ${ponto(raio, i / n)} A ${raio} ${raio} 0 0 1 ${ponto(raio, (i + 1) / n)} Z`;
  return svg('path', { d, class: classe });
}

function cobertura(sabor: Sabor, indice: number, x: number, y: number): SVGElement[] {
  const circulo = (r: number, classe: string, dx = 0, dy = 0) =>
    svg('circle', { cx: x + dx, cy: y + dy, r, class: classe });
  const folha = () =>
    svg('ellipse', { cx: x, cy: y, rx: 4.2, ry: 2.2, class: 'manjericao', transform: `rotate(${indice * 47} ${x} ${y})` });
  const azeitona = () => [circulo(2.2, 'azeitona'), circulo(0.8, 'caroco')];

  if (sabor === 'calabresa') {
    return indice % 5 === 4 ? azeitona() : [circulo(4.2, 'calabresa'), circulo(0.7, 'gordura', -1.5, -1), circulo(0.6, 'gordura', 1.4, 1.2)];
  }
  if (sabor === 'marguerita') return indice % 2 ? [folha()] : [circulo(4, 'tomate'), circulo(1.4, 'semente')];
  if (indice % 3 === 0) return [circulo(4, 'clara'), circulo(1.8, 'gema')];
  if (indice % 3 === 1) return azeitona();
  return [svg('path', { d: `M ${x - 4} ${y} q 4 -5 8 0`, class: 'cebola' })];
}

/** Uma fatia completa (borda, molho, queijo e recheio), na sua posição na pizza. */
export function fatia(i: number, n: number, sabor: Sabor): SVGElement {
  const grupo = svg('g', { class: 'fatia' }, setor(48, i, n, 'borda'), setor(42, i, n, 'molho'), setor(39, i, n, 'queijo'));
  // Recheios espalhados sempre nos mesmos lugares; cada fatia leva os que caem nela.
  for (let k = 0; k < 26; k++) {
    const volta = (k * 0.618034 + 0.02) % 1;
    if (volta < i / n || volta >= (i + 1) / n) continue;
    const [x, y] = ponto(10 + 24 * Math.sqrt(((k * 7) % 26) / 26), volta);
    grupo.append(...cobertura(sabor, k, x, y));
  }
  return grupo;
}

/** Lugar vazio de uma fatia na bandeja. */
export const vazio = (i: number, n: number) => setor(47, i, n, 'vazio');

export function bandeja(rotulo: string, ...fatias: SVGElement[]): SVGSVGElement {
  const tabua = svg('circle', { cx: 50, cy: 50, r: 49.5, class: 'tabua' });
  return svg('svg', { viewBox: '0 0 100 100', class: 'pizza', role: 'img', 'aria-label': rotulo }, tabua, ...fatias) as SVGSVGElement;
}

/* Barra de chocolate: os pedaços formam 1, 2 ou 3 fileiras, sem sobrar buraco. */
const fileiras = (n: number) => (n <= 8 ? 1 : n % 2 === 0 ? 2 : n % 3 === 0 ? 3 : 1);

function caixaDoPedaco(i: number, n: number) {
  const linhas = fileiras(n);
  const largura = 200 / (n / linhas);
  const altura = 80 / linhas;
  return { x: Math.floor(i / linhas) * largura, y: (i % linhas) * altura, largura, altura };
}

export function quadradinho(i: number, n: number): SVGElement {
  const { x, y, largura, altura } = caixaDoPedaco(i, n);
  return svg(
    'g',
    { class: 'peca' },
    svg('rect', { x: x + 0.5, y: y + 0.5, width: largura - 1, height: altura - 1, rx: 2.5, class: 'cacau' }),
    svg('rect', { x: x + largura * 0.15, y: y + altura * 0.17, width: largura * 0.7, height: altura * 0.66, rx: 1.5, class: 'relevo' }),
  );
}

export function quadradinhoVazio(i: number, n: number): SVGElement {
  const { x, y, largura, altura } = caixaDoPedaco(i, n);
  return svg('rect', { x: x + 1, y: y + 1, width: largura - 2, height: altura - 2, rx: 2.5, class: 'vazio' });
}

export function barra(rotulo: string, ...pedacos: SVGElement[]): SVGSVGElement {
  return svg('svg', { viewBox: '0 0 200 80', class: 'chocolate', role: 'img', 'aria-label': rotulo }, ...pedacos) as SVGSVGElement;
}

export type Alimento = 'pizza' | 'chocolate';

/** Tudo o que muda entre pizza e chocolate na hora de repartir. */
export function cardapio(alimento: Alimento, sabor: Sabor) {
  if (alimento === 'chocolate') {
    return {
      caixa: '0 0 200 80',
      inteiro: barra,
      pedaco: quadradinho,
      vazio: quadradinhoVazio,
      nome: (n: number) => (n === 1 ? 'barra de chocolate' : 'barras de chocolate'),
      /** Leva o pedaço i para a posição j do prato (arrasta, sem girar). */
      mover(i: number, j: number, n: number) {
        const de = caixaDoPedaco(i, n);
        const para = caixaDoPedaco(j, n);
        return { giro: 0, dx: para.x - de.x, dy: para.y - de.y };
      },
    };
  }
  return {
    caixa: '0 0 100 100',
    inteiro: bandeja,
    pedaco: (i: number, n: number) => fatia(i, n, sabor),
    vazio,
    nome: (n: number) => (n === 1 ? 'pizza' : 'pizzas'),
    mover: (i: number, j: number, n: number) => ({ giro: ((j - i) * 360) / n, dx: 0, dy: 0 }),
  };
}
