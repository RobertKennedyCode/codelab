/**
 * Métodos contraceptivos, infecções sexualmente transmissíveis e um modelo do HIV.
 * Falhas: gravidezes a cada 100 usuárias em 1 ano (valores aproximados de CDC e OMS).
 */
export type Bloqueio = 'saida' | 'entrada' | 'colo' | 'utero' | 'tuba' | 'ovulacao' | 'periodo' | 'nenhum';

export interface Metodo {
  nome: string;
  falhaTipica: number;
  falhaPerfeita: number;
  bloqueio: Bloqueio;
  protegeIst: boolean;
  como: string;
  cuidado: string;
}

export const METODOS = {
  camisinhaExterna: { nome: 'Camisinha externa', falhaTipica: 13, falhaPerfeita: 2, bloqueio: 'entrada', protegeIst: true, como: 'Barreira que recobre o pênis e retém o sêmen.', cuidado: 'Uma nova a cada relação, do começo ao fim, dentro da validade. Distribuída de graça nas Unidades de Saúde.' },
  camisinhaInterna: { nome: 'Camisinha interna', falhaTipica: 21, falhaPerfeita: 5, bloqueio: 'entrada', protegeIst: true, como: 'Barreira colocada dentro da vagina antes da relação.', cuidado: 'Não usar junto com a externa. Também é oferecida pelo SUS.' },
  pilula: { nome: 'Pílula', falhaTipica: 7, falhaPerfeita: 0.3, bloqueio: 'ovulacao', protegeIst: false, como: 'Hormônios que, na pílula combinada, impedem a ovulação e engrossam o muco do colo do útero.', cuidado: 'Tomar todo dia, no horário. Precisa de orientação de profissional de saúde: nem todas as pessoas podem usar.' },
  injetavel: { nome: 'Injeção hormonal', falhaTipica: 4, falhaPerfeita: 0.2, bloqueio: 'ovulacao', protegeIst: false, como: 'Hormônios que impedem a ovulação e engrossam o muco.', cuidado: 'Aplicação mensal ou trimestral na data certa, com acompanhamento.' },
  implante: { nome: 'Implante', falhaTipica: 0.1, falhaPerfeita: 0.1, bloqueio: 'ovulacao', protegeIst: false, como: 'Pequeno bastão sob a pele do braço que libera hormônio por cerca de 3 anos.', cuidado: 'Colocado e retirado por profissional treinado. Pode mudar o sangramento.' },
  diuCobre: { nome: 'DIU de cobre', falhaTipica: 0.8, falhaPerfeita: 0.6, bloqueio: 'utero', protegeIst: false, como: 'Peça dentro do útero; o cobre atrapalha os espermatozoides e a fecundação.', cuidado: 'Colocado por profissional. Dura vários anos. Adolescentes podem usar, se indicado.' },
  diuHormonal: { nome: 'DIU hormonal', falhaTipica: 0.2, falhaPerfeita: 0.2, bloqueio: 'colo', protegeIst: false, como: 'Libera hormônio no útero: engrossa o muco do colo e afina o endométrio.', cuidado: 'Colocado por profissional. Dura vários anos.' },
  tabelinha: { nome: 'Tabelinha', falhaTipica: 15, falhaPerfeita: 5, bloqueio: 'periodo', protegeIst: false, como: 'Evitar relações nos dias que seriam férteis, estimados pelo calendário.', cuidado: 'Pouco confiável, principalmente na adolescência, com ciclos irregulares. Os espermatozoides podem viver até 5 dias.' },
  retirada: { nome: 'Coito interrompido', falhaTipica: 20, falhaPerfeita: 4, bloqueio: 'entrada', protegeIst: false, como: 'Retirar o pênis antes da ejaculação.', cuidado: 'Falha muito: exige controle e o líquido liberado antes pode conter espermatozoides.' },
  laqueadura: { nome: 'Laqueadura', falhaTipica: 0.5, falhaPerfeita: 0.5, bloqueio: 'tuba', protegeIst: false, como: 'Cirurgia que interrompe as tubas uterinas: óvulo e espermatozoide não se encontram.', cuidado: 'Método definitivo, só para adultos, conforme as regras da lei.' },
  vasectomia: { nome: 'Vasectomia', falhaTipica: 0.15, falhaPerfeita: 0.1, bloqueio: 'saida', protegeIst: false, como: 'Cirurgia que interrompe os canais por onde passam os espermatozoides.', cuidado: 'Método definitivo, só para adultos. Demora cerca de 3 meses para valer, o que se confirma com exame.' },
  nenhum: { nome: 'Sem método', falhaTipica: 85, falhaPerfeita: 85, bloqueio: 'nenhum', protegeIst: false, como: 'Nada impede o encontro.', cuidado: 'Em um ano, a maioria dos casais que têm relações sem proteção engravida.' },
} as const satisfies Record<string, Metodo>;
export type IdMetodo = keyof typeof METODOS;
export const IDS = Object.keys(METODOS) as IdMetodo[];

