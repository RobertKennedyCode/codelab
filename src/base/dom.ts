/** Cria um elemento HTML. Textos entram como texto puro, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(
  nome: K,
  atributos: Record<string, string> = {},
  ...filhos: Array<Node | string>
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  elemento.append(...filhos);
  return elemento;
}

/** Cria um elemento SVG. */
export function svg(nome: string, atributos: Record<string, string | number> = {}, ...filhos: SVGElement[]): SVGElement {
  const e = document.createElementNS('http://www.w3.org/2000/svg', nome);
  for (const [chave, valor] of Object.entries(atributos)) e.setAttribute(chave, String(valor));
  e.append(...filhos);
  return e;
}
