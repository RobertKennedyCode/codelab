/** Cenas de luz e cores, em SVG (texto). */
import { bancadaDeMadeira, letra, livros, placa } from '../laboratorio';
import { COLUNAS, css, FILTROS, LINHAS, nomeDaCor, nomeDaLuz, OBJETOS, objeto, refletir, somar, sombra, trechos, type IdFiltro, type RGB } from './calculos';

export interface Ponto { x: number; y: number }
export const pura = (i: number, v: number): RGB => [i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0];
export const NOMES_LUZ = ['vermelha', 'verde', 'azul'];
const fundoTodo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
/** Texto claro sobre plaquinha escura: legível em cima de qualquer cor de luz. */
const rotulo = (t: string, x: number, y: number, tam = 20) => {
  const l = t.length * tam * 0.56 + 18;
  return `<rect x="${(x - l / 2).toFixed(1)}" y="${y - tam}" width="${l.toFixed(1)}" height="${tam * 1.4}" rx="7" fill="#14182b" opacity=".86"/>${letra(t, x, y, tam, '#ffffff')}`;
};

/* ---------- Teatro: três refletores ---------- */
export const RAIO = 125;
/** Posição da alça de cada foco em relação ao centro dele. */
export const ALCA: Ponto[] = [{ x: -90, y: -60 }, { x: 90, y: -60 }, { x: 0, y: 104 }];
const REFLETOR = [260, 740, 500];
const cortina = (x0: number, n: number) => Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * 30} -400h30V520q-15 12-30 0z" fill="${i % 2 ? '#8f1d1d' : '#a92525'}"/>`).join('');
export const teatro = () => `${fundoTodo('#171018')}<rect x="150" y="78" width="700" height="432" fill="#050507"/><rect x="-2000" y="510" width="5000" height="1500" fill="#7a4a21"/><path d="M-2000 510H3000M-2000 540H3000M-2000 575H3000" stroke="#5a3415" stroke-width="3"/>`
  + `${cortina(-900, 35)}${cortina(850, 35)}<rect x="-2000" y="24" width="5000" height="14" fill="#6c757d"/><path d="${Array.from({ length: 60 }, (_, i) => `M${-700 + i * 40} 38l20 18 20-18`).join('')}" fill="none" stroke="#6c757d" stroke-width="5"/><rect x="-2000" y="54" width="5000" height="8" fill="#6c757d"/>`
  + Array.from({ length: 17 }, (_, i) => `<g fill="#0a0709"><circle cx="${-30 + i * 66 + (i % 2) * 14}" cy="${584 - (i % 3) * 5}" r="21"/><ellipse cx="${-30 + i * 66 + (i % 2) * 14}" cy="${634 - (i % 3) * 5}" rx="34" ry="34"/></g>`).join('');
