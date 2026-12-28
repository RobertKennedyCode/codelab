/** Pátio em vista oblíqua, caminho do Sol no céu, órbita da Terra e gráfico do ano. */
import { dataDoDia, declinacao, estacaoNoSul, horaEscrita, posicaoDoSol, sombra, sombraDoMeioDia, type Sol } from './calculos';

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

/** Escola, árvores e pássaros ao fundo, longe do pátio. */
const paisagem = (y: number, hora: number) => `<g stroke="#14182b" stroke-width="2.5"><rect x="690" y="${y - 46}" width="130" height="46" fill="#ffe8cc"/><path d="M680 ${y - 46}L755 ${y - 78} 830 ${y - 46}z" fill="#e8590c"/>${[704, 732, 776, 800].map((x) => `<rect x="${x}" y="${y - 34}" width="14" height="16" fill="#a5d8ff"/>`).join('')}<rect x="750" y="${y - 28}" width="16" height="28" fill="#8d6e47"/></g>
  ${[170, 208, 250, 868].map((x, i) => `<path d="M${x} ${y + 3}v-22" stroke="#7a4a21" stroke-width="6"/><circle cx="${x}" cy="${y - 32}" r="${19 + (i % 2) * 5}" fill="#37b24d" stroke="#1b6b2c" stroke-width="2.5"/>`).join('')}
  ${[0, 1, 2].map((i) => { const b = 8 + 5 * Math.sin(hora * 40 + i); return `<path d="M${((hora * 60 + i * 38) % 1100) - 50} ${150 + i * 14}q9 ${-b} 16 0q7 ${-b} 16 0" fill="none" stroke="#343a40" stroke-width="3.5" stroke-linecap="round"/>`; }).join('')}`;
