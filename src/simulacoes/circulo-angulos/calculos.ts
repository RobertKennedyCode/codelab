/** Ângulos na circunferência e entre paralelas cortadas por uma transversal. Medidas em graus. */
export const volta = (a: number) => ((a % 360) + 360) % 360;

/** Medida do arco AB que não contém P. É também o ângulo central que o enxerga. */
export function arcoOposto(a: number, b: number, p: number) {
  const ab = volta(b - a);
  return volta(p - a) < ab ? 360 - ab : ab;
}
export const inscrito = (a: number, b: number, p: number) => arcoOposto(a, b, p) / 2;

export const CENTRO = { x: 500, y: 300 };
export const RAIO = 215;
export const naCircunferencia = (angulo: number, r = RAIO) => ({ x: CENTRO.x + r * Math.cos((angulo * Math.PI) / 180), y: CENTRO.y - r * Math.sin((angulo * Math.PI) / 180) });
export const anguloDoPonto = (p: { x: number; y: number }, passo = 5) => volta(Math.round((Math.atan2(CENTRO.y - p.y, p.x - CENTRO.x) * 180) / Math.PI / passo) * passo);

/** Ângulo no vértice v entre as direções de a e b, medido no desenho. */
export function medir(v: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) {
  const d = Math.abs(Math.atan2(a.y - v.y, a.x - v.x) - Math.atan2(b.y - v.y, b.x - v.x)) * (180 / Math.PI);
  return d > 180 ? 360 - d : d;
}

export type Par = 'correspondentes' | 'alternos' | 'colaterais' | 'opostos';
/** Ângulos 1 a 4 na reta de cima e 5 a 8 na de baixo, no sentido anti-horário a partir do de cima à direita. */
export const PARES: Record<Par, { nome: string; angulos: [number, number]; relacao: 'iguais' | 'suplementares' }> = {
  correspondentes: { nome: 'Correspondentes', angulos: [1, 5], relacao: 'iguais' },
  alternos: { nome: 'Alternos internos', angulos: [3, 5], relacao: 'iguais' },
  colaterais: { nome: 'Colaterais internos', angulos: [4, 5], relacao: 'suplementares' },
  opostos: { nome: 'Opostos pelo vértice', angulos: [1, 3], relacao: 'iguais' },
};
/** Medida do ângulo `n` quando a transversal faz `t` graus com as paralelas. */
export const medidaNasParalelas = (n: number, t: number) => ((n - 1) % 2 === 0 ? t : 180 - t);
