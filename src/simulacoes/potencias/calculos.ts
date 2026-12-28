/** Notação científica, potências de expoente inteiro e raízes como potências. */

export interface Objeto {
  id: string;
  nome: string;
  /** Algarismos significativos, sem zeros à esquerda nem à direita. */
  algarismos: string;
  /** Expoente da notação científica da medida em metros. */
  expoente: number;
}

export const OBJETOS: Objeto[] = [
  { id: 'sol', nome: 'Distância da Terra ao Sol', algarismos: '1496', expoente: 11 },
  { id: 'terra', nome: 'Raio da Terra', algarismos: '6371', expoente: 6 },
  { id: 'predio', nome: 'Altura de um prédio', algarismos: '45', expoente: 1 },
  { id: 'cabelo', nome: 'Espessura de um fio de cabelo', algarismos: '8', expoente: -5 },
  { id: 'hemacia', nome: 'Diâmetro de uma hemácia', algarismos: '75', expoente: -6 },
  { id: 'virus', nome: 'Diâmetro de um vírus', algarismos: '12', expoente: -7 },
];

/** Os algarismos da medida escrita por extenso e a casa da vírgula (quantos ficam à esquerda). */
export function porExtenso({ algarismos, expoente }: Objeto) {
  if (expoente >= 0) {
    const inteiros = expoente + 1;
    return { digitos: algarismos.padEnd(inteiros, '0'), virgula: inteiros };
  }
  return { digitos: '0'.repeat(-expoente) + algarismos, virgula: 1 };
}

/** Coeficiente e expoente quando a vírgula está depois de `virgula` algarismos: valor = coeficiente × 10^expoente. */
export function comVirgula(digitos: string, virgula: number, virgulaOriginal: number) {
  const inteiro = digitos.slice(0, virgula).replace(/^0+(?=\d)/, '') || '0';
  const resto = digitos.slice(virgula).replace(/0+$/, '');
  const texto = resto ? `${inteiro},${resto}` : inteiro;
  const coeficiente = Number(texto.replace(',', '.'));
  return { texto, coeficiente, expoente: virgulaOriginal - virgula, cientifica: coeficiente >= 1 && coeficiente < 10 };
}

/** b^n com expoente inteiro, como fração exata [numerador, denominador]. */
export const potencia = (base: number, n: number): [number, number] => (n >= 0 ? [base ** n, 1] : [1, base ** -n]);

/** Raiz de índice `indice`; devolve null quando não é um número inteiro. */
export function raizExata(valor: number, indice: 2 | 3) {
  const r = Math.round(valor ** (1 / indice));
  return r ** indice === valor ? r : null;
}
