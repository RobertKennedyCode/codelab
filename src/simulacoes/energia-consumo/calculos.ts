/** Consumo de aparelhos, transformações de energia e usinas. */
export type Transformacao = 'termica' | 'luminosa' | 'sonora' | 'mecanica';
export const TRANSFORMACOES: Record<Transformacao, string> = {
  termica: 'Térmica (calor)', luminosa: 'Luz e imagem', sonora: 'Som', mecanica: 'Movimento',
};

export interface Aparelho {
  id: string;
  nome: string;
  /** Potência em watts; `economica` é a opção mais eficiente ou mais branda. */
  potencia: number;
  economica?: { rotulo: string; padrao: string; potencia: number };
  quantidade: number;
  horas: number;
  maxHoras: number;
  passo: number;
  uso: Transformacao;
}

/** Valores típicos, só para o estudo: o certo é ler a etiqueta de cada aparelho. */
export const APARELHOS: Aparelho[] = [
  { id: 'chuveiro', nome: 'Chuveiro', potencia: 5500, economica: { rotulo: 'Posição verão', padrao: 'Posição inverno', potencia: 3200 }, quantidade: 1, horas: 0.5, maxHoras: 2, passo: 0.25, uso: 'termica' },
  { id: 'geladeira', nome: 'Geladeira', potencia: 70, economica: { rotulo: 'Modelo eficiente', padrao: 'Modelo antigo', potencia: 40 }, quantidade: 1, horas: 24, maxHoras: 24, passo: 1, uso: 'termica' },
  { id: 'lampadas', nome: '5 lâmpadas', potencia: 60, economica: { rotulo: 'LED', padrao: 'Incandescente', potencia: 9 }, quantidade: 5, horas: 5, maxHoras: 12, passo: 1, uso: 'luminosa' },
  { id: 'tv', nome: 'Televisão', potencia: 100, quantidade: 1, horas: 5, maxHoras: 24, passo: 1, uso: 'luminosa' },
  { id: 'ventilador', nome: 'Ventilador', potencia: 80, quantidade: 1, horas: 6, maxHoras: 24, passo: 1, uso: 'mecanica' },
  { id: 'ferro', nome: 'Ferro de passar', potencia: 1200, quantidade: 1, horas: 0.25, maxHoras: 3, passo: 0.25, uso: 'termica' },
];

export interface Ajuste { horas: number; economico: boolean }
export type Casa = Record<string, Ajuste>;
export const casaInicial = (): Casa => Object.fromEntries(APARELHOS.map((a) => [a.id, { horas: a.horas, economico: false }]));

export const DIAS = 30;
/** Valor de exemplo por kWh, já com tributos; a tarifa real varia de lugar para lugar. */
export const TARIFA = 0.9;

export const potenciaDe = (a: Aparelho, j: Ajuste) => (j.economico && a.economica ? a.economica.potencia : a.potencia) * a.quantidade;
/** Energia em kWh: potência (kW) × horas por dia × dias. */
export const consumo = (watts: number, horas: number, dias = DIAS) => (watts / 1000) * horas * dias;
export const consumoDe = (a: Aparelho, casa: Casa, dias = DIAS) => consumo(potenciaDe(a, casa[a.id]), casa[a.id].horas, dias);
export const total = (casa: Casa, dias = DIAS) => APARELHOS.reduce((s, a) => s + consumoDe(a, casa, dias), 0);
export const maiorGasto = (casa: Casa) => APARELHOS.reduce((m, a) => (consumoDe(a, casa) > consumoDe(m, casa) ? a : m));

export interface Item { id: string; nome: string; caixa: Transformacao; nota: string }
/** A transformação principal (a desejada) de cada equipamento. */
export const ITENS: Item[] = [
  { id: 'ferro', nome: 'Ferro', caixa: 'termica', nota: 'O ferro transforma energia elétrica em calor.' },
  { id: 'liquidificador', nome: 'Liquidificador', caixa: 'mecanica', nota: 'O motor faz as lâminas girarem. Também sobra barulho e um pouco de calor.' },
  { id: 'lampada', nome: 'Lâmpada', caixa: 'luminosa', nota: 'A lâmpada produz luz. Parte da energia vira calor.' },
  { id: 'radio', nome: 'Rádio', caixa: 'sonora', nota: 'O alto-falante vibra e produz som.' },
  { id: 'chuveiro', nome: 'Chuveiro', caixa: 'termica', nota: 'A resistência esquenta a água.' },
  { id: 'ventilador', nome: 'Ventilador', caixa: 'mecanica', nota: 'O motor gira as pás.' },
  { id: 'televisao', nome: 'Televisão', caixa: 'luminosa', nota: 'A tela emite luz (imagem). Ela também produz som e calor.' },
  { id: 'campainha', nome: 'Campainha', caixa: 'sonora', nota: 'A função dela é produzir som.' },
];
export const CAIXAS: Transformacao[] = ['termica', 'luminosa', 'sonora', 'mecanica'];
export const acertos = (onde: Record<string, Transformacao | null>) => ITENS.filter((i) => onde[i.id] === i.caixa).length;

export type Usina = 'hidreletrica' | 'termeletrica' | 'eolica' | 'solar' | 'nuclear';
export const USINAS: Record<Usina, { nome: string; renovavel: boolean; fonte: string; passos: string; impactos: string }> = {
  hidreletrica: { nome: 'Hidrelétrica', renovavel: true, fonte: 'água represada', passos: 'A água desce da represa, gira a turbina e o gerador produz eletricidade.', impactos: 'Quase não emite fumaça na operação, mas a represa alaga terras, desloca comunidades, afeta peixes e libera gases da vegetação submersa. Depende das chuvas.' },
  termeletrica: { nome: 'Termelétrica', renovavel: false, fonte: 'gás, carvão ou óleo', passos: 'O combustível queima, o calor produz vapor (ou gases quentes) que gira a turbina ligada ao gerador.', impactos: 'Funciona com ou sem chuva e vento, mas emite gás carbônico e poluentes e usa muita água no resfriamento. Há também térmicas a biomassa (bagaço de cana), que é renovável.' },
  eolica: { nome: 'Eólica', renovavel: true, fonte: 'vento', passos: 'O vento gira as pás; o gerador, no alto da torre, produz eletricidade.', impactos: 'Não emite fumaça na operação. Varia com o vento, faz ruído, muda a paisagem e pode afetar aves, morcegos e comunidades vizinhas.' },
  solar: { nome: 'Solar fotovoltaica', renovavel: true, fonte: 'luz do Sol', passos: 'Os painéis transformam a luz diretamente em eletricidade, sem turbina. Um inversor a adapta para a rede.', impactos: 'Não emite fumaça na operação. Não produz à noite, ocupa área, e os painéis exigem minérios e precisam ser reciclados no fim da vida.' },
  nuclear: { nome: 'Nuclear', renovavel: false, fonte: 'urânio', passos: 'A quebra de átomos de urânio libera calor, que produz vapor e gira a turbina.', impactos: 'Emite pouquíssimo gás carbônico na operação, mas gera resíduos radioativos que exigem cuidado por muito tempo, e acidentes são raros porém graves.' },
};
/** Todas menos a solar fotovoltaica geram eletricidade girando uma turbina. */
export const usaTurbina = (u: Usina) => u !== 'solar';
