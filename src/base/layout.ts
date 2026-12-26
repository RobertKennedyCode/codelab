/**
 * Em telas largas (computador e lousa) a pergunta e os desafios ficam ao lado da cena,
 * para os dois aparecerem juntos; em telas estreitas, logo abaixo dela.
 */
import './layout.css';

export function acomodar(palco: HTMLElement, controles: HTMLElement, ...caixas: HTMLElement[]) {
  const larga = matchMedia('(min-width: 64rem)');
  const mover = () => {
    if (larga.matches) controles.prepend(...caixas);
    else palco.append(...caixas);
  };
  larga.addEventListener('change', mover);
  palco.closest('.moldura')?.classList.add('lado-a-lado');
  mover();
}
