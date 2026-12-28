/** Navio no horizonte, eclipse e sombras das estacas em SVG (texto). */
import { achatamentoDaSombra, anguloEntre, circunferencia, escondido, horizonte, type Forma } from './calculos';

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;
const n1 = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Distância do navio (km) pela posição horizontal na vista de lado. */
export const KM_MAX = 30;
export const xDoKm = (km: number) => 230 + (km / KM_MAX) * 560;
export const kmDoX = (x: number) => Math.min(KM_MAX, Math.max(2, ((x - 230) / 560) * KM_MAX));
/** Mar da vista de lado: curvatura exagerada no modelo redondo. */
export const marY = (x: number, forma: Forma) => (forma === 'esfera' ? 440 + ((x - 230) / 560) ** 2 * 110 : 440);

const navio = '<path d="M-52-18H52L38 6h-76z" fill="#c92a2a" stroke="#14182b" stroke-width="3"/><path d="M-30-18v-16h40v16" fill="#f1f3f5" stroke="#14182b" stroke-width="3"/><path d="M14-18v-74" stroke="#5c3d1e" stroke-width="6"/><path d="M16-88q36 22 0 46zM10-84q-34 20 0 40z" fill="#fff" stroke="#14182b" stroke-width="3"/><path d="M14-92l22 6-22 7z" fill="#ffd43b"/>';
/** Altura do navio desenhado, em metros. */
export const ALTURA_NAVIO = 30;

/** O que se vê na luneta, no modelo de Terra pedido. */
function luneta(cx: number, r: number, forma: Forma, km: number, olho: number, t: number, titulo: string) {
  const some = forma === 'esfera' ? Math.min(1, escondido(km, olho) / ALTURA_NAVIO) : 0;
  // O navio encolhe com a distância (tamanho ampliado para continuar visível).
  const s = Math.min(1.5, 0.55 + 5 / km);
  const linha = 210;
  const id = `luneta-${cx}`;
  return `<clipPath id="${id}"><circle cx="${cx}" cy="150" r="${r}"/></clipPath><g clip-path="url(#${id})"><rect x="${cx - 160}" y="0" width="320" height="300" fill="#e7f5ff"/>
      <clipPath id="${id}-acima"><rect x="${cx - 160}" y="-100" width="320" height="${linha + 100}"/></clipPath>
      <g clip-path="url(#${id}-acima)"><g transform="translate(${cx} ${linha + some * (98 * s - 8) + Math.sin(t * 3) * 1.5}) scale(${s})">${navio}</g></g>
      <rect x="${cx - 160}" y="${linha}" width="320" height="100" fill="#1c7ed6"/>${[0, 1, 2].map((i) => `<path d="M${cx - 140 + Math.sin(t + i) * 12} ${linha + 18 + i * 18}h60m80 0h60" stroke="#a5d8ff" stroke-width="4"/>`).join('')}
    </g><circle cx="${cx}" cy="150" r="${r}" fill="none" stroke="#343a40" stroke-width="14"/>${titulo ? texto(titulo, cx, 312) : ''}`;
}
/** Quem observa: em pé na praia ou no alto do farol. */
function observador(x: number, y: number, chao: number) {
  const pessoa = '<path d="M-6 0V-16M6 0V-16" stroke="#343a40" stroke-width="7" stroke-linecap="round"/><path d="M-10-14h20l-3-26H-7z" fill="#e8590c" stroke="#14182b" stroke-width="2.5"/><circle cy="-50" r="11" fill="#8d5a3b" stroke="#14182b" stroke-width="2.5"/><path d="M4-46l24-3" stroke="#343a40" stroke-width="7" stroke-linecap="round"/>';
  const alto = chao - y;
  if (alto < 60) return `<g transform="translate(${x} ${chao})">${pessoa}</g>`;
  const [topo, faixas] = [y + 44, 4];
  const h = chao - topo;
  return `${Array.from({ length: faixas }, (_, i) => { const L = (k: number) => 17 + (k / faixas) * 11; return `<path d="M${x - L(i)} ${topo + (h * i) / faixas}H${x + L(i)}L${x + L(i + 1)} ${topo + (h * (i + 1)) / faixas}H${x - L(i + 1)}z" fill="${i % 2 ? '#fff' : '#e03131'}" stroke="#14182b" stroke-width="2.5"/>`; }).join('')}<rect x="${x - 26}" y="${topo - 7}" width="52" height="8" rx="3" fill="#495057"/><g transform="translate(${x} ${topo - 7}) scale(.82)">${pessoa}</g>`;
}

