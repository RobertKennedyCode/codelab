/** Máquinas simples ideais. Forças em newtons, distâncias em metros. */
export const G = 10; // N por kg (valor arredondado)
export const peso = (massaKg: number) => massaKg * G;

export type Classe = 'interfixa' | 'inter-resistente' | 'interpotente';
export const BARRA = 4; // comprimento da barra, em metros

export interface Alavanca {
  classe: Classe;
  /** Posições na barra (0 a BARRA). */
  apoio: number;
  carga: number;
  forca: number;
}

export const ARRANJOS: Record<Classe, Alavanca> = {
  interfixa: { classe: 'interfixa', apoio: 2, carga: 0.5, forca: 3.5 },
  'inter-resistente': { classe: 'inter-resistente', apoio: 0, carga: 1.5, forca: 4 },
  interpotente: { classe: 'interpotente', apoio: 0, carga: 4, forca: 1.5 },
};

/** Mantém a ordem que define a classe: quem fica no meio continua no meio. */
export function ajustar(a: Alavanca, qual: 'apoio' | 'carga' | 'forca', x: number): Alavanca {
  const v = Math.round(Math.max(0, Math.min(BARRA, x)) * 4) / 4;
  const novo = { ...a, [qual]: v };
  return valida(novo) ? novo : a;
}

export function valida({ classe, apoio, carga, forca }: Alavanca) {
  const entre = (m: number, a: number, b: number) => (m - a) * (b - m) > 0;
  if (classe === 'interfixa') return entre(apoio, carga, forca);
  if (classe === 'inter-resistente') return entre(carga, apoio, forca);
  return entre(forca, apoio, carga);
}

export const bracos = (a: Alavanca) => ({ carga: Math.abs(a.carga - a.apoio), forca: Math.abs(a.forca - a.apoio) });

/** Força que equilibra a carga: F × braço da força = P × braço da carga. */
export function forcaEquilibrio(a: Alavanca, massaKg: number) {
  const b = bracos(a);
  return (peso(massaKg) * b.carga) / b.forca;
}

/** 1: levanta a carga; 0: equilíbrio; -1: a carga vence. */
export function resultado(aplicada: number, necessaria: number): -1 | 0 | 1 {
  if (Math.abs(aplicada - necessaria) <= Math.max(2, necessaria * 0.02)) return 0;
  return aplicada > necessaria ? 1 : -1;
}

export type Roldana = 'fixa' | 'movel' | 'talha';
/** Quantos trechos de corda sustentam a carga. */
export const TRECHOS: Record<Roldana, number> = { fixa: 1, movel: 2, talha: 4 };
export const forcaRoldana = (tipo: Roldana, massaKg: number) => peso(massaKg) / TRECHOS[tipo];
export const cordaPuxada = (tipo: Roldana, altura: number) => altura * TRECHOS[tipo];

export const ALTURA_RAMPA = 1.5;
export const ATRITO = 0.25;
/** Força para subir devagar um plano inclinado de comprimento L e altura h. */
export function forcaRampa(massaKg: number, comprimento: number, atrito: boolean, altura = ALTURA_RAMPA) {
  const seno = altura / comprimento;
  const cosseno = Math.sqrt(1 - seno * seno);
  return peso(massaKg) * (seno + (atrito ? ATRITO * cosseno : 0));
}
export const trabalho = (forca: number, distancia: number) => forca * distancia;
