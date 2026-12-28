import { tx } from '../mat6/svg';
import { caminho, centro, doLado, encaixe, externo, fecha, interno, ladrilhar, NOMES, somaInternos, somaPecas, type P } from './calculos';

export const COR: Record<number, string> = { 3: '#ffa94d', 4: '#74c0fc', 5: '#faa2c1', 6: '#8ce99a', 8: '#ffd43b', 10: '#b197fc', 12: '#63e6be' };
const poli = (f: P[], cor: string, extra = '') => `<polygon points="${f.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" fill="${cor}" stroke="#14182b" stroke-width="3" stroke-linejoin="round" ${extra}/>`;
const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const placa = (texto: string, y: number, cor = '#14182b', larg = 500, x = 500) =>
  `<rect x="${x - larg / 2}" y="${y - 28}" width="${larg}" height="42" rx="11" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, x, y, '', cor)}`;
const em = (c: P, r: number, g: number) => ({ x: c.x + r * Math.cos((g * Math.PI) / 180), y: c.y + r * Math.sin((g * Math.PI) / 180) });
const arco = (c: P, r: number, de: number, abre: number, cor: string) => {
  const a = em(c, r, de);
  const b = em(c, r, de + abre);
  return `<path d="M${c.x} ${c.y}L${a.x} ${a.y}A${r} ${r} 0 ${abre > 180 ? 1 : 0} 1 ${b.x} ${b.y}z" fill="${cor}" stroke="#14182b" stroke-width="2"/>`;
};

export function cenaEncaixe(pecas: number[], mostrar: ReadonlySet<string>, chega = 1) {
  const v = { x: 500, y: 300 };
  let s = fundo('#f1f3f5') + '<circle cx="500" cy="300" r="280" fill="#fff" stroke="#adb5bd" stroke-width="3" stroke-dasharray="8 8"/>';
  let inicio = 0;
  const rotulos: string[] = [];
  // Peças grandes pedem lado menor para caber no desenho.
  const lado = Math.max(3, ...pecas) >= 10 ? 68 : 100;
  pecas.forEach((n, i) => {
    const peca = poli(doLado(n, lado, v, inicio), COR[n], 'fill-opacity=".72"');
    // A última peça chega girando e crescendo a partir do ponto.
    s += i === pecas.length - 1 && chega < 1 ? `<g transform="translate(${v.x} ${v.y}) rotate(${(-70 * (1 - chega)).toFixed(1)}) scale(${(0.25 + 0.75 * chega).toFixed(3)}) translate(${-v.x} ${-v.y})">${peca}</g>` : peca;
    if (mostrar.has('angulos')) {
      const l = em(v, lado * 0.65, inicio + interno(n) / 2);
      rotulos.push(tx(`${interno(n)}°`, l.x, l.y + 6, 'p halo'));
    }
    inicio += interno(n);
  });
  const soma = somaPecas(pecas);
  if (soma > 360) s += arco(v, 100, 0, Math.min(359, soma - 360), '#ff6b6b');
  else if (soma < 360 && pecas.length && mostrar.has('falta')) {
    const meio = em(v, 120, soma + (360 - soma) / 2);
    s += arco(v, 100, soma, 360 - soma, '#dee2e6') + tx(`faltam ${360 - soma}°`, meio.x, meio.y + 6, 'p halo', '#a61e1e');
  }
  s += rotulos.join('') + `<circle cx="${v.x}" cy="${v.y}" r="8" fill="#c92a2a" stroke="#fff" stroke-width="3"/>`;
  if (!pecas.length) s += tx('Coloque peças ao redor do ponto', 500, 250);
  if (mostrar.has('soma') && pecas.length) {
    const e = encaixe(pecas);
    s += placa(`soma no ponto: ${soma}° · ${e === 'perfeito' ? 'encaixe perfeito' : e === 'buraco' ? 'sobra buraco' : 'sobreposição'}`, 564, e === 'perfeito' ? '#146c2e' : '#a61e1e');
  }
  return s;
}