export function cenaNavio(forma: Forma, km: number, olho: number, t: number, mostrar: ReadonlySet<string>) {
  const lunetas = mostrar.has('comparar')
    ? luneta(330, 118, 'esfera', km, olho, t, 'Terra redonda') + luneta(670, 118, 'disco', km, olho, t, 'Terra plana')
    : luneta(500, 128, forma, km, olho, t, '') + texto('na luneta', 270, 80);
  const nuvens = [[120, 60, 0.9], [760, 110, 0.7], [980, 40, 1]].map(([x, y, e]) => `<path transform="translate(${((x + t * 9 * e) % 1200) - 100} ${y}) scale(${e})" d="M-40 10q-4-22 22-18 8-24 34-12 30-6 28 18 20 2 14 16h-90z" fill="#fff"/>`).join('')
    + [0, 1, 2].map((i) => { const b = 9 + 5 * Math.sin(t * 7 + i); return `<path d="M${((700 + i * 46 + t * 22) % 1100) - 50} ${345 + i * 17}q12 ${-b} 20 0q8 ${-b} 20 0" fill="none" stroke="#495057" stroke-width="4" stroke-linecap="round"/>`; }).join('');
  const mar = Array.from({ length: 50 }, (_, i) => `M${-200 + i * 30} ${marY(-200 + i * 30, forma)}`).join(' ').replace(/ M/g, ' L');
  const xn = xDoKm(km);
  const ox = 230;
  const oy = 440 - 20 - Math.sqrt(olho) * 12;
  const visao = mostrar.has('visao')
    ? `<path d="M${ox} ${oy}L${forma === 'esfera' && km > horizonte(olho) ? `${xDoKm(Math.min(KM_MAX, horizonte(olho)))} ${marY(xDoKm(horizonte(olho)), forma)}L${xn} ${2 * marY(xDoKm(horizonte(olho)), forma) - oy + (xn - xDoKm(horizonte(olho))) * 0.1}` : `${xn} ${marY(xn, forma) - 14}`}" fill="none" stroke="#e8590c" stroke-width="4" stroke-dasharray="10 8"/>`
    : '';
  const medidas = mostrar.has('medidas')
    ? texto(forma === 'esfera' ? `horizonte: ${n1(horizonte(olho))} km` : 'sem horizonte curvo', 420, 350) + texto(forma === 'esfera' ? `escondido: ${n1(Math.min(ALTURA_NAVIO, escondido(km, olho)))} m` : 'escondido: 0 m', 680, 350)
    : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/>
    ${nuvens}${lunetas}
    <path d="${mar} L1300 2000H-200z" fill="#1c7ed6"/><path d="M-2000 440H170q50 0 100 8l-20 60H-2000z" fill="#e9c46a"/>
    ${[0, 1, 2].map((i) => { const x = 330 + i * 160 + 14 * Math.sin(t + i); return `<path d="M${x} ${marY(x, forma) + 34}q14-9 28 0t28 0" fill="none" stroke="#74c0fc" stroke-width="5" stroke-linecap="round"/>`; }).join('')}<path d="M160 440q-6-40 4-74" fill="none" stroke="#8d5524" stroke-width="9"/><path d="M164 366q-34-14-46 8M164 366q34-14 46 8M164 366q-20-30-44-22M164 366q20-30 44-22" fill="none" stroke="#2f9e44" stroke-width="9" stroke-linecap="round"/>
    ${observador(ox, oy, marY(ox, forma))}
    <g transform="translate(${xn} ${marY(xn, forma) + Math.sin(t * 3) * 1.5}) scale(.55)">${navio}</g>${visao}
    ${texto(`navio a ${n1(km)} km`, 500, 545)}${medidas}${texto('curva exagerada no desenho', 500, 585)}`;
}

export const SOL_ECLIPSE = { x: 190, y: 300 };
export function cenaEclipse(forma: Forma, inclinacao: number, avanco: number, mostrar: ReadonlySet<string>) {
  const k = achatamentoDaSombra(forma, inclinacao);
  const estrelas = Array.from({ length: 60 }, (_, i) => `<circle cx="${((i * 173) % 1300) - 150}" cy="${(i * 89) % 600}" r="${1 + (i % 2)}" fill="#fff" opacity=".6"/>`).join('');
  // A bola gira: os continentes passam e somem na borda.
  const giro = (avanco * 420) % 280;
  const terras = [giro - 280, giro].map((d) => `<path transform="translate(${(d - 40).toFixed(1)} 0)" d="M-40-36q30-20 46 4t-8 30q-30 0-38-34zM14 24q34-12 40 6-18 36-40-6zM100-30q40-24 54 8t-30 40-24-48z" fill="#40c057"/>`).join('');
  const cone = '<linearGradient id="cone"><stop offset="0" stop-color="#5c1f0f" stop-opacity=".55"/><stop offset="1" stop-color="#5c1f0f" stop-opacity="0"/></linearGradient><path d="M400 230L860 90V510L400 370z" fill="url(#cone)"/>';
  const terra = forma === 'esfera'
    ? `<clipPath id="bola"><circle r="69"/></clipPath><circle r="70" fill="#1c7ed6"/><g clip-path="url(#bola)">${terras}<path d="M0-70A70 70 0 0 1 0 70A52 70 0 0 0 0-70z" fill="#0b1026" opacity=".45"/></g><circle r="70" fill="none" stroke="#fff" stroke-width="3"/>`
    : `<g transform="scale(${Math.max(0.08, k)} 1)"><circle r="70" fill="#1c7ed6" stroke="#fff" stroke-width="3"/><path d="M-40-36q30-20 46 4t-8 30q-30 0-38-34zM14 24q34-12 40 6-18 36-40-6z" fill="#40c057"/></g>`;
  const sx = 430 + avanco * 300;
  const sombraNaLua = `<clipPath id="lua"><circle cx="660" cy="300" r="95"/></clipPath><circle cx="660" cy="300" r="95" fill="#f1f3f5"/>${[[630, 270, 16], [690, 320, 22], [650, 350, 10], [705, 255, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ced4da"/>`).join('')}
    <g clip-path="url(#lua)"><ellipse cx="${sx}" cy="300" rx="${Math.max(10, 210 * k)}" ry="210" fill="#5c1f0f" opacity=".82"/></g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026"/>${estrelas}${cone}
    ${Array.from({ length: 12 }, (_, i) => `<path transform="translate(${SOL_ECLIPSE.x} ${SOL_ECLIPSE.y}) rotate(${i * 30 + avanco * 60})" d="M66 0H84" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/>`).join('')}<circle cx="${SOL_ECLIPSE.x}" cy="${SOL_ECLIPSE.y}" r="56" fill="#ffd43b"/><g transform="translate(400 300)">${terra}</g>
    <path d="M230 260L360 232M230 340L360 368" stroke="#ffd43b" stroke-width="3" stroke-dasharray="10 9"/>${sombraNaLua}
    ${mostrar.has('nomes') ? texto('Sol', 190, 400) + texto(forma === 'esfera' ? 'Terra (esfera)' : 'Terra (disco)', 400, 420) + texto('Lua', 660, 440) : ''}
    ${mostrar.has('contorno') ? `<ellipse cx="${sx}" cy="300" rx="${Math.max(10, 210 * k)}" ry="210" fill="none" stroke="#ff922b" stroke-width="4" stroke-dasharray="12 10"/>` : ''}
    ${texto('tamanhos e distâncias fora de escala', 500, 570)}`;
}

/** Ângulo desenhado é o real vezes 3, para dar para ver. */
const AUMENTO = 3;
/** A conta de Eratóstenes: fatias iguais à da sombra vão preenchendo a volta inteira. */
function volta(km: number, f: number) {
  const ang = anguloEntre(km);
  const n = 360 / ang;
  const cheias = f >= 1 ? n : Math.floor(f * n);
  const [cx, cy, r] = [255, 170, 78];
  const p = (g: number) => `${(cx + r * Math.sin((g * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.cos((g * Math.PI) / 180)).toFixed(1)}`;
  const fatias = Array.from({ length: Math.ceil(cheias) }, (_, i) => `<path d="M${cx} ${cy}L${p(i * ang)}A${r} ${r} 0 0 1 ${p(Math.min(n, i + 1) * ang)}z" fill="${i % 2 ? '#ffd43b' : '#ff922b'}" stroke="#14182b" stroke-width="1"/>`).join('');
  return `<rect x="142" y="54" width="226" height="292" rx="14" fill="#fff" stroke="#14182b" stroke-width="4"/>${texto('volta da Terra', cx, 82)}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#a5d8ff" stroke="#14182b" stroke-width="3"/>${fatias}${texto(`${n1(cheias)} × ${km} km`, cx, 284)}${texto(`${f >= 1 ? '≈ ' : ''}${Math.round((cheias * km) / (f >= 1 ? 1000 : 100)) / (f >= 1 ? 1 : 10)} mil km`.replace('.', ','), cx, 324, 'style="font-size:28px"')}`;
}

export function cenaSombras(forma: Forma, km: number, mostrar: ReadonlySet<string>, conta360?: number) {
  const ang = anguloEntre(km);
  const centro = { x: 500, y: 1100 };
  const R = 780;
  const chao = (a: number) => (forma === 'esfera'
    ? { x: centro.x + R * Math.sin(a), y: centro.y - R * Math.cos(a) }
    : { x: centro.x + R * a, y: 320 });
  const estaca = (a: number, nome: string, nx: number) => {
    const p = chao(a);
    const u = forma === 'esfera' ? { x: Math.sin(a), y: -Math.cos(a) } : { x: 0, y: -1 };
    const topo = { x: p.x + u.x * 130, y: p.y + u.y * 130 };
    // Raios paralelos e verticais: a sombra é a projeção do topo, para baixo, até o chão.
    const pe = forma === 'esfera' ? { x: topo.x, y: centro.y - Math.sqrt(R ** 2 - (topo.x - centro.x) ** 2) } : { x: topo.x, y: p.y };
    return `<path d="M${p.x} ${p.y}L${pe.x} ${pe.y}" stroke="#14182b" stroke-width="12" stroke-linecap="round"/><path d="M${p.x} ${p.y}L${topo.x} ${topo.y}" stroke="#c92a2a" stroke-width="10" stroke-linecap="round"/><path d="M${topo.x} 40V${pe.y}" stroke="#f08c00" stroke-width="3" stroke-dasharray="8 7"/>${mostrar.has('nomes') ? texto(nome, nx, topo.y - 30) : ''}`;
  };
  const a = (ang * AUMENTO * Math.PI) / 180;
  const solo = forma === 'esfera' ? `<circle cx="${centro.x}" cy="${centro.y}" r="${R}" fill="#a9c97e" stroke="#5c940d" stroke-width="6"/>` : '<rect x="-2000" y="320" width="5000" height="2000" fill="#a9c97e" stroke="#5c940d" stroke-width="6"/>';
  const casa = (x: number, y: number, g: number, cor: string) => `<g transform="translate(${x} ${y}) rotate(${g})" stroke="#14182b" stroke-width="2.5"><rect x="-22" y="-26" width="44" height="28" fill="#fff3e0"/><path d="M-28-26L0-48 28-26z" fill="${cor}"/><rect x="-6" y="-14" width="12" height="16" fill="#8d6e47"/></g>`;
  const pa = chao(-0.09);
  const pb = chao(a + 0.085);
  const grau = forma === 'esfera' ? 180 / Math.PI : 0;
  const enfeites = casa(pa.x, pa.y, -0.09 * grau, '#e03131') + casa(pb.x, pb.y, (a + 0.085) * grau, '#1971c2');
  const raios = Array.from({ length: 9 }, (_, i) => `<path d="M${180 + i * 80} -600V90l-8-16m8 16l8-16" stroke="#f08c00" stroke-width="4" fill="none"/>`).join('');
  const conta = mostrar.has('medidas')
    ? texto(forma === 'esfera' ? `ângulo da sombra em B: ${n1(ang)}°` : 'ângulo da sombra em B: 0°', 500, 520) + (forma === 'esfera' ? texto(`360 ÷ ${n1(ang)} × ${Math.round(km)} km ≈ ${Math.round(circunferencia(km, ang) / 1000)} mil km`, 500, 555) : texto('sol muito distante e chão plano: sem sombra', 500, 555))
    : texto('arraste a cidade B', 500, 545);
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${raios}${solo}${enfeites}${conta360 === undefined ? '' : volta(km, conta360)}${estaca(0, 'cidade A', 380)}${estaca(a, 'cidade B', Math.min(790, Math.max(540, chao(a).x + 20)))}${conta}${texto('ângulos ampliados 3×', 500, 590)}`;
}
export const xDaCidade = (km: number) => 500 + 780 * Math.sin((anguloEntre(km) * AUMENTO * Math.PI) / 180);
export const kmDaCidade = (x: number) => (Math.asin(Math.min(0.55, Math.max(0, (x - 500) / 780))) * 180) / Math.PI / AUMENTO * (Math.PI / 180) * 6371;
export const yDaCidade = (km: number, forma: Forma) => (forma === 'esfera' ? 1100 - 780 * Math.cos((anguloEntre(km) * AUMENTO * Math.PI) / 180) : 320);
