/** Tabela periódica: os 118 elementos, o lugar de cada um e onde aparecem no dia a dia. */
const LISTA = `H Hidrogênio|He Hélio|Li Lítio|Be Berílio|B Boro|C Carbono|N Nitrogênio|O Oxigênio|F Flúor|Ne Neônio|Na Sódio|Mg Magnésio|Al Alumínio|Si Silício|P Fósforo|S Enxofre|Cl Cloro|Ar Argônio|K Potássio|Ca Cálcio|Sc Escândio|Ti Titânio|V Vanádio|Cr Cromo|Mn Manganês|Fe Ferro|Co Cobalto|Ni Níquel|Cu Cobre|Zn Zinco|Ga Gálio|Ge Germânio|As Arsênio|Se Selênio|Br Bromo|Kr Criptônio|Rb Rubídio|Sr Estrôncio|Y Ítrio|Zr Zircônio|Nb Nióbio|Mo Molibdênio|Tc Tecnécio|Ru Rutênio|Rh Ródio|Pd Paládio|Ag Prata|Cd Cádmio|In Índio|Sn Estanho|Sb Antimônio|Te Telúrio|I Iodo|Xe Xenônio|Cs Césio|Ba Bário|La Lantânio|Ce Cério|Pr Praseodímio|Nd Neodímio|Pm Promécio|Sm Samário|Eu Európio|Gd Gadolínio|Tb Térbio|Dy Disprósio|Ho Hólmio|Er Érbio|Tm Túlio|Yb Itérbio|Lu Lutécio|Hf Háfnio|Ta Tântalo|W Tungstênio|Re Rênio|Os Ósmio|Ir Irídio|Pt Platina|Au Ouro|Hg Mercúrio|Tl Tálio|Pb Chumbo|Bi Bismuto|Po Polônio|At Astato|Rn Radônio|Fr Frâncio|Ra Rádio|Ac Actínio|Th Tório|Pa Protactínio|U Urânio|Np Netúnio|Pu Plutônio|Am Amerício|Cm Cúrio|Bk Berquélio|Cf Califórnio|Es Einstênio|Fm Férmio|Md Mendelévio|No Nobélio|Lr Laurêncio|Rf Rutherfórdio|Db Dúbnio|Sg Seabórgio|Bh Bóhrio|Hs Hássio|Mt Meitnério|Ds Darmstádtio|Rg Roentgênio|Cn Copernício|Nh Nihônio|Fl Fleróvio|Mc Moscóvio|Lv Livermório|Ts Tennesso|Og Oganessônio`;

export const TABELA = LISTA.split('|').map((t, i) => {
  const [simbolo, nome] = t.split(' ');
  return { z: i + 1, simbolo, nome };
});
export const TOTAL = TABELA.length;
/** Até aqui a simulação monta o átomo e mostra as camadas. */
export const MONTAVEIS = 20;

export interface Lugar {
  periodo: number;
  /** De 1 a 18; lantanídeos e actinídeos ficam em linhas à parte. */
  grupo: number | null;
  serie?: 'lantanídeo' | 'actinídeo';
}
const INICIO = [1, 3, 11, 19, 37, 55, 87];
export function lugar(z: number): Lugar {
  const periodo = INICIO.filter((i) => i <= z).length;
  if (z >= 57 && z <= 71) return { periodo, grupo: null, serie: 'lantanídeo' };
  if (z >= 89 && z <= 103) return { periodo, grupo: null, serie: 'actinídeo' };
  const ordem = z - INICIO[periodo - 1] + 1;
  if (periodo === 1) return { periodo, grupo: z === 1 ? 1 : 18 };
  if (periodo <= 3) return { periodo, grupo: ordem <= 2 ? ordem : ordem + 10 };
  if (periodo <= 5) return { periodo, grupo: ordem };
  return { periodo, grupo: ordem <= 2 ? ordem : ordem - 14 };
}

/** Linha e coluna (a partir de 0) no quadro dos 20 primeiros ou no completo. */
export function casa(z: number, completa: boolean) {
  const { periodo, grupo, serie } = lugar(z);
  if (serie) return { linha: serie === 'lantanídeo' ? 7 : 8, coluna: z - (serie === 'lantanídeo' ? 57 : 89) + 2 };
  return { linha: periodo - 1, coluna: completa || grupo! <= 2 ? grupo! - 1 : grupo! - 11 };
}

export type Classe = 'metal' | 'naometal' | 'gasnobre' | 'incerto';
const GASES = new Set([2, 10, 18, 36, 54, 86]);
const NAO_METAIS = new Set([1, 5, 6, 7, 8, 9, 14, 15, 16, 17, 33, 34, 35, 52, 53, 85]);
export const classe = (z: number): Classe => (z >= 109 ? 'incerto' : GASES.has(z) ? 'gasnobre' : NAO_METAIS.has(z) ? 'naometal' : 'metal');
export const NOME_CLASSE: Record<Classe, string> = { metal: 'metal', naometal: 'não metal', gasnobre: 'gás nobre', incerto: 'propriedades pouco conhecidas' };

/** Nêutrons do isótopo mais comum na natureza, do hidrogênio ao cálcio. */
export const NEUTRONS_COMUNS = [0, 2, 4, 5, 6, 6, 7, 8, 10, 10, 12, 12, 14, 14, 16, 16, 18, 22, 20, 20];

export const ONDE: Record<string, string> = {
  H: 'na água e no Sol', He: 'em balões que sobem', Li: 'em baterias de celular', Be: 'em ligas leves de satélites', B: 'em vidro que vai ao forno',
  C: 'no carvão, no grafite e nos seres vivos', N: 'em 78% do ar', O: 'em 21% do ar e na água', F: 'no creme dental, como fluoreto', Ne: 'em letreiros luminosos',
  Na: 'no sal de cozinha, com o cloro', Mg: 'na clorofila das plantas', Al: 'em latinhas e panelas', Si: 'na areia e nos chips', P: 'em adubos, nos ossos e no DNA',
  S: 'na borracha dos pneus', Cl: 'no sal de cozinha e no tratamento da água', Ar: 'em quase 1% do ar', K: 'na banana, no feijão e em adubos', Ca: 'nos ossos, no leite e no calcário',
  Ti: 'em próteses e aviões', Cr: 'no aço inoxidável', Fe: 'no aço e na hemoglobina do sangue', Ni: 'no aço inoxidável', Cu: 'em fios elétricos', Zn: 'em telhas galvanizadas',
  Nb: 'em aços especiais; o Brasil é o maior produtor', Tc: 'em exames de medicina nuclear', Ag: 'em joias e talheres', Sn: 'em soldas e latas', I: 'no sal iodado',
  Cs: 'na cápsula do acidente de Goiânia, em 1987', Nd: 'em ímãs muito fortes', W: 'no filamento das lâmpadas antigas', Pt: 'em catalisadores de carros', Au: 'em joias e contatos eletrônicos',
  Hg: 'em termômetros antigos; é tóxico', Pb: 'em baterias de carro; é tóxico', Po: 'em minérios de urânio; achado pelos Curie em 1898', Ra: 'em minérios de urânio; achado pelos Curie em 1898', U: 'no combustível das usinas de Angra',
};
