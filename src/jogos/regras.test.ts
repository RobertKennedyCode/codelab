import { describe, expect, it } from 'vitest';
import { ELEMENTOS } from '../simulacoes/atomos/calculos';
import { alcance } from '../simulacoes/projeteis/calculos';
import { acertoDaCaca, acertoDaFita, acertoDaReacao, caca, CEU, ceu, DIRECOES, ehPrimo, empurrar, escreverReacao, labirinto, novaPeca, onda, pegas, PREPARO, raioDeLuz, REACOES, temJogada, acertoDoMapa, alvoDoCanhao, atirar, conta, CORTES, encomenda, epicentro, fita, kmAte, ondaDeMeteoros, parDe, pedidos, pontuar, POSTOS, trincasDe, type Nivel } from './regras';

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

describe('caça aos primos', () => {
  it.each(NIVEIS)('nível %i: doze números diferentes, de 4 a 6 certos', (n) => vezes(600, (r) => {
    const c = caca(n, r);
    expect(new Set(c.numeros).size).toBe(12);
    const bons = c.numeros.filter(c.serve).length;
    expect(bons).toBeGreaterThanOrEqual(4);
    expect(bons).toBeLessThanOrEqual(6);
  }));
  it('conhece os primos até 60', () => {
    expect(Array.from({ length: 60 }, (_, i) => i + 1).filter(ehPrimo)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59]);
  });
  it('balão errado desconta um certo', () => expect([acertoDaCaca(5, 0, 5), acertoDaCaca(5, 1, 5), acertoDaCaca(0, 3, 5)]).toEqual([1, 0.8, 0]));
});

describe('junta potências', () => {
  it('junta pares iguais, uma vez por jogada', () => {
    const g = [1, 1, 1, 1, 2, 0, 0, 2, 1, 2, 0, 0, 0, 0, 0, 0];
    expect(empurrar(g, 'esquerda').grade).toEqual([2, 2, 0, 0, 3, 0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0]);
    expect(empurrar(g, 'direita').grade).toEqual([0, 0, 2, 2, 0, 0, 0, 3, 0, 0, 1, 2, 0, 0, 0, 0]);
    expect(empurrar([1, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0], 'cima').grade).toEqual([2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });
  it('a soma das potências não muda ao empurrar', () => vezes(400, (r) => {
    let g: number[] = Array(16).fill(0);
    for (let i = 0; i < 30; i++) {
      g = novaPeca(g, r);
      const antes = g.reduce((s, v) => s + (v ? 2 ** v : 0), 0);
      g = empurrar(g, DIRECOES[i % 4]).grade;
      expect(g.reduce((s, v) => s + (v ? 2 ** v : 0), 0)).toBe(antes);
    }
  }));
  it('percebe o fim', () => {
    expect(temJogada([1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1])).toBe(false);
    expect(temJogada([1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 2])).toBe(true);
  });
});

describe('estrelas da função', () => {
  it.each(NIVEIS)('nível %i: a função certa passa nas três estrelas', (n) => vezes(500, (r) => {
    const c = ceu(n, r);
    expect(pegas(n, c.certo, c)).toEqual([true, true, true]);
    expect(new Set(c.estrelas.map((e) => e.x)).size).toBe(3);
    for (const e of c.estrelas) expect(Math.abs(e.y)).toBeLessThanOrEqual(CEU.y);
    expect(pegas(n, [c.certo[0], c.certo[1], c.certo[2] + 1], c)).toEqual([false, false, false]);
  }));
});

describe('labirinto de luz', () => {
  it.each(NIVEIS)('nível %i: tem solução e não começa resolvido', (n) => vezes(500, (r) => {
    const l = labirinto(n, r);
    expect(raioDeLuz(l.entrada, l.espelhos, l.alvo).acertou).toBe(false);
    expect(raioDeLuz(l.entrada, l.espelhos.map((e, i) => ({ ...e, tipo: l.solucao[i] })), l.alvo).acertou).toBe(true);
    expect(new Set([...l.espelhos, l.alvo].map((p) => `${p.x},${p.y}`)).size).toBe(l.espelhos.length + 1);
  }));
  it('espelho a 45° vira a luz 90°', () => {
    expect(raioDeLuz(2, [{ x: 3, y: 2, tipo: '/' }], { x: 3, y: 0 }).acertou).toBe(true);
    expect(raioDeLuz(2, [{ x: 3, y: 2, tipo: '\\' }], { x: 3, y: 4 }).acertou).toBe(true);
  });
});

describe('defesa do corpo', () => {
  it.each(NIVEIS)('nível %i: a previsão bate com quem vem', (n) => vezes(200, (r) => {
    const o = onda(n, r);
    expect(o.contagem.reduce((a, b) => a + b)).toBe(o.invasores.length);
    expect(Math.max(...o.contagem)).toBe(o.invasores.length / 2);
  }));
  it('a memória responde bem mais depressa', () => expect(PREPARO.primeira / PREPARO.memoria).toBeGreaterThan(5));
});

describe('balanceia', () => {
  it.each(REACOES.flat().map((x) => [x.nome, x] as const))('%s', (_, x) => {
    expect(acertoDaReacao(x, x.certos)).toBe(1);
    expect(acertoDaReacao(x, x.certos.map((c) => c * 2))).toBe(0.8);
    expect(acertoDaReacao(x, x.certos.map((c, i) => c + (i ? 0 : 1)))).toBe(0);
    expect(Math.max(...x.certos)).toBeLessThanOrEqual(9);
  });
  it('escreve a equação', () => expect(escreverReacao(REACOES[0][0], [2, 1, 2])).toBe('2 H₂ + O₂ → 2 H₂O'));
});