function refletor(x: number, alvo: Ponto, cor: string, acesa: boolean) {
  const ang = (Math.atan2(alvo.x - x, alvo.y - 74) * -180) / Math.PI;
  return `<g transform="translate(${x} 66) rotate(${ang.toFixed(1)})"><path d="M-15-6h30l9 40h-48z" fill="#343a40" stroke="#ced4da" stroke-width="2.5"/><ellipse cy="35" rx="23" ry="7" fill="${acesa ? cor : '#212529'}" stroke="#ced4da" stroke-width="2.5"/></g>`;
}
export function misturar(luz: RGB, focos: Ponto[], nomes: boolean) {
  const feixe = focos.map((f, i) => {
    if (!luz[i]) return '';
    const x = REFLETOR[i];
    const c = Math.hypot(f.x - x, f.y - 90) || 1;
    const [nx, ny] = [((f.y - 90) / c) * RAIO * 0.97, (-(f.x - x) / c) * RAIO * 0.97];
    return `<path d="M${x - 12} 96L${(f.x - nx).toFixed(1)} ${(f.y - ny).toFixed(1)}L${(f.x + nx).toFixed(1)} ${(f.y + ny).toFixed(1)}L${x + 12} 96z" fill="${css(pura(i, luz[i]))}" opacity=".13"/>`;
  }).join('');
  const discos = focos.map((f, i) => !luz[i] ? '' : `<circle cx="${f.x}" cy="${f.y}" r="${RAIO}" fill="${css(pura(i, luz[i]))}" class="soma"/>`).join('');
  let nome = '';
  if (nomes) {
    const dentro = (p: Ponto) => focos.map((f) => Math.hypot(f.x - p.x, f.y - p.y) < RAIO - 12);
    const vistos = new Set<string>();
    const centro = { x: (focos[0].x + focos[1].x + focos[2].x) / 3, y: (focos[0].y + focos[1].y + focos[2].y) / 3 };
    const lugares = [centro, ...[[0, 1, 2], [1, 2, 0], [0, 2, 1]].map(([a, b, fora]) => {
      const m = { x: (focos[a].x + focos[b].x) / 2, y: (focos[a].y + focos[b].y) / 2 };
      const d = Math.hypot(m.x - focos[fora].x, m.y - focos[fora].y) || 1;
      // Afasta do terceiro foco até sair dele, se couber na interseção dos dois.
      const falta = Math.max(0, RAIO + 48 - d);
      return { x: m.x + ((m.x - focos[fora].x) / d) * falta, y: m.y + ((m.y - focos[fora].y) / d) * falta };
    }), ...focos.map((f, i) => ({ x: f.x + ALCA[i].x * 0.42, y: f.y + ALCA[i].y * 0.5 }))];
    for (const p of lugares) {
      const quais = dentro(p);
      const chave = quais.join();
      const cor = nomeDaLuz(somar(...quais.map((q, i) => pura(i, q ? luz[i] : 0))));
      if (vistos.has(chave) || !quais.includes(true) || cor === 'nenhuma luz') continue;
      vistos.add(chave);
      nome += rotulo(cor, p.x, p.y + 7, 19);
    }
  }
  return `${feixe}<g class="isolado"><rect x="150" y="78" width="700" height="432" fill="#050507" opacity="0"/>${discos}</g>${focos.map((f, i) => refletor(REFLETOR[i], f, css(pura(i, 1)), luz[i] > 0)).join('')}${nome}`;
}
export const alcaDoFoco = (i: number) => `<circle r="22" fill="#14182b" stroke="#fff" stroke-width="3.5"/><circle r="14" fill="${css(pura(i, 1))}"/>${letra(['R', 'G', 'B'][i], 0, 7, 19, i === 1 ? '#000' : '#fff')}<circle class="pega" r="32"/>`;

/* ---------- Sombras coloridas ---------- */
export const LAMPADAS = [230, 500, 770];
export const CHAO = 470;
const VULTO = 'M-22 0L-12-86Q-34-108-30-160L-66-206 -50-220 -16-182A30 30 0 1 1 16-182L62-146 52-128 28-154Q34-108 12-86L26 0H8L0-74-6 0z';
export function sombras(luz: RGB, x: number, d: number, nomes: boolean) {
  const vultos = LAMPADAS.map((l) => sombra(x, l, d));
  const falta = ['#00ffff', '#ff00ff', '#ffff00'];
  const marca = vultos.map(({ x: xs, escala }, i) => {
    const cor = nomeDaLuz(luz.map((v, j) => (j === i ? 0 : v)) as RGB);
    return luz[i] ? rotulo(cor, Math.min(830, Math.max(170, xs)), CHAO - 246 * escala - 8 - (i === 1 ? 30 : 0), 19) : '';
  }).join('');
  return `<g class="isolado"><rect x="-2000" y="-2000" width="5000" height="${2000 + CHAO}" fill="${css(luz)}"/>${vultos.map(({ x: xs, escala }, i) => `<path d="${VULTO}" transform="translate(${xs.toFixed(1)} ${CHAO}) scale(${escala.toFixed(3)})" fill="${falta[i]}" class="retira"/>`).join('')}</g>
    <rect x="-2000" y="${CHAO}" width="5000" height="2000" fill="#3b3f4a"/><rect x="-2000" y="${CHAO}" width="5000" height="8" fill="#22252d"/>
    ${nomes ? marca : ''}${LAMPADAS.map((l, i) => `<g transform="translate(${l} 556)"><path d="M-26 26h52l-10-20h-32z" fill="#14182b"/><ellipse rx="27" ry="15" fill="#495057" stroke="#fff" stroke-width="2.5"/><ellipse rx="19" ry="9" fill="${luz[i] ? css(pura(i, 1)) : '#212529'}"/></g>`).join('')}
    ${letra(`boneco a ${String(d).replace('.', ',')} m da parede`, 500, 512, 20, '#ffffff')}`;
}
export const boneco = `<path d="${VULTO}" fill="#495057" stroke="#14182b" stroke-width="5" stroke-linejoin="round"/><path class="pega" d="M-70-260H70V0H-70z"/>`;

