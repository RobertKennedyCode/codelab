/** Cortes da crosta, vistos de lado (ou de cima, no limite transformante). */
import { escrito } from '../../base/interacao';
import { svg } from '../../base/dom';
import type { Limite } from './calculos';

function html(marcacao: string) {
  const g = svg('g');
  g.innerHTML = marcacao;
  return g;
}

const rotulo = (texto: string, x: number, y: number, cor = '#14182b') =>
  escrito(texto, x, y, { 'font-size': 17, fill: cor, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });

export const DEFS = `<defs>
  <linearGradient id="p-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ecae6"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient>
  <linearGradient id="p-manto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8590c"/><stop offset=".5" stop-color="#c92a2a"/><stop offset="1" stop-color="#5f0f0f"/></linearGradient>
  <linearGradient id="p-oceano" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4dabf7" stop-opacity=".85"/><stop offset="1" stop-color="#1c5a99" stop-opacity=".9"/></linearGradient>
  <radialGradient id="p-magma"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f76707" stop-opacity=".2"/></radialGradient>
  <marker id="p-seta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="#fff"/></marker>
</defs>`;

/** Correntes de convecção no manto. */
const conveccao = (sentido: 1 | -1) =>
  [200, 600].map((cx, i) => {
    const horario = (i === 0 ? -1 : 1) * sentido > 0;
    return `<path d="M${cx - 110} 390a110 38 0 1 ${horario ? 1 : 0} 220 0a110 38 0 1 ${horario ? 1 : 0} -220 0" fill="none" stroke="#ffd8a8" stroke-width="5" class="corrente" marker-mid="url(#p-seta)"/>`;
  }).join('');

const seta = (x: number, y: number, dx: number, dy = 0) =>
  `<path d="M${x} ${y}l${dx} ${dy}" stroke="#fff" stroke-width="10" stroke-linecap="round" marker-end="url(#p-seta)"/>`;

const fundo = (sentido: 1 | -1) =>
  `<rect width="800" height="450" fill="url(#p-ceu)"/><rect y="250" width="800" height="200" fill="url(#p-manto)"/>${conveccao(sentido)}`;

const arvores = (xs: number[], y: number) =>
  xs.map((x) => `<path d="M${x} ${y}v-8" stroke="#5c3d1e" stroke-width="3"/><circle cx="${x}" cy="${y - 13}" r="7" fill="#2f9e44"/>`).join('');

/** Vulcão com cratera; solta lava quando ativo. */
const vulcao = (x: number, base: number, altura: number, ativo: boolean) =>
  `<path d="M${x - altura * 0.8} ${base}L${x - 9} ${base - altura}h18L${x + altura * 0.8} ${base}z" fill="#6b4f3a" stroke="#3b2a1d" stroke-width="2"/>` +
  (ativo
    ? `<path d="M${x - 9} ${base - altura}q9 8 18 0l5 ${altura * 0.45}q-6 8-8-6l-6-12z" fill="#ff6b00"/><g class="fumaca" fill="#868e96"><circle cx="${x}" cy="${base - altura - 14}" r="11"/><circle cx="${x + 10}" cy="${base - altura - 32}" r="15"/><circle cx="${x - 2}" cy="${base - altura - 54}" r="19"/></g>`
    : '');

