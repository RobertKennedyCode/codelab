/** Empuxo de Arquimedes: corpos em um líquido e barco de massa de modelar. */
export const G = 9.8;
export const SOLIDOS = [
  { id: 'isopor', nome: 'Isopor', d: 0.03, cor: '#f8f9fa' }, { id: 'madeira', nome: 'Madeira', d: 0.6, cor: '#c58b52' }, { id: 'gelo', nome: 'Gelo', d: 0.92, cor: '#d0ebff' },
  { id: 'plastico', nome: 'Plástico (PVC)', d: 1.4, cor: '#e599f7' }, { id: 'aluminio', nome: 'Alumínio', d: 2.7, cor: '#ced4da' }, { id: 'ferro', nome: 'Ferro', d: 7.9, cor: '#868e96' }, { id: 'ouro', nome: 'Ouro', d: 19.3, cor: '#ffd43b' },
] as const;
export const LIQUIDOS = [
  { id: 'agua', nome: 'Água doce', d: 1, cor: '#74c0fc' }, { id: 'mar', nome: 'Água do mar', d: 1.03, cor: '#4dabf7' }, { id: 'oleo', nome: 'Óleo', d: 0.9, cor: '#ffe066' }, { id: 'mercurio', nome: 'Mercúrio', d: 13.6, cor: '#adb5bd' },
] as const;
export type Solido = (typeof SOLIDOS)[number];
export type Liquido = (typeof LIQUIDOS)[number];
/** Fração do volume que fica submersa no equilíbrio: 1 quando afunda. */
export const submersa = (ds: number, dl: number) => Math.min(1, ds / dl);
/** Volume em litros (dm³) e densidade em kg/L; forças em newtons. */
export const peso = (v: number, d: number) => v * d * G;
export const empuxo = (vSub: number, dl: number) => vSub * dl * G;
export const aparente = (v: number, ds: number, dl: number) => Math.max(0, peso(v, ds) - empuxo(v, dl));
/** Barco: casca de massa `m` kg e volume total `v` litros, com carga. */
export const calado = (m: number, carga: number, v: number, dl: number) => (m + carga) / (v * dl);
