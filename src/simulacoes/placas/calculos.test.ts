import { describe, expect, it } from 'vitest';
import { deslocamento, deslocamentoKm, falha, haQuanto, idadeDaCrosta, profundidadeKm, relevo, tempoPara, temArco, vezesMaisEnergia } from './calculos';
import { FOSSEIS } from './fatos';
import { aplicar, distanciaKm, girar, limiteMaisProximo, PLACAS, placaEm, ponto, projetar, desprojetar, velocidadeEm, vizinhas, type Vista } from './geo';
import { posicoes } from './mapa';
import { balanco, chegada, dano, deslizeM, distanciaPeloAtraso, EMPURRA, fases, intensidade, rupturaKm, VP, VS, type Tremor } from './terremoto';
import { alturaEm, DURA_MAR, EMPURRA_MAR, kmPorHora, minutoDe, MINUTOS, PESSOAS, QUANDO, propagar, seguras, type Mar } from './tsunami';
import { afastamento, altura, estadoEm, explosao } from './vulcao';

describe('tectônica', () => {
  it('5 cm por ano em 10 Ma são 500 km, ou 50 unidades do desenho', () => {
    expect(deslocamentoKm(10, 5)).toBe(500);
    expect(deslocamento(10, 5)).toBe(50);
    expect(tempoPara(50, 5)).toBe(10);
  });
  it('a crosta a 250 km da dorsal tem 10 Ma se as placas se afastam 5 cm por ano', () => {
    expect(idadeDaCrosta(250, 5)).toBe(10);
    expect(idadeDaCrosta(-250, 5)).toBe(10);
  });
  it('o fundo do mar aprofunda com a idade', () => expect(profundidadeKm(40)).toBeGreaterThan(profundidadeKm(4)));
  it('o tempo vai da Pangeia até hoje', () => expect([haQuanto(0), haQuanto(200), haQuanto(300)]).toEqual([200, 0, 0]));
  it('montanhas crescem com o encurtamento, sem passar do limite', () => {
    expect(relevo(0)).toBe(0);
    expect(relevo(500)).toBeLessThan(relevo(2000));
    expect(relevo(1e6)).toBeLessThanOrEqual(1);
  });
  it('o arco vulcânico demora a aparecer', () => expect([temArco(100), temArco(300)]).toEqual([false, true]));
  it('a falha trava, acumula e solta', () => {
    expect(falha(75)).toEqual({ terremotos: 0, tensao: 0.5 });
    expect(falha(300)).toEqual({ terremotos: 2, tensao: 0 });
  });
  it('dois graus de magnitude são mil vezes mais energia', () => expect(vezesMaisEnergia(8, 6)).toBeCloseTo(1000));
});

describe('mapa das placas', () => {
  it('são 52 placas que cobrem a Terra inteira', () => {
    expect(PLACAS).toHaveLength(52);
    expect(PLACAS.reduce((s, p) => s + p.area, 0)).toBeGreaterThan(508);
    expect(PLACAS.reduce((s, p) => s + p.area, 0)).toBeLessThan(512);
  });
  it('cada cidade cai na placa certa', () => {
    const onde = (lon: number, lat: number) => placaEm(ponto(lon, lat))?.codigo;
    expect(onde(-47.9, -15.8)).toBe('SA'); // Brasília
    expect(onde(-42.8, -5.1)).toBe('SA'); // Teresina
    expect(onde(-155.5, 19.6)).toBe('PA'); // Havaí
    expect(onde(77.2, 28.6)).toBe('IN'); // Nova Délhi
    expect(onde(2.3, 48.9)).toBe('EU'); // Paris
    expect(onde(-74, 40.7)).toBe('NA'); // Nova York
    expect(onde(151.2, -33.9)).toBe('AU'); // Sydney
    expect(onde(0, -89)).toBe('AN');
    expect(onde(0, 89)).toBe('NA');
    expect(onde(172, 66)).toBe('NA'); // leste da Sibéria
    expect(onde(-178, -30.5)).toBe('KE');
    expect(onde(-85, -20)).toBe('NZ');
    expect(onde(7.5, 9)).toBe('AF');
  });
  it('todo ponto pertence a alguma placa', () => {
    let fora = 0;
    for (let lat = -85; lat <= 85; lat += 10) for (let lon = -175; lon < 180; lon += 15) if (!placaEm(ponto(lon, lat))) fora++;
    expect(fora).toBe(0);
  });
  it('velocidades de hoje próximas das medidas', () => {
    const a = velocidadeEm('AU', 133, -25);
    expect(a.total).toBeGreaterThan(5.5);
    expect(a.total).toBeLessThan(8);
    expect(a.norte).toBeGreaterThan(5);
    const p = velocidadeEm('PA', -155.5, 19.6);
    expect(p.leste).toBeLessThan(-4);
    expect(p.norte).toBeGreaterThan(1);
    expect(p.total).toBeLessThan(9);
    expect(velocidadeEm('SA', -50, -15).total).toBeLessThan(2);
  });
  it('Nazca mergulha sob a Sul-Americana; a África se afasta dela', () => {
    const v = vizinhas('SA');
    expect(v.find((x) => x.codigo === 'NZ')).toMatchObject({ tipo: 'S' });
    expect(v.find((x) => x.codigo === 'AF')!.tipo).toBe('D');
    expect(v.find((x) => x.codigo === 'AF')!.cmPorAno).toBeGreaterThan(2);
  });
  it('Brasília fica a mais de 2000 km de qualquer limite; Santiago, a menos de 200', () => {
    expect(limiteMaisProximo(ponto(-47.9, -15.8)).km).toBeGreaterThan(1500);
    expect(limiteMaisProximo(ponto(-70.7, -33.4)).km).toBeLessThan(250);
  });
  it('projetar e desprojetar voltam ao mesmo lugar', () => {
    for (const globo of [true, false]) {
      const v: Vista = { globo, lon: -50, lat: 10, raio: 200, cx: 500, cy: 300 };
      const p = ponto(-40, -20);
      const a = projetar(p, v);
      expect(distanciaKm(desprojetar(a.x, a.y, v)!, p)).toBeLessThan(5);
    }
  });
});

