/** Níveis de organização e partes da célula (modelo simplificado). */
export type Vida = 'pessoa' | 'planta' | 'bacteria';
export interface Nivel { id: string; nivel: string; nome: string; tamanho: string; texto: string }

export const CAMINHOS: Record<Vida, Nivel[]> = {
  pessoa: [
    { id: 'organismo', nivel: 'Organismo', nome: 'Pessoa', tamanho: '1,6 m de altura', texto: 'O ser vivo inteiro: todos os sistemas funcionam juntos.' },
    { id: 'sistema', nivel: 'Sistema', nome: 'Sistema digestório', tamanho: '8 m de tubo, dobrado na barriga', texto: 'Vários órgãos que cooperam para digerir os alimentos.' },
    { id: 'orgao', nivel: 'Órgão', nome: 'Estômago', tamanho: '25 cm', texto: 'Um órgão formado por tecidos diferentes.' },
    { id: 'tecido', nivel: 'Tecido', nome: 'Tecido muscular', tamanho: 'camada de poucos milímetros', texto: 'Células parecidas que trabalham juntas; aqui, para espremer a comida.' },
    { id: 'celula', nivel: 'Célula', nome: 'Célula muscular lisa', tamanho: '0,1 mm de comprimento', texto: 'A unidade viva que forma o tecido. Ela se contrai.' },
  ],
  planta: [
    { id: 'organismo', nivel: 'Organismo', nome: 'Planta', tamanho: '30 cm de altura', texto: 'O ser vivo inteiro, com raiz, caule e folhas.' },
    { id: 'sistema', nivel: 'Sistema', nome: 'Parte aérea (caule e folhas)', tamanho: '30 cm', texto: 'Órgãos que cooperam para captar luz e levar seiva.' },
    { id: 'orgao', nivel: 'Órgão', nome: 'Folha', tamanho: '8 cm', texto: 'Um órgão formado por vários tecidos.' },
    { id: 'tecido', nivel: 'Tecido', nome: 'Parênquima da folha', tamanho: '0,2 mm de espessura', texto: 'Células parecidas que fazem fotossíntese.' },
    { id: 'celula', nivel: 'Célula', nome: 'Célula vegetal', tamanho: '0,05 mm', texto: 'A unidade viva que forma o tecido.' },
  ],
  bacteria: [
    { id: 'celula', nivel: 'Organismo = célula', nome: 'Bactéria', tamanho: '0,002 mm', texto: 'Uma só célula é o organismo inteiro: não há tecidos nem órgãos.' },
  ],
};

export type Parte = 'membrana' | 'citoplasma' | 'nucleo' | 'mitocondria' | 'parede' | 'cloroplasto' | 'vacuolo' | 'dna';
export const PARTES: Record<Parte, { nome: string; papel: string }> = {
  membrana: { nome: 'Membrana', papel: 'envolve a célula e controla o que entra e sai.' },
  citoplasma: { nome: 'Citoplasma', papel: 'material gelatinoso onde ficam as estruturas e acontecem muitas reações.' },
  nucleo: { nome: 'Núcleo', papel: 'guarda o material genético (DNA) e coordena a célula.' },
  mitocondria: { nome: 'Mitocôndria', papel: 'libera energia dos alimentos na respiração celular.' },
  parede: { nome: 'Parede celular', papel: 'camada firme, por fora da membrana, que dá sustentação.' },
  cloroplasto: { nome: 'Cloroplasto', papel: 'faz a fotossíntese usando a luz.' },
  vacuolo: { nome: 'Vacúolo', papel: 'bolsa grande que armazena água e outras substâncias.' },
  dna: { nome: 'DNA solto', papel: 'na bactéria, o material genético fica no citoplasma, sem núcleo.' },
};
export const TEM: Record<Vida, Parte[]> = {
  pessoa: ['membrana', 'citoplasma', 'nucleo', 'mitocondria'],
  planta: ['parede', 'membrana', 'citoplasma', 'nucleo', 'mitocondria', 'cloroplasto', 'vacuolo'],
  bacteria: ['parede', 'membrana', 'citoplasma', 'dna'],
};

/** Zoom contínuo (0 = organismo) limitado ao caminho do ser vivo. */
export const limitar = (vida: Vida, z: number) => Math.min(CAMINHOS[vida].length - 1, Math.max(0, z));
export const nivelEm = (vida: Vida, z: number) => CAMINHOS[vida][Math.round(limitar(vida, z))];

/** Ordem do menor para o maior. */
export const ORDEM = ['Célula', 'Tecido', 'Órgão', 'Sistema', 'Organismo'];
export const ordemCerta = (pilha: string[]) => pilha.length === ORDEM.length && pilha.every((n, i) => n === ORDEM[i]);
