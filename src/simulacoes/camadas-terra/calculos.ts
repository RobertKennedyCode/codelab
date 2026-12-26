/** Camadas da Terra: profundidades, altitudes e temperaturas em valores médios aproximados. */
export const RAIO_KM = 6371;

export interface Camada {
  id: string;
  nome: string;
  /** Profundidade (ou altitude) do começo e do fim, em km. */
  de: number;
  ate: number;
  cor: string;
  estado: string;
  feita: string;
  destaque: string;
}

export const INTERIOR: Camada[] = [
  { id: 'crosta', nome: 'Crosta', de: 0, ate: 35, cor: '#8d6e47', estado: 'sólida', feita: 'rochas, como granito e basalto', destaque: 'Fina casca onde vivemos: cerca de 5 a 10 km sob os oceanos e 30 a 70 km nos continentes.' },
  { id: 'manto-sup', nome: 'Manto superior', de: 35, ate: 660, cor: '#e8590c', estado: 'sólido, flui muito devagar', feita: 'rochas ricas em ferro e magnésio', destaque: 'Junto com a crosta, o topo rígido forma a litosfera. Abaixo dela, a rocha se deforma lentamente.' },
  { id: 'manto-inf', nome: 'Manto inferior', de: 660, ate: 2890, cor: '#c92a2a', estado: 'sólido, flui muito devagar', feita: 'silicatos sob enorme pressão', destaque: 'Correntes de convecção levam calor para cima ao longo de milhões de anos.' },
  { id: 'nucleo-ext', nome: 'Núcleo externo', de: 2890, ate: 5150, cor: '#ff922b', estado: 'líquido', feita: 'principalmente ferro e níquel', destaque: 'O movimento do metal líquido gera o campo magnético da Terra.' },
  { id: 'nucleo-int', nome: 'Núcleo interno', de: 5150, ate: RAIO_KM, cor: '#ffd43b', estado: 'sólido', feita: 'principalmente ferro e níquel', destaque: 'É muito quente, mas continua sólido por causa da pressão gigantesca.' },
];

export const ATMOSFERA: Camada[] = [
  { id: 'troposfera', nome: 'Troposfera', de: 0, ate: 12, cor: '#74c0fc', estado: 'gás (o ar mais denso)', feita: 'nitrogênio, oxigênio, vapor de água e outros gases', destaque: 'Onde vivemos e onde ocorrem nuvens e chuvas. A temperatura cai com a altura.' },
  { id: 'estratosfera', nome: 'Estratosfera', de: 12, ate: 50, cor: '#4c6ef5', estado: 'gás rarefeito', feita: 'ar seco, com a camada de ozônio', destaque: 'O ozônio absorve grande parte da radiação ultravioleta do Sol e aquece a camada.' },
  { id: 'mesosfera', nome: 'Mesosfera', de: 50, ate: 85, cor: '#364fc7', estado: 'gás muito rarefeito', feita: 'ar muito rarefeito', destaque: 'A região mais fria. A maioria dos meteoros se queima aqui.' },
  { id: 'termosfera', nome: 'Termosfera', de: 85, ate: 600, cor: '#1c2566', estado: 'gás extremamente rarefeito', feita: 'poucas partículas, muitas eletricamente carregadas', destaque: 'Lugar das auroras e da Estação Espacial Internacional, a cerca de 400 km.' },
  { id: 'exosfera', nome: 'Exosfera', de: 600, ate: 10000, cor: '#0b1026', estado: 'quase vácuo', feita: 'principalmente hidrogênio e hélio', destaque: 'Transição para o espaço. Muitos satélites passam por aqui; o limite não é nítido.' },
];

export const camadaEm = (lista: Camada[], km: number) => lista.find((c) => km < c.ate) ?? lista[lista.length - 1];

/** Interpola numa tabela [x, y] crescente em x, presa nas pontas. */
export function interpolar(tabela: Array<[number, number]>, x: number) {
  if (x <= tabela[0][0]) return tabela[0][1];
  for (let i = 1; i < tabela.length; i++) {
    const [x1, y1] = tabela[i];
    const [x0, y0] = tabela[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return tabela[tabela.length - 1][1];
}

export const temperaturaInterior = (profundidade: number) =>
  interpolar([[0, 15], [35, 700], [100, 1300], [660, 1900], [2700, 2700], [2890, 3700], [5150, 5200], [RAIO_KM, 5400]], profundidade);

/** Atmosfera padrão até 85 km; acima disso, valores que variam muito com o Sol. */
export const temperaturaAr = (altitude: number) =>
  interpolar([[0, 15], [12, -56], [20, -56], [50, -2], [85, -90], [120, 80], [200, 600], [600, 1000], [10000, 1000]], altitude);

/** Desenho do ar em escala comprimida: [altitude em km, y na tela]. */
const ESCALA_AR: Array<[number, number]> = [[0, 520], [12, 420], [50, 300], [85, 210], [600, 80], [1000, 40]];
export const yDaAltitude = (km: number) => interpolar(ESCALA_AR, km);
export const altitudeEmY = (y: number) => interpolar(ESCALA_AR.map(([a, b]) => [b, a] as [number, number]).reverse(), y);

/** Ondas S não atravessam líquido: a partir de 104° do foco elas não chegam direto. */
export type Onda = 'P' | 'S';
export function chega(onda: Onda, angulo: number) {
  const a = Math.abs(angulo);
  if (a <= 104) return true;
  return onda === 'P' && a >= 140;
}
