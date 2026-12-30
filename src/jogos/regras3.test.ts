import { describe, expect, it } from 'vitest';
import type { Nivel } from './regras';
import { acertoDaFeira, acertoDaSenha, acertoDoVolume, aplicar, cabem, caminho, dica, diferenca, faseDe, feira, giro, iluminada, MISTURAS, noite, passageiro, REGRA_SENHA, rosa, separado, titulacao, todas, usar, vale } from './regras3';
function semente(s: number) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
const NIVEIS: Nivel[] = [0, 1, 2];
const vezes = (n: number, f: (r: () => number) => void) => { const r = semente(9); for (let i = 0; i < n; i++) f(r); };
describe('farol', () => {
  it.each(NIVEIS)('nível %i: ângulo entre 0 e 180', (n) => vezes(400, (r) => { const g = giro(n, r); expect(g.angulo).toBeGreaterThanOrEqual(10); expect(g.angulo).toBeLessThanOrEqual(170); expect(g.angulo % 5).toBe(0); }));
});
describe('separação', () => {
  it('toda mistura tem solução, e o nível diz quantos passos', () => MISTURAS.forEach((l, n) => l.forEach((m) => {
    const c = caminho([m]);
    expect(c.length, m.join()).toBeGreaterThan(0);
    expect(c.length).toBeLessThanOrEqual([1, 3, 5][n]);
    if (n) expect(c.length).toBeGreaterThanOrEqual(2);
    let s = [m];
    for (const k of c) s = usar(k, s)!;
    expect(separado(s)).toBe(true);
  })));
  it('o que não funciona', () => {
    expect(aplicar('filtro', ['sal', 'agua'])).toBeNull();
    expect(aplicar('filtro', ['areia', 'ferro'])).toBeNull();
    expect(aplicar('ima', ['areia', 'agua'])).toBeNull();
    expect(aplicar('funil', ['oleo', 'agua', 'areia'])).toBeNull();
    expect(caminho([['areia', 'sal']])).toEqual(['agua', 'filtro', 'evapora']);
  });
});
describe('feira', () => {
  it.each(NIVEIS)('nível %i: solução única', (n) => vezes(400, (r) => {
    const q = feira(n, r);
    let quantas = 0;
    for (let x = 0; x <= 60; x++) for (let y = 0; y <= 60; y++) if (vale(q.a, x, y) && vale(q.b, x, y)) quantas++;
    expect(quantas).toBe(1);
    expect(acertoDaFeira(q, q.x, q.y)).toBe(1);
    expect(acertoDaFeira(q, q.y, q.x)).toBeLessThan(1);
  }));
});
describe('Lua', () => {
  it('fases, parte iluminada e volta', () => {
    expect([0, 90, 180, 270].map(faseDe)).toEqual(['Lua nova', 'Quarto crescente', 'Lua cheia', 'Quarto minguante']);
    expect(iluminada(0)).toBe(0); expect(iluminada(180)).toBe(1); expect(iluminada(90)).toBeCloseTo(0.5);
    expect(diferenca(350, 10)).toBe(20);
  });
  it.each(NIVEIS)('nível %i: ângulo na volta e nunca repete', (n) => { let a = -1; vezes(200, (r) => { const q = noite(n, r, a); expect(q.angulo).toBeGreaterThanOrEqual(0); expect(q.angulo).toBeLessThan(360); expect(q.angulo).not.toBe(a); a = q.angulo; }); });
});
describe('senha', () => {
  it('contagem e dicas', () => {
    expect(NIVEIS.map((n) => todas(n).length)).toEqual([60, 360, 1296]);
    expect(dica([1, 2, 3, 4], [1, 3, 5, 2])).toEqual({ certos: 1, fora: 2 });
    expect(dica([1, 1, 2, 3], [1, 2, 1, 1])).toEqual({ certos: 1, fora: 2 });
  });
  it.each(NIVEIS)('nível %i: escolher sempre uma senha possível vence quase sempre', (n) => {
    let venceu = 0;
    vezes(60, (r) => { let l = todas(n); const s = l[Math.floor(r() * l.length)]; for (let t = 1; t <= REGRA_SENHA[n].chances; t++) { const c = l[Math.floor(r() * l.length)]; if (c.join() === s.join()) { venceu++; return; } l = cabem(l, c, dica(s, c)); expect(l.some((x) => x.join() === s.join())).toBe(true); } });
    expect(venceu).toBeGreaterThan(54);
    expect(acertoDaSenha(n, 2)).toBe(1);
  });
});
describe('titulação', () => {
  it.each(NIVEIS)('nível %i: a conta fecha e as opções são diferentes', (n) => vezes(300, (r) => {
    const t = titulacao(n, r);
    expect(t.cb * t.ponto).toBeCloseTo(t.ca * t.va * t.h);
    expect(new Set(t.opcoes).size).toBe(4);
    expect(t.opcoes).toContain(t.ca);
    expect(rosa(t.ponto - 0.1, t.ponto)).toBe(0);
    expect(rosa(t.ponto, t.ponto)).toBeGreaterThan(0.2);
    expect(passageiro(t.ponto - 1, t.ponto)).toBeGreaterThan(passageiro(t.ponto - 4, t.ponto));
    expect(acertoDoVolume(t.ponto + 0.1, t.ponto)).toBe(1);
    expect(acertoDoVolume(t.ponto - 5, t.ponto)).toBe(0);
  }));
});
