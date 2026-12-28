/** Impulso nervoso: potencial de ação, condução e sinapse (valores típicos de livro). */
export const REPOUSO = -70;
export const LIMIAR = -55;
export const PICO = 35;
export const JANELA = 20; // ms
export const INICIO = 2; // ms
/** Forma do potencial de ação, em ms desde o disparo. */
const FORMA: Array<[number, number]> = [[0, LIMIAR], [0.5, PICO], [1.4, -60], [2, -80], [2.8, -77], [4.2, REPOUSO]];
/** Tempo entre disparos (ms): estímulo mais forte dispara mais vezes. */
export const intervalo = (estimulo: number) => (REPOUSO + estimulo < LIMIAR ? Infinity : estimulo >= 26 ? 5 : estimulo >= 20 ? 8 : 100);
const SUBIDA = 0.5; // do início do estímulo até o limiar
export const disparos = (estimulo: number) => { const d = intervalo(estimulo); const l: number[] = []; for (let t = INICIO + SUBIDA; t < JANELA - 1 && Number.isFinite(d); t += d) l.push(t); return l; };
const suave = (f: number) => f * f * (3 - 2 * f);
export function potencial(t: number, estimulo: number) {
  if (t < INICIO) return REPOUSO;
  const d = disparos(estimulo).filter((x) => x <= t).at(-1);
  if (d === undefined) {
    const q = t - INICIO;
    // Abaixo do limiar: sobe um pouco e volta. Acima: rampa até o limiar.
    if (REPOUSO + estimulo >= LIMIAR) return REPOUSO + (LIMIAR - REPOUSO) * Math.min(1, q / SUBIDA);
    return q < SUBIDA ? REPOUSO + estimulo * suave(q / SUBIDA) : REPOUSO + estimulo * Math.exp(-(q - SUBIDA) / 1.2);
  }
  const q = t - d;
  // Pouco antes do próximo disparo, a membrana volta a subir até o limiar.
  const falta = d + intervalo(estimulo) - t;
  if (falta < SUBIDA) return REPOUSO + (LIMIAR - REPOUSO) * (1 - falta / SUBIDA);
  for (let i = 1; i < FORMA.length; i++) if (q < FORMA[i][0]) { const [[a, va], [b, vb]] = [FORMA[i - 1], FORMA[i]]; return va + (vb - va) * suave((q - a) / (b - a)); }
  return REPOUSO;
}
export type Fase = 'repouso' | 'estímulo' | 'despolarização' | 'repolarização' | 'hiperpolarização';
export function fase(t: number, estimulo: number): Fase {
  const d = disparos(estimulo).filter((x) => x <= t).at(-1);
  if (d !== undefined) { const q = t - d; if (q < 0.5) return 'despolarização'; if (q < 1.5) return 'repolarização'; if (q < 4.2 && potencial(t, estimulo) < REPOUSO) return 'hiperpolarização'; }
  return Math.abs(potencial(t, estimulo) - REPOUSO) < 0.6 ? 'repouso' : 'estímulo';
}
/** Velocidades típicas (m/s). A da mielina danificada é ilustrativa. */
export const VELOCIDADE = { mielina: 50, danificada: 8, sem: 2 };
export const tempoDe = (metros: number, v: number) => (metros / v) * 1000; // ms
