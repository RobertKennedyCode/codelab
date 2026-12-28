/**
 * Cenas das placas em SVG (texto), calculadas só a partir do tempo e das opções.
 * Coordenadas 1000 × 600; o nível do mar fica em y = 210.
 */
import { deslocamento, deslocamentoKm, haQuanto, idadeDaCrosta, KM_POR_UNIDADE, profundidadeKm, relevo, separacao, temArco, type Limite } from './calculos';

export interface OpcoesCena {
  tempo: number;
  velocidade: number;
  mostrar: ReadonlySet<string>;
}

const MAR = 210;
const texto = (t: string, x: number, y: number, cor = '#14182b') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${cor}" stroke="#fff" stroke-width="5" paint-order="stroke">${t}</text>`;
const nomes = (o: OpcoesCena, ...itens: Array<[string, number, number]>) => (o.mostrar.has('nomes') ? itens.map(([t, x, y]) => texto(t, x, y)).join('') : '');

export const DEFS = `<linearGradient id="t-ceu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="210"><stop offset="0" stop-color="#6fb7e8"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient>
  <linearGradient id="t-manto" gradientUnits="userSpaceOnUse" x1="0" y1="270" x2="0" y2="600"><stop offset="0" stop-color="#f08c2e"/><stop offset=".45" stop-color="#d9480f"/><stop offset="1" stop-color="#6b1d0e"/></linearGradient>
  <linearGradient id="t-mar" gradientUnits="userSpaceOnUse" x1="0" y1="210" x2="0" y2="330"><stop offset="0" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab"/></linearGradient>
  <radialGradient id="t-magma"><stop offset="0" stop-color="#fff3a3"/><stop offset=".5" stop-color="#ffa94d"/><stop offset="1" stop-color="#ff6b00" stop-opacity="0"/></radialGradient>`;

const ceuEManto = (tempo: number, navio = false) => `<rect x="-2000" y="-2000" width="5000" height="${MAR + 2000}" fill="url(#t-ceu)"/>
  <rect x="-2000" y="${MAR + 60}" width="5000" height="3000" fill="url(#t-manto)"/>
  <g fill="#fff" opacity=".85"><path d="M180 80q10-34 48-24 18-32 54-10 40-6 40 30 30 2 24 26H176q-26-12 4-22z"/><path d="M700 50q8-24 34-17 14-22 40-7 28-4 28 21 22 2 18 18h-118q-18-8-2-15z"/></g>${[0, 1, 2].map((i) => { const b = 8 + 5 * Math.sin(tempo * 9 + i); return `<path d="M${((tempo * 26 + i * 44) % 1150) - 80} ${120 + i * 15}q10 ${-b} 17 0q7 ${-b} 17 0" fill="none" stroke="#343a40" stroke-width="3.500" stroke-linecap="round"/>`; }).join('')}${navio ? `<g transform="translate(${250 + 40 * Math.sin(tempo * 0.4)} ${MAR + 2}) rotate(${(3 * Math.sin(tempo * 2)).toFixed(1)})"><path d="M-36-12H36L26 6h-54z" fill="#e8590c" stroke="#14182b" stroke-width="2.5"/><path d="M-18-12v-14h26v14" fill="#fff" stroke="#14182b" stroke-width="2.5"/><path d="M-4-26v-14h9v14" fill="#343a40"/></g>` : ''}`;
/** Casinhas: mostram que há gente vivendo sobre a placa. */
const vila = (x: number, y: number) => [0, 34, 70].map((d, i) => `<rect x="${x + d}" y="${y - 17}" width="25" height="18" fill="#fff3e0" stroke="#14182b" stroke-width="1.5"/><path d="M${x + d - 4} ${y - 17}l16.5-13 16.5 13z" fill="${['#e03131', '#1971c2', '#e8590c'][i]}" stroke="#14182b" stroke-width="1.5"/>`).join('');

/** Grãos do manto em celas de convecção: a posição depende só do tempo. */
function conveccao(o: OpcoesCena, centros: Array<[x: number, sentido: number]>) {
  if (!o.mostrar.has('conveccao')) return '';
  return centros.map(([cx, sentido]) => {
    const pontos = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * 2 * Math.PI + sentido * o.tempo * 0.25;
      return `<circle cx="${cx + 150 * Math.cos(a)}" cy="${470 + 65 * Math.sin(a)}" r="6" fill="#ffe8cc"/>`;
    }).join('');
    const seta = sentido > 0 ? 1 : -1;
    return `<ellipse cx="${cx}" cy="470" rx="150" ry="65" fill="none" stroke="#ffd8a8" stroke-width="3" opacity=".6"/>${pontos}<path d="M${cx - 12 * seta} 395l${24 * seta} 10l${-24 * seta} 10z" fill="#fff"/>`;
  }).join('');
}

