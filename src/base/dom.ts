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
