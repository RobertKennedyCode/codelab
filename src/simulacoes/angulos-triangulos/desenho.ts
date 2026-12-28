import { tx } from '../mat6/svg';
import { angulosDe, oitoAngulos, palitos, PARES, situacao, type P, type Par } from './calculos';

const rad = (g: number) => (g * Math.PI) / 180;
/** Ponto a `r` de (x, y) na direção `g` (graus, anti-horário). */
const em = (x: number, y: number, r: number, g: number) => ({ x: x + r * Math.cos(rad(g)), y: y - r * Math.sin(rad(g)) });
const setor = (x: number, y: number, r: number, de: number, abre: number, cor: string, extra = '') => {
  const a = em(x, y, r, de);
  const b = em(x, y, r, de + abre);
  return `<path d="M${x} ${y}L${a.x} ${a.y}A${r} ${r} 0 ${abre > 180 ? 1 : 0} 0 ${b.x} ${b.y}z" fill="${cor}" stroke="#14182b" stroke-width="2" ${extra}/>`;
};
const placa = (texto: string, y: number, cor = '#14182b', larg = 520) =>
  `<rect x="${500 - larg / 2}" y="${y - 28}" width="${larg}" height="42" rx="11" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, 500, y, '', cor)}`;
const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;

/* ---------- Paralelas ---------- */
export const YR = 190;
export const YS = 400;
/** Cruzamentos da transversal (passa pelo meio) com r e com s. */
export function cruzamentos(t: number, giro: number) {
  const cot = 1 / Math.tan(rad(t));
  const meio = (YR + YS) / 2;
  const topo = { x: 500 + (meio - YR) * cot, y: YR };
  // Reta s passa por (500, YS) e sobe `giro` graus para a direita.
  const k = Math.tan(rad(giro));
  const x = (500 + cot * (meio - YS)) / (1 - cot * k);
  return [topo, { x, y: YS - k * (x - 500) }];
}

export function cenaParalelas(t: number, giro: number, par: Par | null, mostrar: ReadonlySet<string>, leva?: number) {
  const [a, b] = cruzamentos(t, giro);
  const medidas = oitoAngulos(t, giro);
  let s = fundo('#e8f5e9') + `<rect x="150" y="30" width="700" height="540" rx="16" fill="#fffdf6" stroke="#5c7d5e" stroke-width="4"/>`;
  const destaque: number[] = par ? PARES[par] : [];
  [a, b].forEach((c, i) => {
    const g = i ? giro : 0;
    const t2 = t - g;
    // Cima-esquerda, cima-direita, baixo-esquerda, baixo-direita.
    const setores: Array<[number, number]> = [[t, 180 - t2], [g, t2], [180 + g, t2], [t + 180, 180 - t2]];
    setores.forEach(([de, abre], j) => {
      const n = i * 4 + j + 1;
      const ativo = destaque.includes(n);
      if (ativo) s += setor(c.x, c.y, 52, de, abre, n === destaque[0] ? '#ffd43b' : '#74c0fc');
      else s += setor(c.x, c.y, 30, de, abre, j === 1 || j === 2 ? '#ffe8cc' : '#e5dbff');
      const l = em(c.x, c.y, 74, de + abre / 2);
      s += tx(mostrar.has('medidas') ? `${n}: ${medidas[n - 1]}°` : n, l.x, l.y + 6, 'p halo');
    });
  });
  const dir = { x: Math.cos(rad(t)), y: -Math.sin(rad(t)) };
  let viajante = '';
  if (leva !== undefined && par) {
    // O 1º ângulo do par vai até o 2º: desliza pela transversal e, se preciso, dá meia-volta.
    const de = (n: number) => { const g = n > 4 ? giro : 0; const t2 = t - g; return ([[t, 180 - t2], [g, t2], [180 + g, t2], [t + 180, 180 - t2]] as Array<[number, number]>)[(n - 1) % 4]; };
    const [n1, n2] = destaque;
    const [c1, c2] = [n1 > 4 ? b : a, n2 > 4 ? b : a];
    const vira = par === 'alternos' || par === 'opostos' ? 180 : 0;
    const [d1, abre] = de(n1);
    viajante = setor(c1.x + (c2.x - c1.x) * leva, c1.y + (c2.y - c1.y) * leva, 66, d1 + vira * leva, abre, '#ffd43b', 'fill-opacity=".8"');
    if (leva >= 1) {
      const igual = par === 'opostos' || !giro;
      viajante += placa(par === 'colaterais' ? (igual ? 'juntos, formam 180°' : 'juntos, não dão 180°') : igual ? 'encaixou: ângulos iguais' : 'não encaixou: r e s não são paralelas', 508, igual ? '#146c2e' : '#a61e1e', 440);
    }
  }
  s += `<path d="M180 ${YR}H820" stroke="#14182b" stroke-width="6"/><path d="M180 ${YS + Math.tan(rad(giro)) * 320}L820 ${YS - Math.tan(rad(giro)) * 320}" stroke="#14182b" stroke-width="6"/>`;
  s += `<path d="M${a.x + dir.x * 130} ${a.y + dir.y * 130}L${b.x - dir.x * 130} ${b.y - dir.y * 130}" stroke="#c92a2a" stroke-width="6"/>`;
  s += tx('r', 184, YR - 12, '') + tx('s', 184, YS + Math.tan(rad(giro)) * 316 - 12, '') + tx('t', a.x + dir.x * 130 + 18, a.y + dir.y * 130 + 10, '', '#c92a2a');
  if (mostrar.has('paralelas')) s += giro ? placa('r e s não são paralelas', 555, '#a61e1e', 340) : placa('r ∥ s (paralelas)', 555, '#146c2e', 280) + `<path d="M230 ${YR - 9}l14 9-14 9M230 ${YS - 9}l14 9-14 9" fill="none" stroke="#146c2e" stroke-width="5"/>`;
  return s + viajante;
}