/** Estaca com bandeira, presa à placa: serve de referência para medir. */
const estaca = (x: number, y: number, letra: string) =>
  `<path d="M${x} ${y}v-58" stroke="#14182b" stroke-width="4"/><path d="M${x} ${y - 58}h34l-9 11 9 11h-34z" fill="#e03131" stroke="#7a0b0b"/><circle cx="${x}" cy="${y}" r="5" fill="#14182b"/><text x="${x + 13}" y="${y - 41}" text-anchor="middle" fill="#fff" font-size="15">${letra}</text>`;

const seta = (x: number, y: number, comprimento: number) => {
  const s = Math.sign(comprimento);
  return `<path d="M${x} ${y}h${comprimento - s * 18}v-12l${s * 24} 20l${-s * 24} 20v-12h${s * 18 - comprimento}z" fill="#fff" stroke="#14182b" stroke-width="3"/>`;
};
const setas = (o: OpcoesCena, ...itens: Array<[number, number, number]>) => (o.mostrar.has('setas') ? itens.map(([x, y, c]) => seta(x, y, c * (0.6 + o.velocidade / 12))).join('') : '');

/** Foco de terremoto que pisca conforme o tempo passa. */
function focos(o: OpcoesCena, pontos: Array<[number, number]>) {
  if (!o.mostrar.has('terremotos')) return '';
  return pontos.map(([x, y], i) => {
    const fase = (o.tempo * 0.7 + i * 0.37) % 1;
    const forte = fase < 0.25;
    return `<circle cx="${x}" cy="${y}" r="${forte ? 11 : 6}" fill="#ffe066" stroke="#c92a2a" stroke-width="3"/>${forte ? `<circle cx="${x}" cy="${y}" r="${14 + fase * 90}" fill="none" stroke="#fff" stroke-width="3" opacity="${1 - fase * 4}"/>` : ''}`;
  }).join('');
}

const arvore = (x: number, y: number) => `<path d="M${x} ${y}v-10" stroke="#5c3d1e" stroke-width="4"/><circle cx="${x}" cy="${y - 17}" r="10" fill="#2f9e44"/>`;

function vulcao(x: number, base: number, altura: number, fase: number) {
  const fumaca = [0, 1, 2].map((i) => {
    const f = (fase + i / 3) % 1;
    return `<circle cx="${x + Math.sin(f * 6) * 8}" cy="${base - altura - 10 - f * 80}" r="${7 + f * 16}" fill="#868e96" opacity="${0.8 * (1 - f)}"/>`;
  }).join('');
  return `<path d="M${x - altura} ${base}L${x - 10} ${base - altura}h20L${x + altura} ${base}z" fill="#6b4f3a" stroke="#3b2a1d" stroke-width="2"/><path d="M${x - 10} ${base - altura}q10 9 20 0l5 ${altura * 0.4}q-7 8-9-6l-7-12z" fill="#ff6b00"/>${fumaca}`;
}

