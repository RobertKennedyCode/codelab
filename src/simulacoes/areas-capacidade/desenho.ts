import { cartao, fundo, num, tx } from '../mat8/ui';
import { area, circunferencia, litros, metrosCubicos, nivel, type Figura, type Medidas } from './calculos';

export const T = { x: 190, y: 480, u: 40 };

const linha = (d: string, cor = '#14182b') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="8 5"/>`;

export function cenaFigura(f: Figura, m: Medidas, mostrar: ReadonlySet<string>, f1 = 1) {
  /** Cópia da peça girando 180° em torno do meio de um lado (coordenadas da malha). */
  const copia = (pts: Array<[number, number]>, [ax, ay]: [number, number], [bx, by]: [number, number]) => `<polygon points="${pts.map(([a, b]) => p(a, b)).join(' ')}" transform="rotate(${(180 * f1).toFixed(1)} ${x + ((ax + bx) / 2) * u} ${y - ((ay + by) / 2) * u})" fill="#ff922b" fill-opacity=".55" stroke="#a84300" stroke-width="3" stroke-dasharray="8 5"/>`;
  const { x, y, u } = T;
  const b = m.base * u;
  const h = m.altura * u;
  const p = (px: number, py: number) => `${x + px * u},${y - py * u}`;
  let s = fundo('#ebfbee');
  for (let i = 0; i <= 12; i++) s += `<path d="M${x + i * u} ${y - 10 * u}V${y}" stroke="#b2f2bb" stroke-width="2"/>`;
  for (let j = 0; j <= 10; j++) s += `<path d="M${x} ${y - j * u}H${x + 12 * u}" stroke="#b2f2bb" stroke-width="2"/>`;
  const forma = 'fill="#ffd43b" fill-opacity=".8" stroke="#a87900" stroke-width="4"';
  const decompor = mostrar.has('decompor');
  let formula = '';
  if (f === 'retangulo') {
    s += `<polygon points="${p(0, 0)} ${p(m.base, 0)} ${p(m.base, m.altura)} ${p(0, m.altura)}" ${forma}/>`;
    if (decompor) {
      // Um quadradinho de 1 m² por vez, fileira por fileira.
      const total = m.base * m.altura;
      const cheios = Math.round(total * f1);
      for (let i = 0; i < cheios; i++) s += `<rect x="${x + (i % m.base) * u + 2}" y="${y - (Math.floor(i / m.base) + 1) * u + 2}" width="${u - 4}" height="${u - 4}" rx="4" fill="${Math.floor(i / m.base) % 2 ? '#ffa94d' : '#ff922b'}" stroke="#a84300"/>`;
    }
    formula = `base × altura = ${m.base} × ${m.altura}`;
  } else if (f === 'paralelogramo') {
    if (!decompor) s += `<polygon points="${p(0, 0)} ${p(m.base, 0)} ${p(m.base + 2, m.altura)} ${p(2, m.altura)}" ${forma}/>`;
    // O triângulo da esquerda escorrega para a direita e fecha um retângulo.
    else s += `<polygon points="${p(2, 0)} ${p(m.base, 0)} ${p(m.base + 2, m.altura)} ${p(2, m.altura)}" ${forma}/><polygon points="${p(0, 0)} ${p(2, 0)} ${p(2, m.altura)}" fill="none" stroke="#a84300" stroke-width="3" stroke-dasharray="6 4"/><polygon points="${p(0, 0)} ${p(2, 0)} ${p(2, m.altura)}" transform="translate(${(b * f1).toFixed(1)} 0)" fill="#ff922b" stroke="#a84300" stroke-width="3"/>`;
    formula = `base × altura = ${m.base} × ${m.altura}`;
  } else if (f === 'triangulo') {
    s += `<polygon points="${p(0, 0)} ${p(m.base, 0)} ${p(2, m.altura)}" ${forma}/>`;
    if (decompor) s += copia([[0, 0], [m.base, 0], [2, m.altura]], [m.base, 0], [2, m.altura]) + linha(`M${x + 2 * u} ${y}v${-h}`, '#c92a2a');
    formula = `base × altura ÷ 2 = ${m.base} × ${m.altura} ÷ 2`;
  } else if (f === 'trapezio') {
    s += `<polygon points="${p(0, 0)} ${p(m.base, 0)} ${p(m.menor + 1, m.altura)} ${p(1, m.altura)}" ${forma}/>`;
    // Dois triângulos de mesma altura: um de base B, outro de base b.
    if (decompor) s += `<polygon points="${p(0, 0)} ${p(m.menor + 1, m.altura)} ${p(1, m.altura)}" transform="translate(0 ${(-46 * Math.sin(Math.PI * f1)).toFixed(1)})" fill="#ff922b" stroke="#a84300" stroke-width="3"/>`;
    s += tx(`${m.menor} m`, x + (1 + m.menor / 2) * u, y - h - 10, 'p halo');
    formula = `(B + b) × h ÷ 2 = (${m.base} + ${m.menor}) × ${m.altura} ÷ 2`;
  } else if (f === 'losango') {
    s += `<polygon points="${p(m.base / 2, 0)} ${p(m.base, m.altura / 2)} ${p(m.base / 2, m.altura)} ${p(0, m.altura / 2)}" ${forma}/>`;
    if (decompor) s += `<rect x="${x}" y="${y - h}" width="${b}" height="${h}" fill="none" stroke="#a84300" stroke-width="3" stroke-dasharray="8 5"/>` + linha(`M${x} ${y - h / 2}h${b}M${x + b / 2} ${y}v${-h}`, '#c92a2a') + ([[1, 1], [1, 0], [0, 1], [0, 0]] as const).map(([i, j]) => copia([[m.base / 2, m.altura / 2], [i * m.base, m.altura / 2], [m.base / 2, j * m.altura]], [i * m.base, m.altura / 2], [m.base / 2, j * m.altura])).join('');
    formula = `D × d ÷ 2 = ${m.base} × ${m.altura} ÷ 2`;
  } else {
    const r = m.base * u;
    const cx = x + 6 * u;
    const cy = y - 5 * u;
    if (decompor) {
      // Fatias do círculo alternadas: rearrumadas, formam quase um paralelogramo de base πr e altura r.
      const meia = Math.PI / 16;
      const [fx, fy] = [r * Math.cos(meia), r * Math.sin(meia)];
      const chao = 515;
      const largura = 2 * fy;
      const esquerda = 480 - 4 * largura;
      for (let i = 0; i < 16; i++) {
        const cima = i % 2 === 0;
        const angulo = (i + 0.5) * 22.5;
        // Fatias pares apontam a ponta para baixo; as ímpares, para cima.
        const alvo = cima ? 270 : 90;
        const giro = angulo + (((alvo - angulo + 540) % 360) - 180) * f1;
        const px = cx + (esquerda + (Math.floor(i / 2) + (cima ? 0.5 : 1)) * largura - cx) * f1;
        const py = cy + ((cima ? chao : chao - fx) - cy) * f1;
        s += `<path d="M0 0L${fx} ${-fy}A${r} ${r} 0 0 1 ${fx} ${fy}z" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${giro.toFixed(1)})" fill="${cima ? '#ff922b' : '#ffd43b'}" stroke="#a84300"/>`;
      }
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#a87900" stroke-width="2" stroke-dasharray="5 6"/>`;
      if (f1 === 1) s += tx('quase um paralelogramo: base π × r, altura r', 480, chao - r - 14 < 130 ? 130 : chao - r - 14, 'p halo', '#a84300');
    } else s += `<circle cx="${cx}" cy="${cy}" r="${r}" ${forma}/>`;
    if (!decompor) s += `<path d="M${cx} ${cy}h${r}" stroke="#14182b" stroke-width="4"/>` + tx(`r = ${m.base} m`, cx + r / 2, cy - 10, 'p halo');
    if (mostrar.has('contorno')) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1864ab" stroke-width="8"/>`;
    formula = `π × r² ≈ 3,14 × ${m.base}²`;
  }
  if (f !== 'circulo') {
    s += tx(`${m.base} m`, x + b / 2, y + 28, 'halo') + tx(`${m.altura} m`, x - 26, y - h / 2, 'p halo') + `<path d="M${x - 8} ${y}v${-h}" stroke="#c92a2a" stroke-width="4"/>`;
  }
  s += cartao(720, 90, 150, 110) + tx('Área', 795, 122, 'p') + tx(mostrar.has('area') ? `${num(area(f, m), 1)} m²` : '?', 795, 172, 'g');
  if (f === 'circulo' && mostrar.has('contorno')) s += cartao(720, 220, 150, 100, '#1864ab') + tx('Comprimento', 795, 250, 'p') + tx(`${num(circunferencia(m.base), 1)} m`, 795, 295, 'g', '#1864ab');
  if (mostrar.has('formula')) s += cartao(190, 525, 480, 56, '#5f3dc4') + tx(formula, 430, 560, '');
  return s;
}

