/** Cenas do jardim e dos gráficos em SVG (texto). Coordenadas 1000 × 600. */
import { area, perimetro } from './calculos';

export const texto = (t: string, x: number, y: number, estilo = '', cor = '#14182b') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${cor}" stroke="#fff" stroke-width="5" paint-order="stroke" style="${estilo}">${t}</text>`;

export const DEFS = `<pattern id="p-grama" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#7cc35a"/><path d="M8 16l3-9 3 9M30 38l3-9 3 9M36 10l2-6 2 6M12 34l2-6 2 6" stroke="#4f9a36" stroke-width="2" fill="none"/></pattern>`;
const gramado = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#p-grama)"/>';

export const UNIDADE = 46;
export const ORIGEM = { x: 270, y: 530 };

const flor = (x: number, y: number, cor: string) =>
  `<g fill="${cor}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x + 6 * Math.cos((a * Math.PI) / 180)}" cy="${y + 6 * Math.sin((a * Math.PI) / 180)}" r="4.5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="3.5" fill="#ffd43b"/>`;

/** Um canteiro de 1 m × 1 m. */
function canteiro(x: number, y: number, u: number, par: boolean) {
  const cores = ['#fff', '#ff8787', '#da77f2', '#74c0fc'];
  return `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${par ? '#9a6638' : '#83552e'}" stroke="#f4e0c0" stroke-width="2"/>
    <ellipse cx="${x + u * 0.3}" cy="${y + u * 0.68}" rx="${u * 0.15}" ry="${u * 0.08}" fill="#51b045" transform="rotate(-30 ${x + u * 0.3} ${y + u * 0.68})"/>${flor(x + u * 0.5, y + u * 0.45, cores[(Math.round(x + y) % 4 + 4) % 4])}`;
}

/** Ponto da cerca a `d` metros da saída, no canto de baixo, à esquerda; anda no sentido anti-horário. */
function naCerca(d: number, lado: number, x: number, base: number, u: number) {
  const [trecho, r] = [Math.min(3, Math.floor(d / lado)), Math.min(d, 4 * lado - 1e-6) % lado];
  return trecho === 0 ? [x + r * u, base] : trecho === 1 ? [x + lado * u, base - r * u] : trecho === 2 ? [x + (lado - r) * u, base - lado * u] : [x, base - (lado - r) * u];
}
/** Cerca com uma estaca a cada metro: são 4 × lado trechos de 1 m. */
function cerca(x: number, y: number, lado: number, u: number) {
  const t = lado * u;
  const estacas = Array.from({ length: lado }, (_, i) => {
    const d = i * u;
    return [[x + d, y], [x + t, y + d], [x + t - d, y + t], [x, y + t - d]];
  }).flat();
  return `<rect x="${x}" y="${y}" width="${t}" height="${t}" fill="none" stroke="#fff" stroke-width="7"/><rect x="${x}" y="${y}" width="${t}" height="${t}" fill="none" stroke="#a5672f" stroke-width="2"/>${estacas.map(([px, py]) => `<rect x="${px - 6}" y="${py - 9}" width="12" height="18" rx="4" fill="#e8b16b" stroke="#5c3d1e" stroke-width="2.5"/>`).join('')}`;
}

function jardim(x: number, base: number, lado: number, u: number, numerar = false, plantados = lado * lado, comCerca = true) {
  const y = base - lado * u;
  let s = '';
  for (let l = 0; l < lado; l++)
    for (let c = 0; c < lado; c++) {
      const cx = x + c * u;
      const cy = base - (l + 1) * u;
      const k = l * lado + c;
      if (k >= plantados) { s += `<rect x="${cx}" y="${cy}" width="${u}" height="${u}" fill="#a98a5f" stroke="#f4e0c0" stroke-width="2"/>`; continue; }
      s += canteiro(cx, cy, u, (l + c) % 2 === 0);
      if (numerar) s += texto(String(l * lado + c + 1), cx + u / 2, cy + u / 2 + 7, `font-size:${Math.min(20, u * 0.45)}px`);
    }
  return s + (comCerca ? cerca(x, y, lado, u) : '');
}