/** Cena de um limite de placas. `t` vai de 0 a 10 milhões de anos. */
export function corte(limite: Limite, t: number, revelar: boolean): SVGElement[] {
  // Rótulo que responde à previsão: só aparece depois de observar.
  const resposta = (texto: string, x: number, y: number) => (revelar ? [rotulo(texto, x, y)] : []);
  const f = t / 10;
  if (limite === 'divergente') {
    const d = f * 90;
    // Faixas de rocha nova, simétricas: quanto mais longe da dorsal, mais antiga.
    const faixas = Array.from({ length: Math.ceil(d / 18) }, (_, i) => {
      const largura = Math.min(18, d - i * 18);
      const cor = i % 2 ? '#495057' : '#868e96';
      return [1, -1].map((lado) => `<path d="M${400 + lado * (d - i * 18)} 250l${-lado * largura} 0v62l${lado * largura} 0z" fill="${cor}"/>`).join('');
    }).join('');
    return [html(`${fundo(1)}
      <rect y="160" width="800" height="90" fill="url(#p-oceano)"/>
      ${faixas}
      <g transform="translate(${-d} 0)"><path d="M-100 250h500v62h-500z" fill="#5c636a" stroke="#343a40" stroke-width="2"/><path d="M-100 250h500" stroke="#c9a66b" stroke-width="10"/></g>
      <g transform="translate(${d} 0)"><path d="M400 250h500v62h-500z" fill="#5c636a" stroke="#343a40" stroke-width="2"/><path d="M400 250h500" stroke="#c9a66b" stroke-width="10"/></g>
      <path d="M${370 - d / 3} 250L392 ${250 - f * 45}l8 12 8-12L${430 + d / 3} 250z" fill="#495057"/>
      <ellipse cx="400" cy="345" rx="${20 + f * 25}" ry="${18 + f * 22}" fill="url(#p-magma)" class="pulsa"/>
      <path d="M400 340V${262 - f * 40}" stroke="#ffa94d" stroke-width="7" class="corrente"/>
      ${seta(290 - d, 282, -70)}${seta(510 + d, 282, 70)}`), rotulo('oceano', 110, 195), ...resposta('dorsal (rocha nova)', 400, 150), ...resposta('magma sobe', 490, 355)];
  }
  if (limite === 'subducao') {
    return [html(`${fundo(-1)}
      <rect y="190" width="460" height="60" fill="url(#p-oceano)"/>
      <path d="M-20 250H430L640 420l-45 25L408 306H-20z" fill="#5c636a" stroke="#343a40" stroke-width="2"/>
      <path d="M-20 278H420L615 432" fill="none" stroke="#ced4da" stroke-width="6" stroke-dasharray="26 34" style="stroke-dashoffset:${-t * 30}px"/>
      <path d="M430 250l18 22 30-52q50-${20 + f * 40} 90-${30 + f * 25}l60-6h172v150H600z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
      <path d="M478 220q50-${20 + f * 40} 90-${30 + f * 25}l60-6h172" fill="none" stroke="#69b34c" stroke-width="12"/>
      ${vulcao(585, 192 - f * 18, 26 + f * 70, t >= 4)}
      ${vulcao(680, 184 - f * 8, 16 + f * 40, t >= 7)}
      ${arvores([730, 755, 778], 180)}
      <ellipse cx="590" cy="375" rx="${24 * f}" ry="${18 * f}" fill="url(#p-magma)" class="pulsa"/>
      ${t >= 4 ? '<path d="M590 365q-20-60-4-120" fill="none" stroke="#ffa94d" stroke-width="7" class="corrente"/>' : ''}
      ${seta(90, 296, 90)}${seta(760, 300, -60)}`), rotulo('placa oceânica', 160, 236), rotulo('placa continental', 665, 232), ...resposta('fossa', 436, 180), ...resposta('a placa mergulha e parte do manto derrete', 400, 438)];
  }
  if (limite === 'colisao') {
    const pico = 190 - f * 130;
    return [html(`${fundo(-1)}
      <path d="M-20 200H${260 + f * 30}L345 ${200 - f * 70}l25 ${f * 25}L400 ${pico}v${330 - pico}l-40-20-60-40H-20z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
      <path d="M820 200H${540 - f * 30}L455 ${200 - f * 85}l-25 ${f * 30}L400 ${pico}v${330 - pico}l40-20 60-40H820z" fill="#c29470" stroke="#6b4f3a" stroke-width="2"/>
      ${[225, 250, 272].map((y, i) => `<path d="M0 ${y}H260q40 0 70 ${-f * (50 - i * 8)}t70 ${-f * 20}q30 ${-f * 20} 70 ${f * 20}t70 ${f * (50 - i * 8)}H800" fill="none" stroke="#8a6248" stroke-width="5"/>`).join('')}
      <path d="M-20 200H${260 + f * 30}M${540 - f * 30} 200H820" stroke="#69b34c" stroke-width="12"/>
      ${f > 0.45 ? `<path d="M400 ${pico}l-22 ${f * 38}l12-7l10 12l9-14l13 8z" fill="#fff"/>` : ''}
      ${arvores([40, 70, 110, 700, 735], 194)}
      ${seta(80, 250, 90)}${seta(720, 250, -90)}`), rotulo('continente A', 150, 160), rotulo('continente B', 650, 160), ...resposta('rochas dobradas formam montanhas', 400, 355)];
  }
  const d = f * 90;
  const metade = (x: number, dy: number, cor: string) =>
    `<g transform="translate(0 ${dy})"><rect x="${x}" y="-120" width="400" height="690" fill="${cor}"/>
      <rect x="${x}" y="205" width="400" height="34" fill="#495057"/><path d="M${x} 222h400" stroke="#ffe066" stroke-width="3" stroke-dasharray="18 14"/>
      <path d="M${x} 110q100-30 200 0t200 0" fill="none" stroke="#4dabf7" stroke-width="16"/>
      ${arvores([x + 60, x + 100, x + 300, x + 340], 350)}${arvores([x + 80, x + 320], 70)}
      <rect x="${x + 170}" y="280" width="50" height="34" fill="#e8590c"/><path d="M${x + 165} 280l30-22 30 22z" fill="#862e9c"/></g>`;
  return [html(`${metade(0, -d, '#b2d58a')}${metade(400, d, '#d5c98a')}
    <path d="M400 0l-6 60 10 70-9 80 11 90-8 75 2 75" fill="none" stroke="#3b2a1d" stroke-width="7"/>
    <path d="M340 ${400 - d}v-70" stroke="#14182b" stroke-width="10" marker-end="url(#p-seta)"/><path d="M460 ${50 + d}v70" stroke="#14182b" stroke-width="10" marker-end="url(#p-seta)"/>`),
  rotulo('vista de cima', 90, 30), rotulo('falha', 440, 30), ...resposta('estrada quebrada', 200, 190)];
}

