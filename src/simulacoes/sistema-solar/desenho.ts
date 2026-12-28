/** Órbitas, tamanhos, viagem, galáxia e estrelas, em SVG (texto). */
import { angulo, indiceFase, PLANETAS, POR_FASE, raio, type Destino, type Estrela, type Planeta } from './calculos';

export const txt = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#fff" stroke="#0b1026" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const SOL = { x: 500, y: 300 };
/** Sorteio repetível para as estrelas do fundo. */
const h = (i: number, k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
export const ceu = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026"/>${Array.from({ length: 220 }, (_, i) => `<circle cx="${-300 + h(i, 1) * 1600}" cy="${-200 + h(i, 2) * 1000}" r="${0.6 + h(i, 3) * 1.6}" fill="#fff" opacity="${0.35 + h(i, 4) * 0.6}"/>`).join('')}`;

export function planeta(p: Planeta, x: number, y: number, r: number) {
  const anel = p.id === 'saturno' ? (d: string) => `<path d="M${x - r * 2} ${y}a${r * 2} ${r * 0.6} 0 0 ${d} ${r * 4} 0" fill="none" stroke="#cdb37a" stroke-width="${Math.max(2, r * 0.28)}"/>` : () => '';
  const faixas = p.id === 'jupiter' && r > 6 ? [-0.45, -0.05, 0.4].map((k) => `<path d="M${x - r * Math.sqrt(1 - k * k)} ${y + r * k}h${2 * r * Math.sqrt(1 - k * k)}" stroke="#a5683a" stroke-width="${r * 0.14}"/>`).join('') : '';
  const terra = p.id === 'terra' ? `<circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.42}" fill="#37b24d"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.35}" r="${r * 0.3}" fill="#37b24d"/>` : '';
  return `${anel('1')}<circle cx="${x}" cy="${y}" r="${r}" fill="${p.cor}" stroke="#fff" stroke-width="${r > 5 ? 1.5 : 0.8}"/>${faixas}${terra}${anel('0')}`;
}

export const posicao = (p: Planeta, anos: number, real: boolean) => {
  const r = raio(p.a, real);
  const a = angulo(p, anos);
  return { x: SOL.x + r * Math.cos(a), y: SOL.y - r * Math.sin(a) };
};
const tamanhoOrbita = (p: Planeta, real: boolean) => (real ? 3.5 : 4 + Math.cbrt(p.diametro / 1000) * 1.9);

export function orbitas(anos: number, escolhido: string, ver: ReadonlySet<string>) {
  const real = ver.has('real');
  let g = `<circle cx="${SOL.x}" cy="${SOL.y}" r="${real ? 3 : 24}" fill="#ffd43b" stroke="#ff922b" stroke-width="${real ? 2 : 6}"/>`;
  if (ver.has('orbitas')) g += PLANETAS.map((p) => `<circle cx="${SOL.x}" cy="${SOL.y}" r="${raio(p.a, real)}" fill="none" stroke="#748ffc" stroke-width="1.2" opacity=".65"/>`).join('');
  if (ver.has('cinturao')) {
    const anel = (n: number, a0: number, a1: number, cor: string) => Array.from({ length: n }, (_, i) => {
      const a = a0 + h(i, 5) * (a1 - a0);
      const ang = h(i, 6) * 6.283 + (6.283 * anos) / Math.pow(a, 1.5);
      return `<circle cx="${(SOL.x + raio(a, real) * Math.cos(ang)).toFixed(1)}" cy="${(SOL.y - raio(a, real) * Math.sin(ang)).toFixed(1)}" r="1.7" fill="${cor}"/>`;
    }).join('');
    g += anel(150, 2.2, 3.2, '#ced4da') + anel(110, 31, 33, '#99e9f2');
    g += txt('cinturão de asteroides e cinturão de Kuiper', 500, 588, 'style="font-size:17px"');
  }
  g += PLANETAS.map((p) => {
    const { x, y } = posicao(p, anos, real);
    return planeta(p, x, y, tamanhoOrbita(p, real)) + ((ver.has('nomes') && (!real || p.a > 3)) || p.id === escolhido ? txt(p.nome, x, y - tamanhoOrbita(p, real) - 7, 'style="font-size:16px"') : '');
  }).join('');
  return g + txt(`${anos.toFixed(1).replace('.', ',')} ${anos < 2 ? 'ano' : 'anos'}`, 800, 40) + (real ? txt('distâncias em escala', 265, 40) : txt('fora de escala', 230, 40));
}

export function tamanhos(escolhido: string, t: number, ficha: boolean, p: Planeta) {
  // Mesma escala para todos: 1 unidade do desenho = 1 800 km.
  const k = 1800;
  const xs = [190, 222, 268, 312, 405, 550, 672, 767];
  let g = `<circle cx="${-250}" cy="260" r="${1_392_700 / k / 2}" fill="#ffd43b" opacity=".95"/>${txt('Sol', 165, 80)}`;
  g += PLANETAS.map((q, i) => `${q.id === escolhido ? `<circle cx="${xs[i]}" cy="260" r="${q.diametro / k / 2 + 9 + Math.sin(t * 4) * 2}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/>` : ''}${planeta(q, xs[i], 260, q.diametro / k / 2)}${q.id === escolhido ? txt(q.nome, xs[i], 355) : ''}`).join('');
  g += txt('tamanhos na mesma escala (distâncias não)', 520, 45);
  if (ficha) {
    const linhas = [`${p.nome}: ${p.tipo}`, `diâmetro ${p.diametro.toLocaleString('pt-BR')} km`, `temperatura média ${p.temp} °C`, `gravidade ${String(p.gravidade).replace('.', ',')} m/s² · luas: ${p.luas}`, `atmosfera: ${p.ar}`];
    g += `<rect x="220" y="385" width="560" height="190" rx="14" fill="#1c2452"/>${linhas.map((l, i) => txt(l, 500, 418 + i * 34)).join('')}`;
  }
  return g;
}

export function viagem(d: Destino, p: number, ver: ReadonlySet<string>, tempo: string) {
  const x = 210 + p * 560;
  const nave = `<g transform="translate(${x} 270)"><path d="M34 0q-14-22-52-20l-8 20 8 20q38 2 52-20z" fill="#e9ecef" stroke="#14182b" stroke-width="3"/><circle cx="6" r="9" fill="#74c0fc" stroke="#14182b" stroke-width="2"/><path d="M-22-18l-20-14 8 22zM-22 18l-20 14 8-22z" fill="#e03131"/>${p > 0 && p < 1 ? `<path d="M-28-7q-40 7 0 14z" fill="#ff922b"/>` : ''}</g>`;
  const alvo = d.id === 'proxima' ? '<circle cx="810" cy="270" r="30" fill="#ff6b6b"/><circle cx="810" cy="270" r="44" fill="#ff6b6b" opacity=".25"/>'
    : d.id === 'lua' ? '<circle cx="810" cy="270" r="32" fill="#ced4da"/><circle cx="800" cy="262" r="8" fill="#adb5bd"/>'
    : planeta(PLANETAS.find((q) => q.id === d.id)!, 810, 270, 32);
  return `<path d="M230 270H780" stroke="#748ffc" stroke-width="3" stroke-dasharray="10 10"/>${planeta(PLANETAS[2], 190, 270, 32)}${alvo}${nave}
    ${txt('Terra', 190, 340)}${txt(d.nome, 790, 340)}
    ${ver.has('distancia') ? txt(`cerca de ${d.km >= 1e12 ? `${(d.km / 9.4607e12).toFixed(2).replace('.', ',')} anos-luz` : d.km < 1e6 ? `${Math.round(d.km / 1000)} mil km` : `${Math.round(d.km / 1e6).toLocaleString('pt-BR')} milhões de km`}`, 500, 200) : ''}
    ${p >= 1 ? txt(`tempo de viagem: ${tempo}`, 500, 420, 'style="font-size:28px"') : ''}
    ${txt('desenho fora de escala', 500, 45)}`;
}

export function galaxia(nivel: number, t: number) {
  if (nivel === 0) {
    return `<circle cx="500" cy="300" r="20" fill="#ffd43b"/>${PLANETAS.map((p) => {
      const pos = posicao(p, t * 0.5, false);
      return `<circle cx="500" cy="300" r="${raio(p.a, false)}" fill="none" stroke="#748ffc" opacity=".5"/>${planeta(p, pos.x, pos.y, 6)}`;
    }).join('')}${txt('Sistema Solar', 500, 35, 'style="font-size:28px"')}${txt('Netuno fica a cerca de 4 horas-luz do Sol', 500, 590)}`;
  }
  if (nivel === 1) {
    const giro = -t * 0.04;
    const estrelas = Array.from({ length: 1100 }, (_, i) => {
      const r = 12 + Math.pow(h(i, 7), 0.8) * 255;
      const braco = (i % 4) * (Math.PI / 2);
      const a = braco + r / 62 + (h(i, 8) - 0.5) * 0.75 + giro;
      return `<circle cx="${(500 + r * Math.cos(a)).toFixed(1)}" cy="${(300 + r * Math.sin(a)).toFixed(1)}" r="${(0.8 + h(i, 9) * 1.5).toFixed(1)}" fill="${r < 70 ? '#ffe8a3' : '#d0ebff'}" opacity=".85"/>`;
    }).join('');
    // O Sol fica a cerca de 26 mil anos-luz do centro (raio do disco: 50 mil).
    const a = 2.2 + giro;
    const x = 500 + 138 * Math.cos(a);
    const y = 300 + 138 * Math.sin(a);
    return `<circle cx="500" cy="300" r="55" fill="#ffd8a8" opacity=".55"/>${estrelas}<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#ffd43b" stroke-width="4"/>${txt('Sistema Solar', x, y - 20)}${txt('Via Láctea', 500, 30, 'style="font-size:28px"')}${txt('disco com cerca de 100 mil anos-luz', 500, 590)}`;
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
  const brilho = (r: number, cor: string) => `<circle cx="${x}" cy="${y}" r="${r * 1.25 + Math.sin(t * 5) * 4}" fill="${cor}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;
  const particulas = (n: number, r0: number, r1: number, cor: string, giro: number) => Array.from({ length: n }, (_, i) => {
    const r = r0 + h(i, 15) * (r1 - r0);
    const a = h(i, 16) * 6.283 + t * giro;
    return `<circle cx="${(x + r * Math.cos(a)).toFixed(1)}" cy="${(y + r * Math.sin(a) * 0.8).toFixed(1)}" r="${2 + h(i, 17) * 4}" fill="${cor}" opacity=".7"/>`;
  }).join('');
  if (forma === 'nuvem') return particulas(260, 10, 190 - (t % POR_FASE) * 30, '#b197fc', 0.25);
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
    ${txt('arraste o marcador (tempo fora de escala)', 500, 578, 'style="font-size:17px"')}`;
}
