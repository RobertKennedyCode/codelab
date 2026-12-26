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

export function cenaNavio(forma: Forma, km: number, olho: number, t: number, mostrar: ReadonlySet<string>) {
  const some = forma === 'esfera' ? Math.min(1, escondido(km, olho) / ALTURA_NAVIO) : 0;
  // Luneta: o navio encolhe com a distância (tamanho ampliado para continuar visível).
  const s = Math.min(1.5, 0.55 + 5 / km);
  const linha = 210;
  const alto = 98 * s;
  const mar = Array.from({ length: 50 }, (_, i) => `M${-200 + i * 30} ${marY(-200 + i * 30, forma)}`).join(' ').replace(/ M/g, ' L');
  const xn = xDoKm(km);
  const ox = 230;
  const oy = 440 - 20 - Math.sqrt(olho) * 12;
  const visao = mostrar.has('visao')
    ? `<path d="M${ox} ${oy}L${forma === 'esfera' ? `${xDoKm(Math.min(KM_MAX, horizonte(olho)))} ${marY(xDoKm(horizonte(olho)), forma)}L${xn} ${2 * marY(xDoKm(horizonte(olho)), forma) - oy + (xn - xDoKm(horizonte(olho))) * 0.1}` : `${xn} ${marY(xn, forma) - 2}`}" fill="none" stroke="#e8590c" stroke-width="4" stroke-dasharray="10 8"/>`
    : '';
  const medidas = mostrar.has('medidas')
    ? texto(forma === 'esfera' ? `horizonte: ${n1(horizonte(olho))} km` : 'sem horizonte curvo', 320, 315) + texto(forma === 'esfera' ? `escondido: ${n1(Math.min(ALTURA_NAVIO, escondido(km, olho)))} m` : 'escondido: 0 m', 680, 315)
    : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/>
    <clipPath id="luneta"><circle cx="500" cy="150" r="128"/></clipPath><g clip-path="url(#luneta)"><rect x="340" y="0" width="320" height="300" fill="#e7f5ff"/>
      <clipPath id="acima"><rect x="340" y="-100" width="320" height="${linha + 100}"/></clipPath>
      <g clip-path="url(#acima)"><g transform="translate(500 ${linha + some * (alto - 8) + Math.sin(t * 3) * 1.5}) scale(${s})">${navio}</g></g>
      <rect x="340" y="${linha}" width="320" height="100" fill="#1c7ed6"/>${[0, 1, 2].map((i) => `<path d="M${360 + Math.sin(t + i) * 12} ${linha + 18 + i * 18}h60m80 0h60" stroke="#a5d8ff" stroke-width="4"/>`).join('')}
    </g><circle cx="500" cy="150" r="128" fill="none" stroke="#343a40" stroke-width="14"/>${texto('na luneta', 270, 80)}
    <path d="${mar} L1300 2000H-200z" fill="#1c7ed6"/><path d="M-2000 440H170q50 0 100 8l-20 60H-2000z" fill="#e9c46a"/>
    <path d="M${ox} ${oy + 12}V${marY(ox, forma)}" stroke="#14182b" stroke-width="7"/><circle cx="${ox}" cy="${oy}" r="14" fill="#f1c27d" stroke="#14182b" stroke-width="3"/>
    <g transform="translate(${xn} ${marY(xn, forma) + Math.sin(t * 3) * 1.5}) scale(.55)">${navio}</g>${visao}
    ${texto(`navio a ${n1(km)} km`, 500, 545)}${medidas}${texto('curva exagerada no desenho', 500, 585)}`;
}

export const SOL_ECLIPSE = { x: 190, y: 300 };
export function cenaEclipse(forma: Forma, inclinacao: number, avanco: number, mostrar: ReadonlySet<string>) {
  const k = achatamentoDaSombra(forma, inclinacao);
  const estrelas = Array.from({ length: 60 }, (_, i) => `<circle cx="${((i * 173) % 1300) - 150}" cy="${(i * 89) % 600}" r="${1 + (i % 2)}" fill="#fff" opacity=".6"/>`).join('');
  const terra = forma === 'esfera'
    ? '<circle r="70" fill="#1c7ed6" stroke="#fff" stroke-width="3"/><path d="M-40-36q30-20 46 4t-8 30q-30 0-38-34zM14 24q34-12 40 6-18 36-40-6z" fill="#40c057"/>'
    : `<g transform="scale(${Math.max(0.08, k)} 1)"><circle r="70" fill="#1c7ed6" stroke="#fff" stroke-width="3"/><path d="M-40-36q30-20 46 4t-8 30q-30 0-38-34zM14 24q34-12 40 6-18 36-40-6z" fill="#40c057"/></g>`;
  const sx = 430 + avanco * 300;
  const sombraNaLua = `<clipPath id="lua"><circle cx="660" cy="300" r="95"/></clipPath><circle cx="660" cy="300" r="95" fill="#f1f3f5"/>${[[630, 270, 16], [690, 320, 22], [650, 350, 10], [705, 255, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ced4da"/>`).join('')}
    <g clip-path="url(#lua)"><ellipse cx="${sx}" cy="300" rx="${Math.max(10, 210 * k)}" ry="210" fill="#5c1f0f" opacity=".82"/></g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0b1026"/>${estrelas}
    <circle cx="${SOL_ECLIPSE.x}" cy="${SOL_ECLIPSE.y}" r="56" fill="#ffd43b"/><g transform="translate(400 300)">${terra}</g>
    <path d="M230 260L360 232M230 340L360 368" stroke="#ffd43b" stroke-width="3" stroke-dasharray="10 9"/>${sombraNaLua}
    ${mostrar.has('nomes') ? texto('Sol', 190, 400) + texto(forma === 'esfera' ? 'Terra (esfera)' : 'Terra (disco)', 400, 420) + texto('Lua', 660, 440) : ''}
    ${mostrar.has('contorno') ? `<ellipse cx="${sx}" cy="300" rx="${Math.max(10, 210 * k)}" ry="210" fill="none" stroke="#ff922b" stroke-width="4" stroke-dasharray="12 10"/>` : ''}
    ${texto('tamanhos e distâncias fora de escala', 500, 570)}`;
}

/** Ângulo desenhado é o real vezes 3, para dar para ver. */
const AUMENTO = 3;
export function cenaSombras(forma: Forma, km: number, mostrar: ReadonlySet<string>) {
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
  const raios = Array.from({ length: 9 }, (_, i) => `<path d="M${180 + i * 80} -600V90l-8-16m8 16l8-16" stroke="#f08c00" stroke-width="4" fill="none"/>`).join('');
  const conta = mostrar.has('medidas')
    ? texto(forma === 'esfera' ? `ângulo da sombra em B: ${n1(ang)}°` : 'ângulo da sombra em B: 0°', 500, 520) + (forma === 'esfera' ? texto(`360 ÷ ${n1(ang)} × ${Math.round(km)} km ≈ ${Math.round(circunferencia(km, ang) / 1000)} mil km`, 500, 555) : texto('sol muito distante e chão plano: sem sombra', 500, 555))
    : texto('arraste a cidade B', 500, 545);
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/>${raios}${solo}${estaca(0, 'cidade A', 380)}${estaca(a, 'cidade B', Math.min(790, Math.max(540, chao(a).x + 20)))}${conta}${texto('ângulos ampliados 3×', 500, 590)}`;
}
export const xDaCidade = (km: number) => 500 + 780 * Math.sin((anguloEntre(km) * AUMENTO * Math.PI) / 180);
export const kmDaCidade = (x: number) => (Math.asin(Math.min(0.55, Math.max(0, (x - 500) / 780))) * 180) / Math.PI / AUMENTO * (Math.PI / 180) * 6371;
export const yDaCidade = (km: number, forma: Forma) => (forma === 'esfera' ? 1100 - 780 * Math.cos((anguloEntre(km) * AUMENTO * Math.PI) / 180) : 320);