/* ---------- Filtros ---------- */
export const ENCAIXES = [390, 590];
const EIXO = 262;
const FAIXA = [-34, 0, 34];
const ESTANTE = { x: 230, passo: 108, y: 540 };
export const casaDoFiltro = (i: number): Ponto => ({ x: ESTANTE.x + i * ESTANTE.passo, y: ESTANTE.y });
export const lugarNoFeixe = (s: number): Ponto => ({ x: ENCAIXES[s], y: EIXO });
/** Bolinhas que andam de um ponto a outro: a luz em movimento. */
function pontos(x1: number, y1: number, x2: number, y2: number, cor: string, t: number, forca: number) {
  if (forca <= 0) return '';
  const c = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(1, Math.round(c / 42));
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${cor}" stroke-width="3" opacity="${(0.4 * forca).toFixed(2)}"/>` + Array.from({ length: n }, (_, k) => {
    const s = ((((t * 160) / c + k / n) % 1) + 1) % 1;
    return `<circle cx="${(x1 + (x2 - x1) * s).toFixed(1)}" cy="${(y1 + (y2 - y1) * s).toFixed(1)}" r="7" fill="${cor}" stroke="#fff" stroke-width="1.2" opacity="${(0.35 + 0.65 * forca).toFixed(2)}"/>`;
  }).join('');
}
export const bancoOptico = () => `${fundoTodo('#1f2533')}<path d="M-2000 120H3000M-2000 250H3000M-2000 380H3000" stroke="#2a3245" stroke-width="3"/>${bancadaDeMadeira(440)}${livros(40, 442)}
  <rect x="150" y="414" width="700" height="28" rx="4" fill="#868e96" stroke="#14182b" stroke-width="3"/>${ENCAIXES.map((x, i) => `<path d="M${x} 414V380" stroke="#adb5bd" stroke-width="12"/><rect x="${x - 17}" y="${EIXO - 112}" width="34" height="224" rx="8" fill="none" stroke="#adb5bd" stroke-width="5" stroke-dasharray="10 7"/>${letra(`${i + 1}º filtro`, x, EIXO - 124, 20, '#fff')}`).join('')}
  <path d="M218 414v-60M800 414v-40" stroke="#adb5bd" stroke-width="14"/><rect x="172" y="478" width="656" height="116" rx="10" fill="#5a3415" stroke="#14182b" stroke-width="3"/>`;
