/** Ar, efeito estufa e ozônio: valores aproximados e modelos didáticos. */

/** Composição do ar seco, em % do volume. */
export const AR_SECO = [
  { gas: 'Nitrogênio (N₂)', pct: 78.08, cor: '#4c6ef5' },
  { gas: 'Oxigênio (O₂)', pct: 20.95, cor: '#e03131' },
  { gas: 'Argônio (Ar)', pct: 0.93, cor: '#9c36b5' },
  { gas: 'Gás carbônico (CO₂)', pct: 0.04, cor: '#343a40' },
] as const;

export type Evento = 'limpo' | 'queimada' | 'combustiveis' | 'vulcao' | 'floresta' | 'umido';
export const EVENTOS: Record<Evento, { nome: string; texto: string }> = {
  limpo: { nome: 'Ar seco e limpo', texto: 'O ar é uma mistura de vários gases. Ligue “Composição” em “Mostrar” para ver quais são e quanto há de cada um.' },
  umido: { nome: 'Dia úmido', texto: 'O vapor de água varia de quase nada a cerca de 4% do ar, conforme o lugar e o tempo.' },
  queimada: { nome: 'Queimada', texto: 'A queima consome oxigênio e solta gás carbônico, monóxido de carbono, fumaça e fuligem. No planeta, o oxigênio quase não muda, mas o ar local fica perigoso.' },
  combustiveis: { nome: 'Trânsito e fábricas', texto: 'Queimar combustíveis fósseis aumenta o CO₂ e lança gases e partículas poluentes, como óxidos de nitrogênio e enxofre.' },
  vulcao: { nome: 'Erupção vulcânica', texto: 'Vulcões lançam cinzas, vapor de água, CO₂ e dióxido de enxofre. É uma causa natural.' },
  floresta: { nome: 'Floresta ao sol', texto: 'Na fotossíntese as plantas retiram CO₂ e liberam O₂. Elas também respiram, o tempo todo.' },
};

export const CO2_PRE = 280;
export const CO2_HOJE = 425;
export const SEM_ESTUFA = -18;
/** Temperatura média de equilíbrio (°C): cada vez que o CO₂ dobra, cerca de +3 °C. */
export function temperatura(co2: number, estufa = true) {
  return estufa ? 13.7 + 3 * Math.log2(co2 / CO2_PRE) : SEM_ESTUFA;
}
/** Fração da radiação infravermelha que os gases devolvem ao solo no desenho. */
export const retencao = (co2: number, estufa = true) => (estufa ? Math.min(0.85, 0.3 + 0.3 * Math.log2(co2 / 140)) : 0);

export type Acao = 'energia' | 'florestas' | 'transporte' | 'consumo';
/** Quanto cada ação reduz o crescimento anual de CO₂ (ppm por ano), valores ilustrativos. */
export const ACOES: Record<Acao, { nome: string; reduz: number }> = {
  energia: { nome: 'Trocar carvão e petróleo por fontes renováveis', reduz: 1.5 },
  florestas: { nome: 'Parar o desmatamento e as queimadas e reflorestar', reduz: 0.8 },
  transporte: { nome: 'Transporte coletivo, bicicleta e veículos elétricos', reduz: 0.6 },
  consumo: { nome: 'Economizar energia e reduzir o desperdício', reduz: 0.4 },
};
export const CRESCIMENTO = 3;
export function co2NoAno(ano: number, acoes: ReadonlySet<Acao>) {
  const taxa = [...acoes].reduce((t, a) => t - ACOES[a].reduz, CRESCIMENTO);
  return Math.round(CO2_HOJE + taxa * (ano - 2025));
}

/**
 * Ozônio médio do planeta em relação a 1970 (= 100). Curva simplificada:
 * sem o Protocolo de Montreal, perderia cerca de dois terços até 2065.
 */
export function ozonio(ano: number, montreal: boolean) {
  if (ano <= 1980) return 100 - Math.max(0, ano - 1970) * 0.1;
  if (montreal || ano <= 1990) {
    if (ano <= 1995) return 99 - ((ano - 1980) / 15) * 5;
    return Math.min(100, 94 + ((ano - 1995) / 45) * 6);
  }
  const em1990 = 99 - (10 / 15) * 5;
  return Math.max(30, em1990 - ((ano - 1990) / 75) * (em1990 - 33));
}
/** Radiação UV-B que chega ao chão (1 = como em 1970). */
export const uvb = (o3: number) => (o3 / 100) ** -1.5;