/* ---------- Três palitos ---------- */
export const CM = 36;
export function cenaLados(a: number, b: number, c: number, t: number, mostrar: ReadonlySet<string>) {
  const y = 430;
  const x0 = 500 - (a * CM) / 2;
  const x1 = x0 + a * CM;
  const [fb, fc] = palitos(a, b, c);
  // Os palitos partem de fora da base e giram até parar.
  const ab = 180 + (fb - 180) * t;
  const ac = fc * t;
  const pb = em(x0, y, b * CM, ab);
  const pc = em(x1, y, c * CM, ac);
  let s = fundo('#fff4e6') + `<path d="M-2000 ${y + 16}H3000V3000H-2000z" fill="#d9a066"/>`;
  if (mostrar.has('arcos')) s += `<circle cx="${x0}" cy="${y}" r="${b * CM}" fill="none" stroke="#1c7ed6" stroke-width="3" stroke-dasharray="9 7"/><circle cx="${x1}" cy="${y}" r="${c * CM}" fill="none" stroke="#2f9e44" stroke-width="3" stroke-dasharray="9 7"/>`;
  if (t >= 1 && situacao(a, b, c) === 'triangulo') s += `<path d="M${x0} ${y}L${x1} ${y}L${pb.x} ${pb.y}z" fill="#fff3bf"/>`;
  const barra = (x: number, yy: number, p: P, cor: string) => `<path d="M${x} ${yy}L${p.x} ${p.y}" stroke="#14182b" stroke-width="16" stroke-linecap="round"/><path d="M${x} ${yy}L${p.x} ${p.y}" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>`;
  s += barra(x0, y, { x: x1, y }, '#ff6b6b') + barra(x0, y, pb, '#4dabf7') + barra(x1, y, pc, '#69db7c');
  s += `<circle cx="${x0}" cy="${y}" r="9" fill="#fff" stroke="#14182b" stroke-width="4"/><circle cx="${x1}" cy="${y}" r="9" fill="#fff" stroke="#14182b" stroke-width="4"/>`;
  s += tx('A', x0 - 16, y + 36, 'halo') + tx('B', x1 + 16, y + 36, 'halo') + tx(`a = ${a} cm`, 500, y + 44, 'halo', '#a61e1e');
  s += tx(`b = ${b}`, (x0 + pb.x) / 2 - 8, (y + pb.y) / 2 - 12, 'halo', '#1864ab') + tx(`c = ${c}`, (x1 + pc.x) / 2 + 8, (y + pc.y) / 2 - 12, 'halo', '#146c2e');
  const sit = situacao(a, b, c);
  if (t >= 1) {
    if (sit === 'triangulo') {
      s += `<circle cx="${pb.x}" cy="${pb.y}" r="10" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>` + tx('C', pb.x, pb.y - 20, 'halo');
      if (mostrar.has('angulos')) {
        const [A, B, C] = angulosDe([{ x: x0, y }, { x: x1, y }, pb]);
        s += tx(`${A}°`, x0 + 48, y - 16, 'p halo') + tx(`${B}°`, x1 - 48, y - 16, 'p halo') + tx(`${C}°`, pb.x, pb.y + 38, 'p halo');
      }
    }
    if (mostrar.has('resultado')) s += placa(sit === 'triangulo' ? `Fechou: triângulo ${a === b && b === c ? 'equilátero' : a === b || b === c || a === c ? 'isósceles' : 'escaleno'}` : sit === 'deitado' ? 'Encostam, mas ficam deitados: não há triângulo' : 'Não fecha: não há triângulo', 560, sit === 'triangulo' ? '#146c2e' : '#a61e1e');
  }
  if (mostrar.has('soma')) {
    const maior = Math.max(a, b, c);
    const resto = a + b + c - maior;
    s += placa(`soma dos menores: ${resto} ${resto > maior ? '>' : resto === maior ? '=' : '<'} maior lado: ${maior}`, 56, '#6b21a8', 470);
  }
  return s;
}

