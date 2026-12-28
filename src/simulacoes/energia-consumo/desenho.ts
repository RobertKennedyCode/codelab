/** Desenhos originais em SVG: a casa, os aparelhos, as caixas e as usinas. */
import { numero } from '../../base/palco/medidas';
import { APARELHOS, CAIXAS, consumoDe, potenciaDe, total, TRANSFORMACOES, usaTurbina, USINAS, type Casa, type Transformacao, type Usina } from './calculos';

export const POSICOES: Record<string, { x: number; y: number }> = {
  tv: { x: 245, y: 235 }, ventilador: { x: 400, y: 225 }, lampadas: { x: 580, y: 210 },
  chuveiro: { x: 245, y: 445 }, geladeira: { x: 410, y: 445 }, ferro: { x: 585, y: 460 },
};

const texto = (t: string, x: number, y: number, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;

/** Ícone de cada aparelho, centrado em (0, 0), cerca de 100 × 110. */
function icone(id: string, ligado: boolean, fase: number): string {
  if (id === 'tv') return `<rect x="-55" y="-40" width="110" height="68" rx="6" fill="#22283f"/><rect x="-48" y="-34" width="96" height="56" fill="${ligado ? '#69c3ff' : '#4a5070'}"/>${ligado ? '<path d="M-48 22l30-26 20 16 18-22 28 32z" fill="#3aa655"/><circle cx="26" cy="-20" r="7" fill="#ffd43b"/>' : ''}<path d="M-20 44h40M0 28v16" stroke="#22283f" stroke-width="7"/>`;
  if (id === 'ventilador') return `<path d="M0 10v40M-28 54h56" stroke="#4a5070" stroke-width="8" stroke-linecap="round"/><circle r="40" cy="-14" fill="#f1f3fa" stroke="#4a5070" stroke-width="4"/><g transform="translate(0 -14) rotate(${ligado ? (fase * 400) % 360 : 0})"><g fill="#5c7cfa">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0C-16-14-14-34 2-36 16-34 12-14 0 0z"/>`).join('')}</g></g><circle cy="-14" r="7" fill="#22283f"/>`;
  if (id === 'lampadas') return `<path d="M0-46V-34" stroke="#22283f" stroke-width="4"/>${ligado ? '<circle cy="-4" r="46" fill="#ffe066" opacity=".55"/>' : ''}<path d="M-18-36h36v12h-36z" fill="#767c99"/><circle cy="0" r="27" fill="${ligado ? '#ffd43b' : '#dfe3ee'}" stroke="#a87c00" stroke-width="3"/><path d="M-10 0q5-14 10 0t10 0" fill="none" stroke="#a84300" stroke-width="3"/>`;
  if (id === 'chuveiro') return `<path d="M-45-55h45v16" fill="none" stroke="#767c99" stroke-width="10"/><path d="M-22-40h44l12 24h-68z" fill="#e9ecf5" stroke="#4a5070" stroke-width="4"/>${ligado ? [-24, -8, 8, 24].map((dx, i) => `<path d="M${dx} -8v60" stroke="#3b9ddd" stroke-width="5" stroke-dasharray="10 9" stroke-dashoffset="${-((fase * 60 + i * 5) % 19)}"/>`).join('') : ''}`;
  if (id === 'geladeira') return `<rect x="-34" y="-62" width="68" height="120" rx="8" fill="#f1f3fa" stroke="#4a5070" stroke-width="4"/><path d="M-34-22h68M-22-50v18M-22-8v26" stroke="#4a5070" stroke-width="4"/>`;
  return `<path d="M-52 26Q-46-26 20-26h22l12 52z" fill="#e64980" stroke="#862e4f" stroke-width="4"/><path d="M-14-26q4-20 30-18h16v18" fill="none" stroke="#862e4f" stroke-width="8"/><path d="M-58 30h116" stroke="#adb5bd" stroke-width="9" stroke-linecap="round"/>`;
}

export function cenaCasa(casa: Casa, dia: number, escolhido: string, mostrar: ReadonlySet<string>): string {
  const gasto = total(casa, dia);
  const giro = APARELHOS.reduce((s, a) => s + consumoDe(a, casa, dia), 0) * 40;
  const itens = APARELHOS.map((a) => {
    const p = POSICOES[a.id];
    const ligado = casa[a.id].horas > 0;
    const linhas: string[] = [];
    if (mostrar.has('potencia')) linhas.push(`${numero(potenciaDe(a, casa[a.id]) / a.quantidade)} W${a.quantidade > 1 ? ' cada' : ''}`);
    if (mostrar.has('consumo')) linhas.push(`${numero(consumoDe(a, casa), 1)} kWh/mês`);
    if (mostrar.has('transformacao')) linhas.push(`→ ${TRANSFORMACOES[a.uso].split(' ')[0].toLowerCase()}`);
        return `<g transform="translate(${p.x} ${p.y})"><g transform="translate(0 -18) scale(.75)">${icone(a.id, ligado, dia)}</g>
      ${linhas.map((l, i) => texto(l, 0, 45 + i * 21, 'class="etiqueta"')).join('')}
      ${a.id === escolhido ? '<rect x="-68" y="-74" width="136" height="166" rx="16" fill="none" stroke="#e8590c" stroke-width="6" stroke-dasharray="14 7"/>' : ''}</g>`;
  }).join('');
  const chave = (i: number) => (Math.floor(gasto * 10) / 10).toFixed(1).padStart(6, '0')[i];
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dff0ff"/>
    <circle cx="800" cy="76" r="36" fill="#ffd43b"/><circle cx="800" cy="76" r="50" fill="#ffd43b" opacity=".3"/>
    ${[[120, 70, 1], [610, 52, 0.7]].map(([x, y, e], i) => `<g fill="#fff" transform="translate(${x + 26 * Math.sin(dia * 0.35 + i * 2)} ${y}) scale(${e})"><circle r="22"/><circle cx="26" cy="-10" r="27"/><circle cx="56" r="20"/></g>`).join('')}
    <path d="M-2000 545V500Q-100 440 160 505T700 490T1400 500V545z" fill="#a9cf8b"/>
    <rect x="-2000" y="545" width="5000" height="2000" fill="#8ab66a"/>
    <rect x="744" y="505" width="14" height="45" fill="#7a5236"/><circle cx="751" cy="484" r="36" fill="#4d9a44"/><circle cx="736" cy="474" r="14" fill="#7cc06b"/>${[180, 230, 640, 800, 840].map((x, i) => `<path d="M${x} 580v-18" stroke="#3d7a36" stroke-width="4"/><circle cx="${x}" cy="560" r="7" fill="${['#e64980', '#fab005', '#e64980', '#ffffff', '#fab005'][i]}"/>`).join('')}
    <path d="M150 130L420 25 690 130z" fill="#c2553a"/>
    <rect x="160" y="128" width="520" height="420" fill="#fbeedc" stroke="#7a5236" stroke-width="6"/>
    <path d="M160 338h520M328 338v210M505 338v210M325 128v210M500 128v210" stroke="#7a5236" stroke-width="5"/>
    ${texto('Sala', 243, 155, 'class="comodo"')}${texto('Quarto', 412, 155, 'class="comodo"')}${texto('Cozinha', 590, 155, 'class="comodo"')}
    ${texto('Banheiro', 243, 364, 'class="comodo"')}${texto('Área da geladeira', 416, 364, 'class="comodo"')}${texto('Lavanderia', 592, 364, 'class="comodo"')}
    ${itens}
    <rect x="708" y="200" width="150" height="230" rx="14" fill="#f1f3fa" stroke="#22283f" stroke-width="5"/>
    ${texto('Medidor', 783, 232)}
    <rect x="718" y="248" width="130" height="46" rx="6" fill="#14182b"/>
    ${texto([0, 1, 2, 3, 4, 5].map(chave).join('').replace('.', ','), 783, 280, 'class="visor"')}
    ${texto('kWh', 783, 318)}
    <ellipse cx="783" cy="358" rx="54" ry="15" fill="#adb5bd" stroke="#22283f" stroke-width="3"/>
    <circle cx="${783 + 50 * Math.cos((giro * Math.PI) / 180)}" cy="${358 + 13 * Math.sin((giro * Math.PI) / 180)}" r="5" fill="#e8590c"/>
    ${texto(`Dia ${Math.floor(dia)} de 30`, 783, 408)}
    <path d="M858 300h60V60" fill="none" stroke="#22283f" stroke-width="4"/><path d="M708 320H680" stroke="#22283f" stroke-width="4"/>`;
}