/** A placa Sul-Americana inteira: onde há abalos fortes e onde está o Brasil. */
export function corteBrasil(): SVGElement[] {
  return [html(`${fundo(1)}
    <rect y="195" width="150" height="55" fill="url(#p-oceano)"/><rect x="520" y="195" width="280" height="55" fill="url(#p-oceano)"/>
    <path d="M-10 250H130L250 420l-40 20L105 302H-10z" fill="#5c636a"/>
    <path d="M128 250l14 18q18-40 40-95l16 25 20-38 26 56q20 8 40 6h240q18 0 40 34l90 4v50H180z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
    <path d="M250 214h274" stroke="#69b34c" stroke-width="12"/>
    <path d="M564 260l86-2 40-36 10 14 10-14 40 36 60 2v48H564z" fill="#5c636a"/>
    ${vulcao(196, 210, 44, true)}${arvores([300, 325, 350, 400, 430, 455, 490], 208)}
    <ellipse cx="690" cy="345" rx="30" ry="26" fill="url(#p-magma)" class="pulsa"/>
    ${[[150, 290], [182, 335], [215, 385]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffe066" stroke="#c92a2a" stroke-width="4" class="pulsa"/>`).join('')}
    <circle cx="690" cy="272" r="6" fill="#ffe066" stroke="#c92a2a" stroke-width="3"/><circle cx="380" cy="270" r="4" fill="#ffe066"/>
    ${seta(20, 275, 60)}${seta(640, 290, -50)}${seta(735, 290, 50)}
    <path d="M250 232v14h270v-14" fill="none" stroke="#14182b" stroke-width="3"/>`),
  rotulo('Pacífico', 60, 180), rotulo('Andes', 205, 110), rotulo('BRASIL: meio da placa', 385, 160), rotulo('Atlântico', 600, 180), rotulo('Dorsal Mesoatlântica', 650, 130), rotulo('Placa de Nazca', 105, 372), rotulo('Placa Sul-Americana', 385, 335), rotulo('Placa Africana', 705, 335)];
}

/** Contorno compartilhado pelos dois continentes (simplificado). */
const COSTA = '300,160 345,172 405,180 455,200 440,245 410,300 385,340 362,385 350,430';
export const AMERICA = `M${COSTA}L330,450 300,440 270,362 250,300 190,250 180,190 222,150 270,155Z`;
export const AFRICA = `M${COSTA}L400,448 442,438 500,380 540,300 560,230 600,190 545,150 520,100 470,80 380,65 290,85 265,125Z`;
