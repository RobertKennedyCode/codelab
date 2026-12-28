import { cartao, fundo, num, tx } from '../mat8/ui';
import { anguloCentral, CM, cruzamentos, dist, distSemirreta, polar, vertices, type P } from './calculos';

const papel = () => {
  let s = fundo('#fdfbf5');
  for (let x = 140; x <= 860; x += CM) s += `<path d="M${x} -200V800" stroke="#e7e1d0" stroke-width="1"/>`;
  for (let y = 0; y <= 600; y += CM) s += `<path d="M-200 ${y}H1200" stroke="#e7e1d0" stroke-width="1"/>`;
  return s;
};
const ponto = (p: P, nome: string, cor = '#14182b') => `<circle cx="${p.x}" cy="${p.y}" r="7" fill="${cor}"/>` + tx(nome, p.x - 18, p.y - 14, 'halo');
const reta = (a: P, b: P, cor = '#14182b', larg = 4) => `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${cor}" stroke-width="${larg}" fill="none" stroke-linecap="round"/>`;
/** Lápis encostado no papel. */
const lapis = (p: P) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(28)"><path d="M0 0l-8-20h16z" fill="#ffe8cc" stroke="#14182b" stroke-width="2"/><path d="M0 0l-3-8h6z" fill="#14182b"/><path d="M-8-20h16v-62h-16z" fill="#ffd43b" stroke="#14182b" stroke-width="2"/><rect x="-8" y="-94" width="16" height="12" rx="4" fill="#ff8787" stroke="#14182b" stroke-width="2"/></g>`;
/** Compasso com a ponta seca em c e o grafite em p. */
function compasso(c: P, p: P) {
  const d = dist(c, p);
  const alto = Math.sqrt(Math.max(3600, 230 ** 2 - (d / 2) ** 2));
  const t = { x: (c.x + p.x) / 2, y: (c.y + p.y) / 2 - alto };
  return `<g fill="none" stroke-linecap="round"><path d="M${c.x} ${c.y}L${t.x} ${t.y}L${p.x} ${p.y}" stroke="#14182b" stroke-width="13"/><path d="M${c.x} ${c.y}L${t.x} ${t.y}L${p.x} ${p.y}" stroke="#adb5bd" stroke-width="8"/><path d="M${t.x} ${t.y}v-34" stroke="#14182b" stroke-width="13"/></g><circle cx="${t.x}" cy="${t.y}" r="15" fill="#5f3dc4" stroke="#14182b" stroke-width="3"/><circle cx="${p.x}" cy="${p.y}" r="6" fill="#7048e8"/>`;
}
/** O que ainda está na mão de quem desenha: fica por cima de tudo. */
let instrumento = '';
const comInstrumento = (s: string) => { const t = s + instrumento; instrumento = ''; return t; };
/** Reta riscada aos poucos (f de 0 a 1), com o lápis na ponta. */
function risca(a: P, b: P, f: number, cor?: string) {
  const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  if (f < 1) instrumento += lapis(p);
  return reta(a, p, cor);
}
/** Arco de compasso: trecho do círculo de centro c, entre os ângulos (anti-horário), traçado até a fração f. */
function arco(c: P, r: number, de: number, ate: number, cor = '#7048e8', f = 1) {
  if (f <= 0) return '';
  const fim = de + (ate - de) * f;
  const a = polar(c, r, de);
  const b = polar(c, r, fim);
  if (f < 1) instrumento += compasso(c, b);
  return `<path d="M${a.x} ${a.y}A${r} ${r} 0 ${fim - de > 180 ? 1 : 0} 0 ${b.x} ${b.y}" fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="10 5"/>`;
}
/** Andamento do passo k: 1 para os já feitos. Dois traços no mesmo passo saem um depois do outro. */
const andamento = (passo: number, f: number) => (k: number, parte?: 0 | 1) => {
  if (passo !== k) return 1;
  return parte === undefined ? f : Math.min(1, Math.max(0, f * 2 - parte));
};
const direcao = (de: P, para: P) => (Math.atan2(de.y - para.y, para.x - de.x) * 180) / Math.PI;
const segmento = (p: P, q: P, texto: string, cor: string) => reta(p, q, cor, 3) + tx(texto, (p.x + q.x) / 2, (p.y + q.y) / 2, 'p halo', cor);
const cm = (v: number) => `${num(v / CM, 1)} cm`;

