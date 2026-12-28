/** Sol, planetas e luas com textura, luz e sombra. Tudo desenhado em um disco de raio 50, depois ampliado. */
import type { Planeta } from './calculos';

/** Gradientes e recorte usados por todos os astros; ficam uma vez só na cena. */
export const DEFS = `<clipPath id="ss-disco"><circle r="50"/></clipPath>
  <radialGradient id="ss-sol"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd43b"/><stop offset="1" stop-color="#ff8c1a"/></radialGradient>
  <radialGradient id="ss-coroa"><stop offset=".25" stop-color="#ffc14d" stop-opacity=".75"/><stop offset=".6" stop-color="#ff922b" stop-opacity=".2"/><stop offset="1" stop-color="#ff922b" stop-opacity="0"/></radialGradient>
  <linearGradient id="ss-noite"><stop offset=".38" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#02040f" stop-opacity=".78"/><stop offset="1" stop-color="#02040f" stop-opacity=".9"/></linearGradient>
  <radialGradient id="ss-borda"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
  <radialGradient id="ss-nucleo"><stop offset="0" stop-color="#fff6d6"/><stop offset=".35" stop-color="#ffd8a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffd8a8" stop-opacity="0"/></radialGradient>
  <radialGradient id="ss-disco-galaxia"><stop offset="0" stop-color="#8fa8ff" stop-opacity=".45"/><stop offset="1" stop-color="#5c7cfa" stop-opacity="0"/></radialGradient>`;

const mancha = (x: number, y: number, rx: number, ry: number, cor: string, op = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cor}" opacity="${op}"/>`;
const faixa = (y: number, h: number, cor: string) => `<path d="M-50 ${y}q25 ${h * 0.35} 50 0t50 0t50 0t50 0v${h}q-25 ${-h * 0.35} -50 0t-50 0t-50 0t-50 0z" fill="${cor}"/>`;

/** Superfície com 200 de largura, que se repete: deslocá-la faz o planeta girar. */
const SUPERFICIE: Record<string, string> = {
  mercurio: [[-30, -20, 9], [10, 12, 12], [38, -28, 7], [-12, 32, 8], [70, 5, 11], [95, -30, 9], [120, 25, 10]].map(([x, y, r]) => mancha(x, y, r, r * 0.9, '#7d848c', 0.8) + mancha(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.5, '#969ea6')).join(''),
  venus: faixa(-38, 12, '#e0a63c') + faixa(-14, 9, '#fbe0a0') + faixa(6, 12, '#d99a35') + faixa(30, 9, '#f7d58a'),
  terra: '<path d="M-38-30q20-12 30 2t-6 18q-4 12-14 8t-14-14z M-20 6q16-2 16 14t-12 24q-10-8-8-20z M30-32q28-10 44 4t10 16q-14 8-26 2t-20 4q-16-8-8-26z M40-2q18-2 18 14t-12 20q-12-14-6-34z M92 14q16-4 18 8t-14 8z M58-36q26-8 40 4t0 18q-16 10-26 2t-14-24z M112-30q20-8 28 6t-10 20q-16-2-18-26z M126 8q14 0 14 14t-10 20q-10-14-4-34z" fill="#3fa34d"/><path d="M36-6q12-4 20 0l-4 8h-14z" fill="#d9b36c"/>'
    + mancha(0, -48, 160, 7, '#fff') + mancha(0, 49, 160, 6, '#fff') + mancha(-10, -12, 24, 4, '#fff', 0.75) + mancha(20, 18, 28, 4, '#fff', 0.7) + mancha(80, -18, 26, 4, '#fff', 0.75) + mancha(110, 28, 22, 4, '#fff', 0.7),
  marte: mancha(-10, 4, 26, 9, '#8f3b14', 0.7) + mancha(30, -18, 18, 7, '#a34a1c', 0.7) + mancha(80, 14, 30, 8, '#8f3b14', 0.65) + mancha(110, -22, 14, 6, '#a34a1c', 0.7) + mancha(0, -48, 28, 6, '#fff'),
  jupiter: faixa(-44, 9, '#a9764a') + faixa(-27, 11, '#8c5a35') + faixa(-6, 7, '#f3ddb8') + faixa(8, 13, '#a0673d') + faixa(30, 8, '#c08e5e') + mancha(28, 17, 14, 8, '#c2452d') + mancha(28, 17, 9, 4.5, '#dd6a4d'),
  saturno: faixa(-36, 10, '#cdb176') + faixa(-10, 8, '#f6ecc9') + faixa(8, 10, '#c9ab6c') + faixa(30, 8, '#dcc48c'),
  urano: faixa(-20, 14, '#aeeeee') + faixa(18, 12, '#7fd6d8'),
  netuno: faixa(-24, 8, '#3553d1') + faixa(12, 10, '#6d8bff') + mancha(10, -4, 14, 7, '#243a9e') + mancha(24, 22, 18, 2.5, '#fff', 0.8) + mancha(90, -30, 20, 2.5, '#fff', 0.7),
};
const ANEL = [[64, '#8f7a4d', 5], [74, '#d9c48f', 9], [84, '#c2a867', 7], [94, '#e8d9ae', 6]] as const;
/** Metade de trás ou da frente dos anéis. */
const aneis = (frente: boolean) => ANEL.map(([r, cor, l]) => `<path d="M${-r} 0A${r} ${r * 0.3} 0 0 ${frente ? 0 : 1} ${r} 0" fill="none" stroke="${cor}" stroke-width="${l}"/>`).join('');