export const JANELA = { x0: 130, y0: 30, x1: 870, y1: 570 };
export type Piso = '3' | '4' | '6' | '5' | '8' | '84';
const guardados = new Map<Piso, P[][]>();
export function pecasDoPiso(piso: Piso): P[][] {
  let p = guardados.get(piso);
  if (!p) {
    const n = piso === '84' ? 8 : Number(piso);
    const lado = { 3: 100, 4: 80, 5: 66, 6: 52, 8: 48 }[n as 3 | 4 | 5 | 6 | 8];
    // Cobre além da moldura; o que passa é recortado no desenho.
    const folga = { x0: JANELA.x0 - 90, y0: JANELA.y0 - 90, x1: JANELA.x1 + 90, y1: JANELA.y1 + 90 };
    p = ladrilhar(n, lado, folga);
    if (piso === '84') {
      // Quadrados nos buracos entre os octógonos.
      const passo = lado * (1 + Math.SQRT2);
      const meios = p.map(centro);
      const usados = new Set<string>();
      for (const m of meios) {
        const q = { x: m.x + passo / 2, y: m.y + passo / 2 };
        const chave = `${Math.round(q.x)},${Math.round(q.y)}`;
        if (usados.has(chave) || q.x > folga.x1 || q.y > folga.y1) continue;
        usados.add(chave);
        p.push(doLado(4, lado, { x: q.x, y: q.y - lado * Math.SQRT1_2 }, 45));
      }
    }
    guardados.set(piso, p);
  }
  return p;
}

export function cenaPiso(piso: Piso, t: number, mostrar: ReadonlySet<string>) {
  const pecas = pecasDoPiso(piso);
  const visiveis = pecas.slice(0, Math.max(1, Math.ceil(t * pecas.length)));
  let s = fundo('#6b4f3a') + `<rect x="${JANELA.x0}" y="${JANELA.y0}" width="${JANELA.x1 - JANELA.x0}" height="${JANELA.y1 - JANELA.y0}" fill="#868e96"/>`;
  s += `<clipPath id="moldura-piso"><rect x="${JANELA.x0}" y="${JANELA.y0}" width="${JANELA.x1 - JANELA.x0}" height="${JANELA.y1 - JANELA.y0}"/></clipPath><g clip-path="url(#moldura-piso)">`;
  const ultimas = 7;
  s += visiveis.map((f, i) => {
    const c = centro(f);
    // Cor pela posição: forma um desenho regular no piso.
    const tom = Math.abs(Math.round((c.x - 500) / 58) + Math.round((c.y - 300) / 58) * 2) % 3;
    const desenho = poli(f, f.length === 4 && piso === '84' ? '#1c7ed6' : [COR[f.length], '#fff3bf', '#ffe3e3'][tom]);
    const k = t < 1 ? Math.min(1, (visiveis.length - i) / ultimas) : 1;
    return k < 1 ? `<g transform="translate(${c.x.toFixed(1)} ${(c.y - 40 * (1 - k)).toFixed(1)}) scale(${(1.35 - 0.35 * k).toFixed(3)}) translate(${(-c.x).toFixed(1)} ${(-c.y).toFixed(1)})" opacity="${k.toFixed(2)}">${desenho}</g>` : desenho;
  }).join('') + '</g>';
  if (mostrar.has('vertice')) {
    // Um vértice da primeira peça e os ângulos que se juntam ali.
    const v = pecas[0][0];
    let soma = 0;
    for (const f of visiveis) {
      const i = f.findIndex((p) => Math.hypot(p.x - v.x, p.y - v.y) < 1);
      if (i < 0) continue;
      const a = f[(i + 1) % f.length];
      const g = (Math.atan2(a.y - v.y, a.x - v.x) * 180) / Math.PI;
      s += arco(v, 24, g, interno(f.length), '#ff6b6b');
      soma += interno(f.length);
    }
    s += `<circle cx="${v.x}" cy="${v.y}" r="6" fill="#14182b"/>` + placa(`no vértice: ${soma}°${soma < 360 ? ' · há frestas' : ' · sem frestas'}`, 564, soma < 360 ? '#a61e1e' : '#146c2e', 380);
  }
  return s;
}

