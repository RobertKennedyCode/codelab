/** Terremotos, vulcões e curiosidades reais. Posições e magnitudes aproximadas (USGS, Smithsonian, Rede Sismográfica Brasileira). */
import type { Codigo } from './geo';

export interface Sismo { nome: string; ano: number; magnitude: number; lon: number; lat: number; nota?: string }
export const SISMOS: Sismo[] = [
  { nome: 'Valdívia, Chile', ano: 1960, magnitude: 9.5, lon: -73, lat: -38.2, nota: 'O maior terremoto já medido. O tsunami atravessou o Pacífico.' },
  { nome: 'Alasca, Estados Unidos', ano: 1964, magnitude: 9.2, lon: -147.6, lat: 61 },
  { nome: 'Sumatra, Indonésia', ano: 2004, magnitude: 9.1, lon: 96, lat: 3.3, nota: 'Causou um tsunami em todo o oceano Índico.' },
  { nome: 'Tohoku, Japão', ano: 2011, magnitude: 9.1, lon: 142.4, lat: 38.3, nota: 'O tsunami atingiu a usina nuclear de Fukushima.' },
  { nome: 'Kamchatka, Rússia', ano: 1952, magnitude: 9, lon: 160.1, lat: 52.8 },
  { nome: 'Maule, Chile', ano: 2010, magnitude: 8.8, lon: -72.9, lat: -36.1 },
  { nome: 'Assam e Tibete', ano: 1950, magnitude: 8.6, lon: 96.4, lat: 28.4 },
  { nome: 'Michoacán, México', ano: 1985, magnitude: 8, lon: -102.5, lat: 18.2, nota: 'Causou grande destruição na Cidade do México.' },
  { nome: 'São Francisco, Estados Unidos', ano: 1906, magnitude: 7.9, lon: -122.5, lat: 37.7, nota: 'Aconteceu na falha de San Andreas, um limite transformante.' },
  { nome: 'Áncash, Peru', ano: 1970, magnitude: 7.9, lon: -78.8, lat: -9.2 },
  { nome: 'Gorkha, Nepal', ano: 2015, magnitude: 7.8, lon: 84.7, lat: 28.2, nota: 'A Índia continua empurrando a Ásia.' },
  { nome: 'Turquia e Síria', ano: 2023, magnitude: 7.8, lon: 37, lat: 37.2 },
  { nome: 'Caxemira', ano: 2005, magnitude: 7.6, lon: 73.6, lat: 34.5 },
  { nome: 'Porto Príncipe, Haiti', ano: 2010, magnitude: 7, lon: -72.6, lat: 18.4 },
  { nome: 'Kobe, Japão', ano: 1995, magnitude: 6.9, lon: 135, lat: 34.6 },
  { nome: "L'Aquila, Itália", ano: 2009, magnitude: 6.3, lon: 13.4, lat: 42.3 },
  { nome: 'Christchurch, Nova Zelândia', ano: 2011, magnitude: 6.1, lon: 172.7, lat: -43.6 },
];
export const SISMOS_DO_BRASIL: Sismo[] = [
  { nome: 'Porto dos Gaúchos (MT)', ano: 1955, magnitude: 6.2, lon: -57.3, lat: -12.4, nota: 'O maior tremor registrado em terra no Brasil, longe de cidades.' },
  { nome: 'Mar do Espírito Santo', ano: 1955, magnitude: 6.1, lon: -36.7, lat: -19.8 },
  { nome: 'Codajás (AM)', ano: 1983, magnitude: 5.5, lon: -62.2, lat: -3.6 },
  { nome: 'Pacajus (CE)', ano: 1980, magnitude: 5.2, lon: -38.4, lat: -4.3 },
  { nome: 'Mar de São Vicente (SP)', ano: 2008, magnitude: 5.2, lon: -45.4, lat: -25.7 },
  { nome: 'João Câmara (RN)', ano: 1986, magnitude: 5.1, lon: -35.8, lat: -5.5, nota: 'Milhares de casas foram danificadas. Os tremores se repetiram por meses.' },
  { nome: 'Itacarambi (MG)', ano: 2007, magnitude: 4.9, lon: -44.2, lat: -15.1 },
];

