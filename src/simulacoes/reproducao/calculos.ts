/** Formas de reprodução, variedade, puberdade e ciclo menstrual (modelos simplificados). */
export type Ser = 'bacteria' | 'hidra' | 'morango' | 'flor' | 'sapo' | 'ave' | 'cao';

export interface Ficha {
  nome: string;
  processo: string;
  tipo: 'assexuada' | 'sexuada';
  fecundacao: string;
  desenvolvimento: string;
  filhotes: string;
  adaptacao: string;
  etapas: [string, string, string, string];
}

export const SERES: Record<Ser, Ficha> = {
  bacteria: { nome: 'Bactéria', processo: 'Divisão binária', tipo: 'assexuada', fecundacao: 'Não há', desenvolvimento: 'Cada metade é uma nova bactéria', filhotes: '2 a cada divisão', adaptacao: 'Multiplica-se muito depressa quando há alimento. A variedade vem de mutações e de trocas de genes.', etapas: ['Uma bactéria', 'O DNA é copiado', 'A célula se estreita', 'Duas células iguais'] },
  hidra: { nome: 'Hidra', processo: 'Brotamento', tipo: 'assexuada', fecundacao: 'Não há', desenvolvimento: 'O broto cresce preso ao corpo e se solta', filhotes: 'Um ou poucos por vez', adaptacao: 'Gera descendentes sem precisar de parceiro. A hidra também pode se reproduzir de forma sexuada.', etapas: ['Hidra adulta', 'Surge um broto', 'O broto ganha tentáculos', 'O broto se solta'] },
  morango: { nome: 'Morangueiro', processo: 'Propagação por estolão', tipo: 'assexuada', fecundacao: 'Não há', desenvolvimento: 'Um caule rasteiro cria raízes e uma nova planta', filhotes: 'Várias mudas', adaptacao: 'Ocupa depressa um lugar favorável. O morangueiro também faz flores e reprodução sexuada.', etapas: ['Planta adulta', 'Cresce um estolão', 'A ponta cria raízes', 'Nova planta, igual à mãe'] },
  flor: { nome: 'Planta com flor', processo: 'Polinização e fecundação', tipo: 'sexuada', fecundacao: 'Dentro do ovário da flor', desenvolvimento: 'O óvulo vira semente e o ovário vira fruto', filhotes: 'Muitas sementes', adaptacao: 'Flores atraem polinizadores e frutos ajudam a espalhar as sementes para longe.', etapas: ['O pólen está na antera', 'Um inseto leva o pólen', 'O gameta chega ao óvulo', 'Forma-se o fruto com sementes'] },
  sapo: { nome: 'Sapo', processo: 'Fecundação externa', tipo: 'sexuada', fecundacao: 'Fora do corpo, na água', desenvolvimento: 'Ovo, girino e metamorfose', filhotes: 'Centenas ou milhares de ovos', adaptacao: 'Muitos ovos compensam as grandes perdas. Depende de água para os ovos não secarem.', etapas: ['O casal se reúne na água', 'Óvulos e espermatozoides se encontram na água', 'Nascem girinos', 'Girinos viram sapos jovens'] },
  ave: { nome: 'Galinha', processo: 'Fecundação interna, ovíparo', tipo: 'sexuada', fecundacao: 'Dentro do corpo da fêmea', desenvolvimento: 'No ovo com casca, fora do corpo', filhotes: 'Poucos ovos', adaptacao: 'A casca protege o embrião da seca e o calor da choca mantém a temperatura.', etapas: ['O casal acasala', 'A fêmea põe ovos com casca', 'A fêmea choca os ovos', 'O pintinho nasce'] },
  cao: { nome: 'Cadela', processo: 'Fecundação interna, vivíparo', tipo: 'sexuada', fecundacao: 'Dentro do corpo da fêmea', desenvolvimento: 'No útero, ligado à mãe pela placenta', filhotes: 'Poucos por gestação', adaptacao: 'O embrião se desenvolve protegido e os filhotes mamam e recebem cuidado: nascem poucos, com mais chance de sobreviver.', etapas: ['Fecundação dentro do corpo', 'Gestação no útero', 'Nascem os filhotes', 'Os filhotes mamam'] },
};

/* ---------- Variedade e ambiente ---------- */
export type Mudanca = 'nenhuma' | 'doenca';
export const DESCENDENTES = 12;
/** Variantes: verdadeiro = resistente à doença. Clones copiam a mãe. */
export const clones = (maeResistente: boolean) => Array.from({ length: DESCENDENTES }, () => maeResistente);
/** Exemplo fixo de filhos de dois pais diferentes: há resistentes e não resistentes. */
export const sexuados = () => [true, false, false, true, false, true, false, false, true, false, true, false];
export const sobreviventes = (variantes: boolean[], mudanca: Mudanca) => variantes.filter((r) => mudanca === 'nenhuma' || r).length;

