/** Peças de cenário usadas pelas simulações de laboratório, em SVG (texto). */

/** Texto liso, com tamanho igual em qualquer tela. */
export const letra = (t: string, x: number, y: number, tam: number, cor = '#14182b', ancora = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancora}" fill="${cor}" style="font-size:${tam}px">${t}</text>`;

export const parede = () =>
  `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><path d="${Array.from({ length: 41 }, (_, i) => `M${-1000 + i * 75} -1000V2000`).join('')}${Array.from({ length: 30 }, (_, i) => `M-2000 ${-995 + i * 75}H3000`).join('')}" stroke="#d2dff0" stroke-width="2"/>`;
export const bancadaDeMadeira = (y = 532) => `<rect x="-2000" y="${y}" width="5000" height="2000" fill="#b77f48"/><rect x="-2000" y="${y}" width="5000" height="12" fill="#d9a066"/>`;
export const frasco = (x: number, base: number, cor: string, nivel = 34) =>
  `<path d="M${x - 11 - nivel * 0.5} ${base - nivel}h${22 + nivel}l${(52 - nivel) * 0.32} ${nivel - 6}q4 6-5 6H${x - 32}q-9 0-5-6z" fill="${cor}"/><path d="M${x - 10} ${base - 84}v30L${x - 38} ${base - 8}q-4 8 6 8h64q10 0 6-8L${x + 10} ${base - 54}v-30" fill="#fff" fill-opacity=".35" stroke="#5c7c99" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 15} ${base - 85}h30" stroke="#5c7c99" stroke-width="5" stroke-linecap="round"/>`;
export const tubos = (x: number, base: number) =>
  ['#e8590c', '#2f9e44', '#1c7ed6'].map((cor, i) => `<rect x="${x + i * 26}" y="${base - 50}" width="14" height="44" rx="7" fill="${cor}"/><rect x="${x + i * 26}" y="${base - 82}" width="14" height="76" rx="7" fill="#fff" fill-opacity=".35" stroke="#5c7c99" stroke-width="2.5"/>`).join('')
  + `<path d="M${x - 14} ${base - 58}h94M${x - 14} ${base - 4}h94M${x - 10} ${base - 58}v54M${x + 76} ${base - 58}v54" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>`;
export const livros = (x: number, base: number) =>
  [['#a51111', 104], ['#2b3fb8', 92], ['#2b8a3e', 112]].map(([cor, l], i) => `<rect x="${x - Number(l) / 2}" y="${base - 22 * (i + 1)}" width="${l}" height="22" rx="3" fill="${cor}" stroke="#14182b" stroke-width="2"/><path d="M${x - Number(l) / 2 + 12} ${base - 22 * i - 11}h${Number(l) * 0.4}" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('');
export const placa = (x: number, y: number, l: number, h: number) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="8" fill="#fff" stroke="#495057" stroke-width="3"/>`;

/** Seta com nome na ponta. `lado` empurra o nome para fora da linha. */
export function seta(x: number, y: number, dx: number, dy: number, cor: string, nome = '', larg = 6) {
  if (Math.hypot(dx, dy) < 5) return '';
  const a = Math.atan2(dy, dx);
  const [fx, fy] = [x + dx, y + dy];
  const p = 9 + larg;
  const vertical = Math.abs(dx) < Math.abs(dy) * 0.6;
  const rotulo = nome && `<text x="${fx + (vertical ? 12 : dx < 0 ? -10 : 10)}" y="${fy + (vertical ? (dy < 0 ? 4 : 10) : 7)}" text-anchor="${!vertical && dx < 0 ? 'end' : 'start'}" fill="${cor}" stroke="#fff" stroke-width="6" paint-order="stroke" stroke-linejoin="round" style="font-size:20px">${nome}</text>`;
  return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-p * Math.cos(a - 0.45)} ${-p * Math.sin(a - 0.45)}M${fx} ${fy}l${-p * Math.cos(a + 0.45)} ${-p * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" fill="none"/>${rotulo}`;
}