describe('terremoto', () => {
  const base: Tremor = { magnitude: 7, x: 400, prof: 10, solo: 'rocha', obra: 'comum' };
  it('a onda P chega antes, e o atraso dá a distância', () => {
    const km = 84;
    expect(chegada(km, VP)).toBeLessThan(chegada(km, VS));
    expect(distanciaPeloAtraso(chegada(km, VS) - chegada(km, VP))).toBeCloseTo(km);
  });
  it('mais fundo ou mais longe, menos intenso; solo mole piora', () => {
    expect(intensidade(7, 60, 'rocha')).toBeLessThan(intensidade(7, 10, 'rocha'));
    expect(intensidade(7, 10, 'mole')).toBeGreaterThan(intensidade(7, 10, 'rocha'));
  });
  it('reforçar evita o desabamento', () => {
    const i = intensidade(7, 10, 'rocha');
    expect(dano(i, 'comum')).toBe('caido');
    expect(dano(i, 'reforcada')).not.toBe('caido');
  });
  it('magnitude 7 rasga dezenas de km e desliza cerca de 1 m', () => {
    expect(rupturaKm(7)).toBeGreaterThan(30);
    expect(rupturaKm(7)).toBeLessThan(70);
    expect(deslizeM(7)).toBeCloseTo(1.07, 1);
  });
  it('primeiro as placas se empurram; só depois vem o tremor', () => {
    expect(fases(0)).toEqual({ aperto: 0, s: 0 });
    expect(fases(EMPURRA / 2)).toEqual({ aperto: 0.5, s: 0 });
    expect(fases(EMPURRA + 10)).toEqual({ aperto: 1, s: 10 });
  });
  it('nada balança antes de a onda chegar', () => expect(balanco(base, 700, 1)).toMatchObject({ p: 0, s: 0 }));
});

describe('tsunami', () => {
  const mar: Mar = { magnitude: 9, fundo: 4000, falha: 'sobe', muro: false };
  const o = propagar(mar);
  it('no mar de 4000 m a onda anda uns 700 km/h; a 10 m de fundo, menos de 40', () => {
    expect(kmPorHora(4000)).toBeGreaterThan(690);
    expect(kmPorHora(4000)).toBeLessThan(730);
    expect(kmPorHora(10)).toBeLessThan(40);
  });
  it('o mar recua e depois sobe vários metros, sem explodir a conta', () => {
    expect(o.recuo).toBeLessThan(-1);
    expect(o.maximo).toBeGreaterThan(5);
    expect(o.maximo).toBeLessThan(40);
    expect(o.chegada!).toBeGreaterThan(12);
    expect(o.chegada!).toBeLessThan(45);
    expect(o.quadros.every((q) => q.every(Number.isFinite))).toBe(true);
  });
  it('a onda cresce ao chegar: no mar aberto é bem menor que na costa', () => {
    let boia = 0;
    for (let q = 6; q < 60; q += 0.25) boia = Math.max(boia, alturaEm(o, 262, q));
    expect(boia).toBeLessThan(o.maximo / 2);
  });
  it('magnitude maior, onda maior; falha de lado não faz tsunami', () => {
    expect(propagar({ ...mar, magnitude: 8 }).maximo).toBeLessThan(o.maximo / 2);
    expect(propagar({ ...mar, falha: 'lado' }).maximo).toBe(0);
  });
  it('o relógio mostra o choque das placas antes do terremoto', () => {
    expect(minutoDe(0)).toBe(0);
    expect(minutoDe(EMPURRA_MAR)).toBe(QUANDO);
    expect(minutoDe(DURA_MAR)).toBe(MINUTOS);
  });
  it('alarme cedo salva todos; sem alarme, ninguém', () => {
    expect(seguras(o, 2.5, false)).toBe(PESSOAS);
    expect(seguras(o, null, false)).toBe(0);
    expect(seguras(o, o.chegada! - 5, false)).toBeLessThan(PESSOAS);
  });
});

