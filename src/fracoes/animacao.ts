/** Animações. Quem pede "menos movimento" no aparelho vê o resultado direto. */
import { svg } from './comida';

export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/** Chuva de confete para comemorar. */
export function confete() {
  if (semMovimento()) return;
  const cores = ['#2b3fb8', '#e11d48', '#f59e0b', '#16a34a', '#9333ea'];
  for (let i = 0; i < 60; i++) {
    const papel = document.createElement('span');
    papel.className = 'confete';
    papel.style.left = `${Math.random() * 100}vw`;
    papel.style.background = cores[i % cores.length];
    palcoDaAnimacao().append(papel);
    papel.animate(
      [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: `translateY(105vh) translateX(${Math.random() * 120 - 60}px) rotate(${Math.random() * 900}deg)` },
      ],
      { duration: 1400 + Math.random() * 1200, delay: Math.random() * 300, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => papel.remove();
  }
}
