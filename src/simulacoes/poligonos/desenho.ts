/** Geoplano: malha, polígono com marcas, e régua com esquadro. */
import { trecho } from '../../base/animar';
import { tx } from '../mat6/svg';
import { angulos, descrever, distancia, lados, nomePorLados, paralelos, pe, reto, classesDoQuadrilatero, type Ponto } from './calculos';

export const PASSO = 40; // um quadradinho no desenho
export const AREA = { x0: 180, x1: 820, y0: 80, y1: 520 };
const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

const fundo = () => {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3d0ff"/><path d="M-2000 560H3000V3000H-2000z" fill="#c8a2f0"/><g opacity=".55"><path d="M20 120l60 100H-40z" fill="#ffd43b"/><rect x="-10" y="300" width="84" height="84" rx="4" fill="#74c0fc" transform="rotate(14 30 340)"/><path d="M930 90l48 35-18 56h-60l-18-56z" fill="#8ce99a"/><path d="M905 290h70l35 60-35 60h-70l-35-60z" fill="#ffa8a8"/><path d="M-20 450h70l28 60h-126z" fill="#ff922b"/><path d="M930 460l50 40-50 40-50-40z" fill="#4dabf7"/></g><rect x="156" y="64" width="700" height="488" rx="20" fill="#14182b" opacity=".18"/><rect x="150" y="56" width="700" height="488" rx="20" fill="#fffdf5" stroke="#7a4f22" stroke-width="12"/>`;
  for (let x = AREA.x0; x <= AREA.x1; x += PASSO)
    for (let y = AREA.y0; y <= AREA.y1; y += PASSO) s += `<circle cx="${x}" cy="${y}" r="3.5" fill="#9aa0b8"/>`;
  return s + `<g transform="translate(160 552)"><rect width="${PASSO}" height="14" fill="#14182b"/>${tx('1 cm', PASSO + 34, 15, 'p')}</g>`;
};
const centroDe = (v: Ponto[]) => ({ x: v.reduce((s, p) => s + p.x, 0) / v.length, y: v.reduce((s, p) => s + p.y, 0) / v.length });

export function cenaPoligono(v: Ponto[], mostrar: ReadonlySet<string>, aviso = '') {
  const c = centroDe(v);
  let s = fundo() + `<path d="M${v.map((p) => `${p.x} ${p.y}`).join('L')}Z" fill="#9775fa" fill-opacity=".4" stroke="#5f3dc4" stroke-width="6" stroke-linejoin="round"/>`;
  if (mostrar.has('paralelos')) {
    const cores = ['#e8590c', '#0b7285', '#c2255c', '#2b8a3e'];
    paralelos(v).forEach((grupo, g) =>
      grupo.forEach((i) => {
        const [a, b] = [v[i], v[(i + 1) % v.length]];
        const graus = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        // Mesma quantidade de setas = lados paralelos (a cor não é a única pista).
        const setas = Array.from({ length: g + 1 }, (_, k) => `<path d="M${k * 14 - g * 7 - 8}-11L${k * 14 - g * 7 + 4} 0L${k * 14 - g * 7 - 8} 11" fill="none" stroke="${cores[g % 4]}" stroke-width="6"/>`).join('');
        s += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${cores[g % 4]}" stroke-width="7"/><g transform="translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${((graus % 180) + 180) % 180})">${setas}</g>`;
      }),
    );
  }
  const g = angulos(v);
  v.forEach((p, i) => {
    const a = v[(i + v.length - 1) % v.length];
    const b = v[(i + 1) % v.length];
    const u = (q: Ponto) => ({ x: (q.x - p.x) / distancia(p, q), y: (q.y - p.y) / distancia(p, q) });
    const [ua, ub] = [u(a), u(b)];
    if (mostrar.has('retos') && reto(g[i]))
      s += `<path d="M${p.x + ua.x * 24} ${p.y + ua.y * 24}l${ub.x * 24} ${ub.y * 24}l${-ua.x * 24} ${-ua.y * 24}" fill="none" stroke="#c92a2a" stroke-width="4"/>`;
    if (mostrar.has('angulos')) {
      // Para dentro do polígono, na bissetriz.
      let d = { x: ua.x + ub.x, y: ua.y + ub.y };
      const m = Math.hypot(d.x, d.y) || 1;
      const sinal = g[i] > 180 ? -1 : 1;
      d = { x: (d.x / m) * sinal, y: (d.y / m) * sinal };
      s += tx(`${Math.round(g[i])}°`, p.x + d.x * 52, p.y + d.y * 52 + 6, 'p halo', '#a61e4d');
    }
  });
  if (mostrar.has('medidas'))
    lados(v).forEach((l, i) => {
      const [a, b] = [v[i], v[(i + 1) % v.length]];
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const d = distancia(m, c) || 1;
      s += tx(`${numero(l / PASSO)} cm`, m.x + ((m.x - c.x) / d) * 30, m.y + ((m.y - c.y) / d) * 26 + 6, 'p halo', '#1864ab');
    });
  if (mostrar.has('nome')) {
    const classes = v.length === 4 ? classesDoQuadrilatero(v) : [];
    s += `<rect x="190" y="8" width="620" height="44" rx="12" fill="#fff"/>${tx(descrever(v), 500, 38)}`;
    if (classes.length > 2) s += `<rect x="300" y="546" width="540" height="40" rx="12" fill="#fff"/>${tx(`Também é: ${classes.slice(1, -1).join(', ')}`, 570, 573, 'p')}`;
  } else if (mostrar.has('contagem')) s += `<rect x="260" y="8" width="480" height="44" rx="12" fill="#fff"/>${tx(`${v.length} lados, ${v.length} vértices: ${nomePorLados(v.length)}`, 500, 38, 'p')}`;
  if (aviso) s += `<rect x="190" y="480" width="620" height="44" rx="12" fill="#fff3bf" stroke="#a84300" stroke-width="3"/>${tx(aviso, 500, 510, 'p', '#a84300')}`;
  return s;
}

