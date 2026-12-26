/** Arredondamento para o múltiplo mais próximo; no meio do caminho, sobe (convenção escolar). */
export function vizinhos(n: number, ordem: number) {
  const antes = Math.floor(n / ordem) * ordem;
  return { antes, depois: antes + ordem };
}
export const arredondar = (n: number, ordem: number) => Math.floor((n + ordem / 2) / ordem) * ordem;

/** Quão perto ficou a estimativa, em relação à quantidade real. */
export function avaliar(estimativa: number, real: number) {
  const erro = Math.abs(estimativa - real) / real;
  return erro <= 0.1 ? 'muito perto' : erro <= 0.25 ? 'perto' : 'longe';
}
/** Gerador com semente (mulberry32), para o pote ser sempre igual na mesma rodada. */
export function gerador(semente: number) {
  return () => {
    semente = (semente + 0x6d2b79f5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** `n` posições numa grade de `colunas` × `linhas`, sem sobreposição. */
export function espalhar(n: number, colunas: number, linhas: number, sorteio: () => number) {
  const todas = Array.from({ length: colunas * linhas }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(sorteio() * (todas.length - i));
    [todas[i], todas[j]] = [todas[j], todas[i]];
  }
  return todas.slice(0, n).map((c) => ({ coluna: c % colunas, linha: Math.floor(c / colunas) }));
}
export const reais = (centavos: number) => `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`;
