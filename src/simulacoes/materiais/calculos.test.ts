import { describe, expect, it } from 'vitest';
import { abrirTampa, ALT, analisar, criarCaixa, LARG, type Caixa, type Material } from './calculos';

function semente(s: number) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
const nova = () => criarCaixa(semente(11));
const andar = (c: Caixa, n: number, chapa = false) => { for (let k = 0; k < n; k++) c.passo(chapa); };
const camada = (c: Caixa, m: Material, y0: number, y1: number) => c.retangulo(m, 0, y0, LARG, y1);

describe('caixa de materiais', () => {
  it('nada some nem aparece quando os materiais só se movem', () => {
    const c = nova();
    camada(c, 'areia', 10, 20); camada(c, 'agua', 20, 40); camada(c, 'oleo', 0, 8); camada(c, 'serragem', 40, 44);
    const antes = c.contar();
    andar(c, 300);
    c.mexer();
    andar(c, 50);
    expect(c.contar()).toEqual(antes);
  });
  it('as camadas seguem a densidade: areia, água, óleo e serragem', () => {
    const c = nova();
    camada(c, 'serragem', 80, 88); camada(c, 'oleo', 64, 80); camada(c, 'agua', 44, 64); camada(c, 'areia', 34, 44);
    andar(c, 1500);
    const [areia, agua, oleo, serragem] = (['areia', 'agua', 'oleo', 'serragem'] as const).map((m) => c.altura(m)!);
    expect(areia).toBeLessThan(agua);
    expect(agua).toBeLessThan(oleo);
    expect(oleo).toBeLessThan(serragem);
  });
  it('o sal se dissolve: sobra uma fase com dois materiais', () => {
    const c = nova();
    camada(c, 'agua', 40, 88); camada(c, 'sal', 32, 38);
    const sal = c.contar().sal;
    andar(c, 1500);
    const n = c.contar();
    expect(n.sal).toBe(0);
    expect(n.salgada).toBe(sal);
    expect(analisar(c)).toMatchObject({ tipo: 'homogênea', fases: ['água com sal'], materiais: ['água', 'sal'] });
  });
  it('sal demais não some: fica no fundo', () => {
    const c = nova();
    camada(c, 'agua', 78, 88); camada(c, 'sal', 40, 70);
    andar(c, 900);
    expect(c.contar().sal).toBeGreaterThan(1000);
    expect(analisar(c).tipo).toBe('heterogênea');
  });
  it('a peneira segura a areia e deixa a água passar', () => {
    const c = nova();
    camada(c, 'peneira', 44, 45); camada(c, 'areia', 30, 42); camada(c, 'agua', 10, 30);
    andar(c, 1200);
    expect(c.altura('areia')!).toBeGreaterThan(1 - 44 / (ALT - 1));
    let presa = 0;
    for (let y = 0; y < 44; y++) for (let x = 0; x < LARG; x++) { if (c.ler(x, y) === 'agua') presa++; }
    for (let y = 45; y < ALT; y++) for (let x = 0; x < LARG; x++) expect(c.ler(x, y)).not.toBe('areia');
    expect(presa).toBeLessThan(200);
  });
  it('ferver com a tampa aberta tira a água e devolve o sal', () => {
    const c = nova();
    camada(c, 'agua', 70, 88); camada(c, 'sal', 60, 66);
    const sal = c.contar().sal;
    andar(c, 800);
    for (let k = 0; k < 1500; k++) { c.passo(true); abrirTampa(c); }
    const n = c.contar();
    expect(n.agua + n.salgada).toBe(0);
    expect(n.sal).toBe(sal);
  });
  it('classifica os casos simples', () => {
    const c = nova();
    expect(analisar(c).tipo).toBe('vazia');
    camada(c, 'agua', 70, 88);
    expect(analisar(c).tipo).toBe('substância');
    camada(c, 'oleo', 50, 60);
    expect(analisar(c)).toMatchObject({ tipo: 'heterogênea', fases: ['água', 'óleo'] });
  });
});