/* ---------- Divergente ---------- */
function divergente(o: OpcoesCena) {
  const meia = deslocamento(o.tempo, o.velocidade) / 2; // cada placa anda metade
  const x0 = 500;
  // Perfil do fundo: alto na dorsal, mais fundo onde a rocha é mais antiga.
  const fundo = (x: number) => {
    const d = Math.abs(x - x0);
    const idade = d <= meia ? idadeDaCrosta(d * KM_POR_UNIDADE, o.velocidade) : 40 + o.tempo;
    return MAR + 16 + profundidadeKm(idade) * 11;
  };
  const xs = Array.from({ length: 101 }, (_, i) => -500 + i * 20);
  const topo = xs.map((x) => `${x},${fundo(x).toFixed(1)}`).join(' ');
  const base = xs.map((x) => `${x},${(fundo(x) + 22 + Math.min(58, 9 * Math.sqrt(Math.abs(x - x0) <= meia ? idadeDaCrosta(Math.abs(x - x0) * 10, o.velocidade) : 40))).toFixed(1)}`).reverse().join(' ');
  let pintura = '';
  if (o.mostrar.has('idade') || o.mostrar.has('faixas')) {
    // Uma faixa a cada 5 Ma de cada lado.
    const largura = deslocamento(5, o.velocidade) / 2;
    for (let i = 0; i * largura < meia; i++) {
      const de = i * largura;
      const ate = Math.min(meia, de + largura);
      const cor = o.mostrar.has('idade') ? `hsl(${i * 38} 80% 55%)` : i % 2 ? '#212529' : '#ced4da';
      for (const lado of [1, -1]) {
        const a = x0 + lado * de;
        const b = x0 + lado * ate;
        pintura += `<path d="M${a} ${fundo(a)}L${b} ${fundo(b)}v34L${a} ${fundo(a) + 34}z" fill="${cor}" stroke="#343a40"/>`;
      }
    }
  }
  const legenda = o.mostrar.has('idade') ? texto('cores: uma a cada 5 milhões de anos; mais longe, mais antiga', 500, 570) : '';
  return `${ceuEManto(o.tempo, true)}
    <polygon points="-500,${MAR} 1500,${MAR} ${[...topo.split(' ')].reverse().join(' ')}" fill="url(#t-mar)"/>
    <polygon points="${topo} ${base}" fill="#5c636a" stroke="#343a40" stroke-width="2"/>${pintura}
    ${conveccao(o, [[290, -1], [710, 1]])}
    <ellipse cx="500" cy="${fundo(500) + 95}" rx="55" ry="70" fill="url(#t-magma)"/>
    <path d="M500 ${fundo(500) + 100}V${fundo(500)}" stroke="#ffa94d" stroke-width="9" stroke-dasharray="14 10" stroke-dashoffset="${o.tempo * 18}"/>
    ${focos(o, [[488, fundo(500) + 18], [514, fundo(500) + 32]])}
    ${estaca(430 - meia, MAR, 'A')}<path d="M${430 - meia} ${MAR}V${fundo(430 - meia)}M${570 + meia} ${MAR}V${fundo(570 + meia)}" stroke="#14182b" stroke-width="2" stroke-dasharray="4 4"/>${estaca(570 + meia, MAR, 'B')}
    ${setas(o, [300, fundo(300) + 45, -90], [700, fundo(700) + 45, 90])}
    ${nomes(o, ['oceano', 190, MAR + 30], ['dorsal oceânica', 500, MAR - 18], ['magma sobe', 610, 420], ['placa', 200, 310], ['placa', 800, 310], ['manto (sólido, flui devagar)', 500, 540])}
    ${legenda}`;
}

/* ---------- Subducção ---------- */
function subduccao(o: OpcoesCena) {
  const andou = deslocamento(o.tempo, o.velocidade);
  const km = deslocamentoKm(o.tempo, o.velocidade);
  const r = relevo(km);
  const pico = MAR - 30 - r * 95;
  const arco = temArco(km);
  const listras = `<path d="M-400 290H545L790 530" fill="none" stroke="#adb5bd" stroke-width="7" stroke-dasharray="34 46" stroke-dashoffset="${-(andou % 80)}"/>`;
  return `${ceuEManto(o.tempo)}
    <rect x="-2000" y="${MAR}" width="2560" height="60" fill="url(#t-mar)"/>
    ${conveccao(o, [[260, 1], [850, -1]])}
    <path d="M-500 260H548Q580 262 600 282L840 520l-60 42L528 322H-500z" fill="#5c636a" stroke="#343a40" stroke-width="2"/>${listras}
    <path d="M556 262L590 ${MAR - 4}Q640 ${MAR - 30} 670 ${pico + 20}L705 ${pico}l30 26 34-14 40 ${MAR - 16 - pico - 12}q60 8 120 6H1600V330H660z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
    <path d="M592 ${MAR - 5}Q640 ${MAR - 30} 670 ${pico + 20}M812 ${MAR - 8}q60 10 120 6H1600" fill="none" stroke="#69b34c" stroke-width="11"/>
    ${arco ? `<ellipse cx="730" cy="420" rx="42" ry="30" fill="url(#t-magma)"/><path d="M730 415Q712 330 735 ${pico + 14}" fill="none" stroke="#ffa94d" stroke-width="8" stroke-dasharray="13 10" stroke-dashoffset="${o.tempo * 18}"/>${vulcao(736, pico + 30, 44, o.tempo * 0.3)}` : ''}
    ${[860, 895].map((x) => arvore(x, MAR - 6)).join('')}${vila(935, MAR - 5)}
    ${focos(o, [[560, 278], [610, 318], [660, 368], [720, 428], [775, 484]])}
    ${estaca(180 + andou, MAR, 'A')}<path d="M${180 + andou} ${MAR}v50" stroke="#14182b" stroke-width="2" stroke-dasharray="4 4"/>${estaca(900, MAR - 6, 'B')}
    ${setas(o, [170, 290, 100], [920, 290, -70])}
    ${nomes(o, ['placa oceânica', 250, 345], ['placa continental', 900, 350], ['fossa', 560, 180], ['a placa afunda', 640, 470], ['o manto acima derrete', 870, 430], ['cordilheira', 735, pico - 60])}`;
}