/** Reta `ab` e um ponto `p`: o esquadro desliza na régua até `p`. `t` de 0 a 1. */
export function cenaRetas(a: Ponto, b: Ponto, p: Ponto, modo: 'paralela' | 'perpendicular', t: number, mostrar: ReadonlySet<string>) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const u = { x: Math.cos(ang), y: Math.sin(ang) };
  const reta = (q: Ponto, d: Ponto, cor: string, extra = '') => `<path d="M${q.x - d.x * 900} ${q.y - d.y * 900}L${q.x + d.x * 900} ${q.y + d.y * 900}" stroke="${cor}" stroke-width="6" ${extra}/>`;
  const h = pe(p, a, b);
  const graus = (ang * 180) / Math.PI;
  // Primeiro o esquadro desliza; depois o lápis risca a reta.
  const desliza = trecho(t, 0, 0.6);
  const risco = trecho(t, 0.65, 1);
  const lapis = (dir: Ponto) => { const w = { x: p.x + dir.x * 700 * (2 * risco - 1), y: p.y + dir.y * 700 * (2 * risco - 1) }; return risco <= 0 ? '' : `<path d="M${p.x - dir.x * 700} ${p.y - dir.y * 700}L${w.x} ${w.y}" stroke="#e8590c" stroke-width="6"/>${risco < 1 ? `<g transform="translate(${w.x} ${w.y}) rotate(28)"><path d="M0 0l-9-24h18z" fill="#f4cf8f" stroke="#8a6500" stroke-width="2"/><path d="M0 0l-3-8h6z"/><rect x="-9" y="-110" width="18" height="86" fill="#ffd43b" stroke="#8a6500" stroke-width="2"/></g>` : ''}`; };
  let s = fundo() + `<clipPath id="pol-quadro"><rect x="156" y="62" width="688" height="476"/></clipPath><g clip-path="url(#pol-quadro)">${reta(a, u, '#5f3dc4')}`;
  const d = distancia(p, h);
  const lado = Math.sign((p.x - h.x) * -u.y + (p.y - h.y) * u.x) || 1;
  if (t > 0) {
    if (modo === 'paralela') {
      // O esquadro sobe pela régua posta na perpendicular e risca a paralela.
      const k = d * lado * desliza;
      const q = { x: h.x - u.y * k, y: h.y + u.x * k };
      s += `<g transform="translate(${h.x} ${h.y}) rotate(${graus + 90})"><rect x="-200" y="0" width="400" height="34" fill="#ffd8a8" stroke="#a84300" stroke-width="3" opacity=".9"/></g>`;
      s += `<g transform="translate(${q.x} ${q.y}) rotate(${graus})"><path d="M0 0H150L0 ${110 * lado}Z" fill="#66d9e8" fill-opacity=".6" stroke="#0b7285" stroke-width="4"/></g>`;
      s += lapis(u);
    } else {
      // O esquadro desliza sobre a reta até o canto reto ficar na direção do ponto.
      const q = { x: a.x + (h.x - a.x) * desliza, y: a.y + (h.y - a.y) * desliza };
      s += `<g transform="translate(${q.x} ${q.y}) rotate(${graus})"><path d="M0 0H150L0 ${170 * lado}Z" fill="#66d9e8" fill-opacity=".6" stroke="#0b7285" stroke-width="4"/></g>`;
      s += lapis({ x: -u.y, y: u.x });
      if (t === 1) s += `<path d="M${h.x + u.x * 24} ${h.y + u.y * 24}l${-u.y * lado * 24} ${u.x * lado * 24}l${-u.x * 24} ${-u.y * 24}" fill="none" stroke="#c92a2a" stroke-width="4"/>`;
    }
  }
  s += '</g>';
  if (mostrar.has('distancia')) s += `<path d="M${p.x} ${p.y}L${h.x} ${h.y}" stroke="#14182b" stroke-width="3" stroke-dasharray="8 6"/>${tx(`${numero(d / PASSO)} cm`, (p.x + h.x) / 2 + 36, (p.y + h.y) / 2, 'p halo')}`;
  s += tx('r', a.x + u.x * 40 + u.y * 26, a.y + u.y * 40 - u.x * 26, 'g halo', '#5f3dc4');
  if (t === 1) s += `<rect x="190" y="8" width="620" height="44" rx="12" fill="#fff"/>${tx(modo === 'paralela' ? 'Reta laranja paralela a r: nunca se cruzam' : 'Reta laranja perpendicular a r: ângulo de 90°', 500, 37, 'p')}`;
  return s;
}
