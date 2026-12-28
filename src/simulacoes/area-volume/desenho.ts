import { tx } from '../mat6/svg';
import { areaDaForma, areaPoligono, FIGURAS, num, volume, type Forma, type P } from './calculos';

const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const placa = (texto: string, y: number, cor = '#14182b', larg = 460) =>
  `<rect x="${500 - larg / 2}" y="${y - 28}" width="${larg}" height="42" rx="11" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, 500, y, '', cor)}`;
const poli = (pts: P[], cor: string, extra = '') => `<polygon points="${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${cor}" stroke="#14182b" stroke-width="3" stroke-linejoin="round" ${extra}/>`;

/* ---------- Cubinhos em perspectiva ---------- */
/** `cheios` pode ter parte fracionária: é o cubinho que ainda está caindo. */
export function cenaCubos(c: number, l: number, a: number, cheios: number, mostrar: ReadonlySet<string>) {
  const quantos = Math.floor(cheios + 1e-6);
  const caindo = cheios - quantos;
  // O bloco cresce até onde couber no desenho.
  const U = Math.min(62, 640 / (c + l), 390 / ((c + l) / 2 + a));
  const k = U * 0.866;
  const ox = 500 - ((c - l) * k) / 2;
  const oy = 310 - ((c + l) * U * 0.5 - a * U) / 2;
  const p = (x: number, y: number, z: number): P => [ox + (x - y) * k, oy + (x + y) * U * 0.5 - z * U];
  const q = (x: number, y: number, z: number, alto: number): P => { const [px, py] = p(x, y, z); return [px, py - alto * U]; };
  let s = fundo('#e5dbff') + `<path d="M-2000 500H3000V3000H-2000z" fill="#b197fc" opacity=".35"/>`;
  // Fundo e paredes de trás da caixa.
  s += poli([p(0, 0, 0), p(c, 0, 0), p(c, l, 0), p(0, l, 0)], '#fff') + poli([p(0, 0, 0), p(c, 0, 0), p(c, 0, a), p(0, 0, a)], '#fff', 'fill-opacity=".6"') + poli([p(0, 0, 0), p(0, l, 0), p(0, l, a), p(0, 0, a)], '#f1f3f5', 'fill-opacity=".6"');
  let i = 0;
  for (let z = 0; z < a; z++)
    for (let y = 0; y < l; y++)
      for (let x = 0; x < c; x++) {
        const vez = i++;
        if (vez > quantos || (vez === quantos && caindo < 0.02)) continue;
        const par = z % 2;
        const alto = vez === quantos ? (1 - caindo * caindo) * 3.2 : 0;
        s += poli([q(x, y, z + 1, alto), q(x + 1, y, z + 1, alto), q(x + 1, y + 1, z + 1, alto), q(x, y + 1, z + 1, alto)], par ? '#ffe066' : '#a5d8ff')
          + poli([q(x, y + 1, z, alto), q(x + 1, y + 1, z, alto), q(x + 1, y + 1, z + 1, alto), q(x, y + 1, z + 1, alto)], par ? '#fab005' : '#4dabf7')
          + poli([q(x + 1, y, z, alto), q(x + 1, y + 1, z, alto), q(x + 1, y + 1, z + 1, alto), q(x + 1, y, z + 1, alto)], par ? '#e67700' : '#1c7ed6');
      }
  // Arestas da frente, para ver o tamanho do bloco.
  const linha = (de: P, ate: P) => `<path d="M${de[0]} ${de[1]}L${ate[0]} ${ate[1]}" stroke="#5f3dc4" stroke-width="3" stroke-dasharray="7 5"/>`;
  s += linha(p(c, l, 0), p(c, l, a)) + linha(p(c, 0, a), p(c, l, a)) + linha(p(0, l, a), p(c, l, a)) + linha(p(c, 0, 0), p(c, l, 0)) + linha(p(0, l, 0), p(c, l, 0)) + linha(p(c, 0, 0), p(c, 0, a)) + linha(p(0, l, 0), p(0, l, a)) + linha(p(0, 0, a), p(c, 0, a)) + linha(p(0, 0, a), p(0, l, a));
  if (mostrar.has('medidas')) {
    const m = p(c / 2, l, 0);
    const n = p(c, l / 2, 0);
    const h = p(0, l, a / 2);
    s += tx(`comprimento ${c} cm`, m[0] - 40, m[1] + 34, 'p halo') + tx(`largura ${l} cm`, n[0] + 50, n[1] + 30, 'p halo') + tx(`altura ${a} cm`, h[0] - 12, h[1], 'p halo', '#14182b', 'end');
  }
  if (mostrar.has('camada')) s += placa(`cada camada: ${c} × ${l} = ${c * l} cubos`, 56, '#1864ab', 400);
  if (mostrar.has('volume')) s += placa(`cubos na caixa: ${Math.min(quantos, volume(c, l, a))} cm³`, 556, '#14182b', 360);
  if (mostrar.has('formula')) s += placa(`V = ${c} × ${l} × ${a} = ${volume(c, l, a)} cm³`, mostrar.has('camada') ? 108 : 56, '#6b21a8', 380);
  return s;
}

