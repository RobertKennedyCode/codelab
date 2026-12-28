/** Olho em corte, lentes e raios em SVG (texto). Coordenadas 1000 × 600; eixo óptico em y = EIXO. */
import { comprimentoDoOlho, focalizar, LONGE, pupilaMm, tipoDeLente, vergenciaDoObjeto, type Defeito, type Foco } from './calculos';

export const EIXO = 370;
const X_LENTE = 480;
const X_OLHO = 565;
/** Escala interna do olho, exagerada: 25 unidades por milímetro em torno de 22,3 mm. */
export const xInterno = (mm: number) => X_OLHO + 245 + (mm - 22.27) * 25;
export const xObjeto = (d: number) => Math.max(180, X_LENTE - Math.min(d, LONGE) * 560);
export const distanciaEmX = (x: number) => (x <= 185 ? LONGE : Math.min(LONGE, Math.max(0.25, (X_LENTE - x) / 560)));

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

export const DEFS = `<linearGradient id="o-sala" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4ff"/><stop offset="1" stop-color="#cfdcf5"/></linearGradient>
  <radialGradient id="o-vitreo" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#b9dcf5"/></radialGradient>
  <radialGradient id="o-esclera" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3d9d3"/></radialGradient>
  <linearGradient id="o-cristal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd86b" stop-opacity=".85"/></linearGradient>
  <linearGradient id="o-vidro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d0f4ff" stop-opacity=".8"/><stop offset=".5" stop-color="#74c0fc" stop-opacity=".55"/><stop offset="1" stop-color="#d0f4ff" stop-opacity=".8"/></linearGradient>`;

const fundo = (luz = 100) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#o-sala)"/>
  <rect x="-2000" y="520" width="5000" height="3000" fill="#b9966b"/><rect x="-2000" y="520" width="5000" height="10" fill="#8d6e47"/>
  <rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026" opacity="${(1 - luz / 100) * 0.55}"/>`;

/** Globo ocular em corte: a retina acompanha o comprimento do olho. */
function olho(comprimento: number, acomodacao: number, pupila: number, nomes: boolean) {
  const xr = xInterno(comprimento);
  const cx = (X_OLHO + xr) / 2;
  const ry = 132;
  const abre = 10 + pupila * 4.5;
  const grosso = 17 + Math.min(10, acomodacao) * 2.4;
  const xc = X_OLHO + 48;
  const globo = (dx: number, dy: number) => `M${X_OLHO + 22} ${EIXO - 92}C${X_OLHO + 60} ${EIXO - ry - 14} ${xr + dx - 70} ${EIXO - ry - dy} ${xr + dx} ${EIXO}C${xr + dx - 70} ${EIXO + ry + dy} ${X_OLHO + 60} ${EIXO + ry + 14} ${X_OLHO + 22} ${EIXO + 92}`;
  return `<g>
    <path d="M${xr - 6} ${EIXO + 34}q45 10 58 62l-26 8q-14-44-44-44z" fill="#f2c94c" stroke="#a67c00" stroke-width="2"/>
    <path d="${globo(17, 16)}Z" fill="url(#o-esclera)" stroke="#8a7f7a" stroke-width="3"/>
    <path d="${globo(0, 0)}Z" fill="url(#o-vitreo)"/>
    <path d="M${cx} ${EIXO - ry + 13}Q${xr} ${EIXO - 92} ${xr} ${EIXO}Q${xr} ${EIXO + 92} ${cx} ${EIXO + ry - 13}" fill="none" stroke="#e8590c" stroke-width="8" stroke-linecap="round"/>
    <path d="M${X_OLHO + 24} ${EIXO - 92}Q${X_OLHO - 36} ${EIXO} ${X_OLHO + 24} ${EIXO + 92}" fill="#d0ebff" fill-opacity=".75" stroke="#4c8fc4" stroke-width="5"/>
    <path d="M${xc} ${EIXO - 60}L${xc} ${EIXO - 84}M${xc} ${EIXO + 60}L${xc} ${EIXO + 84}" stroke="#c2255c" stroke-width="${9 + Math.min(10, acomodacao)}" stroke-linecap="round"/>
    <ellipse cx="${xc}" cy="${EIXO}" rx="${grosso}" ry="58" fill="url(#o-cristal)" stroke="#b8860b" stroke-width="2.5"/>
    <path d="M${X_OLHO + 20} ${EIXO - 92}V${EIXO - abre}M${X_OLHO + 20} ${EIXO + 92}V${EIXO + abre}" stroke="#2b8a7e" stroke-width="12" stroke-linecap="round"/>
  </g>${nomes ? [
    ['córnea', X_OLHO - 20, EIXO - 120], ['íris', X_OLHO + 10, EIXO + 128], ['cristalino', xc + 62, EIXO - 62], ['retina', xr - 30, EIXO - 120], ['nervo óptico', Math.min(780, xr - 5), EIXO + 26 + 186], ['pupila', X_OLHO - 52, EIXO + 6],
  ].map(([t, x, y]) => texto(String(t), Number(x), Number(y))).join('') : ''}`;
}