/* ---------- Classificar ---------- */
export const colunaX = (i: number) => 233 + i * 178;
export const CORES: Record<Transformacao, string> = { termica: '#ffe3d3', luminosa: '#fff3bf', sonora: '#e5dbff', mecanica: '#d3f9d8' };

/** Figura de cada tipo de energia, no fundo da caixa. */
function emblema(c: Transformacao, x: number, y: number) {
  const arte: Record<Transformacao, string> = {
    termica: '<g class="tremula"><path d="M0 34q-34-14-20-46 8 10 14 2-4-20 16-36-2 20 14 32 14 34-24 48z" fill="#ff922b"/><path d="M0 32q-16-8-8-24 4 6 8-2 14 14 0 26z" fill="#ffe066"/></g>',
    luminosa: `<g class="gira">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0-26v-12" transform="rotate(${a})" stroke="#f59f00" stroke-width="6" stroke-linecap="round"/>`).join('')}</g><circle r="19" fill="#ffd43b"/>`,
    sonora: '<path d="M-32-10h12l16-14v48l-16-14h-12z" fill="#7048e8"/><g fill="none" stroke="#7048e8" stroke-width="5" stroke-linecap="round" class="soa"><path d="M8-12q9 12 0 24"/><path d="M20-22q17 22 0 44"/></g>',
    mecanica: `<g class="gira">${[0, 45, 90, 135].map((a) => `<rect x="-34" y="-7" width="68" height="14" rx="3" transform="rotate(${a})" fill="#37a24b"/>`).join('')}<circle r="24" fill="#37a24b"/><circle r="9" fill="#d3f9d8"/></g>`,
  };
  return `<g transform="translate(${x} ${y})" opacity=".75">${arte[c]}</g>`;
}

export function cenaCaixas(): string {
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#eef2ff"/>
    ${texto('Arraste cada equipamento para a transformação principal', 500, 36)}
    ${CAIXAS.map((c, i) => `<rect x="${colunaX(i) - 84}" y="250" width="168" height="320" rx="16" fill="${CORES[c]}" stroke="#4a5070" stroke-width="3"/>
      ${emblema(c, colunaX(i), 470)}${texto(TRANSFORMACOES[c].split(' (')[0], colunaX(i), 282)}${texto('elétrica →', colunaX(i), 540, 'class="comodo"')}`).join('')}`;
}