/** Estudante que acompanha a sombra, fora do pátio. */
const estudante = `<g transform="translate(180 520)" stroke="#14182b" stroke-width="3" stroke-linejoin="round"><path d="M-10 40V0M10 40V0" stroke="#343a40" stroke-width="13" stroke-linecap="round"/><path d="M-20 6q0-50 20-50t20 50z" fill="#4263eb"/><path d="M16-32L46-14" stroke="#8d5a3b" stroke-width="10" stroke-linecap="round"/><rect x="38" y="-34" width="30" height="36" rx="3" fill="#fff"/><path d="M44-24h18M44-16h18M44-8h12" stroke-width="2"/><circle cy="-62" r="19" fill="#8d5a3b"/><path d="M-19-64q0-24 19-23t19 23q-10-10-20-8t-18 8z" fill="#111"/><circle cx="7" cy="-61" r="2" fill="#111"/></g>`;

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
  // Ponta da sombra no dia 21 de cada mês, sempre na mesma hora.
  const rastro = mostrar.has('rastro')
    ? [21, 52, 80, 111, 141, 172, 202, 233, 264, 294, 325, 355].map((d) => {
        const q = ponta(posicaoDoSol(latitude, d, hora));
        const nome = d === 172 ? 'jun' : d === 355 ? 'dez' : '';
        return q ? `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${d <= dia ? '#e8590c' : '#fff'}" stroke="#a84300" stroke-width="2.5"/>${nome ? texto(nome, q[0] + 38, q[1] + 7) : ''}` : '';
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
    <path d="M-2000 ${chaoY}H150q60-46 130 0 80-30 150 0 100-52 180 0 90-24 160 0 60-40 110 0H3000z" fill="#5c8d2f"/>${paisagem(chaoY, hora)}${estudante}
    <ellipse cx="${C.x}" cy="${C.y}" rx="${R}" ry="${R * 0.45}" fill="#e9d8a6" stroke="#a98f55" stroke-width="6"/>
    <path d="M${projetar(-R, 0)}L${projetar(R, 0)}M${projetar(0, -R)}L${projetar(0, R)}" stroke="#a98f55" stroke-width="2" stroke-dasharray="6 8"/>
    <ellipse cx="${C.x}" cy="${C.y}" rx="${METRO}" ry="${METRO * 0.45}" fill="none" stroke="#a98f55" stroke-width="2"/>
    ${comparar}${trajetoria}${cardeais}${sombraSvg}${marcas}${rastro}
    <rect x="${C.x - 7}" y="${C.y - METRO * 0.9}" width="14" height="${METRO * 0.9}" fill="url(#g-vara)" stroke="#3b2510" stroke-width="2"/><ellipse cx="${C.x}" cy="${C.y - METRO * 0.9}" rx="7" ry="3.5" fill="#e6c08c" stroke="#3b2510"/>
    ${angulo}
    ${sol.altura > -3 ? `<circle cx="${sx}" cy="${sy}" r="52" fill="url(#g-sol)"/>${raios}<circle cx="${sx}" cy="${sy}" r="20" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/>` : ''}
    ${texto(`${dataDoDia(dia)} · ${horaEscrita(hora)}`, 500, 40, 'style="font-size:24px"')}
    ${mostrar.has('comprimento') ? texto(p ? `sombra: ${sombra(sol).comprimento > 20 ? 'mais de 20' : sombra(sol).comprimento.toFixed(2).replace('.', ',')} m (vara de 1 m)` : 'sem sombra: o Sol está no horizonte', 500, 585) : ''}`;
}

/** Terra em quatro posições da órbita, vista de cima e um pouco de lado; o eixo não muda de direção. */
export function orbita(dia: number, latitude: number, cidade: string) {
  // De perto: o Sol à esquerda, a Terra inclinada e a vara da cidade ao meio-dia.
  const decl = declinacao(dia);
  const [gx, gy, gr] = [252, 142, 56];
  const f = latitude * rad;
  const [vx, vy] = [-Math.cos(f), -Math.sin(f)];
  const perto = `<g transform="translate(0 -44)"><rect x="142" y="58" width="196" height="196" rx="14" fill="#14182b" stroke="#748ffc" stroke-width="3"/>${[-40, -14, 12, 38].map((d) => `<path d="M150 ${gy + d}h36m-9-6l9 6-9 6" fill="none" stroke="#ffd43b" stroke-width="4"/>`).join('')}
    <circle cx="${gx}" cy="${gy}" r="${gr}" fill="#1c3d6e"/><path d="M${gx} ${gy - gr}A${gr} ${gr} 0 0 0 ${gx} ${gy + gr}z" fill="#74c0fc"/>
    <g transform="translate(${gx} ${gy}) rotate(${(-decl).toFixed(2)})"><path d="M0-72V72" stroke="#fff" stroke-width="3"/><path d="M${-gr} 0H${gr}" stroke="#ffd43b" stroke-width="2.5" stroke-dasharray="6 5"/><path d="M${vx * gr} ${vy * gr}l${vx * 24} ${vy * 24}" stroke="#ff6b6b" stroke-width="7" stroke-linecap="round"/></g>
    <text x="240" y="240" text-anchor="middle" fill="#fff">${cidade}, 12h</text></g>`;
  const estacao = `<text x="752" y="92" text-anchor="middle" fill="#bac8ff">no hemisfério sul</text><text x="752" y="126" text-anchor="middle" fill="#fff" style="font-size:28px">${estacaoNoSul(dia)}</text>`;
  const onde = (d: number): [number, number] => {
    const a = (2 * Math.PI * (d - 172)) / 365;
    return [500 - 250 * Math.cos(a), 300 + 140 * Math.sin(a)];
  };
  const terra = (x: number, y: number, r: number, opacidade: number) => {
    // Metade voltada para o Sol iluminada.
    const rumoSol = (Math.atan2(300 - y, 500 - x) * 180) / Math.PI;
    return `<g opacity="${opacidade}"><circle cx="${x}" cy="${y}" r="${r}" fill="#1c3d6e"/><path transform="rotate(${rumoSol} ${x} ${y})" d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z" fill="#74c0fc"/>
      <g transform="rotate(${23.44} ${x} ${y})"><path d="M${x} ${y - r - 18}V${y + r + 18}" stroke="#fff" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="none" stroke="#ffd43b" stroke-width="2"/><text x="${x}" y="${y - r - 22}" text-anchor="middle" fill="#fff">N</text></g></g>`;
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
    ${perto}${estacao}<text x="500" y="40" text-anchor="middle" fill="#fff" style="font-size:24px">${dataDoDia(dia)}</text>
    <text x="500" y="540" text-anchor="middle" fill="#ffd43b">Sol na vertical ao meio-dia na latitude ${Math.abs(declinacao(dia)).toFixed(0)}° ${declinacao(dia) >= 0 ? 'N' : 'S'}</text>
    <text x="500" y="575" text-anchor="middle" fill="#bac8ff">fora de escala: a distância ao Sol quase não muda</text>`;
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
