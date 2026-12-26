/** Algoritmos em passos, o robô na malha e o mapa de estradas. */
export type Forma = 'inicio' | 'entrada' | 'processo' | 'decisao' | 'saida';
export interface No { forma: Forma; texto: string }
export type Problema = 'par' | 'multiplo3';

export function algoritmo(problema: Problema, n: number) {
  const d = problema === 'par' ? 2 : 3;
  const resto = n % d;
  const sim = resto === 0;
  const nos: No[] = [
    { forma: 'inicio', texto: 'Início' },
    { forma: 'entrada', texto: 'Ler o número n' },
    { forma: 'processo', texto: `Dividir n por ${d} e guardar o resto` },
    { forma: 'decisao', texto: 'O resto é 0?' },
    { forma: 'saida', texto: problema === 'par' ? 'Escrever "é par"' : 'Escrever "é múltiplo de 3"' },
    { forma: 'saida', texto: problema === 'par' ? 'Escrever "é ímpar"' : 'Escrever "não é múltiplo de 3"' },
    { forma: 'inicio', texto: 'Fim' },
  ];
  // Índices dos nós percorridos.
  const caminho = [0, 1, 2, 3, sim ? 4 : 5, 6];
  const conta = `${n} ÷ ${d} = ${Math.floor(n / d)}, resto ${resto}`;
  return { nos, caminho, sim, resto, conta };
}

export type Comando = 'andar' | 'direita' | 'esquerda';
export const NOMES: Record<Comando, string> = { andar: 'Avançar 1', direita: 'Virar à direita', esquerda: 'Virar à esquerda' };
export const MALHA = { colunas: 6, linhas: 6 };
export const PARTIDA = { x: 0, y: 5, direcao: 1 }; // 0 norte, 1 leste, 2 sul, 3 oeste
export const CHEGADA = { x: 4, y: 1 };
export const PEDRAS = [{ x: 2, y: 5 }, { x: 2, y: 4 }, { x: 4, y: 3 }, { x: 1, y: 2 }];
export interface Estado { x: number; y: number; direcao: number; bateu: boolean }

/** Estados do robô antes e depois de cada comando. Ao bater, ele fica onde está. */
export function executar(comandos: Comando[]): Estado[] {
  const estados: Estado[] = [{ ...PARTIDA, bateu: false }];
  for (const c of comandos) {
    const a = estados[estados.length - 1];
    let { x, y, direcao } = a;
    let bateu = false;
    if (c === 'direita') direcao = (direcao + 1) % 4;
    else if (c === 'esquerda') direcao = (direcao + 3) % 4;
    else {
      const [nx, ny] = [x + [0, 1, 0, -1][direcao], y + [-1, 0, 1, 0][direcao]];
      bateu = nx < 0 || ny < 0 || nx >= MALHA.colunas || ny >= MALHA.linhas || PEDRAS.some((p) => p.x === nx && p.y === ny);
      if (!bateu) [x, y] = [nx, ny];
    }
    estados.push({ x, y, direcao, bateu });
  }
  return estados;
}
export const chegou = (comandos: Comando[]) => {
  const estados = executar(comandos);
  const fim = estados[estados.length - 1];
  return fim.x === CHEGADA.x && fim.y === CHEGADA.y && !estados.some((e) => e.bateu);
};

export const CIDADES = [
  { nome: 'Aroeira', x: 190, y: 300 },
  { nome: 'Buriti', x: 390, y: 140 },
  { nome: 'Carnaúba', x: 400, y: 450 },
  { nome: 'Dunas', x: 610, y: 270 },
  { nome: 'Embaúba', x: 810, y: 150 },
  { nome: 'Figueira', x: 800, y: 440 },
];
export const ESTRADAS: Array<[number, number, number]> = [[0, 1, 30], [0, 2, 20], [1, 3, 25], [2, 3, 45], [1, 2, 35], [3, 4, 40], [3, 5, 15], [4, 5, 20]];
export const estrada = (a: number, b: number) => ESTRADAS.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2];
export const comprimento = (rota: number[]) => rota.slice(1).reduce((s, c, i) => s + (estrada(rota[i], c) ?? 0), 0);

export function menorCaminho(de: number, ate: number): { km: number; rota: number[] } {
  let melhor = { km: Infinity, rota: [] as number[] };
  const andar = (rota: number[], km: number) => {
    const aqui = rota[rota.length - 1];
    if (km >= melhor.km) return;
    if (aqui === ate) { melhor = { km, rota }; return; }
    CIDADES.forEach((_, c) => {
      const d = estrada(aqui, c);
      if (d && !rota.includes(c)) andar([...rota, c], km + d);
    });
  };
  andar([de], 0);
  return melhor;
}
