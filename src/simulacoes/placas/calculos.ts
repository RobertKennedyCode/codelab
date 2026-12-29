/** Ciência das placas tectônicas, em funções puras. Tempos em milhões de anos (Ma). */
import type { Codigo } from './geo';

export type Limite = 'divergente' | 'rifte' | 'subducao' | 'arco' | 'colisao' | 'transformante' | 'quente';

export const DURACAO = 40;
/** 1 unidade do desenho = 10 km na horizontal. A vertical está exagerada. */
export const KM_POR_UNIDADE = 10;
export const HISTORIA = 200;

/** cm/ano durante milhões de anos resulta em quilômetros. */
export const deslocamentoKm = (ma: number, cmPorAno: number) => cmPorAno * ma * 10;
/** O mesmo deslocamento, em unidades do desenho. */
export const deslocamento = (ma: number, cmPorAno: number) => deslocamentoKm(ma, cmPorAno) / KM_POR_UNIDADE;
/** Tempo que corresponde a um deslocamento no desenho (para arrastar a placa). */
export const tempoPara = (unidades: number, cmPorAno: number) => (unidades * KM_POR_UNIDADE) / (cmPorAno * 10);

/** Na dorsal, cada lado leva metade da crosta nova: a idade cresce com a distância. */
export const idadeDaCrosta = (distanciaKm: number, cmPorAno: number) => Math.abs(distanciaKm) / ((cmPorAno / 2) * 10);

/** A crosta oceânica esfria, contrai e fica mais funda (aproximadamente com a raiz da idade). */
export const profundidadeKm = (idadeMa: number) => 2.5 + 0.35 * Math.sqrt(Math.min(idadeMa, 80));

export const haQuanto = (tempo: number) => Math.max(0, HISTORIA - tempo);

/** Crescimento das montanhas (0 a 1) conforme as placas encurtam a região. */
export const relevo = (encurtamentoKm: number) => 1 - Math.exp(-Math.max(0, encurtamentoKm) / 700);
/** Os vulcões do arco só surgem depois que a placa mergulhada chega a cerca de 100 km de profundidade. */
export const temArco = (mergulhoKm: number) => mergulhoKm >= 200;

/** No limite transformante o relógio conta anos: a falha trava e se solta a cada ciclo. */
export const CICLO = 150;
export const ANOS = 600;
/** Quantos terremotos já houve e quanta tensão falta soltar (0 a 1). */
export const falha = (anos: number) => ({ terremotos: Math.floor(anos / CICLO), tensao: (anos % CICLO) / CICLO });

/** Energia comparada: cada grau de magnitude libera cerca de 32 vezes mais. */
export const vezesMaisEnergia = (a: number, b: number) => 10 ** (1.5 * (a - b));

/** Placas cujo nome aparece mesmo com o mapa inteiro à vista. */
export const SEMPRE_NOMES: Codigo[] = ['PA', 'AF', 'AN', 'NA', 'EU', 'AU', 'SA', 'SO', 'NZ', 'IN', 'SU', 'PS', 'AM', 'AR', 'OK', 'CA', 'CO', 'SC'];
/** Ao olhar o futuro, as microplacas (que giram depressa e duram pouco) acompanham a vizinha maior. */
export const SEGUE: Partial<Record<Codigo, Codigo>> = {
  SU: 'EU', AM: 'EU', YA: 'EU', ON: 'EU', BU: 'EU', AS: 'EU', AT: 'EU', BS: 'EU', MS: 'EU', OK: 'NA', CL: 'PA', MA: 'PS', ND: 'SA', AP: 'SA', SC: 'SA', SW: 'AN', SL: 'AN',
  BH: 'AU', MO: 'AU', WL: 'AU', TI: 'AU', SB: 'AU', NB: 'PA', MN: 'PA', SS: 'AU', NH: 'AU', CR: 'AU', BR: 'AU', FT: 'AU', NI: 'AU', TO: 'AU', KE: 'AU', RI: 'CO', GP: 'NZ', EA: 'NZ', JZ: 'NZ', PM: 'CA',
};

interface Info { nome: string; movimento: string; fenomenos: string; exemplo: string; /** lugar real, para achar no mapa */ onde: [lon: number, lat: number] }
export const LIMITES: Record<Limite, Info> = {
  divergente: { nome: 'Dorsal oceânica', movimento: 'duas placas oceânicas se afastam', fenomenos: 'rocha nova no meio, vulcões submarinos e terremotos rasos', exemplo: 'Dorsal Mesoatlântica, entre a América do Sul e a África.', onde: [-13, -15] },
  rifte: { nome: 'Continente que se rasga', movimento: 'um continente é esticado', fenomenos: 'vale profundo, vulcões nas bordas e, com o tempo, um mar novo', exemplo: 'Vale do Rifte, no leste da África, e Mar Vermelho.', onde: [36, -1] },
  subducao: { nome: 'Oceano contra continente', movimento: 'a placa oceânica, mais densa, mergulha sob a continental', fenomenos: 'fossa, cordilheira com vulcões, terremotos fortes e tsunamis', exemplo: 'Placa de Nazca sob a Sul-Americana: Andes.', onde: [-71, -23] },
  arco: { nome: 'Oceano contra oceano', movimento: 'a placa oceânica mais velha e fria mergulha sob a outra', fenomenos: 'fossa muito funda e uma fila de ilhas vulcânicas', exemplo: 'Ilhas Marianas e Japão.', onde: [146, 16] },
  colisao: { nome: 'Continente contra continente', movimento: 'duas placas continentais se chocam', fenomenos: 'dobras, crosta mais grossa, montanhas altas e terremotos', exemplo: 'Índia contra a Eurásia: Himalaia.', onde: [84, 28] },
  transformante: { nome: 'Falha transformante', movimento: 'as placas deslizam lado a lado', fenomenos: 'terremotos rasos que deslocam estradas e rios, sem criar nem destruir crosta', exemplo: 'Falha de San Andreas, nos Estados Unidos.', onde: [-120, 36] },
  quente: { nome: 'Ponto quente', movimento: 'uma placa passa sobre uma coluna de rocha muito quente do manto', fenomenos: 'uma fila de vulcões, cada vez mais velhos; não é um limite entre placas', exemplo: 'Havaí, no meio da placa do Pacífico.', onde: [-156, 20] },
};