/** Quantas de 100 engravidam até o mês `meses`, supondo risco igual em cada mês. */
export function gravidezes(metodo: IdMetodo, perfeito: boolean, meses: number) {
  const anual = (perfeito ? METODOS[metodo].falhaPerfeita : METODOS[metodo].falhaTipica) / 100;
  return 100 * (1 - (1 - anual) ** (Math.min(12, Math.max(0, meses)) / 12));
}
/** Ordem fixa (espalhada) em que os 100 pontos vão mudando de cor. */
export const ordemDosPontos = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);

export type Ist = 'hiv' | 'sifilis' | 'hpv' | 'gonorreia' | 'clamidia' | 'herpes' | 'hepatiteB';
export const ISTS: Record<Ist, { nome: string; agente: string; transmissao: string; sinais: string; tratamento: string; curavel: boolean; prevencao: string }> = {
  hiv: { nome: 'HIV / aids', agente: 'Vírus', transmissao: 'Sexo sem camisinha, sangue (agulhas compartilhadas) e da pessoa gestante para o bebê (gravidez, parto ou amamentação) sem tratamento.', sinais: 'Pode ficar anos sem sintomas. Sem tratamento, o vírus enfraquece as defesas e surge a aids. Só o teste confirma.', tratamento: 'Antirretrovirais, gratuitos no SUS. Não eliminam o vírus, mas permitem vida longa; com carga viral indetectável mantida, não há transmissão por via sexual.', curavel: false, prevencao: 'Camisinha, não compartilhar agulhas, testagem, pré-natal, PrEP e PEP (esta em até 72 horas), com orientação profissional.' },
  sifilis: { nome: 'Sífilis', agente: 'Bactéria', transmissao: 'Sexo sem camisinha e da pessoa gestante para o bebê.', sinais: 'Ferida que não dói e some sozinha; depois, manchas pelo corpo. Pode ficar sem sintomas e causar danos graves anos depois.', tratamento: 'Tem cura, geralmente com penicilina. Parceiros também precisam tratar.', curavel: true, prevencao: 'Camisinha, teste rápido (no SUS) e pré-natal.' },
  hpv: { nome: 'HPV', agente: 'Vírus', transmissao: 'Contato da pele e das mucosas na região genital, mesmo sem penetração.', sinais: 'Muitas vezes nenhum. Pode causar verrugas e, alguns tipos, câncer anos depois.', tratamento: 'As lesões podem ser tratadas; o organismo costuma eliminar o vírus. O exame preventivo encontra alterações cedo.', curavel: false, prevencao: 'Vacina (no SUS para meninas e meninos de 9 a 14 anos), camisinha (protege em parte) e exame preventivo.' },
  gonorreia: { nome: 'Gonorreia', agente: 'Bactéria', transmissao: 'Sexo sem camisinha e no parto.', sinais: 'Corrimento e ardência ao urinar; muitas pessoas não sentem nada.', tratamento: 'Tem cura com antibiótico receitado. Automedicação aumenta a resistência das bactérias.', curavel: true, prevencao: 'Camisinha e testagem.' },
  clamidia: { nome: 'Clamídia', agente: 'Bactéria', transmissao: 'Sexo sem camisinha e no parto.', sinais: 'Na maioria das vezes, nenhum. Sem tratamento, pode causar infertilidade.', tratamento: 'Tem cura com antibiótico receitado.', curavel: true, prevencao: 'Camisinha e testagem.' },
  herpes: { nome: 'Herpes genital', agente: 'Vírus', transmissao: 'Contato com a pele ou mucosa infectada, mesmo sem ferida visível.', sinais: 'Pequenas bolhas e feridas doloridas que podem voltar.', tratamento: 'Não há cura; remédios encurtam as crises.', curavel: false, prevencao: 'Camisinha (protege em parte) e evitar contato durante as crises.' },
  hepatiteB: { nome: 'Hepatite B', agente: 'Vírus', transmissao: 'Sexo sem camisinha, sangue (alicates, agulhas) e no parto.', sinais: 'Quase sempre silenciosa; pode causar cansaço, pele amarelada e, anos depois, doença no fígado.', tratamento: 'A forma crônica tem tratamento que controla o vírus.', curavel: false, prevencao: 'Vacina gratuita no SUS, camisinha e não compartilhar objetos cortantes.' },
};