/* ---------- Usinas ---------- */
const turbina = (x: number, y: number, r: number, angulo: number) =>
  `<g transform="translate(${x} ${y}) rotate(${angulo % 360})"><circle r="${r}" fill="#dfe3ee" stroke="#22283f" stroke-width="4"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M0 0L${r - 4} -9V9z" fill="#4a5070"/>`).join('')}</g>`;
const gerador = (x: number, y: number) => `<rect x="${x - 36}" y="${y - 28}" width="72" height="56" rx="10" fill="#ffd43b" stroke="#22283f" stroke-width="4"/>${texto('gerador', x, y + 52)}`;
const fluxo = (d: string, cor: string, t: number, largura = 10) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${largura}" stroke-dasharray="16 12" stroke-dashoffset="${-((t * 60) % 28)}"/>`;

function usina(u: Usina, t: number): string {
  const ang = t * 120;
  const casa = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e9ecf5" stroke="#22283f" stroke-width="4"/>`;
  if (u === 'hidreletrica') return `<path d="M-2000 190H255V500H-2000z" fill="#4dabf7"/><path d="M255 170l55 0 40 330h-95z" fill="#adb5bd" stroke="#495057" stroke-width="4"/>
    ${texto('represa', 200, 225)}${fluxo('M258 300L330 430H410', '#1864ab', t, 22)}${turbina(415, 430, 38, ang)}${texto('turbina', 415, 500)}<path d="M450 430h30" stroke="#22283f" stroke-width="9"/>${gerador(505, 410)}
    ${fluxo('M430 470Q520 520 600 520', '#4dabf7', t, 16)}`;
  if (u === 'eolica') return `${[[255, 250, 0], [400, 205, 40]].map(([x, y, f]) => `<path d="M${x - 9} 500L${x - 3} ${y}h6L${x + 9} 500z" fill="#e9ecf5" stroke="#4a5070" stroke-width="3"/><g transform="translate(${x} ${y}) rotate(${(ang * 0.6 + f) % 360})">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0Q-18-40 0-105 8-50 0 0z" fill="#fff" stroke="#4a5070" stroke-width="3"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="10" fill="#4a5070"/>`).join('')}
    ${fluxo('M150 110h90M160 150h70', '#74c0fc', t, 7)}${texto('vento', 195, 90)}${gerador(505, 410)}${texto('(no alto da torre há um gerador)', 320, 535, 'class="comodo"')}`;
  if (u === 'solar') return `<circle cx="215" cy="110" r="46" fill="#ffd43b"/>${fluxo('M248 150L300 300M270 130L400 300M200 160L215 300', '#fab005', t, 6)}
    ${[180, 300, 420].map((x) => `<path d="M${x} 320h100l-30 90H${x - 30}z" fill="#1c3f80" stroke="#adb5bd" stroke-width="5"/><path d="M${x - 15} 365h100M${x + 35} 320l-30 90M${x + 20} 410v50" stroke="#adb5bd" stroke-width="4"/>`).join('')}
    ${texto('painéis', 300, 490)}${casa(490, 390, 60, 70)}${texto('inversor', 520, 490)}`;
  const vapor = fluxo('M270 300V250H370V390', '#ffffff', t, 14);
  const comum = `${vapor}${turbina(385, 420, 36, ang)}${texto('turbina', 385, 490)}<path d="M420 420h40" stroke="#22283f" stroke-width="9"/>${gerador(495, 410)}
    <path d="M440 330q0-60-16-130h82q-16 70-16 130z" fill="#ced4da" stroke="#495057" stroke-width="3"/>${[0, 1, 2].map((i) => { const s = (t * 0.4 + i / 3) % 1; return `<circle cx="${465 + i * 6}" cy="${190 - s * 120}" r="${14 + s * 22}" fill="#fff" opacity="${0.85 * (1 - s)}"/>`; }).join('')}${texto('resfriamento', 462, 355, 'class="comodo"')}`;
  if (u === 'nuclear') return `<path d="M175 460V300q0-90 95-90t95 90v160z" fill="#dee2e6" stroke="#495057" stroke-width="5"/>${casa(220, 320, 100, 110)}${[245, 270, 295].map((x) => `<path d="M${x} 335v80" stroke="#37b24d" stroke-width="10"/>`).join('')}${texto('reator (urânio)', 270, 490)}${comum}`;
  const chama = [0, 1, 2].map((i) => `<path d="M${225 + i * 40} 455q-20-30 ${2 + 5 * Math.sin(t * 8 + i)}-55 22 30 0 55z" fill="#ff922b"/>`).join('');
  return `${casa(195, 300, 150, 160)}${chama}<path d="M200 300V150h40v150" fill="#868e96"/>${[0, 1, 2].map((i) => { const s = (t * 0.35 + i / 3) % 1; return `<circle cx="${220 + s * 40}" cy="${140 - s * 90}" r="${12 + s * 20}" fill="#868e96" opacity="${0.8 * (1 - s)}"/>`; }).join('')}${texto('caldeira', 270, 490)}${comum}`;
}

export function cenaUsina(u: Usina, tempo: number, mostrar: ReadonlySet<string>, forca = 1): string {
  // Fonte mais fraca: tudo gira e corre mais devagar.
  const t = tempo * forca;
  const torre = (x: number) => `<path d="M${x - 22} 400L${x - 6} 200h12l16 200M${x - 30} 220h60M${x - 17} 340l30-70M${x + 17} 340l-30-70" fill="none" stroke="#495057" stroke-width="4"/>`;
  const caminho = mostrar.has('caminho');
  const energia = mostrar.has('energias');
  const primeira: Record<Usina, string> = { hidreletrica: 'energia potencial da água → movimento', termeletrica: 'energia química → calor → movimento', eolica: 'movimento do vento → movimento das pás', solar: 'luz do Sol', nuclear: 'energia nuclear → calor → movimento' };
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#cfe8fa"/>${[[330, 74, 0.8], [830, 96, 0.9]].map(([x, y, e], i) => `<g fill="#fff" opacity=".9" transform="translate(${x + 20 * Math.sin(tempo * 0.25 + i * 2)} ${y}) scale(${e})"><circle r="20"/><circle cx="24" cy="-10" r="25"/><circle cx="52" r="18"/></g>`).join('')}<path d="M-2000 500V420Q-100 330 200 410T640 400T1000 390T2000 420V500z" fill="#b2d6a0"/><rect x="-2000" y="500" width="5000" height="2000" fill="#8ab66a"/>
    ${texto(`${USINAS[u].nome}: ${USINAS[u].renovavel ? 'fonte renovável' : 'fonte não renovável'}`, 500, 36)}
    ${usina(u, t)}
    <path d="M545 ${u === 'solar' ? 420 : 395}Q575 215 610 215Q650 260 700 215Q740 260 770 220Q790 330 790 410" fill="none" stroke="#22283f" stroke-width="4"/>
    ${fluxo(`M545 ${u === 'solar' ? 420 : 395}Q575 215 610 215Q650 260 700 215Q740 260 770 220Q790 330 790 410`, '#f59f00', t, 5)}
    ${torre(610)}${torre(700)}
    <path d="M780 430l40-34 40 34v70h-80z" fill="#fbeedc" stroke="#7a5236" stroke-width="4"/><rect x="808" y="455" width="24" height="45" fill="#7a5236"/>${[790, 838].map((x) => `<rect x="${x - 4}" y="440" width="16" height="16" fill="#4a5070"/><rect x="${x - 4}" y="440" width="16" height="16" fill="#ffd43b" opacity="${forca}"/>`).join('')}
    <rect x="380" y="50" width="240" height="22" rx="11" fill="#fff" stroke="#22283f" stroke-width="3"/><rect x="384" y="54" width="${232 * forca}" height="14" rx="7" fill="#f59f00"/>${texto(`eletricidade gerada: ${Math.round(forca * 100)}% do máximo`, 500, 96, 'class="comodo"')}
    ${caminho ? `${texto('transformador sobe a tensão', 570, 170, 'class="comodo"')}<rect x="548" y="200" width="24" height="24" fill="#845ef7"/>${texto('torres de transmissão', 665, 440, 'class="comodo"')}${texto('transformador', 778, 140, 'class="comodo"')}${texto('baixa a tensão', 778, 162, 'class="comodo"')}<rect x="756" y="208" width="28" height="28" fill="#845ef7"/>${texto('casa e escola', 800, 535, 'class="comodo"')}` : ''}
    ${energia ? `<rect x="150" y="548" width="700" height="44" rx="10" fill="#fff" stroke="#22283f" stroke-width="2"/>${texto(`${primeira[u]} → ${usaTurbina(u) ? 'energia elétrica (no gerador)' : 'energia elétrica (nos painéis)'}`, 500, 577, 'class="comodo"')}` : ''}`;
}