export function cenaMediatriz(a: P, b: P, p: P, r: number, passo: number, mostrar: ReadonlySet<string>, f = 1) {
  const F = andamento(passo, f);
  let s = papel() + reta(a, b);
  const x = cruzamentos(a, b, r);
  const arcos = (c: P, outro: P, g: number) => {
    const meio = direcao(c, outro);
    return arco(c, r, meio - 80, meio + 80, undefined, g);
  };
  if (passo >= 1) s += arcos(a, b, F(1));
  if (passo >= 2) s += arcos(b, a, F(2));
  if (passo >= 2 && !x.length) s += tx('Os arcos não se cruzam: abra mais o compasso', 500, 40, '', '#a84300');
  if (x.length && passo >= 2 && F(2) === 1) s += x.map((q) => `<circle cx="${q.x}" cy="${q.y}" r="6" fill="#7048e8"/>`).join('');
  if (x.length && passo >= 3) {
    const [c, d] = x;
    const ux = (d.x - c.x) / dist(c, d);
    const uy = (d.y - c.y) / dist(c, d);
    s += (F(3) < 1 ? risca({ x: c.x - ux * 60, y: c.y - uy * 60 }, { x: d.x + ux * 60, y: d.y + uy * 60 }, F(3), '#e8590c') : reta({ x: c.x - ux * 600, y: c.y - uy * 600 }, { x: d.x + ux * 600, y: d.y + uy * 600 }, '#e8590c')) + tx('mediatriz', d.x + ux * 30 + 50, d.y + uy * 30, 'p halo', '#a84300');
  }
  if (mostrar.has('distancias')) s += segmento(p, a, `PA = ${cm(dist(p, a))}`, '#1c7ed6') + segmento(p, b, `PB = ${cm(dist(p, b))}`, '#2f9e44');
  return comInstrumento(s + ponto(a, 'A') + ponto(b, 'B') + ponto(p, 'P', '#e8590c'));
}

export const O = { x: 230, y: 470 };
export const RAIO_O = 200;

export function cenaBissetriz(graus: number, p: P, r: number, passo: number, mostrar: ReadonlySet<string>, f = 1) {
  const F = andamento(passo, f);
  let s = papel() + reta(O, polar(O, 600, 0)) + reta(O, polar(O, 560, graus));
  const m = polar(O, RAIO_O, 0);
  const n = polar(O, RAIO_O, graus);
  if (passo >= 1) s += arco(O, RAIO_O, -8, graus + 8, undefined, F(1)) + (F(1) > 0.1 ? ponto(m, 'M', '#7048e8') : '') + (F(1) > 0.92 ? ponto(n, 'N', '#7048e8') : '');
  const x = cruzamentos(m, n, r);
  const q = x.sort((a, b) => dist(b, O) - dist(a, O))[0];
  if (passo >= 2) {
    const lado = (c: P, g: number) => {
      const d = direcao(c, q ?? polar(O, RAIO_O * 1.6, graus / 2));
      return arco(c, r, d - 25, d + 25, undefined, g);
    };
    s += lado(m, F(2, 0)) + lado(n, F(2, 1));
    if (!q) s += tx('Os arcos não se cruzam: abra mais o compasso', 500, 40, '', '#a84300');
  }
  if (q && passo >= 3) s += risca(O, polar(O, 640, graus / 2), F(3), '#e8590c') + tx('bissetriz', polar(O, 470, graus / 2).x, polar(O, 470, graus / 2).y - 12, 'p halo', '#a84300');
  if (mostrar.has('distancias')) {
    for (const [g, cor, nome] of [[0, '#1c7ed6', 'até a base'], [graus, '#2f9e44', 'até o outro lado']] as const) {
      const u = polar({ x: 0, y: 0 }, 1, g);
      const t = Math.max(0, (p.x - O.x) * u.x + (p.y - O.y) * u.y);
      s += segmento(p, { x: O.x + t * u.x, y: O.y + t * u.y }, `${nome}: ${cm(distSemirreta(p, O, g))}`, cor);
    }
  }
  if (mostrar.has('medida')) s += tx(passo >= 3 && q ? `${num(graus)}° = ${num(graus / 2, 1)}° + ${num(graus / 2, 1)}°` : `ângulo de ${num(graus)}°`, 500, 560, 'g', '#5f3dc4');
  return comInstrumento(s + ponto(O, 'O') + ponto(p, 'P', '#e8590c'));
}

