import { describe, expect, it } from 'vitest';
import { ALTURA, contagem, faces, lado, malha, nomeDoSolido, type P3, type Tipo } from './calculos';

const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('prismas e pirâmides', () => {
  for (const tipo of ['prisma', 'piramide'] as Tipo[])
    for (let n = 3; n <= 8; n++) {
      it(`${nomeDoSolido(tipo, n)}: V, F e A batem com o sólido montado`, () => {
        const m = malha(faces(tipo, n, 0));
        const c = contagem(tipo, n);
        expect({ v: m.vertices.length, f: m.faces.length, a: m.arestas.length }).toEqual(c);
        expect(c.v - c.a + c.f).toBe(2);
        // Fechado: cada aresta liga exatamente duas faces.
        expect(m.arestas.every((a) => a.faces.length === 2)).toBe(true);
      });
      it(`${nomeDoSolido(tipo, n)}: a planificação fica plana e não estica as faces`, () => {
        const aberto = faces(tipo, n, 1);
        for (const f of aberto) for (const p of f.pontos) expect(p[1]).toBeCloseTo(0);
        const fechado = faces(tipo, n, 0.37);
        aberto.forEach((f, k) =>
          f.pontos.forEach((p, i) => {
            const q = (i + 1) % f.pontos.length;
            expect(dist(p, f.pontos[q])).toBeCloseTo(dist(fechado[k].pontos[i], fechado[k].pontos[q]));
          }),
        );
        // Planificação ligada por n + (1 no prisma) dobras.
        expect(malha(aberto).arestas.filter((a) => a.faces.length === 2).length).toBe(tipo === 'prisma' ? n + 1 : n);
      });
    }
  it('mede o lado da base e a altura', () => {
    expect(lado(6)).toBeCloseTo(1);
    const lateral = faces('prisma', 4, 0)[1].pontos;
    expect(dist(lateral[1], lateral[2])).toBeCloseTo(ALTURA);
  });
});