const jardineiro = (x: number, y: number, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><ellipse cy="52" rx="42" ry="10" fill="#14182b" opacity=".2"/><path d="M-14 50V14M14 50V14" stroke="#364fc7" stroke-width="15"/><rect x="-26" y="-32" width="52" height="54" rx="18" fill="#e8590c"/><path d="M-24-20L-44 12M24-20L40-2" stroke="#e8b48c" stroke-width="11" stroke-linecap="round"/><circle cy="-52" r="21" fill="#e8b48c"/><circle cx="-7" cy="-52" r="2.5"/><circle cx="7" cy="-52" r="2.5"/><path d="M-8-43q8 7 16 0" fill="none" stroke="#14182b" stroke-width="2"/><ellipse cy="-68" rx="36" ry="9" fill="#f4c95d" stroke="#8a6500"/><path d="M-19-70q19-30 38 0z" fill="#f4c95d" stroke="#8a6500"/><path d="M40-2h22v20H40z" fill="#4dabf7" stroke="#1864ab" stroke-width="3"/><path d="M62 4l18-12" stroke="#1864ab" stroke-width="5"/></g>`;

const arvore = (x: number, y: number) => `<ellipse cx="${x}" cy="${y + 6}" rx="44" ry="11" fill="#14182b" opacity=".18"/><path d="M${x} ${y}v-52" stroke="#7a4a21" stroke-width="16"/><g fill="#2f9e44" stroke="#1b5e2a" stroke-width="3"><circle cx="${x - 26}" cy="${y - 66}" r="30"/><circle cx="${x + 26}" cy="${y - 66}" r="30"/><circle cx="${x}" cy="${y - 92}" r="36"/></g><g fill="#e03131"><circle cx="${x - 24}" cy="${y - 68}" r="6"/><circle cx="${x + 18}" cy="${y - 92}" r="6"/><circle cx="${x + 24}" cy="${y - 58}" r="6"/></g>`;
const casa = `<g transform="translate(808 372)"><path d="M-52 0V-58H52V0z" fill="#ffe8cc" stroke="#8a4b12" stroke-width="3"/><path d="M-64-56L0-104L64-56z" fill="#e8590c" stroke="#7a2e04" stroke-width="3"/><path d="M-14 0v-34h28V0z" fill="#a9653a"/><path d="M-40-44h18v18h-18zM22-44h18v18H22z" fill="#a5d8ff" stroke="#1864ab" stroke-width="2"/></g>`;
/** Terreno de 10 m × 10 m, onde o jardim cresce. */
const terreno = `<g stroke="#fff" stroke-width="1.5" opacity=".55" fill="none">${Array.from({ length: 11 }, (_, i) => `<path d="M${ORIGEM.x + i * UNIDADE} ${ORIGEM.y}v${-10 * UNIDADE}M${ORIGEM.x} ${ORIGEM.y - i * UNIDADE}h${10 * UNIDADE}"/>`).join('')}</g>`;

/** `acao`: o jardineiro contornando o jardim ou plantando; `f` de 0 a 1. */
export function cenaJardim(lado: number, mostrar: ReadonlySet<string>, acao?: { tipo: 'cercar' | 'plantar'; f: number }) {
  const t = lado * UNIDADE;
  const { x, y } = ORIGEM;
  const cercando = acao?.tipo === 'cercar';
  const plantando = acao?.tipo === 'plantar';
  const metros = cercando ? acao.f * perimetro(lado) : 0;
  const plantas = plantando ? Math.min(area(lado), Math.floor(acao.f * area(lado) + 1e-6)) : area(lado);
  let trabalho = '';
  let homem = jardineiro(805, 500);
  if (cercando) {
    // Cada metro de cerca é posto conforme ele passa.
    for (let m = 0; m < metros; m++) {
      const [ax, ay] = naCerca(m, lado, x, y, UNIDADE);
      const [bx, by] = naCerca(Math.min(m + 0.999, metros), lado, x, y, UNIDADE);
      trabalho += `<path d="M${ax} ${ay}L${bx} ${by}" stroke="#fff" stroke-width="9"/><path d="M${ax} ${ay}L${bx} ${by}" stroke="#a5672f" stroke-width="3"/><rect x="${ax - 6}" y="${ay - 10}" width="12" height="20" rx="4" fill="#e8b16b" stroke="#5c3d1e" stroke-width="2.5"/>`;
    }
    const [hx, hy] = naCerca(metros, lado, x, y, UNIDADE);
    homem = jardineiro(hx, hy - 22 - 4 * Math.abs(Math.sin(metros * Math.PI)), 0.62);
  } else if (plantando) {
    const k = Math.min(area(lado) - 1, plantas);
    homem = jardineiro(x + ((k % lado) + 0.5) * UNIDADE, y - (Math.floor(k / lado) + 0.5) * UNIDADE - 14, 0.55);
  }
  const placar = acao ? `<rect x="742" y="60" width="124" height="118" rx="14" fill="#fff" stroke="#14182b" stroke-width="4"/>${texto(cercando ? 'cerca' : 'canteiros', 804, 94)}${texto(cercando ? `${Math.floor(metros + 1e-6)} m` : `${plantas} m²`, 804, 142, 'font-size:36px', cercando ? '#8a4b12' : '#1b6e2a')}` : '';
  return `${gramado}${terreno}${arvore(175, 190)}${arvore(182, 360)}${casa}${jardim(x, y, lado, UNIDADE, mostrar.has('numeros') || plantando, plantas, !cercando)}${trabalho}${homem}${placar}
    <path d="M${x} ${y + 24}h${t}M${x} ${y + 16}v16M${x + t} ${y + 16}v16M${x - 24} ${y}v${-t}M${x - 32} ${y}h16M${x - 32} ${y - t}h16" stroke="#14182b" stroke-width="4" fill="none"/>
    ${texto(`${lado} m`, x + t / 2, y + 56, 'font-size:28px')}${texto(`${lado} m`, x - 58, y - t / 2 + 8, 'font-size:28px')}
    ${mostrar.has('medidas') && !acao ? `<rect x="742" y="90" width="124" height="176" rx="14" fill="#fff" stroke="#14182b" stroke-width="3"/>${texto('cerca', 804, 122)}${texto(`${perimetro(lado)} m`, 804, 160, 'font-size:32px', '#8a4b12')}${texto('canteiros', 804, 208)}${texto(`${area(lado)} m²`, 804, 246, 'font-size:32px', '#1b6e2a')}` : ''}`;
}

/* ---------- Gráficos ---------- */
function grafico(x0: number, titulo: string, f: (l: number) => number, teto: number, lado: number, cor: string, mostrar: ReadonlySet<string>) {
  const base = 500;
  const largura = 290;
  const altura = 370;
  const px = (l: number) => x0 + (l / 10) * largura;
  const py = (v: number) => base - (v / teto) * altura;
  const linhas = [1, 2, 3, 4].map((i) => {
    const v = (teto * i) / 4;
    return `<path d="M${x0} ${py(v)}h${largura}" stroke="#d0d7e8"/><text x="${x0 - 22}" y="${py(v) + 6}" text-anchor="middle" fill="#14182b">${v}</text>`;
  }).join('');
  const marcas = [0, 2, 4, 6, 8, 10].map((l) => `<path d="M${px(l)} ${base}v7" stroke="#14182b" stroke-width="2"/><text x="${px(l)}" y="${base + 30}" text-anchor="middle" fill="#14182b">${l}</text>`).join('');
  const pontos = Array.from({ length: lado }, (_, i) => i + 1);
  const curva = mostrar.has('linhas') ? `<path d="M${Array.from({ length: 101 }, (_, i) => `${px(i / 10)} ${py(f(i / 10))}`).join('L')}" fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="9 6"/>` : '';
  const degraus = `<path d="M${px(lado)} ${base}V${py(f(lado))}H${x0}" fill="none" stroke="${cor}" stroke-width="2"/>`;
  return `${linhas}${marcas}<path d="M${x0} ${py(teto) - 16}V${base}H${x0 + largura + 16}" fill="none" stroke="#14182b" stroke-width="3"/>
    ${curva}${degraus}${pontos.map((l) => `<circle cx="${px(l)}" cy="${py(f(l))}" r="${l === lado ? 10 : 6}" fill="${cor}" stroke="#14182b" stroke-width="2"/>`).join('')}
    ${mostrar.has('valores') ? pontos.map((l) => texto(String(f(l)), px(l) - 14, py(f(l)) - 9, 'font-size:18px')).join('') : ''}
    ${texto(titulo, x0 + largura / 2, 82, 'font-size:25px', cor)}${texto('lado (m)', x0 + largura / 2, base + 62)}`;
}

export function cenaGraficos(lado: number, mostrar: ReadonlySet<string>) {
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fbfcff"/>
    ${grafico(185, 'Perímetro (m)', perimetro, 40, lado, '#a3510d', mostrar)}
    ${grafico(560, 'Área (m²)', area, 100, lado, '#1b6e2a', mostrar)}`;
}

