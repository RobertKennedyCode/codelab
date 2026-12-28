/** Valor posicional com centésimos inteiros (sem erro de vírgula) e outros dois sistemas de numeração. */
export const ORDENS = [
  { nome: 'milhares', um: 'milhar', curto: 'Mil', valor: 100000 },
  { nome: 'centenas', um: 'centena', curto: 'Cen', valor: 10000 },
  { nome: 'dezenas', um: 'dezena', curto: 'Dez', valor: 1000 },
  { nome: 'unidades', um: 'unidade', curto: 'Uni', valor: 100 },
  { nome: 'décimos', um: 'décimo', curto: 'Déc', valor: 10 },
  { nome: 'centésimos', um: 'centésimo', curto: 'Cent', valor: 1 },
];
export const MAXIMO = 999999;

export const digito = (c: number, ordem: number) => Math.floor(c / ORDENS[ordem].valor) % 10;
export const trocarDigito = (c: number, ordem: number, d: number) => c + (Math.min(9, Math.max(0, Math.round(d))) - digito(c, ordem)) * ORDENS[ordem].valor;

/** 204500 → "2.045"; 307 → "3,07". */
export const escrever = (c: number) => (c / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const decompor = (c: number) => ORDENS.map((o, i) => digito(c, i) * o.valor).filter(Boolean).map(escrever).join(' + ') || '0';
export const porOrdens = (c: number) =>
  ORDENS.flatMap((o, i) => {
    const d = digito(c, i);
    return d ? [`${d} ${d === 1 ? o.um : o.nome}`] : [];
  }).join(', ') || 'zero';

const ROMANOS: Array<[number, string]> = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function romano(n: number) {
  let s = '';
  for (const [v, r] of ROMANOS)
    while (n >= v) {
      s += r;
      n -= v;
    }
  return s;
}
/** Sistema egípcio antigo: um símbolo para cada potência de 10, repetido e somado. */
export const egipcio = (n: number) => [1000, 100, 10, 1].map((v) => ({ valor: v, vezes: Math.floor(n / v) % 10 }));

/** Um passo da conta no quadro: a peça cai, dez se juntam, uma se abre em dez ou uma sai. */
export interface Evento { tipo: 'cai' | 'junta' | 'abre' | 'sai'; ordem: number; antes: number[]; depois: number[] }
export const digitos = (c: number) => ORDENS.map((_, i) => digito(c, i));
const muda = (d: number[], ...m: Array<[number, number]>) => d.map((v, i) => v + m.reduce((s, [k, x]) => s + (k === i ? x : 0), 0));
/** Somar ou tirar 1 peça de uma ordem, com as trocas que aparecem no caminho. */
export function contar(c: number, ordem: number, sinal: 1 | -1): Evento[] {
  const fim = c + sinal * ORDENS[ordem].valor;
  if (fim < 0 || fim > MAXIMO) return [];
  const l: Evento[] = [];
  let d = digitos(c);
  const passo = (tipo: Evento['tipo'], i: number, depois: number[]) => { l.push({ tipo, ordem: i, antes: d, depois }); d = depois; };
  if (sinal === 1) {
    passo('cai', ordem, muda(d, [ordem, 1]));
    for (let i = ordem; d[i] === 10; i--) passo('junta', i, muda(d, [i, -10], [i - 1, 1]));
  } else {
    let j = ordem;
    while (d[j] === 0) j--;
    for (; j < ordem; j++) passo('abre', j, muda(d, [j, -1], [j + 1, 10]));
    passo('sai', ordem, muda(d, [ordem, -1]));
  }
  return l;
}
/** Pedaços do número romano, com as duplas que subtraem juntas: XL, IX… */
export function partesRomanas(n: number) {
  const l: Array<{ valor: number; letras: string }> = [];
  for (const [valor, letras] of ROMANOS) while (n >= valor) { l.push({ valor, letras }); n -= valor; }
  return l;
}
