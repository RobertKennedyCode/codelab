/** Pátio em vista oblíqua, caminho do Sol no céu, órbita da Terra e gráfico do ano. */
import { dataDoDia, declinacao, horaEscrita, posicaoDoSol, sombra, sombraDoMeioDia, type Sol } from './calculos';

const C = { x: 500, y: 430 };
/** Raio da cúpula do céu e do chão, em unidades do desenho. */
const R = 290;
/** Uma vara de 1 m. */
export const METRO = 90;
const rad = Math.PI / 180;

/**
 * Projeta um ponto (leste, norte, alto) na tela. A câmera olha para o noroeste-norte
 * (30° de giro), para o Sol ao norte não se confundir com o Sol mais alto.
 */
const GIRO = 30 * (Math.PI / 180);
export const projetar = (leste: number, norte: number, alto = 0): [number, number] => [
  C.x + leste * Math.cos(GIRO) + norte * -Math.sin(GIRO),
  C.y - (leste * Math.sin(GIRO) + norte * Math.cos(GIRO)) * 0.45 - alto * 0.9,
];
export function noCeu({ altura, azimute }: Sol) {
  const h = altura * rad;
  const a = azimute * rad;
  return projetar(R * Math.cos(h) * Math.sin(a), R * Math.cos(h) * Math.cos(a), R * Math.sin(h));
}

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;
const linha = (pontos: Array<[number, number]>) => pontos.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

export const DEFS = `<radialGradient id="g-sol"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffd43b"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-vara" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c99a62"/><stop offset="1" stop-color="#6b4320"/></linearGradient>`;

/** Caminho do Sol num dia, só acima do horizonte. */
function caminho(latitude: number, dia: number) {
  const pontos: Array<[number, number]> = [];
  for (let h = 4; h <= 20; h += 0.2) {
    const s = posicaoDoSol(latitude, dia, h);
    if (s.altura >= 0) pontos.push(noCeu(s));
  }
  return linha(pontos);
}

/** Ponta da sombra no chão, cortada na borda do pátio. */
function ponta(sol: Sol): [number, number] | null {
  const s = sombra(sol);
  if (!Number.isFinite(s.comprimento)) return null;
  const k = Math.min(1, R / (s.comprimento * METRO));
  return projetar(s.leste * METRO * k, s.norte * METRO * k);
}

export interface Cena {
  latitude: number;
  dia: number;
  hora: number;
  mostrar: ReadonlySet<string>;
}