/* ---------- Colisão ---------- */
function colisao(o: OpcoesCena) {
  const meia = deslocamento(o.tempo, o.velocidade) / 2;
  const km = deslocamentoKm(o.tempo, o.velocidade);
  const r = relevo(km);
  const pico = MAR - 6 - r * 165;
  const raiz = 330 + r * 120; // as montanhas têm "raiz" funda
  const largura = 70 + r * 130;
  const dobras = [228, 258, 290].map((y, i) => `<path d="M-500 ${y}H${500 - largura - 40}q${largura / 2} 0 ${largura * 0.7} ${-r * (105 - i * 28)}t${largura * 0.34 + 40} ${r * 20}q${largura * 0.2} ${r * 10} ${largura * 0.4} ${-r * 20}t${largura * 0.56 + 0} ${r * (105 - i * 28)}H1500" fill="none" stroke="#8a6248" stroke-width="6"/>`).join('');
  return `${ceuEManto(o.tempo)}
    ${conveccao(o, [[240, 1], [760, -1]])}
    <path d="M-500 ${MAR}H${500 - largura}L${500 - largura * 0.45} ${MAR - r * 80}l${largura * 0.18} ${r * 28}L500 ${pico}l${largura * 0.25} ${r * 70}l${largura * 0.2} ${-r * 30}L${500 + largura} ${MAR}H1500V330H${500 + largura}Q500 ${raiz + 40} ${500 - largura} 330H-500z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
    ${dobras}
    <path d="M-500 ${MAR}H${500 - largura}M${500 + largura} ${MAR}H1500" stroke="#69b34c" stroke-width="12"/>
    ${r > 0.45 ? `<path d="M500 ${pico}l-24 ${r * 40}l13-8 11 13 10-15 15 9z" fill="#fff"/>` : ''}
    <path d="M500 ${MAR + 20}V${raiz + 10}" stroke="#3b2a1d" stroke-width="3" stroke-dasharray="7 7"/>
    ${focos(o, [[470, 268], [528, 300], [500, 345]])}
    ${vila(60 + meia, MAR - 4)}${vila(860 - meia, MAR - 4)}${estaca(200 + meia, MAR, 'A')}${estaca(800 - meia, MAR, 'B')}
    ${setas(o, [150, 320, 90], [850, 320, -90])}
    ${nomes(o, ['continente', 190, 120], ['continente', 810, 120], ['dobras', 500, 250], ['raiz da montanha', 500, raiz + 50], ['placas continentais não afundam facilmente', 500, 560])}`;
}

