/** Voo dos pedaços até os pratos. */
import { svg } from '../base/dom';

const palcoDaAnimacao = () => document.querySelector('.moldura') ?? document.body;

interface Voo {
  pedaco: SVGElement;
  origem: Element;
  destino: Element;
  caixa: string;
  /** Ajuste até o lugar certo no prato: giro (pizza) ou deslocamento (chocolate). */
  ajuste: { giro: number; dx: number; dy: number };
  atraso: number;
}

/** Leva um pedaço de um inteiro até um prato. */
export async function voar({ pedaco, origem, destino, caixa, ajuste, atraso }: Voo) {
  const { giro } = ajuste;
  const tempo = { duration: 650, delay: atraso, easing: 'ease-in-out', fill: 'forwards' } as const;
  const de = origem.getBoundingClientRect();
  const para = destino.getBoundingClientRect();
  const copia = svg('svg', { viewBox: caixa, class: 'voando', 'aria-hidden': 'true' }, pedaco) as SVGSVGElement;
  Object.assign(copia.style, { left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px` });
  copia.style.opacity = '0';
  palcoDaAnimacao().append(copia);

  const dx = para.left + para.width / 2 - (de.left + de.width / 2);
  const dy = para.top + para.height / 2 - (de.top + de.height / 2);
  const escala = para.width / de.width;
  pedaco.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${ajuste.dx}px, ${ajuste.dy}px)` }], tempo);
  await copia.animate(
    [
      { opacity: 1, transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { opacity: 1, transform: `translate(${dx / 2}px, ${dy / 2 - 60}px) scale(${(1 + escala) / 2 + 0.15}) rotate(${giro / 2}deg)` },
      { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(${escala}) rotate(${giro}deg)` },
    ],
    tempo,
  ).finished.catch(() => {});
}

export const limparVoos = () => document.querySelectorAll('.voando').forEach((e) => e.remove());
