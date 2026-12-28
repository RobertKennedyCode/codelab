/**
 * Resolve qualquer circuito montado pelo aluno (lei dos nós de Kirchhoff).
 * Cada terminal é um nó; fios, chaves fechadas e amperímetros têm resistência quase nula.
 */
import { RESISTENCIA_LAMPADA } from './calculos';

export type Tipo = 'pilha' | 'lampada' | 'chave' | 'resistor' | 'amperimetro' | 'voltimetro';
/** Terminal: peça e lado. Na pilha, 0 é o polo negativo e 1 é o positivo. */
export type Terminal = [peca: number, lado: 0 | 1];

export interface Peca {
  id: number;
  tipo: Tipo;
  x: number;
  y: number;
  /** Quartos de volta no sentido horário. */
  giro: number;
  /** Tensão da pilha (V) ou resistência do resistor (Ω). */
  valor: number;
  fechada: boolean;
}
export interface Fio {
  id: number;
  de: Terminal;
  para: Terminal;
}
export interface Montagem {
  pecas: Peca[];
  fios: Fio[];
}

const QUASE_NADA = 1e-6; // Ω: fio, chave fechada e amperímetro
const INTERNA = 1e-3; // Ω: pilha quase ideal; só limita o curto-circuito
const VOLTIMETRO = 1e5; // Ω: quase não deixa passar corrente
/** Acima disto (A), a pilha está em curto. */
const LIMITE_CURTO = 20;
/** Abaixo disto (A), não há corrente que se perceba. */
export const MINIMA = 1e-3;

function resistencia(p: Peca) {
  if (p.tipo === 'pilha') return INTERNA;
  if (p.tipo === 'lampada') return RESISTENCIA_LAMPADA;
  if (p.tipo === 'resistor') return p.valor;
  if (p.tipo === 'voltimetro') return VOLTIMETRO;
  if (p.tipo === 'chave' && !p.fechada) return Infinity;
  return QUASE_NADA;
}

export interface Medida {
  /** Corrente convencional do lado 0 para o lado 1, em ampères. */
  corrente: number;
  /** Tensão entre os lados (V do lado 0 menos V do lado 1). */
  tensao: number;
  potencia: number;
}
export interface Solucao {
  pecas: Map<number, Medida>;
  /** Corrente convencional de `de` para `para`. */
  fios: Map<number, number>;
  curto: boolean;
}

export function resolver({ pecas, fios }: Montagem): Solucao {
  const indice = new Map(pecas.map((p, i) => [p.id, i * 2]));
  const no = ([peca, lado]: Terminal) => indice.get(peca)! + lado;
  const ramos = [
    ...pecas.map((p) => ({ a: no([p.id, 0]), b: no([p.id, 1]), g: 1 / resistencia(p), e: p.tipo === 'pilha' ? p.valor : 0 })),
    ...fios.map((f) => ({ a: no(f.de), b: no(f.para), g: 1 / QUASE_NADA, e: 0 })),
  ];

  // Cada parte separada do circuito precisa do seu próprio nó de referência (0 V).
  const n = pecas.length * 2;
  const grupo = Array.from({ length: n }, (_, i) => i);
  const raiz = (i: number): number => (grupo[i] === i ? i : (grupo[i] = raiz(grupo[i])));
  for (const r of ramos) if (r.g > 0) grupo[raiz(r.a)] = raiz(r.b);
  const livres = grupo.map((_, i) => i).filter((i) => raiz(i) !== i);
  const linha = new Map(livres.map((i, k) => [i, k]));

  // Soma das correntes em cada nó = 0.
  const m = livres.map(() => new Float64Array(livres.length + 1));
  const soma = (i: number, j: number, v: number) => {
    const l = linha.get(i);
    const c = linha.get(j);
    if (l !== undefined && c !== undefined) m[l][c] += v;
  };
  for (const { a, b, g, e } of ramos) {
    if (!g) continue;
    soma(a, a, g); soma(b, b, g); soma(a, b, -g); soma(b, a, -g);
    const la = linha.get(a);
    const lb = linha.get(b);
    if (la !== undefined) m[la][livres.length] -= g * e;
    if (lb !== undefined) m[lb][livres.length] += g * e;
  }
  const x = eliminar(m);
  const v = grupo.map((_, i) => (linha.has(i) ? x[linha.get(i)!] : 0));

  const correntes = ramos.map(({ a, b, g, e }) => (g ? (v[a] - v[b] + e) * g : 0)).map((i) => (Math.abs(i) < MINIMA ? 0 : i));
  return {
    pecas: new Map(pecas.map((p, i) => {
      const tensao = v[ramos[i].a] - v[ramos[i].b];
      return [p.id, { corrente: correntes[i], tensao, potencia: Math.abs(tensao * correntes[i]) }];
    })),
    fios: new Map(fios.map((f, i) => [f.id, correntes[pecas.length + i]])),
    curto: pecas.some((p, i) => p.tipo === 'pilha' && Math.abs(correntes[i]) > LIMITE_CURTO),
  };
}