/* ---------- Puberdade ---------- */
export type Perfil = 'menina' | 'menino';
/** Alturas medianas aproximadas (cm), de 8 a 18 anos. */
const ALTURAS: Record<Perfil, number[]> = {
  menina: [127, 133, 138, 145, 151, 156, 160, 162, 162, 163, 163],
  menino: [128, 133, 138, 143, 149, 156, 163, 169, 173, 175, 176],
};
export const altura = (perfil: Perfil, idade: number) => {
  const i = Math.min(10, Math.max(0, idade - 8));
  const a = Math.floor(i);
  const t = ALTURAS[perfil];
  return t[a] + (i - a) * (t[Math.min(10, a + 1)] - t[a]);
};

export interface Mudancas { desde: number; texto: string }
/** Idades aproximadas em que costumam começar; cada pessoa tem o seu ritmo. */
export const MUDANCAS: Record<Perfil, Mudancas[]> = {
  menina: [
    { desde: 10, texto: 'Começa o desenvolvimento das mamas' },
    { desde: 10.5, texto: 'Estirão de crescimento' },
    { desde: 11, texto: 'Pelos nas axilas e na região genital' },
    { desde: 11.5, texto: 'Suor com odor e espinhas' },
    { desde: 12, texto: 'Primeira menstruação (menarca)' },
    { desde: 12.5, texto: 'Quadris se alargam' },
  ],
  menino: [
    { desde: 11.5, texto: 'Testículos e pênis começam a crescer' },
    { desde: 12, texto: 'Pelos nas axilas e na região genital' },
    { desde: 12.5, texto: 'Suor com odor e espinhas' },
    { desde: 13, texto: 'Primeiras ejaculações (podem ocorrer dormindo)' },
    { desde: 13.5, texto: 'Estirão de crescimento' },
    { desde: 14, texto: 'Voz fica mais grave' },
  ],
};
export const jaComecaram = (perfil: Perfil, idade: number) => MUDANCAS[perfil].filter((m) => idade >= m.desde);
export const HORMONIO: Record<Perfil, { glandula: string; hormonio: string }> = {
  menina: { glandula: 'Ovários', hormonio: 'estrogênio e progesterona' },
  menino: { glandula: 'Testículos', hormonio: 'testosterona' },
};

/* ---------- Ciclo menstrual (modelo de 28 dias) ---------- */
export const CICLO = 28;
export const OVULACAO = 14;
export type Fase = 'menstruacao' | 'folicular' | 'ovulacao' | 'lutea';
export const FASES: Record<Fase, { nome: string; texto: string }> = {
  menstruacao: { nome: 'Menstruação', texto: 'Como não houve gravidez no ciclo anterior, parte do revestimento do útero (endométrio) sai com um pouco de sangue.' },
  folicular: { nome: 'Antes da ovulação', texto: 'No ovário, um folículo amadurece sob ação do hormônio FSH. Ele libera estrogênio, que reconstrói o endométrio.' },
  ovulacao: { nome: 'Ovulação', texto: 'Um pico do hormônio LH faz o ovário liberar o ovócito, que segue para a tuba uterina.' },
  lutea: { nome: 'Depois da ovulação', texto: 'O que restou do folículo (corpo lúteo) libera progesterona, que mantém o endométrio espesso. Sem gravidez, os hormônios caem e começa outro ciclo.' },
};
export const diaDoCiclo = (t: number) => (Math.floor(t) % CICLO) + 1;
export function fase(dia: number): Fase {
  if (dia <= 5) return 'menstruacao';
  if (dia < OVULACAO) return 'folicular';
  if (dia <= OVULACAO) return 'ovulacao';
  return 'lutea';
}
/** Espessura relativa do endométrio, de 0 a 1. */
export function endometrio(dia: number) {
  if (dia <= 5) return 0.9 - (dia - 1) * 0.175;
  if (dia <= OVULACAO) return 0.2 + ((dia - 5) / (OVULACAO - 5)) * 0.5;
  return Math.min(1, 0.7 + (dia - OVULACAO) * 0.05);
}
const pico = (dia: number, centro: number, largura: number) => Math.exp(-(((dia - centro) / largura) ** 2));
/** Níveis relativos (0 a 1), só a forma das curvas. */
export const nivel = {
  estrogenio: (d: number) => 0.12 + 0.85 * pico(d, 13, 3) + 0.4 * pico(d, 21, 4),
  progesterona: (d: number) => 0.08 + 0.9 * pico(d, 21.5, 4),
  lh: (d: number) => 0.1 + 0.9 * pico(d, 13.5, 1.2),
};
