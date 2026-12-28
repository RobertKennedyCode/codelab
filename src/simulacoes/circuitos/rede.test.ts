import { describe, expect, it } from 'vitest';
import { analisar } from './calculos';
import { acesas, amperimetroMarca, chaveControla, EXEMPLOS, independentes, resolver, situacao, voltimetroNaLampada, type Montagem, type Peca, type Terminal, type Tipo } from './rede';

const p = (id: number, tipo: Tipo, valor = 10, fechada = true): Peca => ({ id, tipo, x: 0, y: 0, giro: 0, valor, fechada });
const fios = (...l: Array<[Terminal, Terminal]>) => l.map(([de, para], i) => ({ id: 50 + i, de, para }));
const i = (m: Montagem, id: number) => resolver(m).pecas.get(id)!.corrente;

describe('montagem livre', () => {
  it('concorda com as fórmulas de série e paralelo', () => {
    const base = { tensao: 6, fechado: true, lampadas: [true, true] };
    expect(Math.abs(i(EXEMPLOS.serie(), 3))).toBeCloseTo(analisar({ ...base, ligacao: 'serie' }).total, 3);
    expect(Math.abs(i(EXEMPLOS.paralelo(), 1))).toBeCloseTo(analisar({ ...base, ligacao: 'paralelo' }).total, 3);
  });
  it('a corrente sai do polo positivo e é a mesma em toda a malha', () => {
    const m = EXEMPLOS.simples();
    const s = resolver(m);
    expect(s.pecas.get(1)!.corrente).toBeCloseTo(0.6, 3);
    expect(s.pecas.get(3)!.corrente).toBeCloseTo(-0.6, 3); // entra pelo lado 1
    for (const f of m.fios) expect(s.fios.get(f.id)).toBeCloseTo(0.6, 3);
  });
  it('circuito misto: resistor em série com duas lâmpadas em paralelo', () => {
    const m = { pecas: [p(1, 'pilha', 9), p(2, 'resistor', 5), p(3, 'lampada'), p(4, 'lampada')], fios: fios([[1, 1], [2, 0]], [[2, 1], [3, 0]], [[3, 0], [4, 0]], [[3, 1], [4, 1]], [[3, 1], [1, 0]]) };
    expect(i(m, 1)).toBeCloseTo(0.9, 3); // 9 V / (5 + 10//10)
    expect(i(m, 3)).toBeCloseTo(0.45, 3);
    // Energia: a potência da pilha é a soma das outras.
    const s = resolver(m);
    expect(s.pecas.get(1)!.potencia).toBeCloseTo([2, 3, 4].reduce((t, k) => t + s.pecas.get(k)!.potencia, 0), 2);
  });
  it('pilhas em série somam; invertidas se cancelam', () => {
    const f = (inv: boolean) => ({ pecas: [p(1, 'pilha', 3), p(2, 'pilha', 3), p(3, 'lampada')], fios: fios([[1, 1], [2, inv ? 1 : 0]], [[2, inv ? 0 : 1], [3, 0]], [[3, 1], [1, 0]]) });
    expect(i(f(false), 3)).toBeCloseTo(0.6, 3);
    expect(i(f(true), 3)).toBe(0);
  });
  it('voltímetro mede sem atrapalhar; em série, quase impede a corrente', () => {
    const m = EXEMPLOS.serie();
    m.pecas.push(p(9, 'voltimetro'));
    m.fios.push(...fios([[9, 0], [3, 0]], [[9, 1], [3, 1]]));
    expect(Math.abs(resolver(m).pecas.get(9)!.tensao)).toBeCloseTo(3, 2);
    expect(Math.abs(i(m, 4))).toBeCloseTo(0.3, 3);
    const serie = { pecas: [p(1, 'pilha', 6), p(2, 'voltimetro'), p(3, 'lampada')], fios: fios([[1, 1], [2, 0]], [[2, 1], [3, 0]], [[3, 1], [1, 0]]) };
    expect(i(serie, 3)).toBe(0);
    expect(Math.abs(resolver(serie).pecas.get(2)!.tensao)).toBeCloseTo(6, 2);
    expect(Math.abs(resolver({ ...serie, fios: serie.fios.slice(0, 1) }).pecas.get(2)!.tensao)).toBeCloseTo(0, 6);
  });
  it('curto-circuito: a lâmpada apaga e o aviso aparece', () => {
    const m = EXEMPLOS.curto();
    expect(resolver(m).curto).toBe(true);
    expect(resolver(m).pecas.get(3)!.potencia).toBeLessThan(0.01);
    expect(acesas(m)).toEqual([]);
    expect(situacao(m).tipo).toBe('curto');
    m.pecas[1].fechada = false;
    expect(resolver(m).curto).toBe(false);
  });
  it('não quebra com bancada vazia, peças soltas ou laços só de fio', () => {
    expect(resolver({ pecas: [], fios: [] }).curto).toBe(false);
    const laco = { pecas: [p(1, 'lampada'), p(2, 'lampada')], fios: fios([[1, 0], [2, 0]], [[2, 0], [1, 1]], [[1, 1], [1, 0]]) };
    expect(i(laco, 1)).toBe(0);
    expect(Number.isFinite(resolver(laco).pecas.get(2)!.tensao)).toBe(true);
  });
  it('explica o que falta', () => {
    expect(situacao({ pecas: [], fios: [] }).texto).toContain('pilha');
    expect(situacao(EXEMPLOS.inicio()).texto).toContain('aberto');
    const m = EXEMPLOS.simples();
    m.pecas[1].fechada = false;
    expect(situacao(m).texto).toContain('feche a chave');
    expect(situacao(EXEMPLOS.simples()).texto).toContain('0,60 A');
  });
  it('confere os desafios', () => {
    expect(chaveControla(EXEMPLOS.inicio())).toBe(false);
    expect(chaveControla(EXEMPLOS.simples())).toBe(true);
    const direto = EXEMPLOS.simples();
    direto.fios.push(...fios([[2, 0], [2, 1]])); // fio por cima da chave: ela não controla mais nada
    expect(chaveControla(direto)).toBe(false);
    expect(independentes(EXEMPLOS.serie())).toBe(false);
    expect(independentes(EXEMPLOS.paralelo())).toBe(true);
    const comAmp = EXEMPLOS.serie();
    comAmp.fios[0].para = [9, 0];
    comAmp.pecas.push(p(9, 'amperimetro'));
    comAmp.fios.push(...fios([[9, 1], [2, 0]]));
    expect(amperimetroMarca(comAmp, 0.3)).toBe(true);
    expect(amperimetroMarca(comAmp, 0.6)).toBe(false);
    const comVolt = EXEMPLOS.simples();
    comVolt.pecas.push(p(9, 'voltimetro'));
    expect(voltimetroNaLampada(comVolt)).toBe(false);
    comVolt.fios.push(...fios([[9, 0], [3, 0]], [[9, 1], [3, 1]]));
    expect(voltimetroNaLampada(comVolt)).toBe(true);
  });
  it('300 circuitos sorteados respeitam a lei dos nós e a conservação de energia', () => {
    let semente = 7;
    const sorteio = (n: number) => { semente = (semente * 48271) % 2147483647; return semente % n; };
    const tipos: Tipo[] = ['pilha', 'lampada', 'chave', 'resistor', 'amperimetro', 'voltimetro', 'lampada', 'resistor'];
    let vivos = 0;
    for (let c = 0; c < 300; c++) {
      const pecas = Array.from({ length: 3 + sorteio(9) }, (_, k) => p(k + 1, k ? tipos[sorteio(8)] : 'pilha', 5 + sorteio(5), sorteio(5) > 0));
      const t = (): Terminal => [1 + sorteio(pecas.length), sorteio(2) as 0 | 1];
      const m: Montagem = { pecas, fios: [
        // Um anel passando por todas as peças garante caminho; os fios extras criam ramos e emendas.
        ...pecas.map((q, k) => ({ id: 100 + k, de: [q.id, 1] as Terminal, para: [pecas[(k + 1) % pecas.length].id, 0] as Terminal })),
        ...Array.from({ length: sorteio(4) }, (_, k) => ({ id: 200 + k, de: t(), para: t() })).filter((f) => String(f.de) !== String(f.para)),
      ] };
      const s = resolver(m);
      expect([...s.pecas.values()].every((d) => Number.isFinite(d.corrente) && Number.isFinite(d.tensao))).toBe(true);
      if (s.curto) continue;
      if (s.pecas.get(1)!.corrente) vivos++;
      for (const q of pecas) for (const lado of [0, 1] as const) {
        const aqui = (x: Terminal) => x[0] === q.id && x[1] === lado;
        // Sai pela peça e pelos fios que partem; entra pelos que chegam.
        let saldo = s.pecas.get(q.id)!.corrente * (lado ? -1 : 1);
        for (const f of m.fios) saldo += (aqui(f.de) ? s.fios.get(f.id)! : 0) - (aqui(f.para) ? s.fios.get(f.id)! : 0);
        expect(Math.abs(saldo)).toBeLessThan(0.01);
      }
      const gerada = pecas.filter((q) => q.tipo === 'pilha').reduce((e, q) => e + q.valor * s.pecas.get(q.id)!.corrente, 0);
      const gasta = pecas.filter((q) => q.tipo === 'lampada' || q.tipo === 'resistor').reduce((e, q) => e + s.pecas.get(q.id)!.corrente ** 2 * 10 * (q.tipo === 'resistor' ? q.valor / 10 : 1), 0);
      expect(Math.abs(gerada - gasta)).toBeLessThan(0.05 + gasta * 0.02);
    }
    expect(vivos).toBeGreaterThan(80);
  });
});
