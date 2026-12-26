import type { Desafio } from '../base/interacao';
import { embaralhar } from '../base/sorteio';

/** Muda a alternativa certa de lugar: sorteia a ordem das opções de cada desafio. */
export const misturar = (lista: Desafio[], sorteio: () => number = Math.random): Desafio[] =>
  lista.map((d) => {
    if (!d.opcoes) return d;
    const ordem = embaralhar(d.opcoes.map((_, i) => i), sorteio);
    return { ...d, opcoes: ordem.map((i) => d.opcoes![i]), certa: ordem.indexOf(d.certa!) };
  });