export const ANGULOS: Record<string, { graus: number; passos: string[] }> = {
  '60': { graus: 60, passos: ['Trace a semirreta com origem O.', 'Com o compasso em O, trace um arco que corta a semirreta em M.', 'Com a mesma abertura e centro em M, corte o arco: ponto N.', 'Trace a semirreta ON. O triângulo OMN é equilátero.'] },
  '30': { graus: 30, passos: ['Trace a semirreta com origem O.', 'Com o compasso em O, trace um arco que corta a semirreta em M.', 'Sem mudar a abertura, centro em M: ponto N. MON mede 60°.', 'Bissetriz (arcos em M e N): 30° cada.'] },
  '90': { graus: 90, passos: ['Trace uma reta e marque O.', 'Com centro em O, marque M e N à mesma distância.', 'Abra mais o compasso e trace arcos em M e em N.', 'Ligue O ao cruzamento: é a mediatriz de MN, a 90°.'] },
  '45': { graus: 45, passos: ['Trace uma reta e marque O.', 'Com centro em O, marque M e N à mesma distância.', 'Abra mais o compasso e trace arcos em M e em N.', 'Perpendicular (90°) e sua bissetriz: 45°.'] },
};

export function cenaAngulos(qual: string, passo: number, mostrar: ReadonlySet<string>, f = 1) {
  const F = andamento(passo, f);
  const o = { x: 450, y: 440 };
  const R = 170;
  const perp = qual === '90' || qual === '45';
  let s = papel() + reta(perp ? polar(o, 290, 180) : o, polar(o, 330, 0));
  const m = polar(o, R, 0);
  if (!perp) {
    const n = polar(o, R, 60);
    if (passo >= 1) s += arco(o, R, -8, 90, undefined, F(1)) + ponto(m, 'M', '#7048e8');
    if (passo >= 2) s += arco(m, R, 100, 140, undefined, F(2)) + (F(2) > 0.5 ? ponto(n, 'N', '#7048e8') : '');
    if (passo >= 3) s += (qual === '60' ? risca : (a: P, b: P, _: number, cor?: string) => reta(a, b, cor))(o, polar(o, 320, 60), F(3), qual === '60' ? '#e8590c' : '#14182b');
    if (qual === '30' && passo >= 3) {
      const q = polar(o, R * Math.sqrt(3), 30);
      s += arco(m, R, direcao(m, q) - 20, direcao(m, q) + 20, undefined, F(3, 0)) + arco(n, R, direcao(n, q) - 20, direcao(n, q) + 20, undefined, F(3, 1)) + (F(3) === 1 ? reta(o, polar(o, 340, 30), '#e8590c') : '');
    }
  } else {
    const n = polar(o, R, 180);
    if (passo >= 1) s += arco(o, R, -10, 30, undefined, F(1, 0)) + arco(o, R, 150, 190, undefined, F(1, 1)) + ponto(m, 'M', '#7048e8') + ponto(n, 'N', '#7048e8');
    const q = cruzamentos(m, n, 250).sort((a, b) => a.y - b.y)[0];
    if (passo >= 2) s += arco(m, 250, direcao(m, q) - 15, direcao(m, q) + 15, undefined, F(2, 0)) + arco(n, 250, direcao(n, q) - 15, direcao(n, q) + 15, undefined, F(2, 1));
    if (passo >= 3) s += (qual === '90' ? risca : (a: P, b: P, _: number, cor?: string) => reta(a, b, cor))(o, polar(o, 320, 90), F(3), qual === '90' ? '#e8590c' : '#14182b');
    if (qual === '45' && passo >= 3) s += risca(o, polar(o, 320, 45), F(3), '#e8590c') + arco(o, R, -5, 100);
  }
  if (passo >= 3 && F(3) === 1 && mostrar.has('medida')) s += tx(`${ANGULOS[qual].graus}°`, polar(o, 85, ANGULOS[qual].graus / 2).x + 10, polar(o, 85, ANGULOS[qual].graus / 2).y, 'g halo', '#a84300');
  s += ponto(o, 'O') + cartao(160, 16, 680, 64, '#5f3dc4') + tx(`Passo ${passo + 1}: ${ANGULOS[qual].passos[passo]}`, 500, 54, 'pp');
  return comInstrumento(s);
}

export const HEX = { x: 340, y: 310 };

