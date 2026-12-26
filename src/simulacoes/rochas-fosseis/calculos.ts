/** Camadas sedimentares, fósseis e tipos de rocha. Idades arredondadas, em milhões de anos. */
export type Destino = 'soterrado' | 'exposto';
export interface Fase { ate: number; nome: string; texto: string }
/** O relógio vai de 0 a 10 "passos do tempo"; não são anos. */
export const DURACAO = 10;
export const FASES: Record<Destino, Fase[]> = {
  soterrado: [
    { ate: 2, nome: 'Peixe vivo', texto: 'Um peixe nada em um lago calmo.' },
    { ate: 3.5, nome: 'Morte', texto: 'O peixe morre e desce até o fundo.' },
    { ate: 5, nome: 'Soterramento rápido', texto: 'Lama e areia cobrem o corpo antes que seja destruído. As partes moles se decompõem; ficam os ossos.' },
    { ate: 8, nome: 'Milhares a milhões de anos', texto: 'Novas camadas pesam sobre as antigas. O sedimento vira rocha sedimentar e minerais substituem ou preenchem os ossos: forma-se o fóssil.' },
    { ate: 10, nome: 'Erosão', texto: 'Muito tempo depois, o terreno sobe e a erosão desgasta as camadas de cima: o fóssil aparece.' },
  ],
  exposto: [
    { ate: 2, nome: 'Peixe vivo', texto: 'Um peixe nada em um lago calmo.' },
    { ate: 3.5, nome: 'Morte', texto: 'O peixe morre e desce até o fundo.' },
    { ate: 6, nome: 'Exposto', texto: 'Nada cobre o corpo: outros animais comem e os decompositores agem.' },
    { ate: 10, nome: 'Sem fóssil', texto: 'Os restos se espalham e se desfazem. A maioria dos seres vivos não vira fóssil.' },
  ],
};
export const faseEm = (d: Destino, t: number) => FASES[d].find((f) => t < f.ate) ?? FASES[d].at(-1)!;

/** Camadas de baixo (mais antiga) para cima, em um lugar onde nada foi revirado. */
export interface Camada { id: string; fossil: string; idade: number; cor: string; detalhe: string }
export const COLUNA: Camada[] = [
  { id: 'trilobita', fossil: 'Trilobita', idade: 450, cor: '#868e96', detalhe: 'animal marinho que desapareceu há cerca de 250 milhões de anos.' },
  { id: 'samambaia', fossil: 'Samambaia', idade: 300, cor: '#6f5b4b', detalhe: 'folha de uma planta de floresta antiga, ligada à formação de carvão.' },
  { id: 'dinossauro', fossil: 'Osso de dinossauro', idade: 150, cor: '#c77b4a', detalhe: 'dinossauros (fora as aves) desapareceram há cerca de 66 milhões de anos.' },
  { id: 'peixe', fossil: 'Peixe', idade: 110, cor: '#d9b45b', detalhe: 'como os famosos peixes fósseis da Chapada do Araripe, no Nordeste.' },
  { id: 'preguica', fossil: 'Dente de preguiça-gigante', idade: 0.02, cor: '#e8d5a3', detalhe: 'viveu na América do Sul até cerca de 10 mil anos atrás.' },
];
export const maisAntiga = (a: Camada, b: Camada) => (a.idade >= b.idade ? a : b);
export const idadeEscrita = (m: number) => (m < 1 ? `cerca de ${Math.round(m * 1000)} mil anos` : `cerca de ${m} milhões de anos`);

export type Rocha = 'sedimentar' | 'ignea' | 'metamorfica';
export type Processo = 'erosao' | 'calor' | 'fusao';
export const ROCHAS: Record<Rocha, { nome: string; exemplo: string; como: string }> = {
  sedimentar: { nome: 'Sedimentar', exemplo: 'arenito, calcário', como: 'grãos e restos que se acumulam, são compactados e cimentados. É onde costumam estar os fósseis.' },
  ignea: { nome: 'Ígnea', exemplo: 'granito, basalto', como: 'magma ou lava que esfria e endurece.' },
  metamorfica: { nome: 'Metamórfica', exemplo: 'mármore, gnaisse', como: 'uma rocha que muda com calor e pressão, sem derreter.' },
};
export const PROCESSOS: Record<Processo, { nome: string; resultado: Rocha }> = {
  erosao: { nome: 'Desgastar, depositar e compactar', resultado: 'sedimentar' },
  calor: { nome: 'Calor e pressão', resultado: 'metamorfica' },
  fusao: { nome: 'Derreter e esfriar', resultado: 'ignea' },
};
