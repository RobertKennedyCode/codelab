/** Regras das Misturas: o que se mistura, como fica e como separar. */
export type Material = 'agua' | 'sal' | 'acucar' | 'oleo' | 'areia' | 'ferro';

export const MATERIAIS: Record<Material, { nome: string; cor: string; liquido: boolean }> = {
  agua: { nome: 'Água', cor: '#9bd3f5', liquido: true },
  sal: { nome: 'Sal', cor: '#ffffff', liquido: false },
  acucar: { nome: 'Açúcar', cor: '#f6e7c1', liquido: false },
  oleo: { nome: 'Óleo', cor: '#f4c430', liquido: true },
  areia: { nome: 'Areia', cor: '#c79a5b', liquido: false },
  ferro: { nome: 'Limalha de ferro', cor: '#4b5563', liquido: false },
};

/** Sólidos que se dissolvem em água, considerando uma pequena quantidade. */
const DISSOLVE_EM_AGUA: Material[] = ['sal', 'acucar'];

export const homogenea = (a: Material, b: Material) =>
  (a === 'agua' && DISSOLVE_EM_AGUA.includes(b)) || (b === 'agua' && DISSOLVE_EM_AGUA.includes(a));

/** Frase curta que explica o que se vê no copo. */
export function explicar(a: Material, b: Material): string {
  const [x, y] = [MATERIAIS[a], MATERIAIS[b]];
  if (homogenea(a, b)) {
    const solido = a === 'agua' ? y : x;
    return `${solido.nome} se dissolve na água: não dá para distinguir um do outro.`;
  }
  if (x.liquido && y.liquido) return 'O óleo não se mistura com a água e fica por cima, porque é menos denso.';
  if (x.liquido || y.liquido) {
    const [liquido, solido] = x.liquido ? [x, y] : [y, x];
    return `${solido.nome} não se dissolve em ${liquido.nome.toLowerCase()} e vai para o fundo.`;
  }
  return 'São dois sólidos: cada grão continua sendo do seu material.';
}

export type Metodo = 'filtracao' | 'decantacao' | 'ima' | 'evaporacao' | 'dissolucao';

export const METODOS: Array<[Metodo, string]> = [
  ['filtracao', '🧻 Filtração'],
  ['decantacao', '⏳ Decantação'],
  ['ima', '🧲 Separação magnética'],
  ['evaporacao', '🔥 Evaporação'],
  ['dissolucao', '🥄 Dissolver e filtrar'],
];

export interface Desafio {
  nome: string;
  materiais: [Material, Material];
  certo: Metodo;
  porque: string;
  /** Onde o método aparece na vida real. */
  noDiaADia: string;
  /** Métodos que separam só em parte: não contam como erro. */
  parcial?: Partial<Record<Metodo, string>>;
}

export function avaliar(desafio: Desafio, metodo: Metodo): 'certo' | 'parcial' | 'errado' {
  if (metodo === desafio.certo) return 'certo';
  return desafio.parcial?.[metodo] ? 'parcial' : 'errado';
}

export const DESAFIOS: Desafio[] = [
  {
    nome: 'Água com areia',
    materiais: ['agua', 'areia'],
    certo: 'filtracao',
    porque: 'O filtro deixa a água passar e segura os grãos de areia.',
    noDiaADia: 'Coar o café usa a mesma ideia.',
    parcial: {
      decantacao: 'A areia se deposita no fundo e dá para escoar boa parte da água, mas é lento e sobra água com a areia. A filtração separa melhor. Qual é o método?',
    },
  },
  {
    nome: 'Água com óleo',
    materiais: ['agua', 'oleo'],
    certo: 'decantacao',
    porque: 'Em repouso, o óleo fica em cima. Abrindo o funil, a água sai primeiro.',
    noDiaADia: 'Separadores de água e óleo usam essa diferença de densidade.',
  },
  {
    nome: 'Areia com limalha de ferro',
    materiais: ['areia', 'ferro'],
    certo: 'ima',
    porque: 'O ímã atrai o ferro e deixa a areia.',
    noDiaADia: 'A reciclagem separa metais ferrosos com ímãs.',
  },
  {
    nome: 'Água salgada',
    materiais: ['agua', 'sal'],
    certo: 'evaporacao',
    porque: 'A água vira vapor e o sal fica no fundo. Atenção: esta mistura é homogênea.',
    noDiaADia: 'É assim que as salinas produzem sal de cozinha.',
  },
  {
    nome: 'Areia com sal',
    materiais: ['areia', 'sal'],
    certo: 'dissolucao',
    porque: 'Com água, só o sal se dissolve. Filtrando, a areia fica; evaporando a água, o sal volta.',
    noDiaADia: 'A indústria combina várias etapas para separar minérios.',
  },
];
