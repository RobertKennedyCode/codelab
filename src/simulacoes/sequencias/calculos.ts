/** Padrões de figuras: peças, grupos que cada expressão enxerga e regras. */
export type Padrao = 'quadrados' | 'triangulos' | 'mesas' | 'cruz';

export interface Peca {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Regra direta: quantidade = passo · n + inicio. */
export const REGRAS: Record<Padrao, { passo: number; inicio: number; nome: string; peca: string }> = {
  quadrados: { passo: 3, inicio: 1, nome: 'Fila de quadrados', peca: 'palitos' },
  triangulos: { passo: 2, inicio: 1, nome: 'Fila de triângulos', peca: 'palitos' },
  mesas: { passo: 2, inicio: 2, nome: 'Mesas juntas', peca: 'cadeiras' },
  cruz: { passo: 4, inicio: 1, nome: 'Cruz de azulejos', peca: 'azulejos' },
};
export const quantidade = (p: Padrao, n: number) => REGRAS[p].passo * n + REGRAS[p].inicio;

/**
 * Peças da figura n em coordenadas de módulo 1. Palitos e cadeiras usam os dois pontos;
 * azulejos usam só (x1, y1).
 */
export function pecas(p: Padrao, n: number): Peca[] {
  const lista: Peca[] = [];
  const poe = (x1: number, y1: number, x2 = x1, y2 = y1) => lista.push({ x1, y1, x2, y2 });
  if (p === 'quadrados') {
    poe(0, 0, 0, 1);
    for (let i = 0; i < n; i++) {
      poe(i, 0, i + 1, 0);
      poe(i, 1, i + 1, 1);
      poe(i + 1, 0, i + 1, 1);
    }
  } else if (p === 'triangulos') {
    // Zigue-zague: cada triângulo novo acrescenta dois palitos.
    const x = (i: number) => i / 2;
    const y = (i: number) => (i % 2 ? 0 : 1);
    poe(x(0), y(0), x(1), y(1));
    for (let i = 0; i < n; i++) {
      poe(x(i + 1), y(i + 1), x(i + 2), y(i + 2));
      poe(x(i), y(i), x(i + 2), y(i + 2));
    }
  } else if (p === 'mesas') {
    poe(-0.3, 0.5);
    for (let i = 0; i < n; i++) {
      poe(i + 0.5, -0.3);
      poe(i + 0.5, 1.3);
    }
    poe(n + 0.3, 0.5);
  } else {
    poe(0, 0);
    for (let i = 1; i <= n; i++) {
      poe(0, -i);
      poe(i, 0);
      poe(0, i);
      poe(-i, 0);
    }
  }
  return lista;
}

/** Cada expressão diz a que grupo pertence cada peça (na ordem de `pecas`). */
export interface Expressao {
  texto: string;
  comoVer: string;
  grupo: (indice: number, peca: Peca, total: number) => number;
  /** A conta com o número da figura no lugar de n. */
  conta: (n: number) => string;
}

export const EXPRESSOES: Record<Padrao, Expressao[]> = {
  quadrados: [
    { texto: '1 + 3n', comoVer: '1 palito no começo e mais 3 para cada quadrado.', grupo: (i) => (i ? 1 + (Math.floor((i - 1) / 3) % 2) : 0), conta: (n) => `1 + 3 · ${n}` },
    { texto: '4 + 3(n − 1)', comoVer: '4 palitos no 1º quadrado e 3 em cada um dos outros.', grupo: (i) => (i < 4 ? 0 : 1 + (Math.floor((i - 4) / 3) % 2)), conta: (n) => `4 + 3 · (${n} − 1)` },
    { texto: '2n + (n + 1)', comoVer: 'Os palitos deitados (2 por quadrado) e os em pé (um a mais que os quadrados).', grupo: (_, k) => (k.y1 === k.y2 ? 0 : 1), conta: (n) => `2 · ${n} + (${n} + 1)` },
  ],
  triangulos: [
    { texto: '1 + 2n', comoVer: '1 palito no começo e mais 2 para cada triângulo.', grupo: (i) => (i ? 1 + (Math.floor((i - 1) / 2) % 2) : 0), conta: (n) => `1 + 2 · ${n}` },
    { texto: '3 + 2(n − 1)', comoVer: '3 palitos no 1º triângulo e 2 em cada um dos outros.', grupo: (i) => (i < 3 ? 0 : 1 + (Math.floor((i - 3) / 2) % 2)), conta: (n) => `3 + 2 · (${n} − 1)` },
    { texto: 'n + (n + 1)', comoVer: 'Os palitos deitados (um por triângulo) e os inclinados (um a mais).', grupo: (_, k) => (k.y1 === k.y2 ? 0 : 1), conta: (n) => `${n} + (${n} + 1)` },
  ],
  mesas: [
    { texto: '2n + 2', comoVer: '2 cadeiras por mesa e 2 nas pontas.', grupo: (i, _, t) => (i === 0 || i === t - 1 ? 0 : 1), conta: (n) => `2 · ${n} + 2` },
    { texto: '2(n + 1)', comoVer: 'Dois lados iguais: cada um com as cadeiras de cima ou de baixo e uma ponta.', grupo: (i, k, t) => (i === 0 || (i !== t - 1 && k.y1 < 0) ? 0 : 1), conta: (n) => `2 · (${n} + 1)` },
    { texto: '4 + 2(n − 1)', comoVer: 'A 1ª mesa leva 4 cadeiras; cada mesa nova traz só 2.', grupo: (i, _, t) => (i < 3 || i === t - 1 ? 0 : 1), conta: (n) => `4 + 2 · (${n} − 1)` },
  ],
  cruz: [
    { texto: '4n + 1', comoVer: '4 braços com n azulejos cada um, mais o do meio.', grupo: (i) => (i ? 1 + ((i - 1) % 4 % 2) : 0), conta: (n) => `4 · ${n} + 1` },
    { texto: '5 + 4(n − 1)', comoVer: 'A 1ª cruz tem 5; cada figura nova ganha 4.', grupo: (i) => (i < 5 ? 0 : 1 + (Math.floor((i - 5) / 4) % 2)), conta: (n) => `5 + 4 · (${n} − 1)` },
    { texto: '(2n + 1) + 2n', comoVer: 'A coluna inteira e depois os dois braços deitados.', grupo: (_, k) => (k.x1 === 0 ? 0 : 1), conta: (n) => `(2 · ${n} + 1) + 2 · ${n}` },
  ],
};

export const regraEscrita = (passo: number, inicio: number) => {
  const termo = passo === 0 ? '' : passo === 1 ? 'n' : `${passo}n`;
  if (!termo) return String(inicio);
  return inicio ? `${termo} ${inicio > 0 ? '+' : '−'} ${Math.abs(inicio)}` : termo;
};