export interface Vulcao { nome: string; lon: number; lat: number; /** ponto quente ou rifte, longe de subducção */ quente?: boolean }
export const VULCOES: Vulcao[] = [
  { nome: 'Vesúvio, Itália', lon: 14.4, lat: 40.8 }, { nome: 'Etna, Itália', lon: 15, lat: 37.7 }, { nome: 'Fuji, Japão', lon: 138.7, lat: 35.4 },
  { nome: 'Sakurajima, Japão', lon: 130.7, lat: 31.6 }, { nome: 'Krakatoa, Indonésia', lon: 105.4, lat: -6.1 }, { nome: 'Tambora, Indonésia', lon: 118, lat: -8.2 },
  { nome: 'Pinatubo, Filipinas', lon: 120.3, lat: 15.1 }, { nome: 'Santa Helena, Estados Unidos', lon: -122.2, lat: 46.2 }, { nome: 'Novarupta, Alasca', lon: -155.2, lat: 58.3 },
  { nome: 'Popocatépetl, México', lon: -98.6, lat: 19 }, { nome: 'Soufrière, Montserrat', lon: -62.2, lat: 16.7 }, { nome: 'Nevado del Ruiz, Colômbia', lon: -75.3, lat: 4.9 },
  { nome: 'Cotopaxi, Equador', lon: -78.4, lat: -0.7 }, { nome: 'Villarrica, Chile', lon: -71.9, lat: -39.4 }, { nome: 'Kliuchevskoi, Rússia', lon: 160.6, lat: 56.1 },
  { nome: 'Ruapehu, Nova Zelândia', lon: 175.6, lat: -39.3 },
  { nome: 'Kilauea, Havaí', lon: -155.3, lat: 19.4, quente: true }, { nome: 'Sierra Negra, Galápagos', lon: -91.2, lat: -0.8, quente: true },
  { nome: 'Piton de la Fournaise, Reunião', lon: 55.7, lat: -21.2, quente: true }, { nome: 'Teide, Canárias', lon: -16.6, lat: 28.3, quente: true },
  { nome: 'Eyjafjallajökull, Islândia', lon: -19.6, lat: 63.6, quente: true }, { nome: 'Kilimanjaro, Tanzânia', lon: 37.4, lat: -3.1, quente: true },
  { nome: 'Nyiragongo, Congo', lon: 29.3, lat: -1.5, quente: true }, { nome: 'Erta Ale, Etiópia', lon: 40.7, lat: 13.6, quente: true }, { nome: 'Erebus, Antártida', lon: 167.2, lat: -77.5, quente: true },
];

/** Lugar do nome no mapa, para as placas em que o centro não serve. */
export const ROTULOS: Partial<Record<Codigo, [number, number]>> = {
  PA: [-134, 4], NA: [-98, 47], EU: [50, 58], AF: [8, 12], AN: [70, -73], SA: [-52, -13], AU: [132, -28], SO: [52, -20], IN: [77, 14], NZ: [-90, -22], CO: [-96, 10], CA: [-73, 15], AR: [46, 24], PS: [134, 19], SU: [111, 4], AM: [124, 45], OK: [152, 55], SC: [-48, -58],
};
export const CURIOSIDADES: Partial<Record<Codigo, string>> = {
  PA: 'É a maior de todas e quase toda oceânica. Suas bordas formam o Círculo de Fogo do Pacífico.',
  AF: 'O leste da África está se rasgando: ali nasce, bem devagar, um novo oceano.',
  SO: 'Está se separando da placa Africana no Vale do Rifte, onde fica o Kilimanjaro.',
  AN: 'Está quase toda cercada por dorsais, onde nasce fundo de mar.',
  NA: 'Passa por dentro da Islândia: a ilha cresce porque fica sobre a dorsal.',
  EU: 'Recebe o empurrão da Índia, que ergueu o Himalaia e o planalto do Tibete.',
  AU: 'É uma das grandes mais rápidas: vai para o norte cerca de 6 a 7 cm por ano.',
  SA: 'O Brasil inteiro está nela, longe das bordas. No oeste, ela é empurrada pela placa de Nazca: os Andes.',
  NZ: 'Mergulha sob a América do Sul. É a causa dos Andes e dos terremotos do Chile e do Peru.',
  IN: 'Correu mais de 10 cm por ano antes de bater na Ásia, há cerca de 50 milhões de anos.',
  AR: 'Separa-se da África: o Mar Vermelho é um oceano que está nascendo.',
  CO: 'Mergulha sob a América Central e o México, onde há muitos vulcões.',
  CA: 'Desliza ao lado da placa Norte-Americana: daí o terremoto do Haiti, em 2010.',
  PS: 'Recebe a placa do Pacífico na Fossa das Marianas, o lugar mais fundo do oceano: cerca de 11 km.',
  SU: 'A placa Australiana mergulha sob ela. O tsunami de 2004 começou nessa borda.',
  JF: 'É o que sobrou de uma placa que quase toda já mergulhou sob a América do Norte.',
};

export interface Fossil { nome: string; cor: string; nota: string; achados: Array<[peca: string, lon: number, lat: number]> }
export const FOSSEIS: Fossil[] = [
  { nome: 'Mesosaurus', cor: '#1971c2', nota: 'réptil de água doce: não cruzaria o Atlântico', achados: [['sam', -52, -27], ['sam', -49, -22], ['afr', 18, -27], ['afr', 22, -32]] },
  { nome: 'Cynognathus', cor: '#e8590c', nota: 'réptil terrestre parente dos mamíferos', achados: [['sam', -67, -33], ['afr', 26, -30]] },
  { nome: 'Lystrosaurus', cor: '#862e9c', nota: 'réptil terrestre herbívoro', achados: [['afr', 27, -29], ['ind', 82, 22], ['ant', -170, -85]] },
  { nome: 'Glossopteris', cor: '#2b8a3e', nota: 'planta de sementes grandes, que o vento não leva longe', achados: [['sam', -54, -30], ['afr', 29, -24], ['mad', 45, -22], ['ind', 80, 19], ['aus', 149, -25], ['ant', 160, -84]] },
];
/** Serras formadas juntas quando a Pangeia se montou: Apalaches, Atlas, Escócia e Noruega. */
export const SERRAS: Array<[peca: string, linha: Array<[number, number]>]> = [
  ['nam', [[-86, 34], [-80, 38], [-74, 42], [-68, 46], [-57, 49]]], ['afr', [[-9, 30], [-4, 33], [3, 35]]], ['eur', [[-9, 53.5], [-4, 57.5]]], ['eur', [[6, 59], [10, 63], [18, 69]]], ['gro', [[-28, 70], [-22, 74], [-20, 79]]],
];