/* ---------- Recortar e encaixar ---------- */
const CM = 44;
const BASE = 430;
export function cenaRecorte(forma: Forma, b: number, h: number, t: number, tempo: number, mostrar: ReadonlySet<string>) {
  // Primeiro a tesoura corta; depois a parte (ou a cópia) se move.
  const corta = forma === 'paralelogramo' || forma === 'losango';
  const andamento = corta ? Math.max(0, (tempo - 0.3) / 0.7) : tempo;
  const corte = corta && tempo > 0 && tempo < 0.3 ? tempo / 0.3 : null;
  const larg = forma === 'trapezio' ? b + t + 1 : forma === 'losango' ? b : b + 2;
  const x0 = 500 - (larg * CM) / 2;
  const P = (x: number, y: number): P => [x0 + x * CM, BASE - y * CM];
  const gira = (pts: P[], c: P, g: number): P[] => {
    const r = (g * Math.PI) / 180;
    return pts.map(([x, y]) => [c[0] + (x - c[0]) * Math.cos(r) - (y - c[1]) * Math.sin(r), c[1] + (x - c[0]) * Math.sin(r) + (y - c[1]) * Math.cos(r)]);
  };
  const move = (pts: P[], dx: number, dy: number): P[] => pts.map(([x, y]) => [x + dx * CM * andamento, y - dy * CM * andamento]);
  let s = fundo('#d9b88f') + `${Array.from({ length: 14 }, (_, i) => `<path d="M-2000 ${-20 + i * 50}H3000" stroke="#c9a070" stroke-width="3"/>`).join('')}` + '<rect x="140" y="80" width="720" height="420" rx="16" fill="#fff" stroke="#e8590c" stroke-width="4"/>';
  if (mostrar.has('grade')) {
    for (let x = x0 % CM; x < 1000; x += CM) if (x > 140 && x < 860) s += `<path d="M${x} 84V496" stroke="#d0d7de" stroke-width="1.5"/>`;
    for (let y = BASE + CM; y > 84; y -= CM) if (y < 496) s += `<path d="M144 ${y}H856" stroke="#d0d7de" stroke-width="1.5"/>`;
  }
  if (forma === 'paralelogramo') {
    s += poli([P(2, 0), P(b, 0), P(b + 2, h), P(2, h)], '#74c0fc') + poli(move([P(0, 0), P(2, 0), P(2, h)], b, 0), '#ffa94d');
  } else if (forma === 'triangulo') {
    const a = P(0, 0);
    const bb = P(b, 0);
    const topo = P(2, h);
    s += poli([a, bb, topo], '#74c0fc');
    // Cópia girada meia-volta em torno do meio do lado direito.
    if (andamento > 0) s += poli(gira([a, bb, topo], [(bb[0] + topo[0]) / 2, (bb[1] + topo[1]) / 2], 180 * andamento), '#ffa94d', 'fill-opacity=".85"');
  } else if (forma === 'trapezio') {
    const pts = [P(0, 0), P(b, 0), P(1 + t, h), P(1, h)];
    s += poli(pts, '#74c0fc');
    if (andamento > 0) s += poli(gira(pts, [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2], 180 * andamento), '#ffa94d', 'fill-opacity=".85"');
  } else {
    const [e, d, c, baixo, o] = [P(0, h / 2), P(b, h / 2), P(b / 2, h), P(b / 2, 0), P(b / 2, h / 2)];
    s += poli([e, c, d, o], '#74c0fc') + poli(move([o, e, baixo], b / 2, h / 2), '#ffa94d') + poli(move([o, d, baixo], -b / 2, h / 2), '#8ce99a');
    s += `<path d="M${e[0]} ${e[1]}H${d[0]}M${c[0]} ${c[1]}V${o[1]}" stroke="#c92a2a" stroke-width="3" stroke-dasharray="8 5"/>`;
  }
  if (corte !== null) {
    const [de, ate] = forma === 'losango' ? [P(0, h / 2), P(b, h / 2)] : [P(2, 0), P(2, h)];
    const [x, y] = [de[0] + (ate[0] - de[0]) * corte, de[1] + (ate[1] - de[1]) * corte];
    const abre = 22 + 12 * Math.sin(corte * 30);
    s += `<path d="M${de[0]} ${de[1]}L${x} ${y}" stroke="#14182b" stroke-width="5"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${forma === 'losango' ? 0 : -90})" stroke-linecap="round">${[-1, 1].map((k) => `<g transform="rotate(${(k * abre).toFixed(1)})"><path d="M-40 0H34" stroke="#adb5bd" stroke-width="9"/><circle cx="-54" r="14" fill="none" stroke="#e03131" stroke-width="8"/></g>`).join('')}</g>`;
  }
  if (mostrar.has('medidas')) {
    if (forma === 'losango') s += tx(`diagonal maior ${b} cm`, 500, BASE + 34, 'halo') + tx(`diagonal menor ${h} cm`, x0 + (b / 2) * CM, BASE - h * CM - 14, 'halo', '#a61e1e');
    else {
      const de = forma === 'paralelogramo' ? 2 : 0;
      const ate = forma === 'paralelogramo' ? b + 2 - 2 : b;
      s += tx(forma === 'trapezio' ? `base maior ${b} cm` : `base ${b} cm`, x0 + ((de + ate) / 2) * CM, BASE + 34, 'halo');
      const xh = forma === 'trapezio' ? 1 : 2;
      s += `<path d="M${P(xh, 0)[0]} ${BASE}V${BASE - h * CM}" stroke="#c92a2a" stroke-width="4" stroke-dasharray="8 5"/>` + tx(`altura ${h} cm`, P(xh, 0)[0] + 12, BASE - (h * CM) / 2, 'halo', '#a61e1e', 'start');
      if (forma === 'trapezio') s += tx(`base menor ${t} cm`, x0 + (1 + t / 2) * CM, BASE - h * CM - 14, 'halo');
    }
  }
  if (mostrar.has('formula')) {
    const f = forma === 'paralelogramo' ? `${b} × ${h}` : forma === 'trapezio' ? `(${b} + ${t}) × ${h} ÷ 2` : `${b} × ${h} ÷ 2`;
    s += placa(`A = ${f}`, 52, '#6b21a8', 340);
  }
  if (mostrar.has('area')) s += placa(`área: ${num(areaDaForma(forma, b, h, t))} cm²`, 552, '#14182b', 300);
  return s;
}

