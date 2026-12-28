/** Peças de desenho comuns às simulações de Matemática do 6º ano (SVG em texto). */
import './mat6.css';

/** Texto do desenho. Tamanhos pela classe: `p` pequeno, `g` grande, `gg` enorme; `halo` contorna de branco. */
export const tx = (t: string | number, x: number, y: number, classe = '', cor = '#14182b', ancora = 'middle') =>
  `<text x="${x}" y="${y}" class="${classe}" fill="${cor}" text-anchor="${ancora}">${t}</text>`;

/** Fração empilhada, centrada em (x, y). */
export const fracaoSvg = (n: number, d: number, x: number, y: number, classe = 'g', cor = '#14182b') => {
  const meia = Math.max(String(n).length, String(d).length) * 11 + 5;
  return `${tx(n, x, y - 9, classe, cor)}<path d="M${x - meia} ${y}h${2 * meia}" stroke="${cor}" stroke-width="4"/>${tx(d, x, y + 30, classe, cor)}`;
};

const nuvem = (x: number, y: number, s: number) =>
  `<g class="nuvem"><path transform="translate(${x} ${y}) scale(${s})" d="M0 30q-6-22 20-22 8-26 40-18 26-14 40 12 30-4 28 28z" fill="#fff" opacity=".9"/></g>`;

/** Céu com sol, nuvens e morros; o chão começa em `horizonte`. Cobre bem além de 1000 × 600. */
export const paisagem = (horizonte: number) => `<defs><linearGradient id="m6-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63b3ed"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs>
  <rect x="-2000" y="-2000" width="5000" height="${horizonte + 2000}" fill="url(#m6-ceu)"/>
  <circle cx="905" cy="62" r="34" fill="#ffd43b"/><circle cx="905" cy="62" r="50" fill="#ffd43b" opacity=".3"/>
  ${nuvem(40, 40, 1)}${nuvem(330, 14, 0.7)}${nuvem(690, 34, 0.9)}
  <path d="M-2000 ${horizonte}V${horizonte - 30}H-60Q90 ${horizonte - 110} 260 ${horizonte - 28}Q420 ${horizonte - 90} 600 ${horizonte - 26}Q800 ${horizonte - 105} 1060 ${horizonte - 30}H3000V${horizonte}z" fill="#8ccf7e"/>
  <rect x="-2000" y="${horizonte}" width="5000" height="3000" fill="#5cab5a"/>`;

/** Grupo de fundo que não é redesenhado: dentro dele as nuvens andam e as flores balançam (mat6.css). */
export function cenarioVivo(horizonte: number) {
  const flores = Array.from({ length: 26 }, (_, i) => { const x = (i * 173) % 1240 - 120; const y = horizonte + 28 + ((i * 97) % (560 - horizonte)); const cor = ['#ff8787', '#ffd43b', '#f8f0fc', '#ffa94d'][i % 4]; return `<g transform="translate(${x} ${y})"><g class="flor" style="animation-delay:${-(i % 7) * 0.4}s"><path d="M0 0v-15" stroke="#2b7a33" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(5 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(-18 + 5 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="3.600" fill="${cor}"/>`).join('')}<circle cy="-18" r="3" fill="#f59f00"/></g></g>`; }).join('');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'vivo');
  g.innerHTML = paisagem(horizonte) + flores;
  return g;
}

/** Põe o conteúdo SVG (texto) num grupo, sem reescrever se nada mudou. */
export function pintar(g: SVGElement, html: string) {
  if (g.dataset.html === html) return;
  g.dataset.html = html;
  g.innerHTML = html;
}
