import { describe, expect, it } from 'vitest';
import type { Nivel } from './regras';
import { andarNave, avaliarCidade, avaliarPouso, carbono, chance, cidade, cruzamento, custo, fracaoDe, MAR, missao, ordem, rende, type Nave } from './regras2';

function semente(s: number) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
const NIVEIS: Nivel[] = [0, 1, 2];
const vezes = (n: number, f: (r: () => number) => void) => { const r = semente(5); for (let i = 0; i < n; i++) f(r); };

describe('pouso', () => {
  it.each(NIVEIS)('nível %i: um piloto cuidadoso sempre consegue, com combustível de sobra', (nivel) => vezes(120, (r) => {
    const m = missao(nivel, r);
    let n: Nave = m.inicio;
    let t = 0;
    while (n.y > 0 && t < 90) {
      // Desce tão depressa quanto ainda dá para frear, e corrige o lado.
      const maxima = -Math.max(1.6, Math.sqrt(2 * (m.motor - m.g) * 0.6 * n.y));
      const quer = Math.max(-7, Math.min(7, (m.alvo - n.x) * 0.35));
      n = andarNave(n, { cima: n.vy < maxima, esquerda: n.vx > quer + 0.5, direita: n.vx < quer - 0.5 }, m, 0.05);
      t += 0.05;
    }
    expect(avaliarPouso(n, m), `x ${n.x} alvo ${m.alvo} vy ${n.vy} vx ${n.vx} comb ${n.combustivel}`).toMatchObject({ acerto: 1 });
    expect(t).toBeLessThan(45);
  }));
  it('sem ligar o motor, cai com a gravidade do lugar e bate', () => {
    const m = missao(0, semente(1));
    let n = { ...m.inicio, y: 80, vy: 0 };
    let t = 0;
    while (n.y > 0) { n = andarNave(n, { cima: false, esquerda: false, direita: false }, m, 0.01); t += 0.01; }
    expect(t).toBeCloseTo(Math.sqrt((2 * 80) / 1.6), 1);
    expect(avaliarPouso(n, m).acerto).toBe(0);
  });
});
describe('batalha no plano', () => {
  it.each(NIVEIS)('nível %i: o alvo está no mapa e fora dos eixos', (n) => vezes(500, (r) => {
    const o = ordem(n, r);
    expect(Math.abs(o.alvo.x)).toBeLessThanOrEqual(MAR.x);
    expect(Math.abs(o.alvo.y)).toBeLessThanOrEqual(MAR.y);
    expect(o.alvo.x * o.alvo.y).not.toBe(0);
    if (o.de && o.texto.includes('eixo x') && !o.texto.includes('depois')) expect(o.alvo).toEqual({ x: o.de.x, y: -o.de.y });
    if (o.de && o.texto.includes('origem')) expect(o.alvo).toEqual({ x: -o.de.x, y: -o.de.y });
  }));
});
describe('monstrinhos', () => {
  it('proporções de Mendel', () => {
    const v = { cor: 1, chifre: 1 };
    expect(chance(v, v, { cor: 'roxo', chifre: null })).toBe(1 / 4);
    expect(chance(v, v, { cor: 'verde', chifre: null })).toBe(3 / 4);
    expect(chance(v, v, { cor: 'roxo', chifre: 'sem' })).toBe(1 / 16);
    expect(chance(v, v, { cor: 'verde', chifre: 'com' })).toBe(9 / 16);
    expect(chance({ cor: 1, chifre: 1 }, { cor: 0, chifre: 1 }, { cor: 'roxo', chifre: null })).toBe(1 / 2);
    expect([0.25, 0.5, 9 / 16, 0.375].map(fracaoDe)).toEqual(['1/4', '1/2', '9/16', '3/8']);
  });
  it.each(NIVEIS)('nível %i: algum casal serve, mas não a maioria', (n) => vezes(400, (r) => {
    const c = cruzamento(n, r);
    const pares = c.monstros.flatMap((a, i) => c.monstros.slice(i + 1).map((b) => chance(a, b, c.pedido)));
    const bons = pares.filter((v) => v === c.meta).length;
    expect(bons).toBeGreaterThan(0);
    expect(bons).toBeLessThanOrEqual(pares.length / 2);
  }));
});
describe('cidade da energia', () => {
  it.each(NIVEIS)('nível %i: o exemplo atende o dia todo, na verba e no limite', (n) => vezes(300, (r) => {
    const c = cidade(n, r);
    expect(avaliarCidade(c, c.exemplo)).toEqual({ atendidas: 24, naVerba: true, limpa: true, acerto: 1 });
    expect(avaliarCidade(c, { hidro: 0, solar: 0, eolica: 0, termica: 0 }).acerto).toBe(0);
    expect(custo(c.exemplo)).toBeLessThanOrEqual(c.verba);
    if (c.limite !== null) expect(carbono(c.exemplo)).toBeLessThanOrEqual(c.limite);
  }));
  it('à noite não há energia solar, e só ela não atende a cidade', () => {
    const c = cidade(0, semente(3));
    expect(rende('solar', 0, c.dia) + rende('solar', 22, c.dia)).toBe(0);
    expect(avaliarCidade({ ...c, verba: 99 }, { hidro: 0, solar: 9, eolica: 0, termica: 0 }).atendidas).toBeLessThan(15);
  });
});