/** Luz como pontinhos que correm sobre o raio, da fonte para a retina. */
const raio = (d: string, tempo: number, cor: string) =>
  `<path d="${d}" fill="none" stroke="${cor}" stroke-width="3" opacity=".75"/><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 38" stroke-dashoffset="${-tempo * 60}"/>`;

/** Paisagem que a pessoa vê, borrada conforme a desfocagem. */
export function visao(desfocagem: number, perto: boolean, x: number, y: number) {
  const borrao = Math.min(9, Math.max(0, Math.abs(desfocagem) - 0.25) * 2.6);
  const cena = perto
    ? `<rect width="220" height="124" fill="#fff8e1"/><path d="M110 8v108" stroke="#c9a227" stroke-width="3"/>${[24, 44, 64, 84, 104].map((l) => `<path d="M14 ${l}h80M126 ${l}h80" stroke="#343a40" stroke-width="5" stroke-dasharray="18 4 9 4 26 5"/>`).join('')}`
    : `<rect width="220" height="124" fill="#a5d8ff"/><circle cx="182" cy="26" r="15" fill="#ffd43b"/><path d="M0 90q55-36 110-8t110-10v52H0z" fill="#69b34c"/><rect x="36" y="56" width="48" height="40" fill="#ffc9c9" stroke="#862e2e" stroke-width="3"/><path d="M30 58l30-26 30 26z" fill="#c92a2a"/><rect x="54" y="72" width="12" height="24" fill="#5c3d1e"/><rect x="112" y="34" width="80" height="38" rx="3" fill="#14532d" stroke="#8d6e47" stroke-width="4"/><text x="152" y="60" text-anchor="middle" fill="#fff" style="font-size:18px">A B C</text>`;
  return `<g transform="translate(${x} ${y})"><filter id="o-borrao" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${borrao.toFixed(2)}"/></filter>
    <clipPath id="o-moldura"><rect width="220" height="124" rx="10"/></clipPath>
    <g clip-path="url(#o-moldura)"><g filter="url(#o-borrao)">${cena}</g></g>
    <rect width="220" height="124" rx="10" fill="none" stroke="#14182b" stroke-width="5"/>${texto('o que a pessoa vê', 110, 148)}</g>`;
}

/** Objeto observado: árvore ao longe ou livro de perto. */
function objeto(d: number) {
  const x = xObjeto(d);
  return d > 0.6
    ? `<path d="M${x} 520V${EIXO}" stroke="#7a4f2a" stroke-width="12"/><circle cx="${x}" cy="${EIXO - 28}" r="34" fill="#2f9e44"/><circle cx="${x - 22}" cy="${EIXO - 2}" r="24" fill="#37b24d"/><circle cx="${x + 22}" cy="${EIXO - 2}" r="24" fill="#2b8a3e"/>`
    : `<path d="M${x} 520V${EIXO + 26}" stroke="#495057" stroke-width="6"/><path d="M${x - 24} ${EIXO - 34}l24 10 24-10v52l-24 10-24-10z" fill="#fff" stroke="#c92a2a" stroke-width="5"/><path d="M${x} ${EIXO - 24}v52" stroke="#c92a2a" stroke-width="3"/>`;
}

