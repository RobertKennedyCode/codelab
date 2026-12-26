/** Luz como soma de três componentes (0 a 1). Modelo idealizado. */
export type RGB = [number, number, number];

/** Luzes se somam (síntese aditiva), até o máximo de cada componente. */
export const somar = (...luzes: RGB[]): RGB => [0, 1, 2].map((i) => Math.min(1, luzes.reduce((s, l) => s + l[i], 0))) as RGB;
/** O objeto reflete, de cada componente que chega, só a fração que consegue refletir. */
export const refletir = (luz: RGB, refletancia: RGB): RGB => [luz[0] * refletancia[0], luz[1] * refletancia[1], luz[2] * refletancia[2]];
export const css = ([r, g, b]: RGB) => `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;

export function nomeDaCor([r, g, b]: RGB): string {
  const maximo = Math.max(r, g, b);
  if (maximo < 0.08) return 'preta';
  // Componente "presente" é o que chega perto do mais forte.
  const tem = [r, g, b].map((v) => (v >= maximo * 0.6 ? '1' : '0')).join('');
  const nomes: Record<string, string> = { '100': 'vermelha', '010': 'verde', '001': 'azul', '110': 'amarela', '011': 'ciano', '101': 'magenta', '111': 'branca' };
  if (tem === '111' && maximo < 0.7) return 'cinza';
  return nomes[tem];
}

export const OBJETOS = [
  { id: 'maca', nome: 'Maçã vermelha', refletancia: [1, 0, 0] as RGB },
  { id: 'banana', nome: 'Banana amarela', refletancia: [1, 1, 0] as RGB },
  { id: 'folha', nome: 'Folha verde', refletancia: [0, 1, 0] as RGB },
  { id: 'bola', nome: 'Bola azul', refletancia: [0, 0, 1] as RGB },
  { id: 'papel', nome: 'Papel branco', refletancia: [1, 1, 1] as RGB },
  { id: 'camisa', nome: 'Camisa preta', refletancia: [0, 0, 0] as RGB },
];
export type IdObjeto = (typeof OBJETOS)[number]['id'];
export const objeto = (id: string) => OBJETOS.find((o) => o.id === id)!;