/* ---------- Soma dos ângulos ---------- */
const CORES = ['#ffd43b', '#74c0fc', '#8ce99a'];
export function cenaSoma(v: P[], t: number, mostrar: ReadonlySet<string>) {
  const medidas = angulosDe(v);
  let s = fundo('#e7f5ff') + `<rect x="150" y="30" width="700" height="540" rx="16" fill="#fff" stroke="#1864ab" stroke-width="4"/>`;
  s += `<polygon points="${v.map((p) => `${p.x},${p.y}`).join(' ')}" fill="#f1f3f5" stroke="#14182b" stroke-width="5" stroke-linejoin="round"/>`;
  s += '<path d="M290 510H710" stroke="#14182b" stroke-width="4" stroke-dasharray="10 6"/>';
  let acumulado = 0;
  v.forEach((p, i) => {
    const dir = (q: P) => (Math.atan2(p.y - q.y, q.x - p.x) * 180) / Math.PI;
    let de = dir(v[(i + 1) % 3]);
    const ate = dir(v[(i + 2) % 3]);
    const abre = (((ate - de) % 360) + 360) % 360;
    const interno = abre > 180 ? 360 - abre : abre;
    if (abre > 180) de = ate;
    s += setor(p.x, p.y, 46, de, interno, CORES[i]);
    // Uma cópia do canto viaja até a linha de baixo, encostada nas anteriores.
    const gira = ((((acumulado - de) % 360) + 540) % 360) - 180;
    if (t > 0) s += setor(p.x + (500 - p.x) * t, p.y + (510 - p.y) * t, 74, de + gira * t, interno, CORES[i], 'fill-opacity=".9"');
    acumulado += interno;
    const l = em(p.x, p.y, 70, de + interno / 2);
    s += tx('ABC'[i] + (mostrar.has('medidas') ? ` ${medidas[i]}°` : ''), l.x, l.y + 7, 'halo');
  });
  if (mostrar.has('soma')) s += placa(`${medidas[0]}° + ${medidas[1]}° + ${medidas[2]}° = 180°`, 555, '#6b21a8', 360);
  if (mostrar.has('externo')) {
    const [a, b] = v;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const f = { x: b.x + ((b.x - a.x) / d) * 90, y: b.y + ((b.y - a.y) / d) * 90 };
    s += `<path d="M${b.x} ${b.y}L${f.x} ${f.y}" stroke="#c92a2a" stroke-width="4" stroke-dasharray="8 6"/>` + tx(`externo em B: ${180 - medidas[1]}° = ${medidas[0]}° + ${medidas[2]}°`, 500, 62, '', '#c92a2a');
  }
  return s;
}