function lenteDeOculos(grau: number) {
  if (!grau) return `<path d="M${X_LENTE} ${EIXO - 100}V${EIXO + 100}" stroke="#868e96" stroke-width="3" stroke-dasharray="4 10"/>`;
  const f = 3 + Math.abs(grau) * 3.2;
  const d = grau > 0
    ? `M${X_LENTE} ${EIXO - 100}Q${X_LENTE + f * 2} ${EIXO} ${X_LENTE} ${EIXO + 100}Q${X_LENTE - f * 2} ${EIXO} ${X_LENTE} ${EIXO - 100}Z`
    : `M${X_LENTE - 6 - f} ${EIXO - 100}h${12 + f * 2}Q${X_LENTE + 6 - f} ${EIXO} ${X_LENTE + 6 + f} ${EIXO + 100}h${-12 - f * 2}Q${X_LENTE - 6 + f} ${EIXO} ${X_LENTE - 6 - f} ${EIXO - 100}Z`;
  return `<path d="${d}" fill="url(#o-vidro)" stroke="#1c7ed6" stroke-width="3"/>`;
}

export interface CenaDefeito {
  defeito: Defeito;
  distancia: number;
  lente: number;
  tempo: number;
  mostrar: ReadonlySet<string>;
  /** Olho de antes, enquanto ele muda de formato (`q` de 0 a 1). */
  antes?: { foco: Foco; q: number };
}

export function cenaDefeito({ defeito, distancia, lente, tempo, mostrar, antes }: CenaDefeito) {
  const agora = focalizar(defeito, distancia, lente);
  const mistura = (k: 'acomodacao' | 'desfocagem' | 'focoMm' | 'retinaMm') => (antes ? antes.foco[k] + (agora[k] - antes.foco[k]) * antes.q : agora[k]);
  const f: Foco = { ...agora, acomodacao: mistura('acomodacao'), desfocagem: mistura('desfocagem'), focoMm: mistura('focoMm'), retinaMm: mistura('retinaMm') };
  const u = -vergenciaDoObjeto(distancia);
  const xf = xInterno(f.focoMm);
  const xr = xInterno(f.retinaMm);
  const cores = ['#e8590c', '#9c36b5', '#1971c2'];
  const raios = [-48, 0, 48].map((h, i) => {
    const antes = (x: number) => EIXO + h * (1 + ((x - X_LENTE) * u) / 560);
    const h2 = h * (1 + (90 * (u - lente)) / 560);
    const inicio = u ? Math.max(xObjeto(distancia), X_LENTE - 560 / u) : -100;
    // Depois do cristalino o raio segue reto pelo foco até bater na retina.
    const naRetina = EIXO + h2 * (1 - (xr - X_OLHO) / (xf - X_OLHO));
    const caminho = `M${inicio} ${antes(inicio)}L${X_LENTE} ${EIXO + h}L${X_OLHO} ${EIXO + h2}L${xr} ${naRetina}`;
    const alem = xf > xr + 2 ? `<path d="M${xr} ${naRetina}L${xf} ${EIXO}" fill="none" stroke="${cores[i]}" stroke-width="3" stroke-dasharray="6 6"/>` : '';
    return raio(caminho, tempo, cores[i]) + (mostrar.has('foco') ? alem : '');
  }).join('');
  const borrao = Math.abs(96 * (1 - (xr - X_OLHO) / (xf - X_OLHO)));
  const marca = mostrar.has('foco')
    ? `<circle cx="${xf}" cy="${EIXO}" r="9" fill="#ffe066" stroke="#c92a2a" stroke-width="4"/>${texto(`foco ${f.onde}`, Math.min(700, xf), EIXO - 180)}${f.onde === 'na retina' ? '' : `<path d="M${xr + 4} ${EIXO - borrao / 2}v${Math.max(4, borrao)}" stroke="#c92a2a" stroke-width="10" stroke-linecap="round"/>`}`
    : '';
  return `${fundo()}${objeto(distancia)}${olho(f.retinaMm, f.acomodacao, 4, mostrar.has('nomes'))}${raios}${lenteDeOculos(lente)}${marca}
    ${visao(f.desfocagem, distancia <= 0.6, 150, 40)}
    ${texto(distancia >= LONGE ? 'longe (6 m ou mais)' : distancia < 1 ? `${Math.round(distancia * 100)} cm` : `${distancia.toFixed(1).replace('.', ',')} m`, Math.max(270, xObjeto(distancia)), 560)}
    ${texto(lente ? `lente ${tipoDeLente(lente)}` : 'sem lente', X_LENTE, EIXO + 135)}
    ${mostrar.has('esforco') ? `<g transform="translate(640 60)">${texto('esforço do cristalino', 100, 0)}<rect x="10" y="14" width="180" height="20" rx="10" fill="#fff" stroke="#14182b" stroke-width="3"/><rect x="13" y="17" width="${(174 * Math.min(8, f.acomodacao)) / 8}" height="14" rx="7" fill="#c2255c"/></g>` : ''}
    ${texto('fora de escala', 560, 588)}`;
}

