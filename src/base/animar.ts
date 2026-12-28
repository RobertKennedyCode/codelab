/** Animações curtas disparadas por um toque, fora do relógio da simulação. */
import { semMovimento } from './efeitos';

export const suave = (f: number) => f * f * (3 - 2 * f);
/** Parte de `f` entre `de` e `ate`, de 0 a 1. */
export const trecho = (f: number, de: number, ate: number) => Math.min(1, Math.max(0, (f - de) / (ate - de)));

/** Um animador por cena. Quem pede "menos movimento" vai direto ao fim. */
export function animador(aoMudar: () => void) {
  let quadro = 0;
  let f = 1;
  let aoFim: (() => void) | undefined;
  const parar = () => { cancelAnimationFrame(quadro); quadro = 0; f = 1; aoFim = undefined; };
  return {
    /** Andamento de 0 a 1; parado, vale 1. */
    get f() { return f; },
    get ativo() { return quadro !== 0; },
    parar,
    tocar(ms: number, fim?: () => void) {
      parar();
      if (semMovimento()) { fim?.(); aoMudar(); return; }
      aoFim = fim;
      const inicio = performance.now();
      f = 0;
      const passo = (agora: number) => {
        f = Math.min(1, Math.max(0, (agora - inicio) / ms));
        if (f < 1) quadro = requestAnimationFrame(passo);
        else {
          quadro = 0;
          const g = aoFim;
          aoFim = undefined;
          g?.();
        }
        aoMudar();
      };
      quadro = requestAnimationFrame(passo);
      aoMudar();
    },
  };
}