/* ---------- Ampliar e reduzir ---------- */
export function cenaComparar(lado: number, fator: number, mostrar: ReadonlySet<string>, revelado: boolean, f = 1) {
  const novo = lado * fator;
  // A mesma unidade para os dois quadrados, a maior que couber na tela.
  const u = Math.min(70, 340 / Math.max(lado, novo), 560 / (lado + novo));
  const base = 480;
  const x1 = 170;
  const x2 = 850 - novo * u;
  // As cópias do menor cabem dentro do maior: contam quantas vezes a área mudou.
  const [menor, xMaior, maior] = fator > 1 ? [lado, x2, novo] : [novo, x1, lado];
  let copias = '';
  if (mostrar.has('copias')) {
    const n = maior / menor;
    for (let l = 0; l < n; l++)
      for (let c = 0; c < n; c++) {
        // As cópias entram uma de cada vez, para dar para contar.
        if (l * n + c + 1 > Math.ceil(f * n * n)) continue;
        const x = xMaior + c * menor * u;
        const y = base - (l + 1) * menor * u;
        copias += `<rect x="${x + 3}" y="${y + 3}" width="${menor * u - 6}" height="${menor * u - 6}" fill="#ffe066" fill-opacity=".25" stroke="#ffe066" stroke-width="5" stroke-dasharray="10 5"/>${texto(String(l * n + c + 1), x + (menor * u) / 2, y + (menor * u) / 2 + 10, 'font-size:28px')}`;
      }
  }
  const bloco = (x: number, l: number, nome: string) =>
    `${jardim(x, base, l, u)}${texto(nome, x + (l * u) / 2, base + 40, 'font-size:24px')}${texto(`lado ${l} m`, x + (l * u) / 2, base + 70)}
     ${mostrar.has('medidas') ? texto(`P = ${perimetro(l)} m · A = ${area(l)} m²`, x + Math.max((l * u) / 2, 95), base - l * u - 24) : ''}`;
  // Antes da previsão, o resultado fica escondido: o desenho entregaria a resposta.
  if (!revelado) return `${gramado}${bloco(x1, lado, 'antes')}<rect x="590" y="${base - 230}" width="230" height="230" rx="14" fill="#8a5a2b" fill-opacity=".55" stroke="#fff" stroke-width="5" stroke-dasharray="16 12"/>${texto('?', 705, base - 85, 'font-size:90px')}${texto('depois', 705, base + 40, 'font-size:24px')}${texto('faça a previsão', 705, base + 70)}`;
  return `${gramado}${bloco(x1, lado, 'antes')}${bloco(x2, novo, 'depois')}${copias}`;
}
