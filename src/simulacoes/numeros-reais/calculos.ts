/** Irracionais na reta, aproximações decimais, potências e notação científica. */
export type IdSegmento = 'r2' | 'r5' | 'r10' | 'r13' | 'pi';
/** Catetos (em unidades) que constroem cada comprimento; π vem da volta de uma roda de diâmetro 1. */
export const SEGMENTOS: Record<IdSegmento, { nome: string; a: number; b: number; valor: number }> = {
  r2: { nome: '√2', a: 1, b: 1, valor: Math.SQRT2 },
  r5: { nome: '√5', a: 1, b: 2, valor: Math.sqrt(5) },
  r10: { nome: '√10', a: 1, b: 3, valor: Math.sqrt(10) },
  r13: { nome: '√13', a: 2, b: 3, valor: Math.sqrt(13) },
  pi: { nome: 'π', a: 0, b: 0, valor: Math.PI },
};

export type IdNumero = 'r2' | 'r3' | 'r7' | 'pi' | 'terco' | 'quartos';
/** Casas decimais escritas por extenso, para não depender de arredondamento do computador. */
export const NUMEROS: Record<IdNumero, { nome: string; casas: string; irracional: boolean; quadrado?: number }> = {
  r2: { nome: '√2', casas: '1.414213', irracional: true, quadrado: 2 },
  r3: { nome: '√3', casas: '1.732050', irracional: true, quadrado: 3 },
  r7: { nome: '√7', casas: '2.645751', irracional: true, quadrado: 7 },
  pi: { nome: 'π', casas: '3.141592', irracional: true },
  terco: { nome: '4/3', casas: '1.333333', irracional: false },
  quartos: { nome: '7/4', casas: '1.750000', irracional: false },
};
export const CASAS_MAXIMAS = 4;

/** Todos os algarismos, sem a vírgula, como número inteiro na casa `casas`. */
const truncado = (id: IdNumero, casas: number) => Number(NUMEROS[id].casas.replace('.', '').slice(0, 1 + casas));

/** Começo do intervalo de largura 10^-casas que contém o número. */
export const inicioDoIntervalo = (id: IdNumero, casas: number) => truncado(id, casas) / 10 ** casas;

/** O algarismo que vem depois de `casas` casas já descobertas. */
export const proximoAlgarismo = (id: IdNumero, casas: number) => truncado(id, casas + 1) % 10;

/** Ao escolher o algarismo errado, explica para que lado procurar. */
export function dica(id: IdNumero, casas: number, escolhido: number) {
  const certo = proximoAlgarismo(id, casas);
  const passo = 10 ** -(casas + 1);
  const inicio = inicioDoIntervalo(id, casas);
  const maior = escolhido > certo;
  // Basta mostrar a ponta que já passou (ou que ainda não chegou).
  const ponta = inicio + (maior ? escolhido : escolhido + 1) * passo;
  const q = NUMEROS[id].quadrado;
  const br = (v: number, c: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: c });
  const conta = q
    ? `${br(ponta, casas + 1)}² = ${br(ponta * ponta, 2 * casas + 2)}, que é ${maior ? 'maior' : 'menor'} que ${q}`
    : `${NUMEROS[id].nome} é ${maior ? 'menor' : 'maior'} que ${br(ponta, casas + 1)}`;
  return `${conta}. Procure um trecho mais à ${maior ? 'esquerda' : 'direita'}.`;
}

export const potencia = (base: number, expoente: number) => base ** expoente;

const ACIMA: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const sobrescrito = (n: number) => String(n).replace(/./g, (c) => ACIMA[c] ?? c);

/** Potência escrita como fração, inteiro ou raiz, sem aproximar o que é irracional. */
export function escreverPotencia(base: number, expoente: number): string {
  const v = potencia(base, Math.abs(expoente));
  const inteiro = Math.abs(v - Math.round(v)) < 1e-9;
  let t: string;
  if (inteiro) t = String(Math.round(v));
  else {
    const fora = base ** Math.floor(Math.abs(expoente));
    t = `${fora === 1 ? '' : fora}√${base}`;
  }
  return expoente < 0 && t !== '1' ? `1/${t.includes('√') && t[0] !== '√' ? `(${t})` : t}` : t;
}

/** Como a potência é lida: produto repetido, inverso ou raiz. */
export function contaDaPotencia(base: number, e: number) {
  const nome = `${base}${Number.isInteger(e) ? sobrescrito(e) : ''}`;
  const vezes = (n: number) => Array(n).fill(base).join(' × ');
  if (!Number.isInteger(e)) {
    const n = Math.round(Math.abs(e) * 2);
    const raiz = `(√${base})${sobrescrito(n)}`;
    return `${base} elevado a ${e < 0 ? '−' : ''}${n}/2 = ${e < 0 ? '1 / ' : ''}${raiz} = ${escreverPotencia(base, e)}`;
  }
  if (e === 0) return `${nome} = 1: não sobra nenhum fator ${base}.`;
  if (e === 1) return `${nome} = ${base}`;
  if (e > 0) return `${nome} = ${vezes(e)} = ${base ** e}`;
  return `${nome} = 1 / ${e === -1 ? base : `(${vezes(-e)})`} = ${escreverPotencia(base, e)}`;
}

/** m × 10^e com 1 ≤ m < 10. */
export function notacao(v: number): { m: number; e: number } {
  const [m, e] = v.toExponential(8).split('e');
  return { m: Number(m), e: Number(e) };
}
export const valorDe = (m: number, e: number) => Number(`${m}e${e}`);

/** Escrita decimal completa, com vírgula e espaços a cada três algarismos. */
export function porExtenso(m: number, e: number) {
  const algarismos = m.toFixed(1).replace('.', '');
  const corte = e + 1;
  let inteiro = corte <= 0 ? '0' : algarismos.slice(0, corte).padEnd(corte, '0');
  const resto = (corte <= 0 ? '0'.repeat(-corte) + algarismos : algarismos.slice(corte)).replace(/0+$/, '');
  inteiro = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return resto ? `${inteiro},${resto}` : inteiro;
}

export const OBJETOS = [
  { nome: 'Átomo de hidrogênio', m: 1.1, e: -10 },
  { nome: 'Vírus da gripe', m: 1, e: -7 },
  { nome: 'Glóbulo vermelho', m: 7.5, e: -6 },
  { nome: 'Fio de cabelo (espessura)', m: 8, e: -5 },
  { nome: 'Formiga', m: 5, e: -3 },
  { nome: 'Pessoa adulta', m: 1.7, e: 0 },
  { nome: 'Pico da Neblina', m: 3, e: 3 },
  { nome: 'Diâmetro da Terra', m: 1.3, e: 7 },
  { nome: 'Distância Terra–Sol', m: 1.5, e: 11 },
];
export const EXPOENTE = { min: -10, max: 12 };