export interface CenaImagem {
  tempo: number;
  luz: number;
  mostrar: ReadonlySet<string>;
  /** De 0 a 1: um pulso de luz vai da vela ao cérebro. */
  viagem?: number;
}

const ETAPAS: Array<[peso: number, frase: string]> = [
  [2, 'A luz sai da vela'], [1.1, '1. Atravessa a córnea'], [1.1, '2. Passa pela pupila'], [1.3, '3. O cristalino foca'],
  [1.6, '4. Chega à retina, invertida'], [2.2, '5. O nervo óptico leva o sinal'], [1.8, '6. O cérebro entende: em pé!'],
];
const PESO = ETAPAS.reduce((s, [p]) => s + p, 0);
/** Etapa da viagem da luz e quanto dela já passou. */
export function etapaDaLuz(v: number) {
  let resto = Math.min(0.9999, Math.max(0, v)) * PESO;
  let i = 0;
  while (resto >= ETAPAS[i][0]) resto -= ETAPAS[i++][0];
  return { i, f: resto / ETAPAS[i][0], frase: ETAPAS[i][1] };
}
const curva = (a: number[], b: number[], c: number[], f: number) => [0, 1].map((k) => (1 - f) ** 2 * a[k] + 2 * f * (1 - f) * b[k] + f * f * c[k]);
/** O olho visto de frente: a íris abre e fecha a pupila. */
const deFrente = (mm: number, x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-92 0Q0-88 92 0Q0 78-92 0z" fill="#fff" stroke="#14182b" stroke-width="5"/><circle r="43" fill="#2b8a7e" stroke="#14513f" stroke-width="4"/>${Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15})" d="M0-40V-24" stroke="#63e6be" stroke-width="2.5"/>`).join('')}<circle r="${(mm * 4.4).toFixed(1)}" fill="#0b1026"/><circle cx="-13" cy="-14" r="7" fill="#fff"/><path d="M-96-12Q0-104 96-12" fill="none" stroke="#3b2314" stroke-width="7" stroke-linecap="round"/></g>${texto('de frente', x, y + 78)}`;

/** Como vemos: a imagem chega invertida à retina e o cérebro a interpreta. */
export function cenaImagem({ tempo, luz, mostrar: pedidos, viagem }: CenaImagem) {
  const mostrar = viagem === undefined ? pedidos : new Set([...pedidos, 'cerebro', 'imagem']);
  const sobe = Math.sin(tempo * 1.4) * 22;
  const topo = EIXO - 90 + sobe;
  const base = EIXO + 50 + sobe;
  const xo = 215;
  const xr = xInterno(comprimentoDoOlho(0));
  const no = X_OLHO + 30;
  const imagem = (y: number) => EIXO + ((EIXO - y) * (xr - no)) / (no - xo);
  const vela = (x: number, pe: number, altura: number, opacidade = 1) => `<g opacity="${opacidade}"><path d="M${x} ${pe}v${-altura * 0.72}" stroke="#e8590c" stroke-width="${Math.abs(altura) / 8}" stroke-linecap="round"/><path d="M${x} ${pe - altura}q${altura / 7} ${altura / 5} 0 ${altura / 4}q${-altura / 7} ${-altura / 20} 0 ${-altura / 4}z" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/></g>`;
  const nervo = `M${xr + 8} ${EIXO + 44}q50 16 56 56t-60 54q-150 26-290-4`;
  let pulso = '';
  if (viagem !== undefined) {
    const { i, f, frase } = etapaDaLuz(viagem);
    const xs = [xo, X_OLHO - 8, X_OLHO + 18, X_OLHO + 48, xr];
    let [x, y] = [470, 525];
    if (i < 4 || (i === 4 && f < 0.5)) {
      x = i === 4 ? xs[3] + (xr - xs[3]) * f * 2 : i === 0 ? xo + (xs[1] - xo) * f : xs[i] + (xs[Math.min(4, i + (i === 3 ? 0 : 1))] - xs[i]) * Math.min(1, f * 2);
      y = topo + ((EIXO - topo) * (x - xo)) / (no - xo);
    } else if (i === 4) [x, y] = [xr, imagem(topo)];
    else if (i === 5) {
      const [sx, sy] = [xr + 8, EIXO + 44];
      const p = ([a, b]: number[]) => [sx + a, sy + b];
      const g = f * 3;
      [x, y] = g < 0.6 ? curva(p([0, 0]), p([50, 16]), p([56, 56]), g / 0.6) : g < 1.2 ? curva(p([56, 56]), p([62, 96]), p([-4, 110]), (g - 0.6) / 0.6) : curva(p([-4, 110]), p([-154, 136]), p([-294, 106]), (g - 1.2) / 1.8);
    }
    const bate = 1 + 0.25 * Math.sin(tempo * 9);
    pulso = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(26 * bate).toFixed(1)}" fill="${i > 4 ? '#ff6b9d' : '#ffd43b'}" opacity=".45"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${i > 4 ? '#c2255c' : '#ffe066'}" stroke="#14182b" stroke-width="3"/>
      <rect x="420" y="14" width="440" height="50" rx="12" fill="#ffe066" stroke="#14182b" stroke-width="4"/>${texto(frase, 640, 47)}`;
  }
  const lampada = `<path d="M480-600V34" stroke="#495057" stroke-width="4"/><circle cx="480" cy="78" r="${60 + luz * 0.5}" fill="#ffe066" opacity="${(luz / 260).toFixed(2)}"/><path d="M448 66q4-34 32-34t32 34z" fill="#495057"/><circle cx="480" cy="72" r="15" fill="${luz > 25 ? '#ffe066' : '#adb5bd'}" stroke="#495057" stroke-width="3"/>`;
  return `${fundo(luz)}${viagem === undefined ? lampada : ''}${deFrente(pupilaMm(luz), 260, 110)}${olho(comprimentoDoOlho(0), 2, pupilaMm(luz), mostrar.has('nomes'))}
    ${vela(xo, base, 140)}
    ${raio(`M${xo} ${topo}L${no} ${EIXO}L${xr} ${imagem(topo)}`, tempo, '#d9480f')}${raio(`M${xo} ${base}L${no} ${EIXO}L${xr} ${imagem(base)}`, tempo, '#1971c2')}
    ${mostrar.has('imagem') ? vela(xr - 8, imagem(base), imagem(base) - imagem(topo), 0.95) + texto('imagem invertida', xr - 80, EIXO - 165) : ''}
    ${mostrar.has('cerebro') ? `<path d="${nervo}" fill="none" stroke="#f2c94c" stroke-width="9"/><path d="${nervo}" fill="none" stroke="#c2255c" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 44" stroke-dashoffset="${-tempo * 90}"/>
      <path d="M430 500q-40-4-36 30-10 30 34 34 20 22 54 4 46 8 46-28 8-34-34-34-20-22-64-6z" fill="#f7a8c4" stroke="#a61e4d" stroke-width="3"/><path d="M420 526q20-20 40 0t40-2M440 548q20-14 44 0" fill="none" stroke="#a61e4d" stroke-width="3"/>
      ${texto('cérebro:', 285, 505)}${texto('interpreta em pé', 285, 535)}` : ''}
    ${texto(`pupila: ${pupilaMm(luz).toFixed(1).replace('.', ',')} mm`, 690, 130)}${pulso}`;
}
