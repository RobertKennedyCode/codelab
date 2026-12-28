/**
 * Seleção natural num modelo simples: besouros de cinco tons, um predador que enxerga
 * melhor quem contrasta com o fundo, filhotes parecidos com os pais e mutações raras.
 */
import { gerador } from '../hereditariedade/calculos';

export type Ambiente = 'claro' | 'escuro' | 'sem';
/** Tom de 0 (bem claro) a 4 (bem escuro). */
export type Tom = number;
export const N = 40;
export const SOBREVIVEM = 20;
export const GERACOES = 30;
export const FUNDO: Record<Exclude<Ambiente, 'sem'>, number> = { claro: 0.5, escuro: 3.5 };

export interface Besouro { tom: Tom }
/** Chance relativa de ser visto e comido. */
export const risco = (tom: Tom, ambiente: Ambiente) => (ambiente === 'sem' ? 1 : 0.15 + Math.abs(tom - FUNDO[ambiente]) ** 2);

export const inicial = (): Tom[] => Array.from({ length: N }, (_, i) => [0, 1, 1, 2, 2, 2, 3, 3, 4, 1][i % 10]);

/** Sorteia, sem repetir, quem é comido; quem tem mais risco sai com mais frequência. */
export function cacar(pop: Tom[], ambiente: Ambiente, s: () => number) {
  const vivos = pop.map((_, i) => i);
  const comidos: number[] = [];
  while (vivos.length > SOBREVIVEM) {
    const pesos = vivos.map((i) => risco(pop[i], ambiente));
    let alvo = s() * pesos.reduce((a, b) => a + b, 0);
    let k = 0;
    while (k < pesos.length - 1 && (alvo -= pesos[k]) > 0) k++;
    comidos.push(vivos.splice(k, 1)[0]);
  }
  return comidos;
}

/** Os sobreviventes se reproduzem até a população voltar ao tamanho inicial. */
export function reproduzir(sobreviventes: Tom[], mutacao: boolean, s: () => number): Tom[] {
  return Array.from({ length: N }, (_, i) => {
    const pai = sobreviventes[i < sobreviventes.length ? i : Math.floor(s() * sobreviventes.length)];
    if (!mutacao || s() > 0.08) return pai;
    return Math.min(4, Math.max(0, pai + (s() < 0.5 ? -1 : 1)));
  });
}

export interface Geracao { pop: Tom[]; comidos: number[]; ambiente: Ambiente }
/** Mudanças de ambiente: a partir de qual geração vale cada um. */
export type Historia = Array<[desde: number, ambiente: Ambiente]>;
export const ambienteEm = (h: Historia, g: number) => h.reduce((a, [desde, amb]) => (g >= desde ? amb : a), h[0][1]);

export function simular(historia: Historia, mutacao: boolean, semente: number, ate = GERACOES): Geracao[] {
  const lista: Geracao[] = [];
  let pop = inicial();
  for (let g = 0; g <= ate; g++) {
    // Uma semente por geração: mudar o ambiente não altera o passado.
    const s = gerador(semente * 1000 + g);
    const ambiente = ambienteEm(historia, g);
    const comidos = cacar(pop, ambiente, s);
    lista.push({ pop, comidos, ambiente });
    const fora = new Set(comidos);
    pop = reproduzir(pop.filter((_, i) => !fora.has(i)), mutacao, s);
  }
  return lista;
}
export const contar = (pop: Tom[]) => [0, 1, 2, 3, 4].map((t) => pop.filter((x) => x === t).length);
export const media = (pop: Tom[]) => pop.reduce((a, b) => a + b, 0) / pop.length;
