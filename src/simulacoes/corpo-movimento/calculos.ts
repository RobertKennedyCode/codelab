/** Braço (bíceps e tríceps) e caminho do impulso nervoso, em modelo simplificado. */
export const ANGULO = { min: 10, max: 140 };
/** Ângulo de flexão do cotovelo: 0° seria o braço esticado. */
export const limitar = (a: number) => Math.min(ANGULO.max, Math.max(ANGULO.min, a));
/** Comprimento relativo dos músculos: dobrar encurta o bíceps e alonga o tríceps. */
export const bicepsComprimento = (a: number) => 1 - 0.3 * ((limitar(a) - ANGULO.min) / (ANGULO.max - ANGULO.min));
export const tricepsComprimento = (a: number) => 0.7 + 0.3 * ((limitar(a) - ANGULO.min) / (ANGULO.max - ANGULO.min));
export type Musculo = 'biceps' | 'triceps';
/** Para dobrar quem puxa é o bíceps; para esticar, o tríceps. */
export const contrai = (de: number, para: number): Musculo | null => (para > de ? 'biceps' : para < de ? 'triceps' : null);

/** Esforço do bíceps para sustentar o peso (0 a 1): maior com o antebraço na horizontal. */
export const PESO_MAXIMO = 5;
export const esforco = (peso: number, a: number) => (peso / PESO_MAXIMO) * Math.sin((limitar(a) * Math.PI) / 180);

/** Queda livre da régua: centímetros percorridos em `ms`. */
export const quedaCm = (ms: number) => 490 * (ms / 1000) ** 2;
export const REGUA_CM = 100;
/** Tempo para a régua inteira passar pelos dedos. */
export const TEMPO_DA_REGUA = Math.sqrt(REGUA_CM / 490) * 1000;

export type Caminho = 'voluntario' | 'reflexo';
export type No = 'pele' | 'olho' | 'cerebro' | 'medula' | 'musculo';
export interface Etapa { de: No; para: No; ms: number; texto: string }
/** Durações típicas, arredondadas: variam de pessoa para pessoa. */
export const CAMINHOS: Record<Caminho, Etapa[]> = {
  voluntario: [
    { de: 'olho', para: 'cerebro', ms: 60, texto: 'Os olhos enviam a informação ao cérebro.' },
    { de: 'cerebro', para: 'cerebro', ms: 100, texto: 'O cérebro interpreta e decide pegar o copo.' },
    { de: 'cerebro', para: 'medula', ms: 10, texto: 'A ordem desce pela medula espinhal.' },
    { de: 'medula', para: 'musculo', ms: 20, texto: 'Um nervo motor leva a ordem ao músculo.' },
    { de: 'musculo', para: 'musculo', ms: 40, texto: 'O músculo se contrai e puxa o osso.' },
  ],
  reflexo: [
    { de: 'pele', para: 'medula', ms: 15, texto: 'A pele sente o calor e um nervo sensitivo avisa a medula.' },
    { de: 'medula', para: 'musculo', ms: 15, texto: 'A própria medula manda o músculo puxar a mão: é o reflexo.' },
    { de: 'musculo', para: 'musculo', ms: 30, texto: 'O músculo se contrai e a mão sai do perigo.' },
    { de: 'medula', para: 'cerebro', ms: 40, texto: 'O aviso chega ao cérebro: só agora você sente a dor.' },
  ],
};
export const total = (c: Caminho) => CAMINHOS[c].reduce((s, e) => s + e.ms, 0);
/** Etapa em curso no instante `ms` e quanto dela já passou (0 a 1). */
export function etapaEm(c: Caminho, ms: number) {
  let resto = Math.max(0, ms);
  const lista = CAMINHOS[c];
  for (let i = 0; i < lista.length; i++) {
    if (resto < lista[i].ms) return { indice: i, fracao: resto / lista[i].ms };
    resto -= lista[i].ms;
  }
  return { indice: lista.length - 1, fracao: 1 };
}
/** Instante em que o músculo começa a se mexer. */
export const inicioDoMovimento = (c: Caminho) => {
  const lista = CAMINHOS[c];
  const i = lista.findIndex((e) => e.de === 'musculo');
  return lista.slice(0, i).reduce((s, e) => s + e.ms, 0);
};
