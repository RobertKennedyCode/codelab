/** Corpos redondos: volumes, princípio de Cavalieri e seções do cone. */
export const cilindro = (r: number, h: number) => Math.PI * r * r * h;
export const cone = (r: number, h: number) => cilindro(r, h) / 3;
export const esfera = (r: number) => (4 / 3) * Math.PI * r ** 3;
/** Áreas dos cortes à altura y: meia esfera × cilindro (r = h) sem o cone. */
export const corteMeiaEsfera = (r: number, y: number) => Math.PI * (r * r - y * y);
export const corteCilindroSemCone = (r: number, y: number) => Math.PI * r * r - Math.PI * y * y;
/** Cone duplo com vértice na origem; a geratriz faz 60° com o plano horizontal. */
export const GERATRIZ = 60;
const g = Math.PI / 180;
const TAN = Math.tan((90 - GERATRIZ) * g);
export type Conica = 'circunferência' | 'elipse' | 'parábola' | 'hipérbole';
export const conica = (inclinacao: number): Conica => (inclinacao === 0 ? 'circunferência' : inclinacao < GERATRIZ ? 'elipse' : inclinacao === GERATRIZ ? 'parábola' : 'hipérbole');
export const excentricidade = (inclinacao: number) => Math.sin(inclinacao * g) / Math.sin(GERATRIZ * g);
export type P3 = [number, number, number];
/** Pontos em que o plano z = z0 + x·tan(inclinação) corta o cone, em trechos contínuos com |z| ≤ limite. */
export function secao(inclinacao: number, z0: number, limite: number): P3[][] {
  const t = Math.tan(inclinacao * g);
  const trechos: P3[][] = [];
  let atual: P3[] = [];
  const n = 1440;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (2 * Math.PI * i) / n; // começa pelo lado mais distante do infinito
    const z = z0 / (1 - TAN * Math.cos(a) * t);
    if (Number.isFinite(z) && Math.abs(z) <= limite && (!atual.length || Math.sign(z) === Math.sign(atual.at(-1)![2]))) atual.push([z * TAN * Math.cos(a), z * TAN * Math.sin(a), z]);
    else { if (atual.length > 1) trechos.push(atual); atual = []; }
  }
  if (atual.length > 1) trechos.push(atual);
  return trechos;
}
export const raioDoCone = (z: number) => Math.abs(z) * TAN;
/** Coordenadas do ponto dentro do plano de corte. */
export const noPlano = ([x, y]: P3, inclinacao: number): [number, number] => [x / Math.cos(inclinacao * g), y];