/** Modelo didático (valores típicos aproximados) da contagem de células CD4 por mm³. */
export function cd4(anos: number, tratado: boolean, inicioTratamento = 3) {
  const semTratar = (a: number) => (a < 0.25 ? 900 - a * 1600 : a < 1 ? 500 + (a - 0.25) * 133 : Math.max(50, 600 - (a - 1) * 55));
  if (!tratado || anos <= inicioTratamento) return semTratar(anos);
  const base = semTratar(inicioTratamento);
  return base + (750 - base) * (1 - Math.exp(-(anos - inicioTratamento) / 1.2));
}
export const LIMITE_AIDS = 200;
/** A carga viral cai a indetectável poucos meses depois de começar o tratamento. */
export const indetectavel = (anos: number, tratado: boolean, inicio = 3) => tratado && anos >= inicio + 0.5;

export interface Situacao { id: string; nome: string; transmite: boolean; porque: string }
export const SITUACOES: Situacao[] = [
  { id: 'abraco', nome: 'Abraço', transmite: false, porque: 'O HIV não passa pela pele íntegra.' },
  { id: 'sexo', nome: 'Sexo sem camisinha', transmite: true, porque: 'É a principal forma de transmissão quando há vírus no sangue.' },
  { id: 'copo', nome: 'Dividir copo', transmite: false, porque: 'A saliva não transmite o HIV.' },
  { id: 'agulha', nome: 'Dividir agulha', transmite: true, porque: 'Sangue passa de uma pessoa para outra.' },
  { id: 'mosquito', nome: 'Picada de mosquito', transmite: false, porque: 'O HIV não se multiplica no mosquito nem é passado por ele.' },
  { id: 'amamentar', nome: 'Amamentar sem tratar', transmite: true, porque: 'Sem tratamento, o vírus pode passar pelo leite.' },
  { id: 'piscina', nome: 'Usar piscina', transmite: false, porque: 'O vírus não se transmite pela água.' },
  { id: 'indetectavel', nome: 'Sexo: carga indetectável', transmite: false, porque: 'Com tratamento e carga viral indetectável mantida, não há transmissão sexual do HIV. A camisinha continua útil contra outras ISTs.' },
];
export const certas = (onde: Record<string, boolean | null>) => SITUACOES.filter((s) => onde[s.id] === s.transmite).length;