export function cenaPatio({ latitude, dia, hora, mostrar }: Cena) {
  const sol = posicaoDoSol(latitude, dia, hora);
  const dia01 = Math.min(1, Math.max(0, (sol.altura + 2) / 25));
  const mistura = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dia01))})`;
  const ceu = mistura([47, 41, 92], [129, 196, 245]);
  const horizonte = mistura([247, 130, 80], [222, 242, 255]);
  const [sx, sy] = noCeu(sol);
  const p = ponta(sol);
  const chaoY = C.y - R * 0.45;
  const sombraSvg = p
    ? `<path d="M${C.x - 7} ${C.y}L${p[0]} ${p[1]}L${C.x + 7} ${C.y}Z" fill="#14182b" opacity="${0.35 + 0.3 * dia01}"/><path d="M${C.x} ${C.y}L${p[0]} ${p[1]}" stroke="#14182b" stroke-width="7" stroke-linecap="round" opacity=".55"/>`
    : '';
  const marcas = mostrar.has('marcas')
    ? Array.from({ length: 11 }, (_, i) => i + 7).filter((h) => h <= hora + 0.01).map((h) => {
        const q = ponta(posicaoDoSol(latitude, dia, h));
        return q ? `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#e8590c" stroke="#fff" stroke-width="2"/>${h % 2 === 0 || h === 12 ? texto(`${h}h`, q[0], q[1] + 24, 'style="font-size:15px"') : ''}` : '';
      }).join('')
    : '';
  const trajetoria = mostrar.has('trajetoria') ? `<path d="${caminho(latitude, dia)}" fill="none" stroke="#f59f00" stroke-width="4" stroke-dasharray="10 8"/>` : '';
  const comparar = mostrar.has('comparar')
    ? [[172, '#1971c2', 'jun'], [80, '#2b8a3e', 'mar/set'], [355, '#c92a2a', 'dez']].map(([d, cor, n], i) =>
        `<path d="${caminho(latitude, Number(d))}" fill="none" stroke="${cor}" stroke-width="3"/><path d="M160 ${150 + i * 28}h34" stroke="${cor}" stroke-width="6"/>${texto(String(n), 236, 156 + i * 28)}`).join('')
    : '';
  const cardeais = mostrar.has('cardeais')
    ? [['N', 0, R - 26], ['S', 0, -R + 14], ['L', R - 22, 0], ['O', -R + 22, 0]].map(([t, e, n]) => {
        const [x, y] = projetar(Number(e), Number(n));
        return texto(String(t), x, y + 7, 'style="font-size:26px"');
      }).join('')
    : '';
  let angulo = '';
  if (mostrar.has('angulo') && p && sol.altura > 0) {
    const topo = projetar(0, 0, METRO);
    angulo = `<path d="M${sx} ${sy}L${topo[0]} ${topo[1]}L${p[0]} ${p[1]}" fill="none" stroke="#f59f00" stroke-width="3" stroke-dasharray="6 6"/>${texto(`Sol a ${Math.round(sol.altura)}° do horizonte`, 500, 74)}`;
  }
  const raios = sol.altura > 0 ? Array.from({ length: 8 }, (_, i) => `<path d="M${sx} ${sy}m26 0h16" stroke="#ffd43b" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45 + hora * 40} ${sx} ${sy})"/>`).join('') : '';
  const nuvem = (x: number, y: number) => `<path transform="translate(${((x + hora * 22 + dia) % 1200) - 100} ${y})" d="M-40 10q-4-22 22-18 8-24 34-12 30-6 28 18 20 2 14 16h-90z" fill="#fff" opacity="${0.4 + 0.5 * dia01}"/>`;
  return `<rect x="-2000" y="-2000" width="5000" height="${chaoY + 2000}" fill="${ceu}"/><rect x="-2000" y="${chaoY - 70}" width="5000" height="70" fill="${horizonte}" opacity=".7"/>
    ${nuvem(100, 70)}${nuvem(620, 130)}
    <rect x="-2000" y="${chaoY}" width="5000" height="3000" fill="#7cb342"/>
    <path d="M-2000 ${chaoY}H150q60-46 130 0 80-30 150 0 100-52 180 0 90-24 160 0 60-40 110 0H3000z" fill="#5c8d2f"/>
    <ellipse cx="${C.x}" cy="${C.y}" rx="${R}" ry="${R * 0.45}" fill="#e9d8a6" stroke="#a98f55" stroke-width="6"/>
    <path d="M${projetar(-R, 0)}L${projetar(R, 0)}M${projetar(0, -R)}L${projetar(0, R)}" stroke="#a98f55" stroke-width="2" stroke-dasharray="6 8"/>
    <ellipse cx="${C.x}" cy="${C.y}" rx="${METRO}" ry="${METRO * 0.45}" fill="none" stroke="#a98f55" stroke-width="2"/>
    ${comparar}${trajetoria}${cardeais}${sombraSvg}${marcas}
    <rect x="${C.x - 7}" y="${C.y - METRO * 0.9}" width="14" height="${METRO * 0.9}" fill="url(#g-vara)" stroke="#3b2510" stroke-width="2"/><ellipse cx="${C.x}" cy="${C.y - METRO * 0.9}" rx="7" ry="3.5" fill="#e6c08c" stroke="#3b2510"/>
    ${angulo}
    ${sol.altura > -3 ? `<circle cx="${sx}" cy="${sy}" r="52" fill="url(#g-sol)"/>${raios}<circle cx="${sx}" cy="${sy}" r="20" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/>` : ''}
    ${texto(`${dataDoDia(dia)} · ${horaEscrita(hora)}`, 500, 40, 'style="font-size:24px"')}
    ${mostrar.has('comprimento') ? texto(p ? `sombra: ${sombra(sol).comprimento > 20 ? 'mais de 20' : sombra(sol).comprimento.toFixed(2).replace('.', ',')} m (vara de 1 m)` : 'sem sombra: o Sol está no horizonte', 500, 585) : ''}`;
}

