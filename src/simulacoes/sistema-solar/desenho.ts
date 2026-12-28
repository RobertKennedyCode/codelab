/** Órbitas, tamanhos, viagem, galáxia e estrelas, em SVG (texto). */
import { bolaDeLuz, LUAS, planeta, sol } from './astros';
import { angulo, indiceFase, PLANETAS, POR_FASE, raio, raioEspacado, type Destino, type Estrela, type Planeta } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#fff" stroke="#0b1026" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const SOL = { x: 500, y: 300 };
/** Sorteio repetível para as estrelas do fundo. */
const h = (i: number, k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
export const ceu = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#070b1f"/>${[[180, 120, 300, '#2b2f77'], [820, 480, 340, '#3b1f5e'], [600, 60, 240, '#123a5c']].map(([x, y, r, c]) => Array.from({ length: 5 }, (_, i) => `<circle cx="${x}" cy="${y}" r="${Number(r) * (1 - i * 0.17)}" fill="${c}" opacity=".07"/>`).join('')).join('')}${Array.from({ length: 320 }, (_, i) => `<circle cx="${(-300 + h(i, 1) * 1600).toFixed(0)}" cy="${(-200 + h(i, 2) * 1000).toFixed(0)}" r="${(0.5 + h(i, 3) ** 4 * 2.4).toFixed(1)}" fill="${['#fff', '#cfe0ff', '#ffe9c9'][i % 3]}" opacity="${(0.35 + h(i, 4) * 0.6).toFixed(2)}"/>`).join('')}`;

export type Modo = 'todo' | 'rochosos' | 'perto';
export interface Camera { modo: Modo; /** Graus: 0 olha de cima, 75 quase de lado. */ inclina: number; real: boolean }
const achata = (c: Camera) => Math.cos((c.inclina * Math.PI) / 180);
/** Raio da órbita na tela, na horizontal; a vertical é achatada pela inclinação. */
function orbita(a: number, c: Camera) {
  const cabe = 278 / Math.max(0.01, achata(c));
  if (c.modo === 'rochosos') return (a / 1.524) * Math.min(330, cabe);
  return (c.real ? raio(a, true) : raioEspacado(a)) * (Math.min(355, cabe) / 280);
}
export function posicao(p: Planeta, anos: number, c: Camera) {
  const r = orbita(p.a, c);
  const a = angulo(p, anos);
  return { x: SOL.x + r * Math.cos(a), y: SOL.y - r * Math.sin(a) * achata(c), /** Positivo: na frente do Sol. */ frente: -Math.sin(a) };
}
export function tamanhoNaOrbita(p: Planeta, c: Camera) {
  if (c.real && c.modo === 'todo') return 4;
  return c.modo === 'rochosos' ? 9 + Math.sqrt(p.diametro / 1000) * 4.2 : 5 + Math.cbrt(p.diametro / 1000) * 3.5;
}
export const naVista = (c: Camera) => (c.modo === 'rochosos' ? PLANETAS.slice(0, 4) : PLANETAS);

export function orbitas(anos: number, escolhido: string, c: Camera, ver: ReadonlySet<string>) {
  const k = achata(c);
  const lista = naVista(c);
  const real = c.real && c.modo === 'todo';
  let g = '';
  if (ver.has('orbitas')) g += lista.map((p) => {
    const r = orbita(p.a, c);
    const forte = p.id === escolhido;
    return `<ellipse cx="${SOL.x}" cy="${SOL.y}" rx="${r.toFixed(1)}" ry="${(r * k).toFixed(1)}" fill="none" stroke="${forte ? '#ffd43b' : '#7f93e6'}" stroke-width="${forte ? 2.5 : 1.3}" opacity="${forte ? 0.9 : 0.55}"/>`;
  }).join('');
  if (ver.has('cinturao')) {
    const anel = (n: number, a0: number, a1: number, cor: string) => Array.from({ length: n }, (_, i) => {
      const a = a0 + h(i, 5) * (a1 - a0);
      const ang = h(i, 6) * 6.283 + (6.283 * anos) / Math.pow(a, 1.5);
      const r = orbita(a, c);
      return `<circle cx="${(SOL.x + r * Math.cos(ang)).toFixed(1)}" cy="${(SOL.y - r * Math.sin(ang) * k).toFixed(1)}" r="${(1 + h(i, 21) * 1.5).toFixed(1)}" fill="${cor}"/>`;
    }).join('');
    g += c.modo === 'rochosos' ? anel(220, 2.1, 2.7, '#ced4da') : anel(200, 2.2, 3.2, '#ced4da') + anel(200, 31, 36, '#99e9f2');
  }
  const corpos = lista.map((p) => {
    const { x, y, frente } = posicao(p, anos, c);
    // Mais perto de quem olha, um pouco maior.
    const r = tamanhoNaOrbita(p, c) * (1 + 0.16 * frente * Math.sqrt(1 - k * k));
    const luz = (Math.atan2(SOL.y - y, SOL.x - x) * 180) / Math.PI;
    const nome = ver.has('nomes') && (!real || p.a > 3) || p.id === escolhido ? txt(p.nome, x, y + r + 19, `style="font-size:20px"`) : '';
    return { frente, nome, desenho: planeta(p, x, y, r, luz, anos * 160) };
  }).sort((a, b) => a.frente - b.frente);
  const estrela = sol(SOL.x, SOL.y, real ? 5 : c.modo === 'rochosos' ? 40 : 27, anos * 5);
  return g + corpos.filter((q) => q.frente < 0).map((q) => q.desenho).join('') + estrela + corpos.filter((q) => q.frente >= 0).map((q) => q.desenho).join('') + corpos.map((q) => q.nome).join('')
    + txt(`${anos.toFixed(1).replace('.', ',')} ${anos < 2 ? 'ano' : 'anos'}`, 800, 34) + txt(real ? 'distâncias em escala' : 'fora de escala', 235, 34)
    + (ver.has('cinturao') ? txt(c.modo === 'rochosos' ? 'cinturão de asteroides' : 'cinturão de asteroides e cinturão de Kuiper', 500, 588, 'style="font-size:20px"') : '');
}

/** O planeta escolhido em tamanho grande, girando, com as luas principais. */
export function dePerto(p: Planeta, t: number, nomes: boolean) {
  const [cx, cy, r] = [500, 300, p.id === 'saturno' ? 105 : 145];
  const luas = (LUAS[p.id] ?? []).map((l, i) => {
    const a = (2 * Math.PI * t) / l.volta + i * 1.9 + 0.5;
    const [x, y] = [cx + l.dist * Math.cos(a), cy - l.dist * 0.34 * Math.sin(a)];
    return { frente: Math.sin(a) < 0, trilho: `<ellipse cx="${cx}" cy="${cy}" rx="${l.dist}" ry="${l.dist * 0.34}" fill="none" stroke="#7f93e6" stroke-width="1.3" opacity=".5"/>`, desenho: planeta({ id: 'lua', cor: l.cor }, x, y, l.raio, 200) + (nomes ? txt(l.nome, x, y + l.raio + 18, 'style="font-size:20px"') : '') };
  });
  return luas.map((l) => l.trilho).join('') + luas.filter((l) => !l.frente).map((l) => l.desenho).join('') + planeta(p, cx, cy, r, 200, t * 14) + luas.filter((l) => l.frente).map((l) => l.desenho).join('')
    + txt(p.nome, 500, 44, 'style="font-size:32px"') + txt(luas.length ? 'luas principais, fora de escala' : 'não tem luas', 500, 582, 'style="font-size:20px"');
}

export function tamanhos(escolhido: string, t: number, ficha: boolean, p: Planeta) {
  // Mesma escala para todos: 1 unidade do desenho = 1 800 km.
  const k = 1800;
  const xs = [190, 222, 268, 312, 405, 550, 672, 767];
  const y = 190;
  let g = `<circle cx="-250" cy="${y}" r="${(1_392_700 / k / 2) * 1.12}" fill="url(#ss-coroa)"/><circle cx="-250" cy="${y}" r="${1_392_700 / k / 2}" fill="url(#ss-sol)"/>${txt('Sol', 165, 60)}`;
  g += PLANETAS.map((q, i) => `${q.id === escolhido ? `<circle cx="${xs[i]}" cy="${y}" r="${q.diametro / k / 2 + 10 + Math.sin(t * 4) * 2}" fill="none" stroke="#ffd43b" stroke-width="3" stroke-dasharray="8 6"/>` : ''}${planeta(q, xs[i], y, q.diametro / k / 2, 180, t * 10)}`).join('');
  g += txt('tamanhos na mesma escala (distâncias não)', 540, 40);
  const linhas = ficha ? [`diâmetro: ${p.diametro.toLocaleString('pt-BR')} km`, `temperatura média: ${p.temp} °C`, `gravidade: ${String(p.gravidade).replace('.', ',')} m/s²`, `luas: ${p.luas}`, `ar: ${p.ar}`] : ['Quantas Terras cabem lado a lado', `no diâmetro de ${p.nome}?`, `Marque "Ficha do planeta" para conferir.`];
  if (p.id === 'terra' && !ficha) linhas.splice(0, 3, 'Compare a Terra com os outros planetas.', 'Toque em um deles para ver de perto.');
  return `${g}<rect x="140" y="322" width="720" height="262" rx="18" fill="#141b40" stroke="#4c5fd5" stroke-width="2.5"/>${planeta(p, 270, 453, p.id === 'saturno' ? 56 : 92, 200, t * 14)}
    <text x="405" y="370" fill="#ffd43b" style="font-size:29px">${p.nome}</text><text x="405" y="398" fill="#c5cffc" style="font-size:19px">${p.tipo}</text>${linhas.map((l, i) => `<text x="405" y="${434 + i * 31}" fill="#fff" style="font-size:20px">${l}</text>`).join('')}`;
}
export const LINHA_DOS_PLANETAS = { xs: [190, 222, 268, 312, 405, 550, 672, 767], y: 190 };

export function viagem(d: Destino, p: number, ver: ReadonlySet<string>, tempo: string, ate: string) {
  const x = 250 + p * 470;
  const riscos = p > 0 && p < 1 ? Array.from({ length: 26 }, (_, i) => { const c = 40 + h(i, 31) * 90; const rx = 1100 - ((p * 2600 * (0.6 + h(i, 32)) + h(i, 33) * 1300) % 1300); return `<path d="M${rx.toFixed(0)} ${(60 + h(i, 34) * 480).toFixed(0)}h${c.toFixed(0)}" stroke="#cfe0ff" stroke-width="2" opacity=".35"/>`; }).join('') : '';
  const nave = `<g transform="translate(${x} 270)"><path d="M34 0q-14-22-52-20l-8 20 8 20q38 2 52-20z" fill="#e9ecef" stroke="#14182b" stroke-width="3"/><circle cx="6" r="9" fill="#74c0fc" stroke="#14182b" stroke-width="2"/><path d="M-22-18l-20-14 8 22zM-22 18l-20 14 8-22z" fill="#e03131"/>${p > 0 && p < 1 ? `<path d="M-28-7q-40 7 0 14z" fill="#ff922b"/>` : ''}</g>`;
  const alvo = d.id === 'proxima' ? bolaDeLuz(800, 270, 42, '#ff6b6b', p * 9)
    : d.id === 'lua' ? planeta({ id: 'mercurio', cor: '#ced4da' }, 800, 270, 46, 180, p * 40)
    : planeta(PLANETAS.find((q) => q.id === d.id)!, 800, 270, 58, 180, p * 90);
  return `${riscos}<path d="M250 270H740" stroke="#748ffc" stroke-width="3" stroke-dasharray="10 10"/>${planeta(PLANETAS[2], 190, 270, 54, 180, p * 200)}${alvo}${nave}
    ${txt('Terra', 190, 356)}${txt(d.nome, 785, 356)}
    ${p > 0 && p < 1 ? txt(`já se passaram ${ate}`, 500, 440, 'style="font-size:26px"') : ''}
    ${ver.has('distancia') ? txt(`cerca de ${d.km >= 1e12 ? `${(d.km / 9.4607e12).toFixed(2).replace('.', ',')} anos-luz` : d.km < 1e6 ? `${Math.round(d.km / 1000)} mil km` : `${Math.round(d.km / 1e6).toLocaleString('pt-BR')} milhões de km`}`, 500, 180) : ''}
    ${p >= 1 ? txt(`tempo de viagem: ${tempo}`, 500, 440, 'style="font-size:28px"') : ''}
    ${txt('desenho fora de escala', 500, 45)}`;
}

export function galaxia(nivel: number, t: number) {
  if (nivel === 0) {
    return `${orbitas(t * 0.2, '', { modo: 'todo', inclina: 55, real: false }, new Set(['orbitas'])).replace(/<text[\s\S]*?<\/text>/g, '')}${txt('Sistema Solar', 500, 40, 'style="font-size:28px"')}${txt('Netuno fica a cerca de 4 horas-luz do Sol', 500, 582)}`;
  }
  if (nivel === 1) {
    const giro = -t * 0.04;
    const estrelas = Array.from({ length: 1500 }, (_, i) => {
      const r = 12 + Math.pow(h(i, 7), 0.8) * 345;
      const braco = (i % 4) * (Math.PI / 2);
      const a = braco + r / 84 + (h(i, 8) - 0.5) * 0.75 + giro;
      return `<circle cx="${(500 + r * Math.cos(a)).toFixed(1)}" cy="${(300 + r * 0.62 * Math.sin(a)).toFixed(1)}" r="${(0.8 + h(i, 9) * 1.6).toFixed(1)}" fill="${r < 90 ? '#ffe8a3' : '#d0ebff'}" opacity=".85"/>`;
    }).join('');
    // O Sol fica a cerca de 26 mil anos-luz do centro (raio do disco: 50 mil).
    const a = 2.2 + giro;
    const x = 500 + 186 * Math.cos(a);
    const y = 300 + 186 * 0.62 * Math.sin(a);
    return `<ellipse cx="500" cy="300" rx="380" ry="236" fill="url(#ss-disco-galaxia)"/>${estrelas}<ellipse cx="500" cy="300" rx="120" ry="84" fill="url(#ss-nucleo)"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#ffd43b" stroke-width="4"/>${txt('Sistema Solar', x, y - 20)}${txt('Via Láctea', 500, 30, 'style="font-size:28px"')}${txt('disco com cerca de 100 mil anos-luz', 500, 590)}`;
  }
  const galaxias = Array.from({ length: 90 }, (_, i) => {
    const x = 100 + h(i, 11) * 800;
    const y = 60 + h(i, 12) * 490;
    const r = 6 + h(i, 13) * 18;
    return `<g transform="translate(${x} ${y}) rotate(${h(i, 14) * 180 + t * 3 * (i % 2 ? 1 : -1)})"><ellipse rx="${r}" ry="${r * 0.42}" fill="${['#d0bfff', '#a5d8ff', '#ffd8a8'][i % 3]}" opacity=".6"/><circle r="${r * 0.2}" fill="#fff"/></g>`;
  }).join('');
  return `${galaxias}<circle cx="500" cy="300" r="30" fill="none" stroke="#ffd43b" stroke-width="4"/>${txt('Via Láctea', 500, 258)}${txt('Universo observável: bilhões de galáxias', 500, 30, 'style="font-size:26px"')}${txt('cada mancha é uma galáxia (esquema)', 500, 590)}`;
}

function corpo(e: Estrela, forma: string, t: number) {
  const x = 500;
  const y = 250;
  const brilho = (r: number, cor: string) => bolaDeLuz(x, y, r, cor, t);
  const particulas = (n: number, r0: number, r1: number, cor: string, giro: number) => Array.from({ length: n }, (_, i) => {
    const r = r0 + h(i, 15) * (r1 - r0);
    const a = h(i, 16) * 6.283 + t * giro;
    return `<circle cx="${(x + r * Math.cos(a)).toFixed(1)}" cy="${(y + r * Math.sin(a) * 0.8).toFixed(1)}" r="${2 + h(i, 17) * 4}" fill="${cor}" opacity=".7"/>`;
  }).join('');
  if (forma === 'nuvem') return Array.from({ length: 16 }, (_, i) => { const a = h(i, 41) * 6.283 + t * 0.12; const d = h(i, 42) * (130 - (t % POR_FASE) * 25); return `<circle cx="${(x + d * 1.5 * Math.cos(a)).toFixed(0)}" cy="${(y + d * Math.sin(a)).toFixed(0)}" r="${(50 + h(i, 43) * 55).toFixed(0)}" fill="${['#7048e8', '#c2255c', '#1c7ed6'][i % 3]}" opacity=".13"/>`; }).join('') + particulas(260, 10, 190 - (t % POR_FASE) * 30, '#b197fc', 0.25);
  if (forma === 'protoestrela') return particulas(120, 45, 130, '#e8a2ff', 0.9) + brilho(e.raio * 0.6, '#ff922b');
  if (forma === 'principal') return brilho(e.raio, e.cor);
  if (forma === 'gigante') return brilho(170, '#ff6b35');
  if (forma === 'supergigante') return brilho(180, '#e8590c');
  if (forma === 'nebulosa') return `${particulas(220, 90, 150 + (t % POR_FASE) * 30, '#63e6be', 0.15)}<circle cx="${x}" cy="${y}" r="8" fill="#fff"/>`;
  if (forma === 'supernova') {
    const k = (t % POR_FASE) / POR_FASE;
    return `<circle cx="${x}" cy="${y}" r="${30 + k * 190}" fill="#fff3bf" opacity="${0.9 - k * 0.7}"/>${particulas(200, 20 + k * 120, 70 + k * 170, '#ffa94d', 0.1)}`;
  }
  if (forma === 'ana') return `${brilho(16, '#f1f3f5')}`;
  if (forma === 'neutrons') return `<g transform="rotate(${(t * 220) % 360} ${x} ${y})"><path d="M${x} ${y}L${x - 30} ${y - 210}h60zM${x} ${y}L${x - 30} ${y + 210}h60z" fill="#99e9f2" opacity=".45"/></g>${brilho(9, '#d0ebff')}`;
  return `<circle cx="${x}" cy="${y}" r="42" fill="#000" stroke="#ffa94d" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="105" ry="24" fill="none" stroke="#ffd43b" stroke-width="7" stroke-dasharray="30 14" stroke-dashoffset="${-t * 60}"/>`;
}
export const xLinha = (e: Estrela, t: number) => 190 + (Math.min(t, e.fases.length * POR_FASE - POR_FASE / 2) / (e.fases.length * POR_FASE - POR_FASE / 2)) * 620;

export function estrelas(e: Estrela, t: number, ver: ReadonlySet<string>) {
  const i = indiceFase(e, t);
  const fase = e.fases[i];
  const n = e.fases.length * POR_FASE - POR_FASE / 2;
  const marcas = e.fases.map((_, j) => `<circle cx="${190 + ((j * POR_FASE) / n) * 620}" cy="535" r="10" fill="${j <= i ? '#ffd43b' : '#495057'}" stroke="#fff" stroke-width="2"/>`).join('');
  return `${corpo(e, fase.forma, t)}<path d="M190 535H810" stroke="#adb5bd" stroke-width="4"/>${marcas}
    ${ver.has('nome') ? txt(fase.nome, 500, 40, 'style="font-size:30px"') : ''}
    ${ver.has('duracao') ? txt(fase.duracao, 500, 490) : ''}
    ${txt('arraste o marcador (tempo fora de escala)', 500, 578, 'style="font-size:20px"')}`;
}
