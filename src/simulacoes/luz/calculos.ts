/** Luz como soma de três componentes (0 a 1). Modelo idealizado. */
export type RGB = [number, number, number];

/** Luzes se somam (síntese aditiva), até o máximo de cada componente. */
export const somar = (...luzes: RGB[]): RGB => [0, 1, 2].map((i) => Math.min(1, luzes.reduce((s, l) => s + l[i], 0))) as RGB;
/** O objeto reflete, de cada componente que chega, só a fração que consegue refletir. */
export const refletir = (luz: RGB, refletancia: RGB): RGB => [luz[0] * refletancia[0], luz[1] * refletancia[1], luz[2] * refletancia[2]];
export const css = ([r, g, b]: RGB) => `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;

/** Nome de cada cor pelo matiz (graus na roda de cores): limite superior e nome. */
const MATIZES: Array<[ate: number, nome: string]> = [
  [15, 'vermelha'], [45, 'laranja'], [70, 'amarela'], [95, 'verde-amarelada'], [165, 'verde'], [195, 'ciano'],
  [225, 'azul-celeste'], [255, 'azul'], [285, 'violeta'], [330, 'magenta'], [350, 'rosa'], [361, 'vermelha'],
];
export function nomeDaCor([r, g, b]: RGB): string {
  const maior = Math.max(r, g, b);
  const faixa = maior - Math.min(r, g, b);
  if (maior < 0.08) return 'preta';
  if (faixa / maior < 0.2) return maior >= 0.75 ? 'branca' : 'cinza';
  const setor = maior === r ? ((g - b) / faixa + 6) % 6 : maior === g ? (b - r) / faixa + 2 : (r - g) / faixa + 4;
  const nome = MATIZES.find(([ate]) => setor * 60 < ate)![1];
  if (maior < 0.45) return `${nome}-escura`;
  return faixa / maior < 0.5 ? `${nome}-clara` : nome;
}
/** Luz não é preta nem cinza: é ausência de luz ou luz fraca. */
export function nomeDaLuz(luz: RGB) {
  const nome = nomeDaCor(luz);
  if (nome === 'preta') return 'nenhuma luz';
  if (nome === 'cinza') return 'branca fraca';
  return nome.replace('-escura', ' fraca');
}

/* ---------- Filtros ---------- */
export const FILTROS = [
  { id: 'vermelho', nome: 'Vermelho', passa: [1, 0, 0] as RGB },
  { id: 'verde', nome: 'Verde', passa: [0, 1, 0] as RGB },
  { id: 'azul', nome: 'Azul', passa: [0, 0, 1] as RGB },
  { id: 'ciano', nome: 'Ciano', passa: [0, 1, 1] as RGB },
  { id: 'magenta', nome: 'Magenta', passa: [1, 0, 1] as RGB },
  { id: 'amarelo', nome: 'Amarelo', passa: [1, 1, 0] as RGB },
];
export type IdFiltro = string | null;
const passaPor = (id: IdFiltro): RGB => FILTROS.find((f) => f.id === id)?.passa ?? [1, 1, 1];
/** A luz antes do primeiro filtro, entre os dois e depois do segundo. Cada filtro só retira cores. */
export function trechos(luz: RGB, filtros: readonly IdFiltro[]): RGB[] {
  return filtros.reduce<RGB[]>((t, f) => [...t, refletir(t[t.length - 1], passaPor(f))], [luz]);
}
export const atravessar = (luz: RGB, filtros: readonly IdFiltro[]) => trechos(luz, filtros).at(-1)!;

/* ---------- Sombras ---------- */
/** Distância das lâmpadas até a tela, em metros. */
export const ATE_A_TELA = 3;
/** Onde cai, e quanto cresce, a sombra de um objeto a `d` metros da tela (semelhança de triângulos). */
export const sombra = (objetoX: number, lampadaX: number, d: number) => ({
  x: objetoX + ((objetoX - lampadaX) * d) / (ATE_A_TELA - d),
  escala: ATE_A_TELA / (ATE_A_TELA - d),
});

/* ---------- Tela de pixels ---------- */
export const COLUNAS = 28;
export const LINHAS = 18;
export const SOL = { c: 19, l: 8 };
const FOLHAS = new Set(['6,4', '5,4', '4,4', '3,5', '2,6', '7,4', '8,4', '9,5', '10,6', '5,3', '4,2', '3,2', '7,3', '8,2', '9,2', '6,3', '6,2', '2,3', '10,3']);
/** Paisagem desenhada em pixels: céu, sol, mar, areia e um coqueiro. */
export function paisagem(c: number, l: number): RGB {
  if (FOLHAS.has(`${c},${l}`)) return [0, 0.6, 0.2];
  if (c === 6 && l >= 5 && l <= 15) return [0.4, 0.2, 0.1];
  if (Math.hypot(c - SOL.c, l - SOL.l) < 3.3 && l < 11) return [1, 1, 0];
  if (l < 11) {
    const k = l / 10;
    const mistura = (a: number, b: number) => Math.round((a + (b - a) * k) * 10) / 10;
    return [mistura(0.3, 1), mistura(0.3, 0.6), mistura(0.7, 0.2)];
  }
  if (l < 15) return Math.abs(c - SOL.c) <= 3 - (l - 11) % 2 && (c + l) % 2 ? [1, 0.8, 0.3] : [0, 0.4, l % 2 ? 0.8 : 0.7];
  return [0.9, 0.8, (c * 7 + l * 3) % 5 ? 0.5 : 0.4];
}

/* ---------- Objetos ---------- */
export const OBJETOS = [
  { id: 'maca', nome: 'Maçã vermelha', curto: 'maçã', refletancia: [1, 0, 0] as RGB },
  { id: 'banana', nome: 'Banana amarela', curto: 'banana', refletancia: [1, 1, 0] as RGB },
  { id: 'folha', nome: 'Folha verde', curto: 'folha', refletancia: [0, 1, 0] as RGB },
  { id: 'bola', nome: 'Bola azul', curto: 'bola', refletancia: [0, 0, 1] as RGB },
  { id: 'papel', nome: 'Papel branco', curto: 'papel', refletancia: [1, 1, 1] as RGB },
  { id: 'camisa', nome: 'Camisa preta', curto: 'camisa', refletancia: [0, 0, 0] as RGB },
];
export type IdObjeto = (typeof OBJETOS)[number]['id'];
export const objeto = (id: string) => OBJETOS.find((o) => o.id === id)!;