export function cenaAngulos(n: number, mostrar: ReadonlySet<string>, volta?: number) {
  const lado = 440 * Math.sin(Math.PI / n);
  const R = 220;
  const c = { x: 500, y: 290 };
  const f = Array.from({ length: n }, (_, i) => em(c, R, 90 + 180 / n + (i * 360) / n));
  let s = fundo('#e7f5ff') + '<rect x="150" y="24" width="700" height="552" rx="16" fill="#fff" stroke="#1864ab" stroke-width="4"/>' + poli(f, COR[n] ?? '#ffc9c9', 'fill-opacity=".55"');
  if (mostrar.has('triangulos'))
    for (let i = 1; i < n - 1; i++) {
      const m = centro([f[0], f[i], f[i + 1]]);
      s += `<path d="M${f[0].x} ${f[0].y}L${f[i + 1].x} ${f[i + 1].y}" stroke="#7048e8" stroke-width="3" stroke-dasharray="8 6"/>` + tx(i, m.x, m.y + 6, 'p halo', '#7048e8');
    }
  if (mostrar.has('central')) s += `<path d="M${c.x} ${c.y}L${f[0].x} ${f[0].y}M${c.x} ${c.y}L${f[1].x} ${f[1].y}" stroke="#146c2e" stroke-width="4"/><circle cx="${c.x}" cy="${c.y}" r="6" fill="#146c2e"/>` + tx(`central ${arredonda(360 / n)}°`, c.x, c.y - 16, 'p halo', '#146c2e');
  const dir = (a: P, b: P) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (mostrar.has('interno')) {
    const g = dir(f[1], f[2]);
    s += arco(f[1], 36, g, interno(n), '#ffd43b');
    const l = em(f[1], 66, g + interno(n) / 2);
    s += tx(`${arredonda(interno(n))}°`, l.x, l.y + 6, 'halo');
  }
  if (mostrar.has('externo')) {
    const g = dir(f[0], f[1]);
    const fim = em(f[1], Math.min(90, lado), g);
    s += `<path d="M${f[1].x} ${f[1].y}L${fim.x} ${fim.y}" stroke="#c92a2a" stroke-width="4" stroke-dasharray="8 5"/>` + arco(f[1], 36, g, externo(n), '#ffa8a8');
    const l = em(f[1], 74, g + externo(n) / 2);
    s += tx(`${arredonda(externo(n))}°`, l.x, l.y + 6, 'halo', '#a61e1e');
  }
  if (volta !== undefined) {
    // Quem anda pela borda gira o ângulo externo em cada canto: no fim, deu uma volta inteira.
    const p = volta * n;
    const i = Math.min(n - 1, Math.floor(p));
    const q = volta >= 1 ? 1 : p - i;
    const anda = Math.min(1, q / 0.65);
    const gira = Math.max(0, (q - 0.65) / 0.35);
    const [a, b] = [f[(i + 1) % n], f[(i + 2) % n]];
    const [x, y] = [a.x + (b.x - a.x) * anda, a.y + (b.y - a.y) * anda];
    for (let k = 0; k <= i; k++) {
      const v = f[(k + 2) % n];
      const abre = k < i ? externo(n) : externo(n) * gira;
      if (abre > 0.5) s += arco(v, 44, dir(f[(k + 1) % n], v), abre, '#ffa8a8');
    }
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(dir(a, b) + externo(n) * gira).toFixed(1)})"><ellipse rx="13" ry="22" fill="#2b8a3e" stroke="#14182b" stroke-width="3"/><circle r="12" fill="#3b2314" stroke="#14182b" stroke-width="3"/><path d="M12-6l12 6-12 6z" fill="#ffd43b" stroke="#14182b" stroke-width="2"/></g>`;
    const total = (i + gira) * externo(n);
    s += placa(`girou ${Math.round(total)}° de 360°`, 300, volta >= 1 ? '#146c2e' : '#a61e1e', 280);
  }
  s += tx(`${NOMES[n]} regular · ${n} lados`, 500, 56);
  if (mostrar.has('soma')) s += placa(`soma: ${n - 2} × 180° = ${somaInternos(n)}°`, 556, '#6b21a8', 380);
  return s;
}
const arredonda = (v: number) => (Number.isInteger(v) ? String(v) : `≈ ${v.toFixed(1).replace('.', ',')}`);

