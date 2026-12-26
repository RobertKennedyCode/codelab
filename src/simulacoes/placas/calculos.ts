export type Limite = 'divergente' | 'subducao' | 'colisao' | 'transformante';
export const TEMPO_MAXIMO = 10; // milhões de anos

/** Velocidade típica de uma placa: alguns centímetros por ano. */
export const VELOCIDADE_CM_ANO = 5;
/** cm/ano durante milhões de anos resulta em quilômetros. */
export const deslocamentoKm = (milhoesDeAnos: number, cmPorAno = VELOCIDADE_CM_ANO) => (cmPorAno * milhoesDeAnos * 1e6) / 1e5;

export const limitarTempo = (t: number) => Math.min(TEMPO_MAXIMO, Math.max(0, t));

export const ABERTURA_ATLANTICO = 130; // milhões de anos, aproximadamente
/** Fração da separação entre os continentes: 0 = juntos, 1 = posição atual (modelo linear). */
export const separacao = (milhoesAtras: number) => Math.min(1, Math.max(0, 1 - milhoesAtras / ABERTURA_ATLANTICO));
export const encaixou = (dx: number, dy: number, tolerancia = 18) => Math.hypot(dx, dy) <= tolerancia;

interface Info {
  nome: string;
  movimento: string;
  fenomenos: string[];
  exemplo: string;
}
export const LIMITES: Record<Limite, Info> = {
  divergente: {
    nome: 'Divergente', movimento: 'as placas se afastam',
    fenomenos: ['Dorsal oceânica', 'Vulcanismo', 'Terremotos rasos'],
    exemplo: 'Dorsal Mesoatlântica, entre a América do Sul e a África.',
  },
  subducao: {
    nome: 'Convergente: oceano e continente', movimento: 'a placa oceânica, mais densa, mergulha sob a continental',
    fenomenos: ['Fossa oceânica', 'Cordilheira com vulcões', 'Terremotos fortes e tsunamis'],
    exemplo: 'Placa de Nazca sob a placa Sul-Americana: Andes.',
  },
  colisao: {
    nome: 'Convergente: dois continentes', movimento: 'duas placas continentais se chocam e se dobram',
    fenomenos: ['Grandes cadeias de montanhas', 'Terremotos'],
    exemplo: 'Índia contra a Eurásia: Himalaia.',
  },
  transformante: {
    nome: 'Transformante', movimento: 'as placas deslizam lado a lado',
    fenomenos: ['Terremotos', 'Falhas que deslocam estradas e rios'],
    exemplo: 'Falha de San Andreas, nos Estados Unidos.',
  },
};