export function cenaPoligono(n: number, raio: number, passo: number, mostrar: ReadonlySet<string>, f = 1) {
  const r = raio * CM;
  const v = vertices(HEX, r, n);
  let s = papel() + `<circle cx="${HEX.x}" cy="${HEX.y}" r="${r}" fill="none" stroke="#7048e8" stroke-width="3" stroke-dasharray="10 5"/>`;
  const marcados = Math.min(passo, n);
  for (let i = 0; i < marcados; i++) s += ponto(v[i], String.fromCharCode(65 + i), '#7048e8');
  // O raio vira o lado: o compasso anda de vértice em vértice.
  if (passo >= 1 && passo <= n && f < 1) {
    const giro = anguloCentral(n);
    s += reta(HEX, polar(HEX, r, giro * (marcados - 2 + f)), '#e8590c', 3);
    if (passo > 1) s += arco(HEX, r, giro * (marcados - 2), giro * (marcados - 2 + f), '#e8590c');
  }
  if (passo > n && f < 1) {
    const total = f * n;
    for (let i = 0; i < total; i++) s += i + 1 <= total ? reta(v[i], v[(i + 1) % n], '#e8590c', 5) : risca(v[i], v[(i + 1) % n], total - i, '#e8590c');
  } else if (passo > n) s += `<path d="M${v.map((p) => `${p.x} ${p.y}`).join('L')}Z" fill="#ffd8a8" fill-opacity=".55" stroke="#e8590c" stroke-width="5"/>`;
  if (mostrar.has('central')) {
    s += reta(HEX, v[0], '#2f9e44', 3) + reta(HEX, v[1], '#2f9e44', 3) + arco(HEX, 40, 0, anguloCentral(n), '#2f9e44');
    s += tx(`${num(anguloCentral(n), 1)}°`, polar(HEX, 68, anguloCentral(n) / 2).x, polar(HEX, 68, anguloCentral(n) / 2).y, 'p halo', '#146c2e');
  }
  if (mostrar.has('lado')) s += tx(`raio ${num(raio)} cm; lado ${num(dist(v[0], v[1]) / CM, 2)} cm`, HEX.x, 580, '', '#1864ab');
  s += `<circle cx="${HEX.x}" cy="${HEX.y}" r="5" fill="#14182b"/>`;
  // Fluxograma do algoritmo de construção.
  const atual = passo === 0 ? 0 : passo <= 1 ? 1 : passo < n ? 2 : passo === n ? 3 : 4;
  const blocos = [
    'Marcar O e traçar o círculo',
    `Marcar A no círculo`,
    `Girar ${num(anguloCentral(n), 1)}° e marcar o próximo`,
    `Já há ${n} pontos?`,
    'Ligar os pontos em ordem',
  ];
  if (mostrar.has('fluxograma')) {
    blocos.forEach((t, i) => {
      const y = 70 + i * 100;
      const cor = i === atual ? '#ffd43b' : '#fff';
      s += (i === 3 ? `<path d="M730 ${y - 38}L870 ${y}L730 ${y + 38}L590 ${y}z"` : `<rect x="590" y="${y - 30}" width="280" height="60" rx="${i === 0 ? 30 : 6}"`) + ` fill="${cor}" stroke="#364fc7" stroke-width="3"/>` + tx(t, 730, y + 6, 'pp');
      if (i < 4) s += reta({ x: 730, y: y + (i === 3 ? 38 : 30) }, { x: 730, y: y + (i === 2 ? 62 : 70) }, '#14182b', 3);
    });
    s += '<path d="M590 370H578V270H588" fill="none" stroke="#14182b" stroke-width="3"/><path d="M590 270l-10-6v12z" fill="#14182b"/>' + tx('não', 566, 325, 'pp') + tx('sim', 750, 425, 'pp');
  }
  return comInstrumento(s);
}

/* ---------- Problema: poço à mesma distância de três casas ---------- */
export const CASAS = [{ x: 260, y: 180 }, { x: 680, y: 220 }, { x: 420, y: 500 }];
export function cenaPoco(p: P, mostrar: ReadonlySet<string>) {
  const arvore = (x: number, y: number) => `<rect x="${x - 5}" y="${y}" width="10" height="24" fill="#7a4a21"/><circle cx="${x}" cy="${y - 14}" r="24" fill="#2f9e44"/><circle cx="${x - 8}" cy="${y - 20}" r="8" fill="#69db7c" opacity=".7"/>`;
  let s = fundo('#d8f5a2') + '<path d="M-200 120Q200 60 480 130T1200 90" fill="none" stroke="#e6cf9c" stroke-width="34"/>' + arvore(190, 300) + arvore(790, 420) + arvore(810, 260) + arvore(560, 60) + arvore(170, 60);
  CASAS.forEach((c, i) => {
    if (mostrar.has('distancias')) s += segmento(p, c, cm(dist(p, c)), '#1864ab');
    s += `<path d="M${c.x - 28} ${c.y + 22}v-34l28-24 28 24v34z" fill="#fff" stroke="#14182b" stroke-width="3"/><path d="M${c.x - 34} ${c.y - 10}l34-30 34 30" fill="none" stroke="#c92a2a" stroke-width="8"/>` + tx(`Casa ${'ABC'[i]}`, c.x, c.y + 50, 'p halo');
  });
  s += `<circle cx="${p.x}" cy="${p.y}" r="22" fill="#74c0fc" stroke="#495057" stroke-width="7"/>` + tx('poço', p.x, p.y - 30, 'p halo');
  return s;
}
