/** Ondas: v = λ·f, e o espectro eletromagnético no vácuo. */
export const C = 299_792_458;
export const comprimento = (v: number, f: number) => v / f;
/** Elongação (m) no ponto x (m) e no instante t (s), para onda que anda para a direita. */
export const elongacao = (amplitude: number, f: number, v: number, x: number, t: number) => amplitude * Math.sin(2 * Math.PI * (x / comprimento(v, f) - f * t));

export interface Faixa {
  id: string; nome: string;
  /** Limite inferior e superior, em Hz, como expoentes de 10. */
  de: number; ate: number;
  fontes: string; usos: string; cuidado: string;
  cor: string;
}
export const E_MIN = 4;
export const E_MAX = 22;
export const FAIXAS: Faixa[] = [
  { id: 'radio', nome: 'Rádio', de: E_MIN, ate: Math.log10(3e8), fontes: 'antenas de emissoras', usos: 'rádio AM e FM, TV aberta', cuidado: 'Não ionizante.', cor: '#ffa8a8' },
  { id: 'micro', nome: 'Micro-ondas', de: Math.log10(3e8), ate: Math.log10(3e11), fontes: 'antenas de celular, forno, radar', usos: 'celular, Wi-Fi, GPS, forno', cuidado: 'Não ionizante: pode aquecer tecidos.', cor: '#ffc078' },
  { id: 'iv', nome: 'Infravermelho', de: Math.log10(3e11), ate: Math.log10(4e14), fontes: 'corpos quentes, LED de controle', usos: 'controle remoto, câmera térmica, fibra óptica', cuidado: 'Não ionizante: aquece.', cor: '#ffe066' },
  { id: 'visivel', nome: 'Luz visível', de: Math.log10(4e14), ate: Math.log10(7.9e14), fontes: 'Sol, lâmpadas, lasers', usos: 'visão, fotocélulas, cirurgia a laser', cuidado: 'Não ionizante: laser forte fere os olhos.', cor: '#8ce99a' },
  { id: 'uv', nome: 'Ultravioleta', de: Math.log10(7.9e14), ate: Math.log10(3e16), fontes: 'Sol, lâmpadas especiais', usos: 'esterilizar, conferir cédulas, tratar pele', cuidado: 'Causa queimadura e câncer de pele. A parte mais energética é ionizante.', cor: '#b197fc' },
  { id: 'x', nome: 'Raios X', de: Math.log10(3e16), ate: Math.log10(3e19), fontes: 'tubo de raios X', usos: 'radiografia, tomografia, bagagens', cuidado: 'Ionizante: exames só quando necessários.', cor: '#74c0fc' },
  { id: 'gama', nome: 'Raios gama', de: Math.log10(3e19), ate: E_MAX, fontes: 'núcleos radioativos, cosmos', usos: 'radioterapia, esterilização', cuidado: 'Ionizante e muito penetrante.', cor: '#63e6be' },
];
export const faixaDe = (expoente: number) => FAIXAS.find((f) => expoente < f.ate) ?? FAIXAS[FAIXAS.length - 1];

/** Escreve um valor com prefixo, por exemplo 100 MHz ou 500 nm. */
export function comPrefixo(valor: number, unidade: 'Hz' | 'm') {
  const tabela: Array<[number, string]> = [[1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
  const [fator, p] = tabela.find(([f]) => valor >= f) ?? tabela[tabela.length - 1];
  const n = valor / fator;
  return `${(n >= 100 ? Math.round(n) : Number(n.toPrecision(2))).toLocaleString('pt-BR')} ${p}${unidade}`;
}

export interface Uso {
  id: 'radio' | 'celular' | 'controle' | 'fibra' | 'raiox' | 'ultrassom' | 'ressonancia' | 'radioterapia' | 'laser';
  nome: string; onda: string; eletromagnetica: boolean; ionizante: boolean; como: string;
}
export const USOS: Uso[] = [
  { id: 'radio', nome: 'Rádio AM e FM', onda: 'ondas de rádio', eletromagnetica: true, ionizante: false, como: 'O microfone transforma o som em sinal elétrico. A antena envia uma onda de rádio que carrega o sinal, variando a amplitude (AM) ou a frequência (FM). O aparelho separa o sinal e o alto-falante refaz o som.' },
  { id: 'celular', nome: 'Celular', onda: 'micro-ondas', eletromagnetica: true, ionizante: false, como: 'Voz e imagem viram números, enviados por micro-ondas até a antena mais próxima, que repassa por cabos e outras antenas.' },
  { id: 'controle', nome: 'Controle remoto', onda: 'infravermelho', eletromagnetica: true, ionizante: false, como: 'Um LED pisca um código em infravermelho, que o sensor da TV lê. Não atravessa paredes.' },
  { id: 'fibra', nome: 'Fibra óptica', onda: 'infravermelho', eletromagnetica: true, ionizante: false, como: 'Pulsos de luz refletem dentro de um fio de vidro e levam dados por muitos quilômetros.' },
  { id: 'raiox', nome: 'Radiografia', onda: 'raios X', eletromagnetica: true, ionizante: true, como: 'Os ossos absorvem mais raios X que os tecidos moles, e a imagem mostra essa diferença.' },
  { id: 'ultrassom', nome: 'Ultrassom', onda: 'som de alta frequência', eletromagnetica: false, ionizante: false, como: 'Uma sonda emite som que não ouvimos e mede os ecos para formar a imagem. É onda mecânica: não é radiação eletromagnética.' },
  { id: 'ressonancia', nome: 'Ressonância magnética', onda: 'ondas de rádio, com campo magnético forte', eletromagnetica: true, ionizante: false, como: 'Um ímã forte alinha núcleos de hidrogênio do corpo; pulsos de rádio os perturbam, e o sinal que devolvem forma a imagem.' },
  { id: 'radioterapia', nome: 'Radioterapia', onda: 'raios X ou gama de alta energia', eletromagnetica: true, ionizante: true, como: 'Feixes vindos de várias direções se cruzam no tumor: ali a dose é maior, e o tecido em volta recebe menos.' },
  { id: 'laser', nome: 'Cirurgia a laser', onda: 'luz visível, ultravioleta ou infravermelho', eletromagnetica: true, ionizante: false, como: 'Um feixe fino e preciso corta ou molda tecido. Na correção da visão, o laser ultravioleta remodela a córnea.' },
];