/** Terra em quatro posições da órbita, vista de cima e um pouco de lado; o eixo não muda de direção. */
export function orbita(dia: number) {
  const onde = (d: number): [number, number] => {
    const a = (2 * Math.PI * (d - 172)) / 365;
    return [500 - 250 * Math.cos(a), 300 + 140 * Math.sin(a)];
  };
  const terra = (x: number, y: number, r: number, opacidade: number) => {
    // Metade voltada para o Sol iluminada.
    const rumoSol = (Math.atan2(300 - y, 500 - x) * 180) / Math.PI;
    return `<g opacity="${opacidade}"><circle cx="${x}" cy="${y}" r="${r}" fill="#1c3d6e"/><path transform="rotate(${rumoSol} ${x} ${y})" d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z" fill="#74c0fc"/>
      <g transform="rotate(${23.44} ${x} ${y})"><path d="M${x} ${y - r - 18}V${y + r + 18}" stroke="#fff" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="none" stroke="#ffd43b" stroke-width="2"/><text x="${x}" y="${y - r - 22}" text-anchor="middle" fill="#fff" style="font-size:16px">N</text></g></g>`;
  };
  const [x, y] = onde(dia);
  const estrelas = Array.from({ length: 60 }, (_, i) => `<circle cx="${((i * 173) % 1200) - 100}" cy="${(i * 89) % 600}" r="1.4" fill="#fff" opacity=".6"/>`).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026"/>${estrelas}
    <ellipse cx="500" cy="300" rx="250" ry="140" fill="none" stroke="#748ffc" stroke-width="3" stroke-dasharray="8 8"/>
    <circle cx="500" cy="300" r="70" fill="url(#g-sol)"/><circle cx="500" cy="300" r="34" fill="#ffd43b"/>
    ${[[80, 'mar'], [172, 'jun'], [264, 'set'], [355, 'dez']].map(([d, n]) => {
      const [a, b] = onde(Number(d));
      return terra(a, b, 22, 0.35) + `<text x="${a}" y="${b + 62}" text-anchor="middle" fill="#fff">${n}</text>`;
    }).join('')}
    ${terra(x, y, 34, 1)}
    <text x="500" y="40" text-anchor="middle" fill="#fff" style="font-size:24px">${dataDoDia(dia)}</text>
    <text x="500" y="540" text-anchor="middle" fill="#ffd43b">Sol na vertical ao meio-dia na latitude ${Math.abs(declinacao(dia)).toFixed(0)}° ${declinacao(dia) >= 0 ? 'N' : 'S'}</text>
    <text x="500" y="575" text-anchor="middle" fill="#bac8ff" style="font-size:15px">fora de escala: a distância ao Sol quase não muda</text>`;
}

/** Gráfico do comprimento da sombra do meio-dia ao longo do ano. */
export function grafico(latitude: number, dia: number) {
  const x = (d: number) => 640 + (d / 365) * 200;
  const y = (c: number) => 180 - Math.min(1.5, c) * 70;
  const pontos = Array.from({ length: 74 }, (_, i) => [x(i * 5), y(sombraDoMeioDia(latitude, i * 5).comprimento)] as [number, number]);
  return `<rect x="615" y="55" width="245" height="160" rx="12" fill="#fff" stroke="#14182b" stroke-width="2"/>
    <path d="M640 70V180H842" fill="none" stroke="#14182b" stroke-width="2"/><path d="${linha(pontos)}" fill="none" stroke="#e8590c" stroke-width="4"/>
    <circle cx="${x(dia)}" cy="${y(sombraDoMeioDia(latitude, dia).comprimento)}" r="7" fill="#1971c2" stroke="#fff" stroke-width="2"/>
    ${[[80, 'mar'], [172, 'jun'], [264, 'set'], [355, 'dez']].map(([d, n]) => `<text x="${x(Number(d))}" y="202" text-anchor="middle" style="font-size:14px">${n}</text>`).join('')}
    <text x="736" y="75" text-anchor="middle" style="font-size:14px">sombra ao meio-dia</text><text x="626" y="115" style="font-size:13px">1m</text>`;
}