/** Eliminação de Gauss com pivô; a última coluna é o lado direito. */
function eliminar(m: Float64Array[]) {
  const n = m.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let l = c + 1; l < n; l++) if (Math.abs(m[l][c]) > Math.abs(m[p][c])) p = l;
    [m[c], m[p]] = [m[p], m[c]];
    for (let l = c + 1; l < n; l++) {
      const f = m[l][c] / m[c][c];
      if (f) for (let k = c; k <= n; k++) m[l][k] -= f * m[c][k];
    }
  }
  const x = new Float64Array(n);
  for (let l = n - 1; l >= 0; l--) {
    let s = m[l][n];
    for (let k = l + 1; k < n; k++) s -= m[l][k] * x[k];
    x[l] = s / m[l][l];
  }
  return x;
}

/* ---------- Conferência dos desafios ---------- */

const comChaves = (m: Montagem, fechada: boolean): Montagem => ({ ...m, pecas: m.pecas.map((p) => (p.tipo === 'chave' ? { ...p, fechada } : p)) });

/** Lâmpadas acesas; em curto-circuito nenhuma vale. */
export function acesas(m: Montagem) {
  const s = resolver(m);
  return s.curto ? [] : m.pecas.filter((p) => p.tipo === 'lampada' && s.pecas.get(p.id)!.corrente !== 0).map((p) => p.id);
}

/** Alguma lâmpada acende com a chave fechada e apaga com ela aberta. */
export function chaveControla(m: Montagem) {
  const abertas = acesas(comChaves(m, false));
  return acesas(comChaves(m, true)).some((id) => !abertas.includes(id));
}

/** Há duas lâmpadas acesas em que cada uma continua acesa sem a outra. */
export function independentes(m: Montagem) {
  // Tirar a lâmpada não desfaz as emendas que passam pelos terminais dela: o soquete fica.
  const apagando = (id: number) => acesas({ ...m, pecas: m.pecas.map((p) => (p.id === id ? { ...p, tipo: 'chave' as const, fechada: false } : p)) });
  const ligadas = acesas(m);
  return ligadas.some((a) => ligadas.some((b) => a < b && apagando(a).includes(b) && apagando(b).includes(a)));
}

/** Algum amperímetro marca o valor pedido. */
export function amperimetroMarca(m: Montagem, alvo: number) {
  const s = resolver(m);
  return !s.curto && m.pecas.some((p) => p.tipo === 'amperimetro' && Math.abs(Math.abs(s.pecas.get(p.id)!.corrente) - alvo) < 0.005);
}

/** Algum voltímetro está ligado aos dois terminais de uma lâmpada acesa. */
export function voltimetroNaLampada(m: Montagem) {
  const s = resolver(m);
  if (s.curto) return false;
  const ligados = emendas(m);
  return m.pecas.some((v) => v.tipo === 'voltimetro' && acesas(m).some((l) => {
    const [v0, v1, l0, l1] = [ligados([v.id, 0]), ligados([v.id, 1]), ligados([l, 0]), ligados([l, 1])];
    return (v0 === l0 && v1 === l1) || (v0 === l1 && v1 === l0);
  }));
}

