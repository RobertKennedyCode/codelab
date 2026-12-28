/** Contas com ângulos. Direções em graus, no sentido anti-horário, com o zero para a direita. */
export interface Ponto { x: number; y: number }

export const normalizar = (g: number) => ((g % 360) + 360) % 360;

export type Tipo = 'nulo' | 'agudo' | 'reto' | 'obtuso' | 'raso' | 'côncavo' | 'de uma volta';
export function classificar(g: number): Tipo {
  if (g === 0) return 'nulo';
  if (g < 90) return 'agudo';
  if (g === 90) return 'reto';
  if (g < 180) return 'obtuso';
  if (g === 180) return 'raso';
  return g < 360 ? 'côncavo' : 'de uma volta';
}

/** Direção de `p` vista de `v`, em coordenadas de tela (y cresce para baixo). */
export const direcao = (v: Ponto, p: Ponto) => normalizar((Math.atan2(v.y - p.y, p.x - v.x) * 180) / Math.PI);

/** Ponto a `raio` de `v` na direção dada. */
export const polar = (v: Ponto, raio: number, graus: number): Ponto => ({
  x: v.x + raio * Math.cos((graus * Math.PI) / 180),
  y: v.y - raio * Math.sin((graus * Math.PI) / 180),
});

/** Menor diferença entre duas direções, de 0 a 180. */
export const separacao = (a: number, b: number) => {
  const d = normalizar(a - b);
  return d > 180 ? 360 - d : d;
};

/** Abertura sob a qual quem está em `olho` vê o segmento de `a` até `b`. */
export const anguloDeVisao = (olho: Ponto, a: Ponto, b: Ponto) => separacao(direcao(olho, a), direcao(olho, b));

/** Segue a mão sem pular de 360° para 0° (nem o contrário). */
export function continuar(anterior: number, nova: number) {
  if (anterior > 270 && nova < 90) return 360;
  if (anterior < 90 && nova > 270) return 0;
  return nova;
}

export interface Medicao {
  vertice: Ponto;
  /** Lado inicial; o outro está `abertura` graus no sentido anti-horário. */
  inicio: number;
  abertura: number;
  centro: Ponto;
  /** Direção para onde aponta a linha de base (o zero da escala de dentro). */
  giro: number;
  resposta: number;
}
export type Veredito = 'certo' | 'outraEscala' | 'centro' | 'alinhamento' | 'leitura';

export const centroNoVertice = (c: Ponto, v: Ponto) => Math.hypot(c.x - v.x, c.y - v.y) <= 6;

/** Zero de dentro sobre o lado inicial, ou zero de fora sobre o lado final. */
export const zeroNumLado = (giro: number, inicio: number, abertura: number) =>
  separacao(giro, inicio) <= 1 || separacao(giro, inicio + abertura - 180) <= 1;

export function conferirMedicao(m: Medicao): Veredito {
  if (Math.abs(m.resposta - m.abertura) <= 1) return 'certo';
  if (Math.abs(m.resposta - (180 - m.abertura)) <= 1) return 'outraEscala';
  if (!centroNoVertice(m.centro, m.vertice)) return 'centro';
  return zeroNumLado(m.giro, m.inicio, m.abertura) ? 'leitura' : 'alinhamento';
}

/** Sorteia um ângulo de 20° a 160° numa posição qualquer. */
export function sortearAngulo(sorteio: () => number = Math.random) {
  return { inicio: Math.floor(sorteio() * 360), abertura: 20 + Math.floor(sorteio() * 141) };
}

/** Menor ângulo entre os ponteiros de um relógio. */
export const anguloDosPonteiros = (horas: number, minutos: number) =>
  separacao((horas % 12) * 30 + minutos * 0.5, minutos * 6);

/** Dez chutes com a mesma pontaria: cada um sai com um desvio ao acaso de até 22° do meio do gol. */
export const DESVIO = 22;
export function chutes(olho: Ponto, a: Ponto, b: Ponto, sorteio: () => number, n = 10) {
  const meio = direcao(olho, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const [da, db] = [direcao(olho, a), direcao(olho, b)];
  const abertura = separacao(da, db);
  return Array.from({ length: n }, () => {
    const graus = normalizar(meio + (sorteio() * 2 - 1) * DESVIO);
    return { graus, gol: separacao(graus, da) <= abertura && separacao(graus, db) <= abertura };
  });
}
