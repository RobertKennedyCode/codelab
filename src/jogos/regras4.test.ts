import { describe, expect, it } from 'vitest';
import type { Nivel } from './regras';
import { acendeu, acertoDoPulo, acertoDoVoo, caminhos, chave, circuito, compra, consulta, encaixe, FIGURA, foco, gangorra, giroDe, igualLuz, mover, nomeDaCor, NOTAS, pulo, respondeShow, seguir, show, TERNOS, visto, voo, type Luz } from './regras4';
function semente(s: number) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
const NIVEIS: Nivel[] = [0, 1, 2];
const vezes = (n: number, f: (r: () => number) => void) => { const r = semente(31); for (let i = 0; i < n; i++) f(r); };
describe.each(NIVEIS)('nível %i', (n) => {
  it('sapo: o valor bate com o texto e fica dentro da reta', () => vezes(400, (r) => {
    const p = pulo(n, r);
    const t = p.texto.replace(',', '.');
    expect(t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : t.endsWith('%') ? parseFloat(t) / 100 : Number(t)).toBeCloseTo(p.valor);
    expect(p.valor).toBeGreaterThan(0); expect(p.valor).toBeLessThan(p.max);
    expect(acertoDoPulo(p, p.valor)).toBe(1); expect(acertoDoPulo(p, p.valor + p.max * 0.2)).toBe(0);
  }));
  it('óculos: a lente certa existe e põe o foco na retina', () => vezes(300, (r) => { const c = consulta(n, r); expect(Math.abs(c.precisa)).toBeLessThanOrEqual(c.max); expect(c.precisa % c.passo === 0).toBe(true); expect(foco(c.precisa, c.usa)).not.toBe(0); expect(foco(c.precisa, c.precisa)).toBe(0); }));
  it('loja: total inteiro, que dá para pagar', () => vezes(300, (r) => { const c = compra(n, r); expect(Number.isInteger(c.final)).toBe(true); expect(c.final).toBeCloseTo(c.mudancas.reduce((v, m) => v * (1 + m / 100), c.preco)); let f = c.final; for (const k of NOTAS) f -= Math.floor(f / k) * k; expect(f).toBe(0); }));
  it('gangorra: só um lugar equilibra', () => vezes(300, (r) => { const g = gangorra(n, r); const bons = Array.from({ length: 13 }, (_, i) => i - 6).filter((l) => giroDe([...g.cargas, { massa: g.massa, lugar: l }]) === 0); expect(bons).toEqual([g.certo]); expect(g.cargas.some((c) => c.lugar === g.certo)).toBe(false); }));
  it('encaixe: a solução leva a figura ao alvo', () => vezes(60, (r) => { const e = encaixe(n, r); expect(e.passos.length).toBeGreaterThan(0); let f = FIGURA; for (const m of e.passos) f = mover(f, m)!; expect(chave(f)).toBe(chave(e.f)); }));
  it('circuito: a solução fecha, passa por todas as lâmpadas e o começo está aberto', () => vezes(150, (r) => {
    const { certa, placa } = circuito(n, r);
    expect(acendeu(certa)).toBe(true); expect(acendeu(placa)).toBe(false);
    expect(seguir(certa).casas.length).toBe(certa.pecas.length - 4);
    placa.pecas.forEach((p, i) => { const reta = (l: number[]) => Math.abs(l[0] - l[1]) === 2; expect(reta(p.lados)).toBe(reta(certa.pecas[i].lados)); });
  }));
  it('drone: Pitágoras', () => vezes(200, (r) => { const v = voo(n, r); expect(v.a ** 2 + v.b ** 2).toBe(v.c ** 2); expect(Math.hypot(v.de.x - v.ate.x, v.de.y - v.ate.y)).toBe(v.c); expect(acertoDoVoo(v, v.resposta)).toBe(1); }));
  it('luzes: sempre há resposta', () => vezes(200, (r) => { const s = show(n, r); let ok = 0; for (let k = 0; k < 27; k++) if (respondeShow(s, [k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9)] as Luz)) ok++; expect(ok).toBeGreaterThan(0); }));
});
it('todas as posições do encaixe são alcançáveis e diferentes', () => { const c = caminhos(FIGURA); expect(c.size).toBeGreaterThan(60); });
it('ternos e cores', () => {
  for (const [a, b, c] of TERNOS) expect(a * a + b * b).toBe(c * c);
  expect(nomeDaCor([2, 2, 0])).toBe('amarelo');
  expect(new Set(Array.from({ length: 27 }, (_, k) => nomeDaCor([k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9)] as Luz))).size).toBe(27);
  expect(igualLuz(visto([2, 0, 0], [0, 2, 0]), [0, 0, 0])).toBe(true);
});