/* ---------- Transformante (vista de cima) ---------- */
function transformante(o: OpcoesCena) {
  const meia = deslocamento(o.tempo, o.velocidade) / 2;
  const metade = (x: number, dy: number, cor: string) => {
    // A paisagem se repete para nunca faltar chão, por mais que a placa ande.
    const faixas = [-1200, -600, 0, 600, 1200].map((b) => `${[60, 120, 190].map((d) => arvore(x + d, b + 130)).join('')}${[300, 370].map((d) => arvore(x + d, b + 500)).join('')}
      <path d="M${x} ${b + 180}q120-40 250 0t250 0" fill="none" stroke="#4dabf7" stroke-width="${b ? 0 : 18}"/>
      <rect x="${x + 180}" y="${b + 420}" width="60" height="42" fill="#e8590c"/><path d="M${x + 172} ${b + 420}l38-30 38 30z" fill="#862e9c"/>`).join('');
    return `<g transform="translate(0 ${dy})"><rect x="${x}" y="-2000" width="500" height="4600" fill="${cor}"/>${faixas}
      <rect x="${x}" y="282" width="500" height="40" fill="#495057"/><path d="M${x} 302h500" stroke="#ffe066" stroke-width="3" stroke-dasharray="22 16"/></g>`;
  };
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#c5dca0"/>
    ${metade(0, -meia, '#b2d58a')}${metade(500, meia, '#dccf8e')}
    <path d="M500-2000V60l-8 70 12 90-10 100 14 100-9 90 1 2000" fill="none" stroke="#3b2a1d" stroke-width="8"/>
    ${focos(o, [[500, 180], [496, 330], [502, 470]])}
    ${estaca(380, 282 - meia, 'A')}${estaca(620, 282 + meia, 'B')}
    ${o.mostrar.has('setas') ? `<g transform="translate(330 420) rotate(-90)">${seta(0, 0, 90)}</g><g transform="translate(680 180) rotate(90)">${seta(0, 0, 90)}</g>` : ''}
    ${nomes(o, ['vista de cima', 220, 50], ['falha', 560, 40], ['estrada', 800, 270 + meia], ['estrada', 200, 270 - meia])}`;
}

const CENAS: Record<Limite, (o: OpcoesCena) => string> = { divergente, subducao: subduccao, colisao, transformante };
export const cenaLimite = (limite: Limite, o: OpcoesCena) => CENAS[limite](o);

/* ---------- Brasil: a placa Sul-Americana inteira ---------- */
export function cenaBrasil(o: OpcoesCena) {
  // Referência: a Dorsal Mesoatlântica parada. A América do Sul vai para oeste, a África para leste.
  const meia = deslocamento(o.tempo, 2.5) / 2;
  const nazca = deslocamento(o.tempo, 7);
  const a = -meia; // deslocamento da América do Sul
  return `${ceuEManto(o.tempo)}
    <rect x="-2000" y="${MAR}" width="5000" height="55" fill="url(#t-mar)"/>
    ${conveccao(o, [[250, 1], [730, -1]])}
    <path d="M-500 262H${250 + a}L${380 + a} 470l-45 26L${225 + a} 318H-500z" fill="#5c636a" stroke="#343a40" stroke-width="2"/>
    <path d="M-500 290H${238 + a}L${355 + a} 482" fill="none" stroke="#adb5bd" stroke-width="6" stroke-dasharray="30 40" stroke-dashoffset="${-((nazca % 70))}"/>
    <path d="M${254 + a} 262l14-${262 - MAR + 2}q22-6 36-52l20 24 22-34 30 66q30 16 70 10h210q30 0 60 45H${790}v56H${300 + a}z" fill="#b08968" stroke="#6b4f3a" stroke-width="2"/>
    <path d="M${420 + a} ${MAR + 2}h${230}" stroke="#69b34c" stroke-width="12"/>
    <path d="M790 270l70-44 12 16 12-16 70 44H1500v56H790z" fill="#5c636a" stroke="#343a40" stroke-width="2"/>
    <ellipse cx="872" cy="350" rx="34" ry="40" fill="url(#t-magma)"/>
    ${vulcao(322 + a, MAR - 20, 42, o.tempo * 0.3)}
    ${[450, 480, 510, 590, 620, 650].map((x) => arvore(x + a, MAR - 4)).join('')}
    ${focos(o, [[262 + a, 282], [292 + a, 340], [325 + a, 395], [358 + a, 455], [868, 268]])}
    ${o.mostrar.has('terremotos') && o.tempo % 9 > 8 ? `<circle cx="${540 + a}" cy="285" r="6" fill="#ffe066" stroke="#c92a2a" stroke-width="3"/>${texto('abalo fraco', 540 + a, 320)}` : ''}
    ${estaca(550 + a, MAR - 4, 'A')}${estaca(940 + meia, MAR, 'B')}
    ${setas(o, [150, 290, 80], [620 + a, 305, -80], [890, 305, 70])}
    ${nomes(o, ['Andes', 320 + a, 85], ['BRASIL: meio da placa', 550 + a, 120], ['Atlântico', 720, MAR - 12], ['Dorsal Mesoatlântica', 728, 150], ['Placa de Nazca', 255, 372], ['Placa Sul-Americana', 560 + a, 365], ['Placa Africana', 760, 420])}`;
}

/* ---------- Continentes: da Pangeia até hoje ---------- */
const COSTA = '430,170 475,182 535,190 585,210 570,255 540,310 515,350 492,395 480,440';
const AMERICA = `M${COSTA}L460,460 430,450 400,372 380,310 320,260 310,200 352,160 400,165Z`;
const AFRICA = `M${COSTA}L530,458 572,448 630,390 670,310 690,240 730,200 675,155 650,110 600,90 510,75 420,100 395,135Z`;
export const ABERTURA_X = 250;
/** Onde fica o centro da América do Sul, para o arraste. */
export const deslocamentoAmerica = (tempo: number) => -(separacao(haQuanto(tempo)) * ABERTURA_X) / 2;

export function cenaContinentes(o: OpcoesCena) {
  const ma = haQuanto(o.tempo);
  const d = -deslocamentoAmerica(o.tempo);
  const ver = (id: string) => o.mostrar.has(id);
  const bicho = (x: number, y: number) => ma > 66
    ? `<g transform="translate(${x + 9 * Math.sin(o.tempo * 0.5 + y)} ${y})" stroke="#14182b" stroke-width="2.5" stroke-linejoin="round"><path d="M-38 10Q-20-3-10-10 4-18 15-8L24-24q8-8 14-5 6 7 1 8l-9 3L21 4q-3 8-8 9v11H6V15H-5v9h-7V12Q-23 11-38 10z" fill="#2f7d4f"/></g>`
    : `<g transform="translate(${x + 9 * Math.sin(o.tempo * 0.5 + y)} ${y})" stroke="#14182b" stroke-width="2.5" stroke-linejoin="round"><path d="M-20 20V2q0-12 14-12h16l8-8 6 4-3 8q3 10-3 12v14h-6V12H-8v8z" fill="#a9744f"/></g>`;
  const fossil = (x: number, y: number) => (ver('fosseis') ? `<g transform="translate(${x} ${y}) rotate(35)" stroke="#5c3d1e" stroke-width="3"><ellipse rx="19" ry="8" fill="#fff3bf"/><path d="M-34 0h15M19 0h18M-7 7l-7 10M9 7l7 10M-7-7l-7-10M9-7l7-10" fill="none"/><circle cx="26" r="6" fill="#fff3bf"/></g>` : '');
  const rochas = ver('rochas') ? '<path d="M470 240l110 -8M462 262l104 -8" stroke="#862e9c" stroke-width="11" fill="none"/>' : '';
  const faixa = (id: string, forma: string) => `<clipPath id="${id}"><path d="${forma}"/></clipPath>`;
  const continente = (id: string, forma: string, cor: string, dx: number, extra: string) =>
    `<g transform="translate(${dx} 0)">${faixa(id, forma)}<path d="${forma}" fill="${cor}" stroke="#3b2a1d" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#${id})">${rochas}</g>${extra}</g>`;
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#1c7ed6"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${((i * 173) % 1200) - 100 + 10 * Math.sin(o.tempo * 0.3 + i)} ${(i * 97) % 600}q12-8 24 0t24 0" fill="none" stroke="#74c0fc" stroke-width="4" stroke-linecap="round"/>`).join('')}
    <path d="${[-200, 0, 200, 400, 600, 800].map((y) => `M-2000 ${y}H3000`).join('')}${[0, 200, 400, 600, 800, 1000].map((x) => `M${x}-2000V3000`).join('')}" stroke="#ffffff30" stroke-width="2"/>
    ${continente('c-af', AFRICA, '#e9a23b', d / 2, `${fossil(556, 330)}${ver('nomes') ? texto('África', 620, 190) : ''}${bicho(600, 262)}${bicho(560, 150)}`)}
    ${continente('c-am', AMERICA, '#69b34c', -d / 2, `${fossil(466, 335)}${ver('nomes') ? texto('América do Sul', 400, 235) : ''}${bicho(430, 300)}`)}
    ${ver('dorsal') && d > 12 ? `<polyline points="${COSTA}" fill="none" stroke="#ff6b00" stroke-width="7" stroke-dasharray="14 8"/>${ver('nomes') ? texto('dorsal: rocha nova', 500, 500) : ''}` : ''}
    ${texto(ma === 0 ? 'hoje' : `há ${Math.round(ma)} milhões de anos`, 500, 45)}
    ${ver('nomes') && ma > 130 ? texto('Pangeia: os dois continentes unidos', 500, 560) : ''}`;
}
