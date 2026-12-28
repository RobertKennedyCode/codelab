/**
 * No computador e na lousa a pergunta e os desafios ficam ao lado da cena,
 * para os dois aparecerem juntos; no celular, logo abaixo dela.
 */
export function acomodar(palco: HTMLElement, controles: HTMLElement, ...caixas: HTMLElement[]) {
  const estreita = matchMedia('(max-width: 48rem)');
  const mover = () => {
    if (estreita.matches) palco.append(...caixas);
    else controles.prepend(...caixas);
  };
  estreita.addEventListener('change', mover);
  mover();
}
