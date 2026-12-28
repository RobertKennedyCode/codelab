import { tx } from '../mat6/svg';
import { comprimento, diametrosEm, media, naCircunferencia, num, OBJETOS } from './calculos';

export const CM = 46;
export const C = { x: 500, y: 300 };

const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
const placa = (texto: string, x: number, y: number, larg: number, cor = '#14182b') =>
  `<rect x="${x - larg / 2}" y="${y - 27}" width="${larg}" height="40" rx="10" fill="#fff" stroke="${cor}" stroke-width="3"/>${tx(texto, x, y, '', cor)}`;

/** Prancheta, compasso e o arco já traçado (`graus` de 0 a 360). */
export function cenaCompasso(r: number, graus: number, mostrar: ReadonlySet<string>, ponto?: { d: number; graus: number }) {
  const R = r * CM;
  let s = fundo('#b08968');
  s += `<rect x="190" y="28" width="620" height="548" rx="10" fill="#fffdf6" stroke="#6b4327" stroke-width="4"/>`;
  for (let x = C.x - 6 * CM; x <= C.x + 6 * CM; x += CM) s += `<path d="M${x} 32V572" stroke="#dde5f2" stroke-width="1.5"/>`;
  for (let y = C.y - 5 * CM; y <= C.y + 5 * CM; y += CM) s += `<path d="M194 ${y}H806" stroke="#dde5f2" stroke-width="1.5"/>`;
  const fim = naCircunferencia(C.x, C.y, R, graus);
  if (graus >= 360) s += `<circle cx="${C.x}" cy="${C.y}" r="${R}" fill="#a5d8ff" fill-opacity=".25" stroke="#1864ab" stroke-width="5"/>`;
  else if (graus > 0) s += `<path d="M${C.x + R} ${C.y}A${R} ${R} 0 ${graus > 180 ? 1 : 0} 0 ${fim.x} ${fim.y}" fill="none" stroke="#1864ab" stroke-width="5"/>`;
  if (mostrar.has('pontos'))
    for (let a = 0; a <= Math.min(graus, 330); a += 30) {
      const p = naCircunferencia(C.x, C.y, R, a);
      s += `<path d="M${C.x} ${C.y}L${p.x} ${p.y}" stroke="#7048e8" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${p.x}" cy="${p.y}" r="7" fill="#7048e8"/>`;
    }
  if (mostrar.has('diametro')) s += `<path d="M${C.x - R} ${C.y}H${C.x + R}" stroke="#146c2e" stroke-width="5"/>` + tx(`diâmetro ${num(2 * r)} cm`, C.x, C.y + R + 28, 'p halo', '#146c2e');
  if (ponto) {
    const p = naCircunferencia(C.x, C.y, ponto.d * CM, ponto.graus);
    s += `<circle cx="${p.x}" cy="${p.y}" r="11" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>` + tx('P', p.x + 24, p.y - 8, 'halo');
  }
  // Compasso: ponta seca no centro, lápis no ponto atual, dobradiça acima dos dois.
  const meio = { x: (C.x + fim.x) / 2, y: (C.y + fim.y) / 2 };
  const topo = { x: meio.x, y: meio.y - 150 };
  s += `<g stroke-linecap="round"><path d="M${topo.x} ${topo.y}L${C.x} ${C.y}" stroke="#495057" stroke-width="10"/>
    <path d="M${topo.x} ${topo.y}L${fim.x} ${fim.y}" stroke="#495057" stroke-width="10"/>
    <path d="M${fim.x + (topo.x - fim.x) * 0.3} ${fim.y + (topo.y - fim.y) * 0.3}L${fim.x} ${fim.y}" stroke="#ffb000" stroke-width="14"/>
    <path d="M${topo.x} ${topo.y}v-30" stroke="#343a40" stroke-width="14"/></g>
    <circle cx="${topo.x}" cy="${topo.y}" r="14" fill="#adb5bd" stroke="#343a40" stroke-width="4"/>
    <circle cx="${C.x}" cy="${C.y}" r="6" fill="#c92a2a"/>` + tx('O', C.x - 18, C.y - 8, 'halo');
  if (mostrar.has('raio')) s += `<path d="M${C.x} ${C.y}L${fim.x} ${fim.y}" stroke="#c92a2a" stroke-width="4"/>` + tx(`raio ${num(r)} cm`, meio.x, meio.y - 10, 'p halo', '#c92a2a');
  if (mostrar.has('comprimento') && graus >= 360) s += placa(`comprimento ≈ ${num(comprimento(2 * r), 1)} cm`, 500, 560, 330, '#1864ab');
  return s;
}