/* ---------- Figuras compostas ---------- */
export function cenaCompor(indice: number, separa: number, mostrar: ReadonlySet<string>) {
  const f = FIGURAS[indice];
  const u = 48;
  const w = Math.max(...f.contorno.map((p) => p[0]));
  const h = Math.max(...f.contorno.map((p) => p[1]));
  const x0 = 500 - (w * u) / 2;
  const y0 = 310 + (h * u) / 2;
  let s = fundo('#d3f9d8') + '<rect x="150" y="40" width="700" height="520" rx="16" fill="#fff" stroke="#2b8a3e" stroke-width="4"/>';
  for (let x = x0 - Math.floor((x0 - 150) / u) * u; x < 848; x += u) s += `<path d="M${x} 44V556" stroke="#d0d7de" stroke-width="1.5"/>`;
  for (let y = y0 - Math.floor((y0 - 44) / u) * u; y < 556; y += u) s += `<path d="M154 ${y}H846" stroke="#d0d7de" stroke-width="1.5"/>`;
  const tela = (pts: P[], dy = 0): P[] => pts.map(([x, y]) => [x0 + x * u, y0 - y * u - dy]);
  if (!mostrar.has('divisao') && !separa) s += poli(tela(f.contorno), '#ffd43b');
  else
    f.partes.forEach((p, i) => {
      // As partes se afastam para cima e para baixo.
      const dy = (i ? 1 : -1) * separa * 34;
      const pts = tela(p.pontos, dy);
      s += poli(pts, i ? '#ffa94d' : '#74c0fc');
      if (mostrar.has('partes')) {
        const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length;
        const cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
        s += tx(p.nome, cx, cy - 4, 'p halo') + tx(`${num(areaPoligono(p.pontos))} cm²`, cx, cy + 20, 'halo');
      }
    });
  s += tx('cada quadradinho: 1 cm²', 500, 582, 'p');
  if (mostrar.has('total')) s += placa(`área total: ${f.partes.map((p) => num(areaPoligono(p.pontos))).join(' + ')} = ${num(areaPoligono(f.contorno))} cm²`, 70, '#2b8a3e', 420);
  return s;
}