/** `luz` é o ângulo, em graus na tela, da direção de onde vem o Sol. */
export function planeta(p: Pick<Planeta, 'id' | 'cor'>, x: number, y: number, r: number, luz = 180, giro = 0) {
  const s = SUPERFICIE[p.id] ?? '';
  const d = ((giro % 200) + 200) % 200;
  const disco = `<circle r="50" fill="${p.cor}"/>${s ? `<g clip-path="url(#ss-disco)"><g transform="translate(${d.toFixed(1)} 0)">${s}</g><g transform="translate(${(d - 200).toFixed(1)} 0)">${s}</g></g>` : ''}<circle r="50.500" fill="url(#ss-borda)"/><circle r="50.500" fill="url(#ss-noite)" transform="rotate(${(luz + 180).toFixed(1)})"/>`;
  const ar = p.id === 'terra' ? '<circle r="51.200" fill="none" stroke="#9fd3ff" stroke-width="2" opacity=".6"/>' : '';
  const comAnel = p.id === 'saturno' ? `<g transform="rotate(-14)">${aneis(false)}${disco}${aneis(true)}</g>` : `${ar}${disco}`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 50).toFixed(3)})">${comAnel}</g>`;
}

export function sol(x: number, y: number, r: number, t: number) {
  const raios = Array.from({ length: 14 }, (_, i) => {
    const a = (i * 360) / 14 + t * 4;
    const c = r * (1.5 + 0.18 * Math.sin(t * 2 + i * 1.9));
    return `<path d="M${-r * 0.16} 0L0 ${(-c).toFixed(1)}L${r * 0.16} 0z" fill="#ffb347" opacity=".16" transform="rotate(${a.toFixed(1)})"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y})"><circle r="${(r * (2.7 + 0.1 * Math.sin(t * 1.7))).toFixed(1)}" fill="url(#ss-coroa)"/>${raios}<circle r="${r}" fill="url(#ss-sol)"/></g>`;
}

/** Bola que brilha por conta própria, para as fases das estrelas. */
export function bolaDeLuz(x: number, y: number, r: number, cor: string, t: number) {
  const id = `ss-e${cor.slice(1)}`;
  return `<defs><radialGradient id="${id}h"><stop offset=".3" stop-color="${cor}" stop-opacity=".7"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient><radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${cor}"/><stop offset="1" stop-color="${cor}"/></radialGradient></defs>
    <circle cx="${x}" cy="${y}" r="${(r * 1.75 + 14 + Math.sin(t * 3) * r * 0.06).toFixed(1)}" fill="url(#${id}h)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
}

export interface Lua { nome: string; raio: number; dist: number; volta: number; cor: string }
/** Luas principais. Distâncias e tamanhos ajustados para caber; a ordem e quem gira mais rápido são reais. */
export const LUAS: Record<string, Lua[]> = {
  terra: [{ nome: 'Lua', raio: 24, dist: 255, volta: 12, cor: '#ced4da' }],
  marte: [{ nome: 'Fobos', raio: 7, dist: 205, volta: 4, cor: '#a68a72' }, { nome: 'Deimos', raio: 6, dist: 270, volta: 13, cor: '#bfa78f' }],
  jupiter: [{ nome: 'Io', raio: 11, dist: 195, volta: 4, cor: '#f2d04b' }, { nome: 'Europa', raio: 10, dist: 230, volta: 8, cor: '#e6d5bd' }, { nome: 'Ganimedes', raio: 15, dist: 275, volta: 16, cor: '#a89a88' }, { nome: 'Calisto', raio: 14, dist: 325, volta: 37, cor: '#7c6f63' }],
  saturno: [{ nome: 'Encélado', raio: 7, dist: 235, volta: 4, cor: '#f8f9fa' }, { nome: 'Reia', raio: 9, dist: 280, volta: 13, cor: '#ced4da' }, { nome: 'Titã', raio: 15, dist: 330, volta: 46, cor: '#e0a13a' }],
  urano: [{ nome: 'Titânia', raio: 11, dist: 240, volta: 14, cor: '#c5bdb4' }, { nome: 'Oberon', raio: 11, dist: 300, volta: 21, cor: '#a79b92' }],
  netuno: [{ nome: 'Tritão', raio: 14, dist: 260, volta: -14, cor: '#e8d8d4' }],
};
