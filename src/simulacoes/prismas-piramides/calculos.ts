/** Prismas e pirâmides de base regular: contagens, vértices em 3D e planificação por dobradiças. */
export type Tipo = 'prisma' | 'piramide';
export type P3 = [x: number, y: number, z: number];

const BASES = ['triangular', 'quadrangular', 'pentagonal', 'hexagonal', 'heptagonal', 'octogonal'];
const POLIGONOS = ['triângulo', 'quadrado', 'pentágono', 'hexágono', 'heptágono', 'octógono'];
export const nomeDoSolido = (tipo: Tipo, n: number) => `${tipo === 'prisma' ? 'Prisma' : 'Pirâmide'} ${BASES[n - 3]}`;
export const nomeDaBase = (n: number) => POLIGONOS[n - 3];

/** V, F e A em função do número de lados da base. */
export function contagem(tipo: Tipo, n: number) {
  return tipo === 'prisma' ? { v: 2 * n, f: n + 2, a: 3 * n } : { v: n + 1, f: n + 1, a: 2 * n };
}

export const RAIO_BASE = 1;
export const ALTURA = 1.7;
export const lado = (n: number) => 2 * RAIO_BASE * Math.sin(Math.PI / n);
const apotema = (n: number) => RAIO_BASE * Math.cos(Math.PI / n);

export interface Face {
  tipo: 'base' | 'lateral';
  pontos: P3[];
}

/**
 * Faces do sólido com a planificação `t` de 0 (fechado) a 1 (aberto no plano y = 0).
 * A base fica parada; cada face lateral gira numa aresta da base. No prisma, a outra
 * base vai presa à primeira face lateral.
 */
export function faces(tipo: Tipo, n: number, t: number): Face[] {
  const a = apotema(n);
  const meio = lado(n) / 2;
  const base: P3[] = [];
  const laterais: Face[] = [];
  let topo: P3[] = [];
  for (let i = 0; i < n; i++) {
    const ang = (2 * Math.PI * (i + 0.5)) / n + Math.PI / 2;
    const u = [Math.cos(ang), Math.sin(ang)]; // para fora, no chão
    const w = [-u[1], u[0]]; // ao longo da aresta
    // Ponto da face: `s` ao longo da aresta, `d` ao longo da inclinação `g` a partir de (r, y).
    const ponto = (s: number, d: number, g: number, r = a, y = 0): P3 => {
      const fora = r + d * Math.cos(g);
      return [u[0] * fora + w[0] * s, y + d * Math.sin(g), u[1] * fora + w[1] * s];
    };
    base.push(ponto(meio, 0, 0));
    if (tipo === 'piramide') {
      const fechado = Math.PI - Math.atan2(ALTURA, a);
      const g = fechado * (1 - t);
      laterais.push({ tipo: 'lateral', pontos: [ponto(-meio, 0, g), ponto(meio, 0, g), ponto(0, Math.hypot(ALTURA, a), g)] });
    } else {
      const g = (Math.PI / 2) * (1 - t);
      laterais.push({ tipo: 'lateral', pontos: [ponto(-meio, 0, g), ponto(meio, 0, g), ponto(meio, ALTURA, g), ponto(-meio, ALTURA, g)] });
      if (i === 0) {
        const r = a + ALTURA * Math.cos(g);
        const y = ALTURA * Math.sin(g);
        topo = Array.from({ length: n }, (_, k) => {
          const b = (2 * Math.PI * k) / n + Math.PI / 2;
          const x = RAIO_BASE * Math.cos(b);
          const z = RAIO_BASE * Math.sin(b);
          return ponto(x * w[0] + z * w[1], a - (x * u[0] + z * u[1]), Math.PI * (1 - t), r, y);
        });
      }
    }
  }
  return [{ tipo: 'base', pontos: base }, ...laterais, ...(topo.length ? [{ tipo: 'base' as const, pontos: topo }] : [])];
}

/** Junta pontos repetidos: os vértices e as arestas do sólido fechado. */
export function malha(lista: Face[]) {
  const vertices: P3[] = [];
  const indice = (p: P3) => {
    const i = vertices.findIndex((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-6);
    return i >= 0 ? i : vertices.push(p) - 1;
  };
  const indices = lista.map((f) => f.pontos.map(indice));
  const arestas = new Map<string, { a: number; b: number; faces: number[] }>();
  indices.forEach((face, k) =>
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const chave = a < b ? `${a}-${b}` : `${b}-${a}`;
      const aresta = arestas.get(chave) ?? { a, b, faces: [] };
      aresta.faces.push(k);
      arestas.set(chave, aresta);
    }),
  );
  return { vertices, faces: indices, arestas: [...arestas.values()] };
}

/** Projeção sem perspectiva: gira em torno da vertical e inclina. `z` cresce para quem olha. */
export function projetar([x, y, z]: P3, giro: number, inclinacao: number): P3 {
  const x1 = x * Math.cos(giro) + z * Math.sin(giro);
  const z1 = -x * Math.sin(giro) + z * Math.cos(giro);
  return [x1, y * Math.cos(inclinacao) - z1 * Math.sin(inclinacao), y * Math.sin(inclinacao) + z1 * Math.cos(inclinacao)];
}
