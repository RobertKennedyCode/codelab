import { describe, expect, it } from 'vitest';
import { ELEMENTOS } from '../simulacoes/atomos/calculos';
import { alcance } from '../simulacoes/projeteis/calculos';
import { acertoDaFita, acertoDoMapa, alvoDoCanhao, atirar, conta, CORTES, encomenda, epicentro, fita, kmAte, ondaDeMeteoros, parDe, pedidos, pontuar, POSTOS, trincasDe, type Nivel } from './regras';

/** Sorteio repetível, para uma falha poder ser refeita. */
function semente(s: number) {
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const NIVEIS: Nivel[] = [0, 1, 2];
const vezes = (n: number, f: (r: () => number) => void) => { const r = semente(7); for (let i = 0; i < n; i++) f(r); };
/** Calcula a conta escrita na tela por um caminho independente. */
const calcular = (t: string) => Function(`return ${t.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}`)() as number;

describe('pontos', () => {
  it('a rapidez só conta com tudo certo', () => {
    expect(pontuar(1, 1)).toBe(150);
    expect(pontuar(1, 0)).toBe(100);
    expect(pontuar(0.7, 1)).toBe(70);
    expect(pontuar(0, 1)).toBe(0);
  });
});

describe('meteoros', () => {
  it.each(NIVEIS)('nível %i: a conta da tela dá o valor guardado', (n) => vezes(3000, (r) => {
    const c = conta(n, r);
    expect(calcular(c.texto), c.texto).toBeCloseTo(c.valor, 9);
    expect(Number.isInteger(c.valor)).toBe(true);
    if (n === 0) expect(c.valor).toBeGreaterThan(0);
  }));
  it.each(NIVEIS)('nível %i: só um meteoro serve', (n) => vezes(1000, (r) => {
    const o = ondaDeMeteoros(n, r);
    expect(o.contas.filter((c) => c.valor === o.alvo)).toHaveLength(1);
    expect(o.contas[o.certa].valor).toBe(o.alvo);
  }));
});

describe('pizzaria', () => {
  it.each(NIVEIS)('nível %i: todo pedido dá um número inteiro de fatias', (n) => vezes(300, (r) => {
    for (const p of pedidos(n, 12, r)) {
      expect(CORTES).toContain(p.fatias);
      expect(Number.isInteger(p.resposta)).toBe(true);
      expect(p.resposta).toBeGreaterThan(0);
      expect(p.resposta).toBeLessThanOrEqual(p.fatias);
      expect(p.resposta / p.fatias).toBeCloseTo(p.partes.reduce((s, [a, b]) => s + a / b, 0));
    }
  }));
});

describe('epicentro', () => {
  it('as distâncias levam ao foco, e só a ele', () => vezes(300, (r) => {
    const { foco, km, atrasos } = epicentro(r);
    km.forEach((d, i) => {
      expect(Math.abs(d - kmAte(POSTOS[i], foco))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(atrasos[i] * 8.4 - d)).toBeLessThanOrEqual(0.5);
    });
    // Longe do foco, alguma estação sempre discorda.
    for (let x = 0; x <= 500; x += 10) for (let y = 0; y <= 300; y += 10) {
      if (kmAte({ x, y }, foco) > 15) expect(Math.max(...km.map((d, i) => Math.abs(d - kmAte(POSTOS[i], { x, y }))))).toBeGreaterThan(3);
    }
  }));
  it('a nota cai com o erro', () => {
    expect([acertoDoMapa(0), acertoDoMapa(15), acertoDoMapa(90), acertoDoMapa(300)]).toEqual([1, 1, 0, 0]);
    expect(acertoDoMapa(16)).toBeLessThan(1);
    expect(acertoDoMapa(30)).toBeGreaterThan(acertoDoMapa(60));
  });
});

describe('canhão', () => {
  it.each(NIVEIS)('nível %i: o exemplo acerta e cabe nos controles', (n) => vezes(500, (r) => {
    const t = alvoDoCanhao(n, r);
    expect(atirar(t, t.exemplo.v, t.exemplo.ang).resultado).toBe('acertou');
    expect(t.exemplo.v).toBeLessThanOrEqual(35);
    expect(t.lugar.id === 'terra').toBe(n < 2);
  }));
  it('tiro rasante bate no muro; tiro fraco cai antes', () => vezes(200, (r) => {
    const t = alvoDoCanhao(1, r);
    // A 10°, a bola passa sempre abaixo do topo do muro, se chegar até ele.
    expect(atirar(t, 35, 10).resultado).toBe(alcance(35, 10, 9.8) > t.muro!.x ? 'muro' : 'curto');
    expect(atirar(t, 10, 80).resultado).toBe('curto');
  }));
});

describe('átomos', () => {
  it.each(NIVEIS)('nível %i: a encomenda é um isótopo estável e cabe nos controles', (n) => vezes(500, (r) => {
    const { alvo, pistas } = encomenda(n, r);
    expect(ELEMENTOS[alvo.p - 1][2]).toContain(alvo.n);
    expect(alvo.e).toBeLessThanOrEqual(20);
    expect(alvo.p === alvo.e).toBe(n < 2);
    if (n > 0) expect(pistas).toContain(`nº de massa A = ${alvo.p + alvo.n}`);
    // Os íons comuns ficam com a última camada como a de um gás nobre.
    if (n === 2) expect([2, 10, 18]).toContain(alvo.e);
  }));
});

describe('DNA', () => {
  it('pares certos', () => {
    expect((['A', 'T', 'C', 'G'] as const).map((b) => parDe(b, false)).join('')).toBe('TAGC');
    expect((['A', 'T', 'C', 'G'] as const).map((b) => parDe(b, true)).join('')).toBe('UAGC');
  });
  it('trincas conhecidas do código padrão', () => {
    expect(trincasDe('metionina')).toEqual(['AUG']);
    expect(trincasDe('triptofano')).toEqual(['UGG']);
    expect(trincasDe('leucina')).toHaveLength(6);
  });
  it('no nível difícil, cada trinca tem uma só resposta entre as opções', () => vezes(500, (r) => {
    const f = fita(2, r);
    expect(new Set(f.opcoes).size).toBe(4);
    [0, 1].forEach((k) => {
      const trinca = f.resposta.slice(k * 3, k * 3 + 3).join('');
      expect(f.opcoes.filter((a) => trincasDe(a).includes(trinca))).toEqual([f.aminoacidos[k]]);
    });
  }));
  it('erros tiram nota sem ficar negativa', () => expect([0, 1, 5, 9].map(acertoDaFita)).toEqual([1, 0.8, 0, 0]));
});