/** Robô que desenha; `t` vai de 0 a `n` (um lado por unidade). */
export function cenaRobo(n: number, giro: number, t: number, mostrar: ReadonlySet<string>) {
  const pts = caminho(n, giro);
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const larg = Math.max(...xs) - Math.min(...xs) || 1;
  const alt = Math.max(...ys) - Math.min(...ys) || 1;
  const k = Math.min(100, 380 / larg, 420 / alt);
  const cx = mostrar.has('fluxo') ? 620 : 500;
  const f = pts.map((p) => ({ x: cx + (p.x - (Math.max(...xs) + Math.min(...xs)) / 2) * k, y: 300 + (p.y - (Math.max(...ys) + Math.min(...ys)) / 2) * k }));
  let s = fundo('#fff9db') + '<rect x="150" y="24" width="700" height="552" rx="16" fill="#fff" stroke="#e8a700" stroke-width="4"/>';
  const feito = Math.min(n, Math.floor(t));
  const parte = t >= n ? 0 : t - feito;
  // Dois terços do passo andando, um terço girando.
  const andou = Math.min(1, parte * 1.5);
  const virou = Math.max(0, parte * 3 - 2);
  const de = f[feito];
  const ate = f[Math.min(n, feito + 1)];
  const onde = { x: de.x + (ate.x - de.x) * andou, y: de.y + (ate.y - de.y) * andou };
  s += `<polyline points="${[...f.slice(0, feito + 1), onde].map((p) => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="#1864ab" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += f.slice(0, feito + 1).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="6" fill="#1864ab"/>`).join('');
  const rumo = t >= n ? -(n - 1) * giro - giro : -feito * giro - virou * giro;
  s += `<g transform="translate(${onde.x} ${onde.y}) rotate(${rumo})"><rect x="-24" y="-19" width="44" height="38" rx="12" fill="#ff922b" stroke="#14182b" stroke-width="4"/><rect x="-20" y="-28" width="16" height="9" rx="3" fill="#495057"/><rect x="-20" y="19" width="16" height="9" rx="3" fill="#495057"/><circle cx="6" cy="-7" r="5" fill="#fff"/><circle cx="6" cy="7" r="5" fill="#fff"/><path d="M20 0h14l-7-6m7 6l-7 6" stroke="#14182b" stroke-width="4" fill="none"/></g>`;
  if (mostrar.has('fluxo')) {
    const caixa = (y: number, texto: string, forma: 'fim' | 'acao' | 'decisao') =>
      (forma === 'decisao' ? `<path d="M270 ${y - 34}L370 ${y}L270 ${y + 34}L170 ${y}z" fill="#ffec99" stroke="#14182b" stroke-width="3"/>` : `<rect x="175" y="${y - 22}" width="190" height="44" rx="${forma === 'fim' ? 22 : 6}" fill="${forma === 'fim' ? '#b2f2bb' : '#d0ebff'}" stroke="#14182b" stroke-width="3"/>`) + tx(texto, 270, y + 6, 'p');
    const seta = (a: number, b: number) => `<path d="M270 ${a}V${b}m-6-9l6 9 6-9" fill="none" stroke="#14182b" stroke-width="3"/>`;
    s += caixa(70, 'Início', 'fim') + seta(92, 123) + caixa(145, 'Ande 1 lado', 'acao') + seta(167, 198) + caixa(220, `Gire ${giro}°`, 'acao') + seta(242, 270) + caixa(304, `Fez ${n} lados?`, 'decisao') + seta(338, 383) + caixa(405, 'Fim', 'fim');
    s += '<path d="M370 304h22V145h-27m9-6l-9 6 9 6" fill="none" stroke="#14182b" stroke-width="3"/>' + tx('não', 390, 330, 'p') + tx('sim', 292, 366, 'p');
  }
  if (t >= n) s += placa(fecha(n, giro) ? `Fechou: ${NOMES[n]} regular` : n * giro % 360 === 0 ? 'Fechou depois de mais de uma volta' : 'Não fechou o polígono', 556, fecha(n, giro) ? '#146c2e' : '#a61e1e', 420, cx);
  if (mostrar.has('voltas')) s += tx(`${n} giros de ${giro}° = ${n * giro}°`, cx, 56, '', '#6b21a8');
  return s;
}