/** Terminais unidos por fios, chaves fechadas ou amperímetros são o mesmo ponto elétrico. */
function emendas(m: Montagem) {
  const pai = new Map<string, string>();
  const raiz = (k: string): string => (pai.has(k) && pai.get(k) !== k ? raiz(pai.get(k)!) : k);
  const unir = (a: Terminal, b: Terminal) => {
    if (raiz(String(a)) !== raiz(String(b))) pai.set(raiz(String(a)), raiz(String(b)));
  };
  for (const f of m.fios) unir(f.de, f.para);
  for (const p of m.pecas) if (resistencia(p) === QUASE_NADA) unir([p.id, 0], [p.id, 1]);
  return (t: Terminal) => raiz(String(t));
}

/** O que falta para haver corrente, em uma frase. */
export function situacao(m: Montagem, s = resolver(m)): { texto: string; tipo: 'aberto' | 'fechado' | 'curto' } {
  const pilhas = m.pecas.filter((p) => p.tipo === 'pilha');
  if (s.curto) return { tipo: 'curto', texto: 'Curto-circuito! A corrente quase não encontra resistência.' };
  const total = Math.max(0, ...pilhas.map((p) => Math.abs(s.pecas.get(p.id)!.corrente)));
  if (total > 0) return { tipo: 'fechado', texto: `Circuito fechado: ${total.toFixed(2).replace('.', ',')} A na pilha` };
  if (!pilhas.length) return { tipo: 'aberto', texto: 'Falta uma pilha para empurrar as cargas.' };
  const fechando = resolver(comChaves(m, true));
  if (pilhas.some((p) => fechando.pecas.get(p.id)!.corrente !== 0)) return { tipo: 'aberto', texto: 'Tudo ligado! Agora feche a chave.' };
  return { tipo: 'aberto', texto: 'Circuito aberto: falta um caminho completo entre os polos da pilha.' };
}


/* ---------- Montagens prontas ---------- */

const peca = (id: number, tipo: Tipo, x: number, y: number, fechada = false): Peca => ({ id, tipo, x, y, giro: 0, valor: tipo === 'pilha' ? 6 : 10, fechada });
const ligar = (...pares: Array<[Terminal, Terminal]>): Fio[] => pares.map(([de, para], i) => ({ id: 100 + i, de, para }));

export const EXEMPLOS = {
  inicio: (): Montagem => ({ pecas: [peca(1, 'pilha', 370, 440), peca(2, 'chave', 630, 440), peca(3, 'lampada', 500, 200)], fios: [] }),
  simples: (): Montagem => ({
    pecas: [peca(1, 'pilha', 370, 440), peca(2, 'chave', 630, 440, true), peca(3, 'lampada', 500, 200)],
    fios: ligar([[1, 1], [2, 0]], [[2, 1], [3, 1]], [[3, 0], [1, 0]]),
  }),
  serie: (): Montagem => ({
    pecas: [peca(1, 'pilha', 370, 440), peca(2, 'chave', 630, 440, true), peca(3, 'lampada', 370, 200), peca(4, 'lampada', 630, 200)],
    fios: ligar([[1, 1], [2, 0]], [[2, 1], [4, 1]], [[4, 0], [3, 1]], [[3, 0], [1, 0]]),
  }),
  paralelo: (): Montagem => ({
    pecas: [peca(1, 'pilha', 370, 450), peca(2, 'chave', 630, 450, true), peca(3, 'lampada', 500, 140), peca(4, 'lampada', 500, 300)],
    fios: ligar([[1, 1], [2, 0]], [[2, 1], [4, 1]], [[4, 1], [3, 1]], [[4, 0], [3, 0]], [[4, 0], [1, 0]]),
  }),
  curto: (): Montagem => ({
    pecas: [peca(1, 'pilha', 370, 440), peca(2, 'chave', 630, 440, true), peca(3, 'lampada', 500, 200)],
    fios: ligar([[1, 1], [2, 0]], [[2, 1], [3, 1]], [[3, 0], [1, 0]], [[3, 0], [3, 1]]),
  }),
};
