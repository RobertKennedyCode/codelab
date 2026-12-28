/**
 * Sistema Solar (órbitas circulares simplificadas) e vida das estrelas.
 * Distâncias em unidades astronômicas (UA), períodos em anos, diâmetros em km.
 */
export const UA_KM = 149_597_870.7;
export const ANO_LUZ_KM = 9.4607e12;
export const LUZ_KM_S = 299_792;

export interface Planeta {
  id: string; nome: string; tipo: 'rochoso' | 'gigante gasoso' | 'gigante de gelo';
  a: number; periodo: number; diametro: number; temp: number; gravidade: number; fase: number; cor: string;
  luas: string; ar: string; vida: string;
}
export const PLANETAS: Planeta[] = [
  { id: 'mercurio', nome: 'Mercúrio', tipo: 'rochoso', a: 0.387, periodo: 0.241, diametro: 4879, temp: 167, gravidade: 3.7, fase: 0.3, cor: '#adb5bd', luas: 'nenhuma', ar: 'quase nenhum', vida: 'Sem ar: dias muito quentes e noites gélidas, com muita radiação.' },
  { id: 'venus', nome: 'Vênus', tipo: 'rochoso', a: 0.723, periodo: 0.615, diametro: 12104, temp: 464, gravidade: 8.9, fase: 2.2, cor: '#f2c14e', luas: 'nenhuma', ar: 'muito denso, de gás carbônico', vida: 'Efeito estufa extremo e pressão cerca de 90 vezes a da Terra.' },
  { id: 'terra', nome: 'Terra', tipo: 'rochoso', a: 1, periodo: 1, diametro: 12756, temp: 15, gravidade: 9.8, fase: 4, cor: '#228be6', luas: '1', ar: 'nitrogênio e oxigênio', vida: 'Água líquida, ar respirável e proteção contra a radiação.' },
  { id: 'marte', nome: 'Marte', tipo: 'rochoso', a: 1.524, periodo: 1.881, diametro: 6792, temp: -65, gravidade: 3.7, fase: 5.3, cor: '#e8590c', luas: '2', ar: 'ralo, de gás carbônico', vida: 'Frio, sem ar respirável e com muita radiação: só com abrigo e suprimentos.' },
  { id: 'jupiter', nome: 'Júpiter', tipo: 'gigante gasoso', a: 5.203, periodo: 11.86, diametro: 142984, temp: -110, gravidade: 24.8, fase: 1.1, cor: '#d9a066', luas: 'mais de 90', ar: 'hidrogênio e hélio', vida: 'Não há chão firme, e a radiação em volta é intensa.' },
  { id: 'saturno', nome: 'Saturno', tipo: 'gigante gasoso', a: 9.537, periodo: 29.45, diametro: 120536, temp: -140, gravidade: 10.4, fase: 3.1, cor: '#e9d8a6', luas: 'mais de 100', ar: 'hidrogênio e hélio', vida: 'Sem superfície sólida e muito frio.' },
  { id: 'urano', nome: 'Urano', tipo: 'gigante de gelo', a: 19.19, periodo: 84.01, diametro: 51118, temp: -195, gravidade: 8.7, fase: 5.9, cor: '#96e6e6', luas: 'mais de 25', ar: 'hidrogênio, hélio e metano', vida: 'Frio extremo, sem chão firme.' },
  { id: 'netuno', nome: 'Netuno', tipo: 'gigante de gelo', a: 30.07, periodo: 164.8, diametro: 49528, temp: -200, gravidade: 11.2, fase: 2.7, cor: '#4c6ef5', luas: 'mais de 10', ar: 'hidrogênio, hélio e metano', vida: 'Frio extremo e ventos fortíssimos.' },
];
export const porId = (id: string) => PLANETAS.find((p) => p.id === id)!;
export const angulo = (p: Planeta, anos: number) => p.fase + (2 * Math.PI * anos) / p.periodo;
/** Raio no desenho: escala comprimida (logarítmica) ou proporcional. */
export const raio = (a: number, real: boolean) => (real ? (a / 30.07) * 280 : 44 + 54 * Math.log(a / 0.387));

/** Raio para a vista geral: órbitas igualmente espaçadas, na ordem certa, para nenhuma se amontoar. */
export function raioEspacado(a: number) {
  const i = PLANETAS.findIndex((p) => a <= p.a);
  if (i === 0) return 72 * (a / PLANETAS[0].a);
  const [antes, depois] = i < 0 ? [PLANETAS[6], PLANETAS[7]] : [PLANETAS[i - 1], PLANETAS[i]];
  const f = Math.log(a / antes.a) / Math.log(depois.a / antes.a);
  return 72 + ((i < 0 ? 6 : i - 1) + f) * 29.5;
}

