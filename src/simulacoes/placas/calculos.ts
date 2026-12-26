/** Ciência das placas tectônicas, em funções puras. Tempos em milhões de anos (Ma). */
export type Limite = 'divergente' | 'subducao' | 'colisao' | 'transformante';

export const DURACAO = 40;
/** 1 unidade do desenho = 10 km na horizontal. A vertical está exagerada. */
export const KM_POR_UNIDADE = 10;
export const ABERTURA_ATLANTICO = 130;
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

/** Fração da separação atual entre a América do Sul e a África, há `ma` milhões de anos. */
export const separacao = (ma: number) => Math.min(1, Math.max(0, 1 - ma / ABERTURA_ATLANTICO));
export const haQuanto = (tempo: number) => Math.max(0, HISTORIA - tempo);

/** Crescimento das montanhas (0 a 1) conforme as placas encurtam a região. */
export const relevo = (encurtamentoKm: number) => 1 - Math.exp(-Math.max(0, encurtamentoKm) / 700);
/** Os vulcões do arco só surgem depois que a placa mergulhada chega a cerca de 100 km de profundidade. */
export const temArco = (mergulhoKm: number) => mergulhoKm >= 200;

interface Info { nome: string; movimento: string; fenomenos: string; exemplo: string }
export const LIMITES: Record<Limite, Info> = {
  divergente: {
    nome: 'Divergente', movimento: 'as placas se afastam',
    fenomenos: 'dorsal oceânica, rocha nova, vulcanismo e terremotos rasos',
    exemplo: 'Dorsal Mesoatlântica, entre a América do Sul e a África.',
  },
  subducao: {
    nome: 'Convergente: oceano e continente', movimento: 'a placa oceânica, mais densa, mergulha sob a continental',
    fenomenos: 'fossa oceânica, montanhas com vulcões, terremotos fortes e profundos, tsunamis',
    exemplo: 'Placa de Nazca sob a Sul-Americana: Andes.',
  },
  colisao: {
    nome: 'Convergente: dois continentes', movimento: 'duas placas continentais se chocam',
    fenomenos: 'dobras, crosta mais espessa, montanhas altas e terremotos',
    exemplo: 'Índia contra a Eurásia: Himalaia.',
  },
  transformante: {
    nome: 'Transformante', movimento: 'as placas deslizam lado a lado',
    fenomenos: 'terremotos rasos e falhas que deslocam estradas e rios, sem criar nem destruir crosta',
    exemplo: 'Falha de San Andreas, nos Estados Unidos.',
  },
};
