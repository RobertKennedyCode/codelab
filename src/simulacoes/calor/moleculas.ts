/** Aba "Moléculas": o que acontece com elas quando a temperatura muda. */
import { escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante } from '../../base/interacao';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { limitar, lista, num } from '../mat8/ui';
import { ALTURA, celsius, Gas, LARGO, RAIO, T0, type Fonte, type Tipo } from './gas';

const [X, Y] = [200, 112]; // canto do recipiente
const FAIXA = 2.4; // velocidade (em relação à do ar a 20 °C) que já aparece vermelha
const inicial = () => ({ n: 50, tipo: 'ar' as Tipo, fonte: 0 as Fonte, largura: LARGO });
/** Do azul (lenta) ao vermelho (rápida). */
export function corDaVelocidade(v: number) {
  const f = limitar(v / FAIXA, 0, 1);
  const tons = [[24, 78, 200], [77, 171, 247], [255, 212, 59], [247, 103, 7], [201, 28, 28]];
  const i = Math.min(3, Math.floor(f * 4));
  const [a, b, k] = [tons[i], tons[i + 1], f * 4 - i];
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * k)).join()})`;
}
const sinal = (v: number) => num(v, 0).replace('-', '−');

export function criarMoleculas(cena: SVGSVGElement, mundo: SVGElement, atualizar: () => void, tocar: () => void) {
  let e = inicial();
  let gas = new Gas(e.n, e.tipo, e.largura);
  let ultimo = 0;
  let rastro: Array<[number, number]> = [];
  /** O ponteiro acompanha devagar, para dar para ler. */
  let ponteiro = gas.pressao;
  const recomecar = () => { gas = new Gas(e.n, e.tipo, e.largura); ultimo = 0; rastro = []; ponteiro = gas.pressao; };
  const fundo = svg('g');
  const alca = svg('g', {}, svg('rect', { x: -9, y: -46, width: 26, height: 92, rx: 9, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M0-14v28M8-14v28', stroke: '#14182b', 'stroke-width': 3 }), svg('rect', { class: 'pega', x: -26, y: -60, width: 60, height: 120 }));
  mundo.append(fundo, alca);
  const alargar = (l: number) => { e.largura = limitar(Math.round(l / 10) * 10, 200, LARGO); gas.largura = e.largura; rastro = []; atualizar(); };
  const rotular = arrastavel(cena, alca, { rotulo: 'Parede móvel', aoArrastar: (p) => alargar(p.x - X - 14), aoMover: (dx, dy) => alargar(e.largura + (dx - dy) * 10) });

  const fonte = escolha<string>('Embaixo do recipiente', 'fonte-mol', [['1', 'Chama: aquecer'], ['0', 'Nada'], ['-1', 'Gelo: até 0 °C'], ['-2', 'Frio extremo: até 0 K']], (v) => { e.fonte = Number(v) as Fonte; tocar(); atualizar(); });
  const n = deslizante('Quantidade de moléculas', { min: 10, max: 100, passo: 5 }, String, (v) => { e.n = v; gas.quantidade(v); atualizar(); });
  const tipo = lista('Moléculas', [['ar', 'Do ar'], ['leve', 'Leves, como o hélio'], ['pesada', 'Pesadas, como o gás carbônico']] as Array<[Tipo, string]>, (v) => { e.tipo = v; gas.trocar(v); atualizar(); });
  const largura = deslizante('Largura do recipiente', { min: 200, max: LARGO, passo: 10 }, (v) => `${num((v / LARGO) * 100, 0)}%`, alargar);

  function chamas(t: number) {
    const [a, l] = [X + 20, e.largura - 40];
    if (e.fonte === 1) return `<rect x="${a}" y="482" width="${l}" height="18" rx="5" fill="#495057" stroke="#14182b" stroke-width="3"/>${Array.from({ length: Math.floor(l / 30) }, (_, i) => { const x = a + 18 + i * 30; const h = 30 + 6 * Math.sin(t * 13 + i * 2.1); return `<path d="M${x} ${482 - h}q13 ${h * 0.55} 0 ${h}q-13-${h * 0.45} 0-${h}z" fill="#ff922b"/><path d="M${x} ${482 - h * 0.5}q6 ${h * 0.3} 0 ${h * 0.5}q-6-${h * 0.2} 0-${h * 0.5}z" fill="#ffe066"/>`; }).join('')}`;
    if (e.fonte === -1) return Array.from({ length: Math.floor(l / 46) }, (_, i) => `<rect x="${a + 4 + i * 46}" y="${454 + (i % 2) * 3}" width="40" height="42" rx="6" fill="#d0ebff" stroke="#74c0fc" stroke-width="3"/><path d="M${a + 12 + i * 46} ${466 + (i % 2) * 3}l12-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('');
    if (e.fonte === -2) return `<rect x="${a}" y="458" width="${l}" height="40" rx="6" fill="#1b2a6b" stroke="#14182b" stroke-width="4"/>${Array.from({ length: Math.floor(l / 40) }, (_, i) => { const x = a + 20 + i * 40; return `<path d="M${x} 467v22M${x - 10} 472l20 12M${x + 10} 472l-20 12" stroke="#a5d8ff" stroke-width="3" stroke-linecap="round"/>`; }).join('')}`;
    return `<rect x="${a}" y="482" width="${l}" height="18" rx="5" fill="#495057" stroke="#14182b" stroke-width="3"/>`;
  }
  function termometro(k: number) {
    const c = celsius(k);
    const y = (g: number) => 408 - ((g + 273.15) / 773.15) * 270;
    return `<rect x="148" y="124" width="22" height="298" rx="11" fill="#fff" stroke="#495057" stroke-width="3"/><rect x="154" y="${y(limitar(c, -273.15, 500)).toFixed(1)}" width="10" height="${(424 - y(limitar(c, -273.15, 500))).toFixed(1)}" fill="#e03131"/><circle cx="159" cy="430" r="19" fill="#e03131" stroke="#495057" stroke-width="3"/>${[-273.15, 0, 200, 400].map((g) => `<path d="M170 ${y(g)}h10" stroke="#495057" stroke-width="3"/>`).join('')}`;
  }
  function desenhar(tempo: number, ver: ReadonlySet<string>) {
    if (tempo < ultimo - 1e-6) recomecar();
    const dt = Math.min(0.5, tempo - ultimo);
    if (dt > 0) { gas.avancar(dt, e.fonte); ponteiro += (gas.pressao - ponteiro) * Math.min(1, dt * 4); }
    else ponteiro = gas.pressao;
    ultimo = tempo;
    const { largura: L } = e;
    const temp = gas.temperatura;
    const raio = RAIO[e.tipo];
    const base = Y + ALTURA;
    let s = parede() + bancadaDeMadeira(500) + chamas(tempo) + `<path d="M${X - 4} ${base + 7}v43M${X + LARGO} ${base + 7}v43" stroke="#495057" stroke-width="9"/>`;
    s += `<rect x="${X}" y="${Y}" width="${L}" height="${ALTURA}" fill="#fbfdff"/>`;
    if (ver.has('seguir') && gas.mols.length) {
      const m = gas.mols[0];
      if (dt > 0) { rastro.push([m.x, m.y]); if (rastro.length > 110) rastro.shift(); }
      s += `<polyline points="${rastro.map(([x, y]) => `${(X + x).toFixed(1)},${(Y + y).toFixed(1)}`).join(' ')}" fill="none" stroke="#7048e8" stroke-width="4" stroke-linejoin="round" opacity=".7"/>`;
    }
    s += gas.mols.map((m, i) => `<circle cx="${(X + m.x).toFixed(1)}" cy="${(Y + m.y).toFixed(1)}" r="${raio}" fill="${ver.has('cores') ? corDaVelocidade(gas.velocidade(m)) : '#4263eb'}" stroke="${i === 0 && ver.has('seguir') ? '#7048e8' : '#14182b'}" stroke-width="${i === 0 && ver.has('seguir') ? 5 : 1.5}"/>`).join('');
    // Paredes: a base muda de cor com a fonte.
    s += `<path d="M${X - 5} ${base}V${Y - 5}H${X + L + 5}" fill="none" stroke="#5c7c99" stroke-width="10" stroke-linejoin="round"/><path d="M${X - 10} ${base + 5}H${X + LARGO + 5}" stroke="${e.fonte === 1 ? '#e8590c' : e.fonte === -2 ? '#1b2a6b' : e.fonte === -1 ? '#4dabf7' : '#868e96'}" stroke-width="11"/><path d="M${X + L + 5} ${Y - 9}V${base}" stroke="#343a40" stroke-width="11"/>`;
    if (ver.has('batidas')) s += gas.batidas.filter((b) => gas.t - b.t < 0.22).map((b) => { const [x, y] = [X + b.x, Y + b.y]; const [dx, dy] = b.x === 0 ? [-1, 0] : b.x === L ? [1, 0] : b.y === 0 ? [0, -1] : [0, 1]; return `<path d="M${x + dx * 9} ${y + dy * 9}l${dx * 13 + dy * 9} ${dy * 13 + dx * 9}M${x + dx * 9} ${y + dy * 9}l${dx * 13 - dy * 9} ${dy * 13 - dx * 9}" stroke="#e8590c" stroke-width="4" stroke-linecap="round"/>`; }).join('');
    s += termometro(temp);
    s += placa(140, 14, 340, 58) + letra(`${sinal(celsius(temp))} °C  =  ${num(temp, 0)} K`, 310, 53, 29, temp > T0 + 40 ? '#c92a2a' : temp < T0 - 25 ? '#1864ab' : '#14182b');
    // Medidor de pressão
    const ang = (-120 + limitar(ponteiro / 8, 0, 1) * 240) * (Math.PI / 180);
    const [cx, cy] = [762, 118];
    s += `<circle cx="${cx}" cy="${cy}" r="86" fill="#fff" stroke="#14182b" stroke-width="5"/>${[0, 2, 4, 6, 8].map((v) => { const a = (-120 + (v / 8) * 240) * (Math.PI / 180); return `<path d="M${cx + 76 * Math.sin(a)} ${cy - 76 * Math.cos(a)}L${cx + 64 * Math.sin(a)} ${cy - 64 * Math.cos(a)}" stroke="#14182b" stroke-width="4"/>${letra(String(v), cx + 49 * Math.sin(a), cy - 49 * Math.cos(a) + 7, 19, '#495057')}`; }).join('')}<path d="M${cx} ${cy}L${(cx + 60 * Math.sin(ang)).toFixed(1)} ${(cy - 60 * Math.cos(ang)).toFixed(1)}" stroke="#c92a2a" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#14182b"/>${letra(`${num(ponteiro, 1)} atm`, cx, cy + 62, 21)}${letra('pressão', cx, cy + 116, 21)}`;
    // Quantas moléculas há em cada rapidez
    if (ver.has('histograma')) {
      const [hx, hy, w, h, k] = [664, 440, 196, 130, 8];
      const conta = Array.from({ length: k }, () => 0);
      for (const m of gas.mols) conta[Math.min(k - 1, Math.floor((gas.velocidade(m) / (FAIXA * 1.1)) * k))]++;
      const maior = Math.max(6, gas.mols.length * 0.45);
      s += placa(650, 256, 216, 232) + letra('rapidez de cada uma', 758, 284, 18) + conta.map((q, i) => { const a = Math.min(h, (q / maior) * h); return `<rect x="${hx + (i * w) / k + 2}" y="${(hy - a).toFixed(1)}" width="${w / k - 4}" height="${a.toFixed(1)}" fill="${corDaVelocidade(((i + 0.5) / k) * FAIXA * 1.1)}" stroke="#14182b" stroke-width="1.5"/>`; }).join('') + `<path d="M${hx} ${hy}h${w}" stroke="#14182b" stroke-width="3"/>${letra('lentas', hx, hy + 28, 19, '#1864ab', 'start')}${letra('rápidas', hx + w, hy + 28, 19, '#c92a2a', 'end')}`;
    }
    const frase = temp === 0 && gas.mols.length ? 'Zero absoluto: elas param. Não há temperatura menor.' : ver.has('batidas') ? `${num(Math.round(gas.batidasPorSegundo / 5) * 5, 0)} batidas nas paredes por segundo` : e.fonte === 1 && temp < T0 + 40 ? 'A chama dá energia: as moléculas aceleram.' : temp > T0 + 40 ? 'Mais quente: as moléculas correm mais e batem mais forte.' : temp < T0 - 25 ? 'Mais frio: as moléculas ficam mais lentas.' : 'Temperatura é a agitação das moléculas.';
    fundo.innerHTML = s + placa(170, 524, 660, 56) + letra(frase, 500, 560, 22, '#364fc7');
    alca.setAttribute('transform', `translate(${X + L + 14} ${Y + ALTURA / 2})`);
    rotular(`Parede móvel: recipiente com ${num((L / LARGO) * 100, 0)}% da largura. Setas movem.`);
    fonte.marcar(String(e.fonte));
    n.definir(e.n);
    tipo.definir(e.tipo);
    largura.definir(e.largura);
  }
  return {
    nos: [fonte.grupo, n.caixa, tipo.caixa, largura.caixa],
    desenhar,
    mostrar(sim: boolean) { for (const g of [fundo, alca]) g.setAttribute('display', sim ? 'inline' : 'none'); if (!sim) fundo.innerHTML = ''; },
    reiniciar() { e = inicial(); recomecar(); },
    preparar(parte: Partial<ReturnType<typeof inicial>>) { e = { ...inicial(), ...parte }; recomecar(); },
  };
}
