/** Átomos (até o cálcio), camadas eletrônicas, isótopos estáveis e moléculas simples. */
export const ELEMENTOS: Array<[simbolo: string, nome: string, neutronsEstaveis: number[]]> = [
  ['H', 'Hidrogênio', [0, 1]], ['He', 'Hélio', [1, 2]], ['Li', 'Lítio', [3, 4]], ['Be', 'Berílio', [5]], ['B', 'Boro', [5, 6]],
  ['C', 'Carbono', [6, 7]], ['N', 'Nitrogênio', [7, 8]], ['O', 'Oxigênio', [8, 9, 10]], ['F', 'Flúor', [10]], ['Ne', 'Neônio', [10, 11, 12]],
  ['Na', 'Sódio', [12]], ['Mg', 'Magnésio', [12, 13, 14]], ['Al', 'Alumínio', [14]], ['Si', 'Silício', [14, 15, 16]], ['P', 'Fósforo', [16]],
  ['S', 'Enxofre', [16, 17, 18, 20]], ['Cl', 'Cloro', [18, 20]], ['Ar', 'Argônio', [18, 20, 22]], ['K', 'Potássio', [20, 22]], ['Ca', 'Cálcio', [20, 22, 23, 24, 26]],
];
export const MAX = { p: 20, n: 26, e: 20 };
export type Particula = keyof typeof MAX;
export type Atomo = Record<Particula, number>;

/** Distribuição nas camadas K, L, M e N, válida até o cálcio (Z = 20) e íons comuns. */
export function camadas(eletrons: number) {
  const limites = [2, 8, 8, 2];
  let resta = eletrons;
  const c: number[] = [];
  for (const l of limites) {
    if (resta <= 0) break;
    c.push(Math.min(l, resta));
    resta -= l;
  }
  return c;
}

export function descrever({ p, n, e }: Atomo) {
  const el = ELEMENTOS[p - 1];
  const carga = p - e;
  return {
    nome: el ? el[1] : 'Nenhum elemento (sem prótons)',
    simbolo: el ? el[0] : '–',
    z: p,
    a: p + n,
    carga,
    especie: carga === 0 ? 'átomo neutro' : carga > 0 ? 'íon positivo (cátion)' : 'íon negativo (ânion)',
    estavel: el ? el[2].includes(n) : false,
  };
}
export const sinal = (c: number) => (c > 0 ? `+${c}` : c < 0 ? `−${-c}` : '0');

export type Simbolo = 'H' | 'C' | 'N' | 'O';
export type Composicao = Record<Simbolo, number>;
export const VAZIA: Composicao = { H: 0, C: 0, N: 0, O: 0 };

export interface Molecula {
  formula: string;
  nome: string;
  /** Posições (em comprimentos de ligação) e ligações [átomo, átomo, quantas]. */
  atomos: Array<[Simbolo, number, number]>;
  ligacoes: Array<[number, number, number]>;
}
export const MOLECULAS: Molecula[] = [
  { formula: 'H₂', nome: 'gás hidrogênio', atomos: [['H', -0.4, 0], ['H', 0.4, 0]], ligacoes: [[0, 1, 1]] },
  { formula: 'O₂', nome: 'gás oxigênio', atomos: [['O', -0.5, 0], ['O', 0.5, 0]], ligacoes: [[0, 1, 2]] },
  { formula: 'N₂', nome: 'gás nitrogênio', atomos: [['N', -0.5, 0], ['N', 0.5, 0]], ligacoes: [[0, 1, 3]] },
  { formula: 'O₃', nome: 'ozônio', atomos: [['O', 0, -0.3], ['O', -0.85, 0.3], ['O', 0.85, 0.3]], ligacoes: [[0, 1, 2], [0, 2, 1]] },
  { formula: 'H₂O', nome: 'água', atomos: [['O', 0, -0.2], ['H', -0.79, 0.41], ['H', 0.79, 0.41]], ligacoes: [[0, 1, 1], [0, 2, 1]] },
  { formula: 'H₂O₂', nome: 'peróxido de hidrogênio', atomos: [['O', -0.5, 0], ['O', 0.5, 0], ['H', -0.9, -0.8], ['H', 0.9, 0.8]], ligacoes: [[0, 1, 1], [0, 2, 1], [1, 3, 1]] },
  { formula: 'CO', nome: 'monóxido de carbono', atomos: [['C', -0.5, 0], ['O', 0.5, 0]], ligacoes: [[0, 1, 3]] },
  { formula: 'CO₂', nome: 'gás carbônico', atomos: [['C', 0, 0], ['O', -1.1, 0], ['O', 1.1, 0]], ligacoes: [[0, 1, 2], [0, 2, 2]] },
  { formula: 'NH₃', nome: 'amônia', atomos: [['N', 0, -0.15], ['H', -0.9, 0.3], ['H', 0, 0.85], ['H', 0.9, 0.3]], ligacoes: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  { formula: 'CH₄', nome: 'metano', atomos: [['C', 0, 0], ['H', 0, -1], ['H', -0.94, 0.34], ['H', 0.94, 0.34], ['H', 0.2, 0.9]], ligacoes: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  { formula: 'HCN', nome: 'cianeto de hidrogênio', atomos: [['H', -1.2, 0], ['C', -0.3, 0], ['N', 0.7, 0]], ligacoes: [[0, 1, 1], [1, 2, 3]] },
];
export const contar = (m: Molecula) => m.atomos.reduce((c, [s]) => ({ ...c, [s]: c[s] + 1 }), { ...VAZIA });
export const reconhecer = (c: Composicao) => MOLECULAS.find((m) => (Object.keys(c) as Simbolo[]).every((s) => contar(m)[s] === c[s]));
export const substanciaSimples = (m: Molecula) => new Set(m.atomos.map((a) => a[0])).size === 1;
