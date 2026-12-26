/** Embaralha sem alterar a lista original (Fisher-Yates). `sorteio` devolve um número em [0, 1). */
export function embaralhar<T>(lista: readonly T[], sorteio: () => number = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
