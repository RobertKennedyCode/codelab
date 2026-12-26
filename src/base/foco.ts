/** Redesenha um trecho sem deixar o teclado "cair" no início da página. */
const FOCAVEIS = 'button, [tabindex]:not([tabindex="-1"]), input';

export function preservandoFoco(area: Element, redesenhar: () => void) {
  const atual = document.activeElement;
  const posicao = atual && area.contains(atual) ? [...area.querySelectorAll(FOCAVEIS)].indexOf(atual) : -1;
  redesenhar();
  if (posicao < 0) return;
  const novos = [...area.querySelectorAll<HTMLElement>(FOCAVEIS)].filter((e) => !(e as HTMLButtonElement).disabled);
  novos[Math.min(posicao, novos.length - 1)]?.focus();
}