export function filtros(luz: RGB, postos: readonly IdFiltro[], t: number, ver: { nomes: boolean; quanto: boolean }) {
  const fases = trechos(luz, postos);
  const marcos = [246, ENCAIXES[0], ENCAIXES[1], 786];
  const raios = [0, 1, 2].map((i) => fases.map((f, k) => pontos(marcos[k], EIXO + FAIXA[i], marcos[k + 1], EIXO + FAIXA[i], css(pura(i, 1)), t, f[i])).join('')).join('');
  const sai = fases[2];
  // Quanto de cada cor segue em cada trecho.
  const barras = ver.quanto ? fases.map((f, k) => {
    const x = (marcos[k] + marcos[k + 1]) / 2;
    return `<rect x="${x - 46}" y="34" width="92" height="66" rx="8" fill="#0b1020" stroke="#adb5bd" stroke-width="2"/>` + f.map((v, i) => `<rect x="${x - 34 + i * 25}" y="${(92 - v * 48).toFixed(1)}" width="18" height="${(v * 48).toFixed(1)}" fill="${css(pura(i, 1))}"/><path d="M${x - 34 + i * 25} 93h18" stroke="#fff" stroke-width="2"/>`).join('');
  }).join('') : '';
  return `<rect x="146" y="${EIXO - 60}" width="92" height="120" rx="12" fill="#343a40" stroke="#ced4da" stroke-width="4"/><path d="M164 ${EIXO - 60}v-16h50v16M160 ${EIXO - 30}h36M160 ${EIXO - 14}h36" fill="none" stroke="#ced4da" stroke-width="4"/><ellipse cx="238" cy="${EIXO}" rx="13" ry="52" fill="${css(luz)}" stroke="#ced4da" stroke-width="4"/>${raios}
    <path d="M790 ${EIXO - 118}l44-18v272l-44-18z" fill="#dee2e6" stroke="#14182b" stroke-width="4"/><path d="M790 ${EIXO - 118}l44-18v272l-44-18z" fill="#000" opacity=".72"/><ellipse cx="812" cy="${EIXO}" rx="17" ry="62" fill="${css(sai)}"/>${barras}
    ${ver.nomes ? rotulo(nomeDaLuz(sai), 780, 160, 21) + rotulo(nomeDaLuz(fases[1]), 490, 356, 19) : ''}`;
}
/** Filtro na estante (quadradinho) ou no feixe (placa de pé). */
export function placaDeFiltro(i: number, noFeixe: boolean) {
  const { nome, passa } = FILTROS[i];
  if (noFeixe) return `<rect x="-13" y="-104" width="26" height="208" rx="5" fill="${css(passa)}" fill-opacity=".72" stroke="#fff" stroke-width="3"/><rect class="pega" x="-34" y="-108" width="68" height="216"/>`;
  return `<rect x="-46" y="-50" width="92" height="66" rx="8" fill="#fff" stroke="#14182b" stroke-width="3"/><rect x="-38" y="-42" width="76" height="50" rx="4" fill="${css(passa)}" stroke="#14182b" stroke-width="1.5"/>${letra(nome, 0, 42, 20, '#fff')}<rect class="pega" x="-52" y="-54" width="104" height="104"/>`;
}

