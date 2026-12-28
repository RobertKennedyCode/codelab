/** Circulação da atmosfera, passagem de uma frente fria e ações sobre o clima (modelos simplificados). */
const rad = (g: number) => (g * Math.PI) / 180;

/* ---------- Aquecimento desigual e ventos. Latitude negativa = sul. ---------- */
/** Parte da energia do Sol ao meio-dia que chega a cada metro quadrado (1 = Sol a pino). */
export const insolacao = (latitude: number, declinacao = 0) => Math.max(0, Math.cos(rad(latitude - declinacao)));
export type Cinturao = 'alisios' | 'oeste' | 'polares';
export const cinturao = (latitude: number): Cinturao => (Math.abs(latitude) < 30 ? 'alisios' : Math.abs(latitude) < 60 ? 'oeste' : 'polares');
export const NOMES_VENTO: Record<Cinturao, string> = { alisios: 'ventos alísios', oeste: 'ventos de oeste', polares: 'ventos polares de leste' };
/** Para onde o vento de superfície sopra: leste (+1/-1) e norte (+1/-1). */
export function rumoDoVento(latitude: number) {
  const c = cinturao(latitude);
  const sul = latitude < 0;
  if (c === 'oeste') return { leste: 1, norte: sul ? -1 : 1 };
  // Alísios e polares vêm do leste e seguem rumo ao Equador.
  return { leste: -1, norte: sul ? 1 : -1 };
}
export function climaTipico(latitude: number) {
  const a = Math.abs(latitude);
  if (a < 10) return 'Quente e chuvoso: o ar aquecido sobe, esfria e forma nuvens.';
  if (a < 23.5) return 'Tropical, em geral com estação chuvosa e estação seca.';
  if (a < 35) return 'Faixa onde o ar seco desce: há muitos desertos, mas oceanos, florestas e relevo mudam isso (o Sudeste brasileiro é úmido).';
  if (a < 60) return 'Temperado: massas de ar quente e frio se encontram e há muitas frentes.';
  return 'Polar: o Sol chega muito inclinado e faz frio o ano todo.';
}

/* ---------- Frente fria: horas 0 a 72 numa cidade do Sul do Brasil. ---------- */
export const DURACAO = 72;
export const HORA_DA_FRENTE = 36;
export interface Tempo {
  temperatura: number; pressao: number; umidade: number; vento: number; direcao: 'norte' | 'noroeste' | 'sudoeste' | 'sul';
  nuvens: number; chuva: number; frente: number;
}
const degrau = (h: number, centro: number, largura: number) => 1 / (1 + Math.exp(-(h - centro) / largura));
const pico = (h: number, centro: number, largura: number) => Math.exp(-(((h - centro) / largura) ** 2));
/** Chuva em mm por hora. */
export const chuvaEm = (h: number) => (h > 30 && h < 43 ? 9 * pico(h, HORA_DA_FRENTE, 3.5) : 0);
export const chuvaAcumulada = (h: number) => Array.from({ length: Math.floor(h) }, (_, i) => chuvaEm(i + 0.5)).reduce((s, v) => s + v, 0);
export function tempoEm(h: number): Tempo {
  const depois = degrau(h, HORA_DA_FRENTE + 1, 2);
  // A hora 0 é meio-dia; o calor do dia atinge o máximo por volta das 15 h.
  const ciclo = Math.cos(((h - 3) / 24) * 2 * Math.PI);
  return {
    temperatura: 25 - 11 * depois + (4 - 1.5 * depois) * ciclo - 2 * pico(h, HORA_DA_FRENTE, 4),
    pressao: 1013 - 11 * pico(h, HORA_DA_FRENTE - 2, 12) + 9 * depois,
    umidade: Math.round(62 + 30 * pico(h, HORA_DA_FRENTE, 8) + 4 * depois),
    vento: Math.round(10 + 28 * pico(h, HORA_DA_FRENTE, 5) + 6 * depois),
    direcao: h < 26 ? 'norte' : h < 35 ? 'noroeste' : h < 46 ? 'sudoeste' : 'sul',
    nuvens: Math.min(1, 0.15 + 0.85 * pico(h, HORA_DA_FRENTE, 10)),
    chuva: chuvaEm(h),
    /** Posição da frente no mapa: 0 = ainda longe ao sul; 1 = já passou. */
    frente: Math.min(1, Math.max(0, (h - 12) / 48)),
  };
}

/* ---------- Planeta: aquecimento até 2100 (em °C acima do período pré-industrial). ---------- */
export const ACOES = {
  renovaveis: { nome: 'Trocar carvão, petróleo e gás por fontes limpas', efeito: 0.7 },
  desmatamento: { nome: 'Acabar com o desmatamento', efeito: 0.3 },
  restaurar: { nome: 'Restaurar florestas', efeito: 0.2 },
  transporte: { nome: 'Transporte coletivo e eficiência', efeito: 0.2 },
  metano: { nome: 'Reduzir metano (lixo e pecuária)', efeito: 0.2 },
} as const;
export type Acao = keyof typeof ACOES;
export const AQUECIMENTO_HOJE = 1.3;
export const SEM_ACOES_2100 = 3;
export const em2100 = (acoes: ReadonlySet<Acao>) => SEM_ACOES_2100 - [...acoes].reduce((s, a) => s + ACOES[a].efeito, 0);
export function aquecimento(ano: number, acoes: ReadonlySet<Acao>) {
  const p = Math.min(1, Math.max(0, (ano - 2025) / 75));
  return AQUECIMENTO_HOJE + (em2100(acoes) - AQUECIMENTO_HOJE) * p;
}

/* ---------- Cidade: calor e alagamento. ---------- */
export const OBRAS = {
  arvores: { nome: 'Arborizar as ruas', calor: 4, agua: 0.1 },
  parques: { nome: 'Parques e calçadas que deixam a água infiltrar', calor: 2, agua: 0.3 },
  mata: { nome: 'Recuperar a mata das margens do rio', calor: 1, agua: 0.25 },
  telhados: { nome: 'Telhados claros ou verdes', calor: 2, agua: 0 },
  lixo: { nome: 'Coleta de lixo e bueiros limpos', calor: 0, agua: 0.15 },
} as const;
export type Obra = keyof typeof OBRAS;
export const calorDaCidade = (obras: ReadonlySet<Obra>) => 38 - [...obras].reduce((s, o) => s + OBRAS[o].calor, 0);
/** Altura da água na rua, de 0 a 1, ao longo de 60 minutos de temporal. */
export function alagamento(minutos: number, obras: ReadonlySet<Obra>) {
  const escoa = 1 - [...obras].reduce((s, o) => s + OBRAS[o].agua, 0);
  return Math.max(0, escoa) * Math.min(1, Math.max(0, minutos) / 45);
}