/* ---------- Rigidez ---------- */
export function cenaRigidez(empurrao: number, diagonal: boolean, mostrar: ReadonlySet<string>) {
  const chao = 470;
  const L = 220;
  const g = diagonal ? 0 : empurrao;
  const dx = L * Math.sin(rad(g));
  const h = L * Math.cos(rad(g));
  const q = [{ x: 190, y: chao }, { x: 410, y: chao }, { x: 410 + dx, y: chao - h }, { x: 190 + dx, y: chao - h }];
  // O triângulo recebe a mesma força e só treme um pouquinho.
  const treme = empurrao && !Number.isInteger(empurrao) ? empurrao * 0.05 : 0;
  const tri = [{ x: 590, y: chao }, { x: 810, y: chao }, { x: 700 + treme, y: chao - L * 0.866 }];
  const barra = (a: P, b: P, cor: string) => `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#14182b" stroke-width="18" stroke-linecap="round"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${cor}" stroke-width="11" stroke-linecap="round"/>`;
  const pino = (p: P) => `<circle cx="${p.x}" cy="${p.y}" r="9" fill="#dee2e6" stroke="#14182b" stroke-width="4"/>`;
  let s = fundo('#d9ecff') + `<path d="M-2000 ${chao + 12}V400H-60q200-70 380-10t340-30 300 30 400-10V${chao + 12}z" fill="#b2dfb8"/><g stroke="#adb5bd" stroke-width="5" fill="none"><path d="M430 ${chao + 10}V230h24V${chao + 10}M430 ${chao - 10}l24-24m0-10l-24-24m0-10l24-24m0-10l-24-24m0-10l24-24m0-10l-24-24"/><path d="M380 230H590M442 200L400 230M442 200L570 230"/></g><path d="M-2000 ${chao + 12}H3000V3000H-2000z" fill="#a9744f"/>`;
  s += q.map((p, i) => barra(p, q[(i + 1) % 4], '#ffa94d')).join('') + (diagonal ? barra(q[0], q[2], '#ff6b6b') : '') + q.map(pino).join('');
  s += tri.map((p, i) => barra(p, tri[(i + 1) % 3], '#69db7c')).join('') + tri.map(pino).join('');
  // Mão que empurra o triângulo com a mesma força: ele não sai do lugar.
  if (empurrao) s += `<path d="M${tri[2].x - 100} ${tri[2].y}h70m-18-14l20 14-20 14" fill="none" stroke="#c92a2a" stroke-width="8"/>`;
  s += tx(diagonal ? 'Quadrado com diagonal' : 'Quadrado', 300, chao + 50, '', '#fff') + tx('Triângulo', 700, chao + 50, '', '#fff');
  if (mostrar.has('lados')) s += tx('4 lados de 4 cm', 310, 80, 'p halo') + tx('3 lados de 4 cm', 690, 80, 'p halo');
  if (mostrar.has('angulos')) s += tx(`ângulos: ${Math.round(90 - g)}° e ${Math.round(90 + g)}°`, 300, 115, 'p halo', '#6b21a8') + tx('ângulos: 60°, 60°, 60°', 700, 115, 'p halo', '#6b21a8');
  return s;
}