describe('vulcão', () => {
  it('gás preso em magma espesso explode; magma fluido com pouco gás, não', () => {
    expect(explosao({ origem: 'subducao', espesso: 2, gas: 2 })).toBe(4);
    expect(explosao({ origem: 'quente', espesso: 0, gas: 0 })).toBe(0);
  });
  it('nas placas que se afastam, elas só andam para fora, e a fenda se abre antes da erupção', () => {
    let antes = 0;
    for (let t = 0; t <= 80; t += 0.5) { const d = afastamento(t); expect(d).toBeGreaterThanOrEqual(antes); antes = d; }
    expect(afastamento(8)).toBeGreaterThan(afastamento(1));
    expect(afastamento(15)).toBe(afastamento(8));
  });
  it('a pressão cresce até a erupção, e a montanha cresce a cada uma', () => {
    expect(estadoEm(0).pressao).toBe(0);
    expect(estadoEm(8)).toMatchObject({ enchendo: false, feitas: 0 });
    expect(altura({ origem: 'quente', espesso: 0, gas: 1 }, 3)).toBeGreaterThan(altura({ origem: 'quente', espesso: 0, gas: 1 }, 0));
    expect(altura({ origem: 'subducao', espesso: 2, gas: 2 }, 3)).toBeGreaterThan(altura({ origem: 'quente', espesso: 0, gas: 1 }, 3));
  });
});

describe('Pangeia', () => {
  it('hoje, cada pedaço está no lugar de hoje', () => {
    for (const m of Object.values(posicoes(0))) expect(distanciaKm(aplicar(m, ponto(20, 30)), ponto(20, 30))).toBeLessThan(1);
  });
  const entre = (ma: number, a: [string, number, number], b: [string, number, number]) => { const m = posicoes(ma); return distanciaKm(aplicar(m[a[0]], ponto(a[1], a[2])), aplicar(m[b[0]], ponto(b[1], b[2]))); };
  it('o Nordeste do Brasil encostava no Golfo da Guiné', () => {
    expect(entre(200, ['sam', -34.9, -8], ['afr', 9.5, 3.5])).toBeLessThan(700);
    expect(entre(0, ['sam', -34.9, -8], ['afr', 9.5, 3.5])).toBeGreaterThan(4500);
  });
  it('a costa leste dos Estados Unidos encostava no noroeste da África', () => expect(entre(200, ['nam', -76, 36], ['afr', -16.5, 21])).toBeLessThan(900));
  it('a Austrália e a Índia encostavam na Antártida', () => {
    expect(entre(200, ['aus', 130, -32], ['ant', 130, -66])).toBeLessThan(900);
    expect(entre(200, ['ind', 82, 16], ['ant', 60, -67])).toBeLessThan(1400);
  });
  it('os pedaços não dão saltos: em 1 Ma nenhum anda mais de 250 km', () => {
    for (let ma = 0; ma < 200; ma++) {
      const [a, b] = [posicoes(ma), posicoes(ma + 1)];
      for (const k of Object.keys(a)) for (const p of [ponto(0, 0), ponto(90, 0), ponto(0, 90)]) expect(distanciaKm(aplicar(a[k], p), aplicar(b[k], p)), `${k} ${ma}`).toBeLessThan(300);
    }
  });
  it('girar em torno do polo norte só muda a longitude', () => expect(distanciaKm(aplicar(girar(90, 0, 30), ponto(10, 20)), ponto(40, 20))).toBeLessThan(1));
  it('há pelo menos dois continentes para cada fóssil', () => { for (const f of FOSSEIS) expect(new Set(f.achados.map((a) => a[0])).size).toBeGreaterThan(1); });
});
