/** Grandezas direta e inversamente proporcionais, e um caso que não é proporcional. */
export const feira = (kg: number, precoPorKg: number) => kg * precoPorKg;
/** Trabalho da pintura: 24 horas de um pintor. */
export const TRABALHO = 24;
export const horas = (pintores: number) => TRABALHO / pintores;
export const BANDEIRADA = 5;
export const POR_KM = 3;
export const taxi = (km: number) => BANDEIRADA + POR_KM * km;

export type Relacao = 'direta' | 'inversa' | 'nenhuma';
/** Classifica uma tabela: razão constante, produto constante ou nenhum dos dois. */
export function relacao(pares: Array<[number, number]>): Relacao {
  const [x0, y0] = pares[0];
  const perto = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  if (pares.every(([x, y]) => perto(y * x0, y0 * x))) return 'direta';
  if (pares.every(([x, y]) => perto(x * y, x0 * y0))) return 'inversa';
  return 'nenhuma';
}
export const numero = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const reais = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Horas em horas e minutos: 4.8 → "4 h 48 min". */
export function duracao(h: number) {
  const min = Math.round(h * 60);
  const m = min % 60;
  return m ? `${Math.floor(min / 60)} h ${m} min` : `${min / 60} h`;
}
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