/* ---------- Objetos na feira ---------- */
export const LUGAR = (i: number): Ponto => ({ x: 205 + i * 115, y: 424 });
const MEIA = 0.58;
/** Objeto pintado com a cor que chega aos olhos. */
function forma(id: string, cor: string) {
  const b = 'stroke="#ffffff" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round"';
  return ({
    maca: `<path d="M0-40C40-75 95-40 80 20 68 75 28 90 0 70-28 90-68 75-80 20-95-40-40-75 0-40z" fill="${cor}" ${b}/><path d="M0-42q-4-30 14-42" fill="none" stroke="#8a8f98" stroke-width="8" stroke-linecap="round"/>`,
    banana: `<path d="M-95-10C-60 75 45 85 100-15l-14-14C50 40-45 35-78-25z" fill="${cor}" ${b}/>`,
    folha: `<path d="M-95 40C-60-70 50-70 100-30 75 65-30 100-95 40z" fill="${cor}" ${b}/><path d="M-105 50Q0 10 85-22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>`,
    bola: `<circle r="80" fill="${cor}" ${b}/><path d="M-72-35Q0 10 72-35M-72 35Q0-10 72 35" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="6"/>`,
    papel: `<path d="M-65-85h100l30 30v140H-65z" fill="${cor}" ${b}/><path d="M35-85v30h30" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>`,
    camisa: `<path d="M-45-75l-55 30 22 45 26-12v92h104V-12l26 12 22-45-55-30q-45 38-90 0z" fill="${cor}" ${b}/>`,
  } as Record<string, string>)[id];
}
const sob = (luz: RGB, cor: RGB) => css(refletir(luz, cor));
function bandeira(luz: RGB, x: number, y: number) {
  return `<g transform="translate(${x} ${y})"><rect x="-98" y="-69" width="196" height="138" fill="${sob(luz, [0, 0.6, 0.2])}" stroke="#adb5bd" stroke-width="2"/><path d="M-82 0L0-54 82 0 0 54z" fill="${sob(luz, [1, 0.87, 0])}"/><circle r="34" fill="${sob(luz, [0, 0.15, 0.5])}"/><path d="M-33-8Q4-14 32 12l-3 7Q2-6-34 1z" fill="${sob(luz, [1, 1, 1])}"/>${[[-12, 14], [2, 10], [10, 20], [-4, 24], [-20, 12], [4, -20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="${sob(luz, [1, 1, 1])}"/>`).join('')}</g>`;
}
/** Tudo o que só depende da luz; refeito quando ela muda. */
export const feira = (luz: RGB) => `${fundoTodo(sob(luz, [0.62, 0.66, 0.72]))}${Array.from({ length: 26 }, (_, i) => `<rect x="${-700 + i * 92}" y="-400" width="46" height="1400" fill="${sob(luz, [0.7, 0.74, 0.8])}"/>`).join('')}
  <rect x="-2000" y="480" width="5000" height="30" fill="${sob(luz, [0.72, 0.5, 0.3])}"/><rect x="-2000" y="510" width="5000" height="2000" fill="#14182b"/>${bandeira(luz, 262, 150)}
  <path d="M500-400V26" stroke="#212529" stroke-width="6"/><path d="M440 72q0-48 60-48t60 48z" fill="#343a40" stroke="#ced4da" stroke-width="3"/><ellipse cx="500" cy="73" rx="44" ry="11" fill="${css(luz)}" stroke="#ced4da" stroke-width="2"/>`;
export const objetoNaMesa = (i: number, luz: RGB, escolhido: boolean) => {
  const o = OBJETOS[i];
  return `${escolhido ? '<rect x="-55" y="-62" width="110" height="194" rx="12" fill="none" stroke="#ffd43b" stroke-width="5"/>' : ''}<g transform="scale(${MEIA})">${forma(o.id, css(refletir(luz, o.refletancia)))}</g>${letra(o.curto, 0, 116, 22, '#fff')}<rect class="pega" x="-56" y="-62" width="112" height="190"/>`;
};
export function raiosDoObjeto(luz: RGB, id: string, t: number, nomes: boolean) {
  const i = OBJETOS.findIndex((o) => o.id === id);
  const visto = refletir(luz, objeto(id).refletancia);
  const { x, y } = LUGAR(i);
  const vai = [0, 1, 2].map((k) => pontos(500 + (k - 1) * 18, 84, x + (k - 1) * 14, y - 38, css(pura(k, 1)), t, luz[k])).join('');
  const volta = [0, 1, 2].map((k) => pontos(x + 22, y - 28 + (k - 1) * 14, 774, 118 + (k - 1) * 14, css(pura(k, 1)), t, visto[k])).join('');
  return `${vai}${volta}${placa(752, 40, 112, 200)}<path d="M768 118q40-42 80 0-40 42-80 0z" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="808" cy="118" r="16" fill="#5f3dc4"/><circle cx="808" cy="118" r="7" fill="#000"/>${letra('você vê', 808, 70, 20)}
    <rect x="770" y="154" width="76" height="44" rx="8" fill="${css(visto)}" stroke="#14182b" stroke-width="3"/>${letra(nomes ? nomeDaCor(visto) : '?', 808, 225, nomes && nomeDaCor(visto).length > 9 ? 15 : 20)}`;
}

/* ---------- Tela de pixels ---------- */
const CEL = 13;
const FOTO = { x: 160, y: 150 };
export const centroDoPixel = (c: number, l: number): Ponto => ({ x: FOTO.x + (c + 0.5) * CEL, y: FOTO.y + (l + 0.5) * CEL });
export const pixelEm = (p: Ponto) => ({ c: Math.floor((p.x - FOTO.x) / CEL), l: Math.floor((p.y - FOTO.y) / CEL) });
export function celular(cor: (c: number, l: number) => RGB) {
  const [l, a] = [COLUNAS * CEL, LINHAS * CEL];
  return `${fundoTodo('#dfe8f5')}${bancadaDeMadeira(470)}<rect x="${FOTO.x - 30}" y="${FOTO.y - 22}" width="${l + 60}" height="${a + 44}" rx="26" fill="#14182b" stroke="#495057" stroke-width="4"/><circle cx="${FOTO.x + l + 15}" cy="${FOTO.y + a / 2}" r="7" fill="#495057"/>`
    + `<path d="M${FOTO.x + 120} ${FOTO.y + a + 24}l-26 62h180l-26-62z" fill="#868e96" stroke="#14182b" stroke-width="3"/>`
    + Array.from({ length: LINHAS * COLUNAS }, (_, k) => { const [c, li] = [k % COLUNAS, Math.floor(k / COLUNAS)]; return `<rect x="${FOTO.x + c * CEL}" y="${FOTO.y + li * CEL}" width="${CEL + 0.4}" height="${CEL + 0.4}" fill="${css(cor(c, li))}"/>`; }).join('');
}
export function ampliacao(cor: (c: number, l: number) => RGB, px: { c: number; l: number }, ver: { nomes: boolean; valores: boolean }) {
  const [x0, y0, t] = [612, 92, 80];
  const de = centroDoPixel(px.c, px.l);
  const quadros = Array.from({ length: 9 }, (_, k) => {
    const [c, l] = [px.c + (k % 3) - 1, px.l + Math.floor(k / 3) - 1];
    const fora = c < 0 || l < 0 || c >= COLUNAS || l >= LINHAS;
    const v = fora ? ([0, 0, 0] as RGB) : cor(c, l);
    const [x, y] = [x0 + (k % 3) * t, y0 + Math.floor(k / 3) * t];
    return v.map((n, i) => `<rect x="${x + 5 + i * 24}" y="${y + 5}" width="21" height="${t - 10}" rx="5" fill="${css(pura(i, n))}" stroke="${css(pura(i, 0.35))}" stroke-width="1.5"/>`).join('');
  }).join('');
  const v = cor(px.c, px.l);
  return `<path d="M${de.x + 9} ${de.y - 9}L${x0} ${y0}M${de.x + 9} ${de.y + 9}L${x0} ${y0 + 3 * t}" stroke="#14182b" stroke-width="2.5" stroke-dasharray="7 6"/><rect x="${x0 - 8}" y="${y0 - 8}" width="${3 * t + 16}" height="${3 * t + 16}" rx="14" fill="#000" stroke="#495057" stroke-width="7"/>${quadros}<rect x="${x0 + t}" y="${y0 + t}" width="${t}" height="${t}" rx="6" fill="none" stroke="#fff" stroke-width="4"/>
    ${letra('ampliado', x0 + 1.5 * t, y0 - 20, 21)}${placa(596, 366, 272, 92)}<circle cx="642" cy="412" r="32" fill="${css(v)}" stroke="#14182b" stroke-width="3"/>${letra('de longe:', 690, 400, 20, '#14182b', 'start')}${letra(ver.nomes ? nomeDaCor(v) : '?', 690, 430, 22, '#364fc7', 'start')}
    ${ver.valores ? placa(596, 484, 272, 92) + v.map((n, i) => `<rect x="${626 + i * 78}" y="${(558 - n * 40).toFixed(1)}" width="56" height="${(n * 40).toFixed(1)}" fill="${css(pura(i, 1))}"/><path d="M${626 + i * 78} 559h56" stroke="#14182b" stroke-width="2.5"/>${letra(`${Math.round(n * 100)}%`, 654 + i * 78, 510, 19)}`).join('') : ''}`;
}
export const lupa = '<circle r="22" fill="none" stroke="#fff" stroke-width="8"/><circle r="22" fill="none" stroke="#14182b" stroke-width="4"/><path d="M16 16l24 24" stroke="#14182b" stroke-width="11" stroke-linecap="round"/><path d="M17 17l22 22" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/><circle class="pega" r="34"/>';