/** Roda de diâmetro `d` (cm) dá uma volta sobre a régua; `t` vai de 0 a 1. */
export function cenaRolar(d: number, t: number, mostrar: ReadonlySet<string>) {
  const chao = 410;
  const x0 = 180;
  const R = (d * CM) / 2;
  const total = comprimento(d);
  const andou = total * t;
  const cx = x0 + andou * CM;
  const cy = chao - R;
  let s = fundo('#d0ebff') + `<rect x="-2000" y="${chao}" width="5000" height="3000" fill="#e9c891"/><path d="M-2000 ${chao}H3000" stroke="#8a5a22" stroke-width="5"/>`;
  for (let i = 0; i <= 14; i++) s += `<path d="M${x0 + i * CM} ${chao}v18" stroke="#6b4327" stroke-width="3"/>` + tx(i, x0 + i * CM, chao + 40, 'p');
  s += tx('cm', x0 + 14.5 * CM, chao + 40, 'p');
  s += `<path d="M${x0} ${chao}H${cx}" stroke="#c92a2a" stroke-width="9"/>`;
  // Volta: o ponto vermelho começa embaixo e gira no sentido do movimento.
  const giro = t * 360;
  s += `<g transform="translate(${cx} ${cy}) rotate(${giro})">
    <circle r="${R}" fill="#fff" fill-opacity=".85" stroke="#14182b" stroke-width="8"/>
    ${[0, 45, 90, 135].map((a) => `<path d="M${-R} 0H${R}" stroke="#868e96" stroke-width="3" transform="rotate(${a})"/>`).join('')}
    <circle r="9" fill="#14182b"/>
    <circle r="${R - 2}" fill="none" stroke="#c92a2a" stroke-width="5" stroke-dasharray="${2 * Math.PI * (R - 2) * (1 - t)} 9999" transform="rotate(90)"/>
    <circle cy="${R}" r="11" fill="#c92a2a" stroke="#fff" stroke-width="3"/></g>`;
  if (mostrar.has('diametros')) {
    const { inteiros, sobra } = diametrosEm(andou, d);
    for (let k = 0; k < inteiros + (sobra > 0.001 ? 1 : 0); k++) {
      const larg = (k < inteiros ? 1 : sobra) * d * CM;
      const x = x0 + k * d * CM;
      s += `<rect x="${x + 1}" y="470" width="${Math.max(0, larg - 2)}" height="36" rx="6" fill="${k % 2 ? '#74c0fc' : '#b2f2bb'}" stroke="#14182b" stroke-width="2"/>`;
      if (larg > 40) s += tx(k < inteiros ? '1 d' : `${num(sobra)} d`, x + larg / 2, 495, 'p');
    }
  }
  if (mostrar.has('medida')) s += placa(`andou ${num(andou, 1)} cm = ${num(andou / d)} diâmetros`, 500, 560, 450, '#c92a2a');
  return s + placa(`diâmetro da roda: ${num(d)} cm`, 330, 56, 320);
}

const OBJ_COR = ['#ffd43b', '#ff8787', '#d0bfff', '#e7f5ff', '#495057'];
/** Objeto escolhido (fora de escala), barbante em volta (`t`) e a tabela das medidas. */
export function cenaMedir(objeto: number, t: number, linhas: Array<{ nome: string; d: number; c: number; razao: number }>, mostrar: ReadonlySet<string>) {
  const x = 300;
  const y = 250;
  const R = 70 + objeto * 14;
  let s = fundo('#fff3bf');
  s += `<circle cx="${x}" cy="${y}" r="${R}" fill="${OBJ_COR[objeto]}" stroke="#343a40" stroke-width="6"/>`;
  if (objeto === 0) s += `<circle cx="${x}" cy="${y}" r="${R - 16}" fill="none" stroke="#a87b00" stroke-width="4"/>` + tx('1', x, y + 16, 'gg', '#8a6500');
  if (objeto === 1) s += Array.from({ length: 24 }, (_, i) => `<path d="M${x + R - 14} ${y}h12" stroke="#a61e1e" stroke-width="4" transform="rotate(${i * 15} ${x} ${y})"/>`).join('');
  if (objeto === 2) s += `<circle cx="${x}" cy="${y}" r="${R - 12}" fill="none" stroke="#9775fa" stroke-width="8"/><circle cx="${x}" cy="${y}" r="18" fill="#fff3bf" stroke="#343a40" stroke-width="4"/>`;
  if (objeto === 3) s += `<circle cx="${x}" cy="${y}" r="${R * 0.65}" fill="#fff" stroke="#74c0fc" stroke-width="5"/>`;
  if (objeto === 4) s += `<circle cx="${x}" cy="${y}" r="${R - 16}" fill="#fff3bf" stroke="#adb5bd" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${x - R + 16} ${y}H${x + R - 16}" stroke="#868e96" stroke-width="2.5" transform="rotate(${i * 22.5} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="10" fill="#343a40"/>`;
  const volta = 2 * Math.PI * (R + 6);
  if (t > 0) s += `<circle cx="${x}" cy="${y}" r="${R + 6}" fill="none" stroke="#c92a2a" stroke-width="5" stroke-dasharray="${volta * t} ${volta}" transform="rotate(-90 ${x} ${y})"/>`;
  s += `<path d="M${x - R} ${y + R + 34}H${x + R}M${x - R} ${y + R + 22}v24M${x + R} ${y + R + 22}v24" stroke="#146c2e" stroke-width="4"/>` + tx(`d = ${num(OBJETOS[objeto].d)} cm`, x, y + R + 66, '', '#146c2e');
  s += tx(OBJETOS[objeto].nome, x, 62, 'g');
  // Tabela.
  s += `<rect x="478" y="90" width="378" height="384" rx="14" fill="#fff" stroke="#8a5a22" stroke-width="4"/>` + tx('d (cm)', 586, 126, 'p') + tx('C (cm)', 690, 126, 'p') + tx('C ÷ d', 802, 126, 'p', '#6b21a8');
  s += '<path d="M490 138H844" stroke="#495057" stroke-width="2"/>';
  linhas.forEach((l, i) => {
    const yy = 176 + i * 52;
    s += tx(l.nome.split(' ')[0], 486, yy, 'p', '#495057', 'start') + tx(num(l.d), 610, yy, 'p') + tx(num(l.c, 1), 700, yy, 'p') + tx(mostrar.has('razao') ? num(l.razao) : '?', 806, yy, 'p', '#6b21a8');
  });
  if (!linhas.length) s += tx('Meça um objeto', 667, 260, '', '#495057');
  if (mostrar.has('media') && linhas.length) s += placa(`média de C ÷ d: ${num(media(linhas.map((l) => l.razao)))}`, 667, 530, 340, '#6b21a8');
  return s;
}
