/**
 * Guarda as variáveis de uma simulação.
 * Toda mudança avisa quem desenha a tela, e "reiniciar" volta aos valores iniciais.
 */
export function criarEstado<T extends object>(inicial: T) {
  // Cópia própria: mudanças na simulação nunca alteram o ponto de partida.
  const original = structuredClone(inicial);
  let atual = structuredClone(inicial);
  const ouvintes: Array<(estado: Readonly<T>) => void> = [];
  const avisar = () => ouvintes.forEach((ouvinte) => ouvinte(atual));

  return {
    ler: (): Readonly<T> => atual,
    mudar(parte: Partial<T>) {
      atual = { ...atual, ...parte };
      avisar();
    },
    reiniciar() {
      atual = structuredClone(original);
      avisar();
    },
    /** Registra quem desenha a tela e já desenha o estado atual. */
    observar(ouvinte: (estado: Readonly<T>) => void) {
      ouvintes.push(ouvinte);
      ouvinte(atual);
    },
  };
}
