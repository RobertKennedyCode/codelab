/** Biomas brasileiros e um modelo simplificado de populações em uma cadeia alimentar. */
export type Bioma = 'amazonia' | 'cerrado' | 'caatinga' | 'mata' | 'pampa' | 'pantanal';

export interface Ficha {
  nome: string;
  paisagem: string;
  chuva: string;
  temperatura: string;
  solo: string;
  luz: string;
  /** Produtor, herbívoro e carnívoro da cadeia usada na simulação. */
  cadeia: [string, string, string];
  flora: string;
  fauna: string;
}

/** Valores aproximados: variam bastante dentro de cada bioma. */
export const BIOMAS: Record<Bioma, Ficha> = {
  amazonia: { nome: 'Amazônia', paisagem: 'Floresta densa e alta, cortada por grandes rios.', chuva: 'cerca de 2.300 mm por ano', temperatura: 'quente o ano todo, em média 26 °C', solo: 'em geral pobre em nutrientes; a floresta se alimenta da própria matéria que cai', luz: 'pouca chega ao chão, por causa das copas fechadas', cadeia: ['frutos e folhas', 'cutia', 'onça-pintada'], flora: 'castanheira, seringueira, vitória-régia', fauna: 'onça-pintada, cutia, boto, arara' },
  cerrado: { nome: 'Cerrado', paisagem: 'Savana com árvores baixas, de tronco torto e casca grossa, e muito capim.', chuva: 'cerca de 1.500 mm por ano, com inverno seco', temperatura: 'quente, em média 23 °C', solo: 'antigo, ácido e rico em alumínio', luz: 'muita, a vegetação é aberta', cadeia: ['capins e frutos', 'veado-campeiro', 'onça-parda'], flora: 'pequi, ipê, lobeira', fauna: 'lobo-guará, onça-parda, tamanduá-bandeira, seriema' },
  caatinga: { nome: 'Caatinga', paisagem: 'Arbustos e árvores que perdem as folhas na seca, e cactos.', chuva: 'menos de 800 mm por ano, mal distribuídos', temperatura: 'muito quente, em média 27 °C', solo: 'raso e pedregoso, mas com minerais', luz: 'intensa o ano todo', cadeia: ['folhas e cactos', 'preá', 'jaguatirica'], flora: 'mandacaru, juazeiro, umbuzeiro', fauna: 'preá, asa-branca, tatu-bola, jaguatirica' },
  mata: { nome: 'Mata Atlântica', paisagem: 'Floresta úmida em morros e serras perto do litoral.', chuva: 'cerca de 1.800 mm por ano', temperatura: 'de amena a quente, mais fresca nas serras', solo: 'varia; fica úmido e sujeito a deslizamentos sem a mata', luz: 'filtrada pelas copas', cadeia: ['frutos e brotos', 'caxinguelê', 'gavião-pega-macaco'], flora: 'pau-brasil, bromélias, orquídeas', fauna: 'mico-leão-dourado, muriqui, caxinguelê' },
  pampa: { nome: 'Pampa', paisagem: 'Campos de capim em relevo suave.', chuva: 'cerca de 1.400 mm, bem distribuídos', temperatura: 'com inverno frio, em média 18 °C', solo: 'em geral fértil; há áreas arenosas frágeis', luz: 'muita, sem sombra de árvores', cadeia: ['gramíneas', 'preá', 'graxaim'], flora: 'muitas espécies de capins e ervas', fauna: 'quero-quero, ema, preá, graxaim' },
  pantanal: { nome: 'Pantanal', paisagem: 'Planície que alaga na cheia e vira campo na seca.', chuva: 'cerca de 1.200 mm, concentrados no verão', temperatura: 'quente, em média 25 °C', solo: 'encharcado parte do ano, renovado pelas cheias', luz: 'muita nos campos e na água', cadeia: ['plantas aquáticas e capins', 'capivara', 'onça-pintada'], flora: 'aguapé, carandá, ipê', fauna: 'tuiuiú, jacaré, capivara, onça-pintada, arara-azul' },
};

export type Impacto = 'nenhum' | 'desmatamento' | 'queimada' | 'seca' | 'caca' | 'invasora';
export const IMPACTOS: Record<Impacto, { nome: string; texto: string }> = {
  nenhum: { nome: 'Sem impacto', texto: 'As populações se mantêm em equilíbrio.' },
  desmatamento: { nome: 'Desmatamento', texto: 'Parte da vegetação é retirada de vez: há menos abrigo e alimento.' },
  queimada: { nome: 'Grande queimada', texto: 'O fogo destrói muita vegetação de uma vez; depois ela rebrota aos poucos.' },
  seca: { nome: 'Seca prolongada', texto: 'Por vários anos, as plantas crescem menos.' },
  caca: { nome: 'Caça de predadores', texto: 'Caçadores matam predadores todos os anos.' },
  invasora: { nome: 'Espécie invasora', texto: 'Uma espécie de fora disputa o alimento com o herbívoro.' },
};

export interface Populacao {
  /** Índices: 100 = valor de equilíbrio sem impacto. */
  plantas: number;
  herbivoros: number;
  carnivoros: number;
}

export const ANOS = 40;
export const INICIO_IMPACTO = 5;
const PASSO = 0.05;

/**
 * Modelo didático (não é previsão real): vegetação com crescimento limitado,
 * herbívoros que dependem dela e carnívoros que dependem deles.
 * Com `recuperar`, o impacto termina no ano 15 e há restauração.
 */
export function simular(impacto: Impacto, recuperar = false): Populacao[] {
  let p = 1;
  let h = 1;
  let c = 1;
  const serie: Populacao[] = [];
  const porAno = Math.round(1 / PASSO);
  for (let i = 0; i <= ANOS * porAno; i++) {
    const ano = i * PASSO;
    if (i % porAno === 0) serie.push({ plantas: Math.round(p * 100), herbivoros: Math.round(h * 100), carnivoros: Math.round(c * 100) });
    const ativo = ano >= INICIO_IMPACTO && !(recuperar && ano >= 15);
    const capacidade = ativo && impacto === 'desmatamento' ? 0.35 : 1;
    const crescimento = ativo && impacto === 'seca' && ano < INICIO_IMPACTO + 10 ? 0.45 : 1;
    const cacaAnual = ativo && impacto === 'caca' ? 0.5 : 0;
    const disputa = ativo && impacto === 'invasora' ? 0.35 : 0;
    if (impacto === 'queimada' && i === INICIO_IMPACTO * porAno) {
      p *= 0.15;
      h *= 0.5;
      c *= 0.8;
    }
    // Termos escolhidos para que p = h = c = 1 seja o equilíbrio.
    const dp = p * (1.6 * crescimento * (1 - p / (2 * capacidade)) - 0.8 * h) + (recuperar && ano >= 15 ? 0.05 : 0.002);
    const dh = h * (0.9 * p - 0.4 * c - 0.5 - 0.3 * (h - 1) - disputa);
    const dc = c * (0.5 * h - 0.5 - 0.15 * (c - 1) - cacaAnual);
    p = Math.max(0, p + dp * PASSO);
    h = Math.max(0, h + dh * PASSO);
    c = Math.max(0, c + dc * PASSO);
  }
  return serie;
}

export type Situacao = 'estável' | 'em queda' | 'ameaçada' | 'muito acima';
export const situacao = (v: number): Situacao => (v < 25 ? 'ameaçada' : v < 75 ? 'em queda' : v > 135 ? 'muito acima' : 'estável');