export interface Destino { id: string; nome: string; km: number; nota: string }
export const DESTINOS: Destino[] = [
  { id: 'lua', nome: 'Lua', km: 384_400, nota: 'Sem ar nem água líquida: precisa de abrigo e traje.' },
  { id: 'marte', nome: 'Marte', km: 0.524 * UA_KM, nota: porId('marte').vida },
  { id: 'jupiter', nome: 'Júpiter', km: 4.203 * UA_KM, nota: porId('jupiter').vida },
  { id: 'netuno', nome: 'Netuno', km: 29.07 * UA_KM, nota: porId('netuno').vida },
  { id: 'proxima', nome: 'Próxima Centauri', km: 4.24 * ANO_LUZ_KM, nota: 'A estrela mais próxima depois do Sol. A viagem duraria muitas gerações humanas.' },
];
export const VELOCIDADES = [
  { id: 'carro', nome: 'Carro (100 km/h)', kmh: 100 },
  { id: 'aviao', nome: 'Avião (900 km/h)', kmh: 900 },
  { id: 'sonda', nome: 'Sonda (60 000 km/h)', kmh: 60_000 },
  { id: 'luz', nome: 'Luz', kmh: LUZ_KM_S * 3600 },
];
/** Tempo de viagem em linha reta, na menor distância média. */
export const horas = (km: number, kmh: number) => km / kmh;
export function tempoPorExtenso(h: number) {
  const n = (v: number, um: string, muitos: string) => {
    const t = v < 10 ? Number(v.toFixed(1)) : Math.round(v);
    return `${t.toLocaleString('pt-BR')} ${t >= 2 ? muitos : um}`;
  };
  if (h < 1 / 60) return n(h * 3600, 'segundo', 'segundos');
  if (h < 1) return n(h * 60, 'minuto', 'minutos');
  if (h < 48) return n(h, 'hora', 'horas');
  if (h < 24 * 365) return n(h / 24, 'dia', 'dias');
  const anos = h / 24 / 365.25;
  return anos < 1e6 ? n(anos, 'ano', 'anos') : n(anos / 1e6, 'milhão de anos', 'milhões de anos');
}

export type Forma = 'nuvem' | 'protoestrela' | 'principal' | 'gigante' | 'supergigante' | 'nebulosa' | 'supernova' | 'ana' | 'neutrons' | 'buraco';
export interface Fase { forma: Forma; nome: string; duracao: string; texto: string }
export interface Estrela { id: 'pequena' | 'sol' | 'massiva' | 'gigante'; nome: string; cor: string; raio: number; fases: Fase[] }
const f = (forma: Forma, nome: string, duracao: string, texto: string): Fase => ({ forma, nome, duracao, texto });
const nuvem = f('nuvem', 'Nuvem de gás e poeira', 'milhões de anos ou menos', 'A gravidade junta o gás, quase todo hidrogênio.');
const proto = (d: string) => f('protoestrela', 'Protoestrela', d, 'O centro esquenta enquanto a nuvem se contrai.');
export const ESTRELAS: Estrela[] = [
  { id: 'pequena', nome: 'Anã vermelha (0,2 Sol)', cor: '#ff6b6b', raio: 45, fases: [nuvem, proto('centenas de milhões de anos'), f('principal', 'Sequência principal', 'centenas de bilhões de anos ou mais', 'Gasta o hidrogênio muito devagar.'), f('ana', 'Anã branca (previsão)', 'o Universo ainda é jovem demais para isso', 'Segundo os modelos, vai se apagar lentamente, sem virar gigante.')] },
  { id: 'sol', nome: 'Como o Sol (1 Sol)', cor: '#ffd43b', raio: 70, fases: [nuvem, proto('cerca de 50 milhões de anos'), f('principal', 'Sequência principal', 'cerca de 10 bilhões de anos (o Sol está com 4,6)', 'Funde hidrogênio em hélio. O brilho aumenta devagar: em cerca de 1 bilhão de anos os oceanos da Terra devem evaporar.'), f('gigante', 'Gigante vermelha', 'cerca de 1 bilhão de anos', 'Incha muito. Deve engolir Mercúrio e Vênus, talvez a Terra.'), f('nebulosa', 'Nebulosa planetária', 'dezenas de milhares de anos', 'As camadas de fora são lançadas ao espaço.'), f('ana', 'Anã branca', 'bilhões de anos esfriando', 'Sobra o núcleo, do tamanho da Terra. O que restar do Sistema Solar ficará gelado.')] },
  { id: 'massiva', nome: 'Massiva (12 Sóis)', cor: '#a5d8ff', raio: 100, fases: [nuvem, proto('cerca de 100 mil anos'), f('principal', 'Sequência principal', 'cerca de 20 milhões de anos', 'Brilha muito e gasta o combustível depressa.'), f('supergigante', 'Supergigante vermelha', 'cerca de 2 milhões de anos', 'Funde elementos cada vez mais pesados.'), f('supernova', 'Supernova', 'semanas a meses de brilho', 'O núcleo desaba e a estrela explode, espalhando elementos.'), f('neutrons', 'Estrela de nêutrons', 'permanece', 'Massa maior que a do Sol numa bola de uns 20 km.')] },
  { id: 'gigante', nome: 'Muito massiva (40 Sóis)', cor: '#74c0fc', raio: 125, fases: [nuvem, proto('dezenas de milhares de anos'), f('principal', 'Sequência principal', 'cerca de 4 milhões de anos', 'Vida curta e muito brilhante.'), f('supergigante', 'Supergigante', 'menos de 1 milhão de anos', 'Perde muito gás em ventos fortes.'), f('supernova', 'Colapso (supernova)', 'instantes', 'O núcleo desaba; em alguns casos a explosão é fraca.'), f('buraco', 'Buraco negro', 'permanece', 'Gravidade tão forte que nem a luz escapa.')] },
];
export const estrela = (id: Estrela['id']) => ESTRELAS.find((e) => e.id === id)!;
/** Cada fase ocupa 2 unidades do relógio do desenho (não proporcional ao tempo real). */
export const POR_FASE = 2;
export const indiceFase = (e: Estrela, t: number) => Math.min(e.fases.length - 1, Math.max(0, Math.floor(t / POR_FASE)));