export const V = { x: 190, y: 490, u: 40 };

export function cenaRecipiente(c: number, l: number, a: number, agua: number, mostrar: ReadonlySet<string>, corrente = 0) {
  const { x, y, u } = V;
  const w = c * u;
  const h = a * u;
  const dx = l * u * 0.55;
  const dy = l * u * 0.35;
  const na = nivel(c, l, agua) * u;
  let s = fundo('#e7f5ff') + `<rect x="-2000" y="${y}" width="5000" height="2000" fill="#d0bfa3"/>`;
  s += `<path d="M${x + dx} ${y - dy}v${-h}h${w}v${h}z M${x} ${y}l${dx} ${-dy}" fill="#fff" fill-opacity=".5" stroke="#868e96" stroke-width="2"/>`;
  if (agua) {
    s += `<path d="M${x} ${y - na}h${w}l${dx} ${-dy}h${-w}z" fill="#74c0fc"/><path d="M${x + w} ${y}v${-na}l${dx} ${-dy}v${na}z" fill="#339af0" fill-opacity=".75"/><rect x="${x}" y="${y - na}" width="${w}" height="${na}" fill="#4dabf7" fill-opacity=".75"/>`;
  }
  s += `<path d="M${x} ${y}h${w}v${-h}h${-w}z M${x} ${y - h}l${dx} ${-dy}h${w}l${-dx} ${dy}M${x + w} ${y}l${dx} ${-dy}v${-h}" fill="none" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/>`;
  if (mostrar.has('cubos')) {
    for (let i = 1; i < c; i++) s += `<path d="M${x + i * u} ${y}v${-h}" stroke="#14182b" stroke-width="1" opacity=".4"/>`;
    for (let j = 1; j < a; j++) s += `<path d="M${x} ${y - j * u}h${w}l${dx} ${-dy}" fill="none" stroke="#14182b" stroke-width="1" opacity=".4"/>`;
  }
  // Torneira por cima; ao esvaziar, a água sai pelo ralo do canto.
  const bica = x + w / 2 + dx / 2;
  const boca = y - h - dy - 22;
  s += `<path d="M${bica - 90} ${boca - 34}h76q24 0 24 24v12" fill="none" stroke="#495057" stroke-width="22"/><path d="M${bica - 90} ${boca - 34}h76q24 0 24 24v10" fill="none" stroke="#adb5bd" stroke-width="14"/><path d="M${bica - 46} ${boca - 46}v-18m-20 0h40" stroke="#c92a2a" stroke-width="9" stroke-linecap="round"/>`;
  if (corrente > 0) s += `<path d="M${bica + 10} ${boca + 2}V${y - na - dy / 2}" stroke="#4dabf7" stroke-width="15" stroke-linecap="round"/><ellipse cx="${bica + 10}" cy="${y - na - dy / 2}" rx="24" ry="8" fill="none" stroke="#fff" stroke-width="4"/>`;
  if (corrente < 0) s += `<path d="M${x + w - 4} ${y - 8}q34 4 38 70" fill="none" stroke="#4dabf7" stroke-width="13" stroke-linecap="round"/>`;
  s += tx(`${c} dm`, x + w / 2, y + 30, '') + tx(`${a} dm`, x - 34, y - h / 2, 'p') + tx(`${l} dm`, x + w + dx / 2 + 36, y - dy / 2 + 6, 'p');
  // Cubo de 1 dm de aresta, para comparar.
  s += `<g transform="translate(770 420)"><path d="M0 0h40v-40h-40zM0-40l22-14h40l-22 14M40 0l22-14v-40" fill="#ffd43b" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/></g>` + tx('1 dm³ = 1 L', 800, 455, 'p');
  s += cartao(690, 60, 180, 90, '#1864ab') + tx('Água', 780, 92, 'p') + tx(`${num(corrente ? Math.round(agua) : agua)} L`, 780, 134, 'g', '#1864ab');
  s += cartao(690, 165, 180, 130) + tx('Capacidade', 780, 196, 'p') + tx(mostrar.has('volume') ? `${num(litros(c, l, a))} L` : '?', 780, 240, 'g');
  if (mostrar.has('volume')) s += tx(`= ${num(metrosCubicos(litros(c, l, a)))} m³`, 780, 276, 'p');
  if (mostrar.has('formula')) s += cartao(190, 525, 480, 56, '#5f3dc4') + tx(`${c} × ${l} × ${a} = ${num(litros(c, l, a))} dm³`, 430, 560, '');
  return s;
}
