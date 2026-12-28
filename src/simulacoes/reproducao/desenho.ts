/** Desenhos esquemáticos originais: etapas de reprodução, variedade, puberdade e ciclo. */
import { altura, CICLO, clones, diaDoCiclo, endometrio, fase, FASES, HORMONIO, jaComecaram, nivel, sexuados, SERES, type Mudanca, type Perfil, type Ser } from './calculos';

const texto = (t: string, x: number, y: number, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;
const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
/** Cores do material genético: mãe (laranja), pai (azul). */
const MAE = '#e8590c';
const PAI = '#1c7ed6';

const dna = (x: number, y: number, cores: string[], r = 1) => cores.map((c, i) => `<path transform="translate(${x + (i - (cores.length - 1) / 2) * 18 * r} ${y}) scale(${r})" d="M-6-18Q6-9-6 0T-6 18M6-18Q-6-9 6 0T6 18" fill="none" stroke="${c}" stroke-width="4"/>`).join('');

function bacteria(e: number, genes: boolean) {
  const capsula = (x: number, w: number) => `<rect x="${x - w / 2}" y="250" width="${w}" height="110" rx="55" fill="#b2f2bb" stroke="#2b8a3e" stroke-width="6"/>`;
  const g = (x: number) => (genes ? dna(x, 305, [MAE]) : `<circle cx="${x}" cy="305" r="18" fill="none" stroke="#2b8a3e" stroke-width="5"/>`);
  if (e === 0) return capsula(500, 210) + g(500);
  if (e === 1) return capsula(500, 300) + g(440) + g(560);
  if (e === 2) return capsula(432, 170) + capsula(568, 170) + g(430) + g(570);
  return capsula(360, 180) + capsula(640, 180) + g(360) + g(640);
}
function hidraCorpo(x: number, y: number, s: number, genes: boolean, tentaculos = true) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 130q-6-90 0-150h44q6 60 0 150z" fill="#96f2d7" stroke="#087f5b" stroke-width="5"/>
    ${tentaculos ? [-60, -30, 0, 30, 60].map((a) => `<path transform="rotate(${a} 0 -20)" d="M0-20q-14-30 0-55t0-45" fill="none" stroke="#087f5b" stroke-width="6" stroke-linecap="round"/>`).join('') : ''}<ellipse cy="135" rx="40" ry="10" fill="#087f5b"/>${genes ? dna(0, 50, [MAE]) : ''}</g>`;
}
function hidra(e: number, genes: boolean) {
  const mae = hidraCorpo(420, 300, 1.2, genes);
  if (e === 0) return mae;
  if (e === 1) return mae + `<ellipse cx="458" cy="330" rx="30" ry="22" fill="#96f2d7" stroke="#087f5b" stroke-width="5"/>`;
  if (e === 2) return mae + `<g transform="rotate(48 448 340)">${hidraCorpo(448, 270, 0.55, genes)}</g>`;
  return mae + hidraCorpo(650, 365, 0.7, genes);
}
function planta(x: number, s: number, genes: boolean) {
  return `<g transform="translate(${x} 420) scale(${s})"><path d="M0 0q-6-60 0-90" stroke="#2b8a3e" stroke-width="8" fill="none"/>${[-60, 0, 60].map((a) => `<path transform="translate(0 -88) rotate(${a})" d="M0 0q-38-26-10-62 40 10 10 62z" fill="#40c057" stroke="#2b8a3e" stroke-width="4"/>`).join('')}
    <path d="M28-28q18 4 14 24-20 4-14-24z" fill="#fa5252"/><path d="M0 2q-14 30-34 44M0 2q4 30 0 52M0 2q18 26 36 40" stroke="#a47148" stroke-width="4" fill="none"/>${genes ? dna(0, -50, [MAE]) : ''}</g>`;
}
function morango(e: number, genes: boolean) {
  const mae = planta(300, 1.3, genes);
  const estolao = e >= 1 ? `<path d="M310 420Q450 ${e === 1 ? 340 : 360} ${e === 1 ? 500 : 620} ${e === 1 ? 400 : 420}" fill="none" stroke="#c92a2a" stroke-width="6"/>` : '';
  return mae + estolao + (e === 2 ? '<path d="M620 420q-10 24-26 34M620 420v42M620 420q14 24 28 30" stroke="#a47148" stroke-width="5" fill="none"/>' : '') + (e === 3 ? planta(620, 1.1, genes) : '');
}
function florDesenho(genes: boolean) {
  return `<path d="M360 560V400" stroke="#2b8a3e" stroke-width="12"/>${[-70, -35, 35, 70].map((a) => `<path transform="rotate(${a} 360 400)" d="M360 400q-70-70 0-190 70 120 0 190z" fill="#ffc9de" stroke="#c2255c" stroke-width="4"/>`).join('')}
    <ellipse cx="360" cy="380" rx="34" ry="40" fill="#8ce99a" stroke="#2b8a3e" stroke-width="5"/><circle cx="360" cy="388" r="12" fill="#fff3bf" stroke="#a87c00" stroke-width="3"/><path d="M360 340v-90" stroke="#2b8a3e" stroke-width="8"/><ellipse cx="360" cy="245" rx="18" ry="10" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
    <path d="M330 372q-50-30-55-90M390 372q50-30 55-90" stroke="#fab005" stroke-width="5" fill="none"/><ellipse cx="275" cy="274" rx="14" ry="20" fill="#ffd43b"/><ellipse cx="445" cy="274" rx="14" ry="20" fill="#ffd43b"/>
    ${genes ? dna(360, 430, [MAE]) : ''}`;
}
const abelha = (x: number, y: number) => `<g transform="translate(${x} ${y})"><ellipse cx="-4" cy="-20" rx="16" ry="11" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="2"/><ellipse rx="28" ry="18" fill="#fcc419"/><path d="M-6-17v34M8-16v32" stroke="#22283f" stroke-width="6"/><circle cx="30" r="11" fill="#22283f"/><circle cx="-30" cy="8" r="6" fill="#fab005"/></g>`;
function flor(e: number, t: number, genes: boolean) {
  const rotulos = `${texto('antera (pólen)', 190, 250, 'class="comodo"')}${texto('estigma', 420, 232, 'class="comodo"')}${texto('ovário com óvulo', 478, 400, 'class="comodo"')}`;
  if (e === 0) return florDesenho(genes) + rotulos;
  if (e === 1) {
    const s = Math.min(1, Math.max(0, t - 1));
    return florDesenho(genes) + rotulos + abelha(720 - 340 * s, 150 + 80 * s + 6 * Math.sin(t * 12)) + (genes ? dna(720, 110, [PAI], 0.7) : '') + texto('pólen de outra flor', 700, 90, 'class="comodo"');
  }
  if (e === 2) return florDesenho(genes) + '<path d="M360 250q-8 60 0 126" stroke="#f59f00" stroke-width="6" stroke-dasharray="10 6" fill="none"/>' + rotulos + texto('tubo polínico', 270, 330, 'class="comodo"') + (genes ? dna(360, 388, [MAE, PAI], 0.6) : '');
  return `<path d="M500 140v90" stroke="#2b8a3e" stroke-width="10"/><path d="M500 220c130-20 160 100 100 190-30 45-70 40-100 20-30 20-70 25-100-20-60-90-30-210 100-190z" fill="#fa5252" stroke="#a61e4d" stroke-width="6"/>
    ${[[470, 300], [530, 300], [500, 350]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="20" fill="#5c3317"/>`).join('')}${texto('semente: leva metade do material de cada genitor', 500, 490, 'class="comodo"')}${genes ? dna(700, 320, [MAE, PAI]) : ''}`;
}
const sapinho = (x: number, y: number, s: number, cor: string) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="70" ry="44" fill="${cor}" stroke="#2b5d18" stroke-width="5"/><circle cx="-30" cy="-42" r="18" fill="${cor}" stroke="#2b5d18" stroke-width="4"/><circle cx="30" cy="-42" r="18" fill="${cor}" stroke="#2b5d18" stroke-width="4"/><circle cx="-30" cy="-44" r="7"/><circle cx="30" cy="-44" r="7"/><path d="M-25 6q25 18 50 0M-55 30l-30 26h30M55 30l30 26h-30" fill="none" stroke="#2b5d18" stroke-width="6"/></g>`;
const ovosAgua = (genes: boolean, unidos: boolean) => Array.from({ length: 30 }, (_, i) => {
  const x = 340 + (i % 10) * 36 + (i % 3) * 5;
  const y = 400 + Math.floor(i / 10) * 34;
  return `<circle cx="${x}" cy="${y}" r="13" fill="#e7f5ff" fill-opacity=".85" stroke="#1864ab" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="${genes && unidos ? '#7048e8' : '#22283f'}"/>`;
}).join('');
const girino = (x: number, y: number, t: number) => `<g transform="translate(${x} ${y})"><ellipse rx="20" ry="14" fill="#495057"/><path d="M-18 0q-18 ${10 * Math.sin(t * 9 + x)}-40 0" stroke="#495057" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
function sapo(e: number, t: number, genes: boolean) {
  const agua = '<rect x="-2000" y="360" width="5000" height="2000" fill="#74c0fc"/>';
  if (e === 0) return agua + sapinho(420, 345, 1.1, '#69db7c') + sapinho(580, 350, 0.85, '#a9e34b') + (genes ? dna(420, 250, [MAE], 0.8) + dna(580, 260, [PAI], 0.8) : '') + texto('fêmea', 400, 440) + texto('macho', 590, 440);
  if (e === 1) return agua + ovosAgua(genes, true) + Array.from({ length: 12 }, (_, i) => `<path d="M${300 + ((i * 67 + t * 60) % 420)} ${380 + (i % 4) * 30}q-8-7-16 0t-16 0" stroke="#fff" stroke-width="3" fill="none"/>`).join('') + texto('óvulos e espermatozoides na água', 500, 330);
  if (e === 2) return agua + [[330, 420], [430, 480], [520, 410], [610, 490], [700, 430], [380, 530], [560, 540]].map(([x, y]) => girino(x + 30 * Math.sin(t + y), y, t)).join('') + texto('girinos respiram por brânquias', 500, 330);
  return agua + sapinho(380, 340, 0.55, '#69db7c') + sapinho(520, 345, 0.5, '#a9e34b') + sapinho(650, 340, 0.55, '#69db7c') + texto('com pulmões, vivem também fora da água', 500, 240);
}
const galinhaCorpo = (x: number, y: number, s: number, cor: string) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="80" ry="55" fill="${cor}" stroke="#5c3317" stroke-width="5"/><circle cx="68" cy="-52" r="34" fill="${cor}" stroke="#5c3317" stroke-width="5"/><path d="M62-90q8-14 16 0 10-10 14 6" fill="#e03131"/><path d="M98-56l28 10-28 10z" fill="#fab005"/><circle cx="78" cy="-60" r="6"/><path d="M-74-18l-42-34 6 54zM-20 52v30M24 52v30" stroke="#5c3317" stroke-width="6" fill="${cor}"/></g>`;
const ovo = (x: number, y: number, rachado = false) => `<ellipse cx="${x}" cy="${y}" rx="28" ry="36" fill="#fff9db" stroke="#a87c00" stroke-width="4"/>${rachado ? `<path d="M${x - 27} ${y}l12 10 12-14 12 14 12-12 6 4" fill="none" stroke="#a87c00" stroke-width="4"/>` : ''}`;
const ninho = '<path d="M300 440q200 130 400 0z" fill="#d9a066" stroke="#8a5a2b" stroke-width="6"/>';
function ave(e: number, genes: boolean) {
  const gm = genes ? dna(500, 130, [MAE, PAI]) : '';
  if (e === 0) return galinhaCorpo(380, 350, 1.2, '#f8f0e3') + galinhaCorpo(640, 350, 1.15, '#e8590c') + texto('fêmea', 380, 480) + texto('macho', 640, 480) + (genes ? dna(380, 200, [MAE]) + dna(640, 200, [PAI]) : '');
  if (e === 1) return ninho + [410, 500, 590].map((x) => ovo(x, 420)).join('') + gm + texto('casca, gema (reserva de alimento) e clara', 500, 540);
  if (e === 2) return ninho + [420, 500, 580].map((x) => ovo(x, 440)).join('') + galinhaCorpo(490, 355, 1.3, '#f8f0e3') + texto('calor da choca: cerca de 21 dias', 500, 540) + gm;
  return ninho + ovo(410, 430, true) + ovo(590, 430, true) + `<g transform="translate(500 390)"><circle r="44" fill="#ffe066"/><circle cy="-48" r="30" fill="#ffe066"/><circle cx="9" cy="-54" r="5"/><path d="M26-48l18 8-18 6z" fill="#f08c00"/></g>` + gm;
}
const cachorro = (x: number, y: number, s: number, cor: string) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="90" ry="50" fill="${cor}" stroke="#5c3317" stroke-width="5"/><circle cx="88" cy="-45" r="38" fill="${cor}" stroke="#5c3317" stroke-width="5"/><path d="M62-72q-24 8-10 52z" fill="#8a5a2b"/><circle cx="100" cy="-52" r="6"/><circle cx="125" cy="-34" r="10"/><path d="M-60 40v45M-25 48v40M35 48v40M65 40v45M-88-15q-34-20-22-50" stroke="#5c3317" stroke-width="12" fill="none" stroke-linecap="round"/></g>`;
function cao(e: number, genes: boolean) {
  const gm = genes ? dna(500, 130, [MAE, PAI]) : '';
  if (e === 0) return cachorro(360, 370, 1.1, '#f4c28a') + cachorro(640, 370, 1.15, '#d9a066') + texto('fêmea', 360, 500) + texto('macho', 640, 500) + (genes ? dna(360, 220, [MAE]) + dna(640, 220, [PAI]) : '');
  if (e === 1) return `${cachorro(470, 340, 1.9, '#f4c28a')}<circle cx="450" cy="340" r="68" fill="#ffc9de" stroke="#a61e4d" stroke-width="5"/>${[[428, 325], [470, 355]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="14" fill="#fff0f6" stroke="#a61e4d" stroke-width="3"/>`).join('')}${texto('filhotes no útero: cerca de 2 meses', 500, 540)}${gm}`;
  const filhotes = [350, 450, 560].map((x) => cachorro(x, 470, 0.4, '#f4c28a')).join('');
  if (e === 2) return cachorro(470, 300, 1.2, '#f4c28a') + filhotes + gm;
  return `<g transform="translate(500 320) scale(1.5)"><ellipse rx="110" ry="55" fill="#f4c28a" stroke="#5c3317" stroke-width="4"/><circle cx="105" cy="-30" r="36" fill="#f4c28a" stroke="#5c3317" stroke-width="4"/><circle cx="118" cy="-38" r="5"/></g>${filhotes}${texto('leite materno e cuidado', 500, 560)}${gm}`;
}

export function cenaFormas(ser: Ser, t: number, mostrar: ReadonlySet<string>): string {
  const e = Math.min(3, Math.floor(t));
  const genes = mostrar.has('genes');
  const desenho = ser === 'bacteria' ? bacteria(e, genes) : ser === 'hidra' ? hidra(e, genes) : ser === 'morango' ? morango(e, genes)
    : ser === 'flor' ? flor(e, t, genes) : ser === 'sapo' ? sapo(e, t, genes) : ser === 'ave' ? ave(e, genes) : cao(e, genes);
  const chao = ser === 'morango' ? '<rect x="-2000" y="420" width="5000" height="2000" fill="#c9a27e"/>' : '';
  return `${fundo(ser === 'bacteria' ? '#f4fce3' : '#e7f5ff')}${chao}${desenho}
    ${mostrar.has('etapa') ? texto(SERES[ser].etapas[e], 500, 68) : ''}
    ${texto(`${SERES[ser].nome} · etapa ${e + 1} de 4`, 500, 34)}
    ${genes ? `<rect x="150" y="84" width="16" height="16" fill="${MAE}"/><text x="172" y="98" class="comodo">material da mãe</text>${SERES[ser].tipo === 'sexuada' ? `<rect x="150" y="108" width="16" height="16" fill="${PAI}"/><text x="172" y="122" class="comodo">material do pai</text>` : ''}` : ''}
    ${[0, 1, 2, 3].map((i) => `<circle cx="${455 + i * 30}" cy="582" r="8" fill="${i <= e ? '#2b3fb8' : '#ffffff'}" stroke="#2b3fb8" stroke-width="3"/>`).join('')}`;
}

/* ---------- Variedade ---------- */
function broto(x: number, y: number, resistente: boolean, viva: boolean, doente: boolean, marcar: boolean) {
  const cor = viva ? '#40c057' : '#a68a64';
  return `<g transform="translate(${x} ${y})${viva ? '' : ' rotate(55)'}"><path d="M0 24V-4" stroke="${viva ? '#2b8a3e' : '#8a6d46'}" stroke-width="5"/><path d="M0 0q-30-4-26-28 24 0 26 28zM0 0q30-4 26-28-24 0-26 28z" fill="${cor}"/>
    ${doente && !viva ? '<circle cx="-12" cy="-12" r="5" fill="#5c2e91"/><circle cx="12" cy="-16" r="5" fill="#5c2e91"/>' : ''}${marcar && resistente ? '<path d="M-9-34l9-12 9 12v10l-9 6-9-6z" fill="#ffd43b" stroke="#a84300" stroke-width="3"/>' : ''}</g>`;
}
export function cenaVariedade(t: number, mudanca: Mudanca, maeResistente: boolean, mostrar: ReadonlySet<string>): string {
  const chegou = mudanca === 'doenca' && t >= 1;
  const grupo = (x0: number, variantes: boolean[]) => variantes.map((r, i) => broto(x0 + (i % 4) * 78, 260 + Math.floor(i / 4) * 100, r, !chegou || r, chegou, mostrar.has('resistencia'))).join('');
  const contar = (v: boolean[]) => (mostrar.has('contagem') ? `${v.filter((r) => !chegou || r).length} de ${v.length} vivas` : '');
  return `${fundo('#e7f5ff')}<rect x="150" y="180" width="330" height="340" rx="18" fill="#e9d8c0"/><rect x="520" y="180" width="330" height="340" rx="18" fill="#e9d8c0"/>
    ${texto('Assexuada: mudas (clones)', 315, 160)}${texto('Sexuada: sementes', 685, 160)}
    ${grupo(198, clones(maeResistente))}${grupo(568, sexuados())}
    ${texto(contar(clones(maeResistente)), 315, 555)}${texto(contar(sexuados()), 685, 555)}
    ${texto(mudanca === 'nenhuma' ? 'Ambiente sem mudanças' : chegou ? 'A doença chegou' : 'Uma doença nova está a caminho (toque ▶)', 500, 60)}`;
}

/* ---------- Puberdade ---------- */
export const xDaIdade = (i: number) => 190 + ((i - 8) / 10) * 620;
export const idadeDoX = (x: number) => Math.round(Math.min(18, Math.max(8, 8 + ((x - 190) / 620) * 10)) * 2) / 2;
export function cenaPuberdade(perfil: Perfil, idade: number, t: number, mostrar: ReadonlySet<string>): string {
  const h = altura(perfil, idade);
  const escala = h / 176;
  const roupa = perfil === 'menina' ? '#845ef7' : '#1c7ed6';
  const hormonios = idade >= (perfil === 'menina' ? 9 : 10);
  const corpo = `<g transform="translate(290 500) scale(${escala * 1.05})"><path d="M-30 0v-150M30 0v-150" stroke="#495057" stroke-width="30" stroke-linecap="round"/>
    <path d="M-48-290q48-20 96 0l-8 150h-80z" fill="${roupa}"/><path d="M-52-280l-24 130M52-280l24 130" stroke="#d9a679" stroke-width="20" stroke-linecap="round"/>
    <circle cy="-345" r="46" fill="#d9a679"/><path d="M-46-352q6-52 46-52t46 52q-46-20-92 0z" fill="#3b2314"/></g>`;
  const cab = 500 - 345 * escala * 1.05;
  const glandY = 500 - 170 * escala * 1.05;
  const sinal = mostrar.has('hormonios') ? `<circle cx="290" cy="${cab - 8}" r="9" fill="#e8590c"/><circle cx="290" cy="${cab + 14}" r="7" fill="#2f9e44"/><circle cx="290" cy="${glandY}" r="13" fill="#d6336c"/>
    <path d="M290 ${cab + 14}V${glandY}" stroke="#2f9e44" stroke-width="4" stroke-dasharray="6 8"/>
    ${hormonios ? [0, 1, 2].map((i) => { const s = (t * 0.25 + i / 3) % 1; return `<circle cx="290" cy="${cab + 14 + s * (glandY - cab - 14)}" r="6" fill="#2f9e44"/>`; }).join('') : ''}
    <g class="comodo">${[['#e8590c', 'hipotálamo (cérebro)'], ['#2f9e44', 'hipófise'], ['#d6336c', HORMONIO[perfil].glandula.toLowerCase()]].map(([c, n], i) => `<circle cx="160" cy="${36 + i * 26}" r="8" fill="${c}"/><text x="176" y="${42 + i * 26}">${n}</text>`).join('')}</g>` : '';
  const lista = mostrar.has('mudancas') ? jaComecaram(perfil, idade).map((m, i) => `<rect x="420" y="${112 + i * 58}" width="436" height="46" rx="12" fill="#fff" stroke="#4a5070" stroke-width="2"/>${texto(m.texto, 638, 142 + i * 58, 'class="etiqueta"')}`).join('') : '';
  return `${fundo('#f3f0ff')}<rect x="-2000" y="500" width="5000" height="2000" fill="#d8d0f0"/>${corpo}${sinal}${lista}
    ${texto(`${perfil === 'menina' ? 'Menina' : 'Menino'}, ${String(idade).replace('.', ',')} anos`, 620, 45)}
    ${texto(`altura mediana: ${Math.round(h)} cm`, 620, 78, 'class="comodo"')}
    <path d="M190 550H810" stroke="#4a5070" stroke-width="8" stroke-linecap="round"/>${[8, 10, 12, 14, 16, 18].map((i) => texto(String(i), xDaIdade(i), 588, 'class="comodo"')).join('')}`;
}

/* ---------- Ciclo ---------- */
export function cenaCiclo(t: number, mostrar: ReadonlySet<string>): string {
  const dia = diaDoCiclo(t);
  const f = fase(dia);
  const e = endometrio(dia);
  const foliculo = dia < 14 ? 10 + dia * 2.2 : 0;
  const ovulo = dia >= 14 && dia <= 18 ? (dia - 14) / 4 : -1;
  const lado = (m: number) => `<g transform="translate(500 0) scale(${m} 1)"><path d="M70 160Q170 90 215 190" fill="none" stroke="#f783ac" stroke-width="26" stroke-linecap="round"/><ellipse cx="215" cy="245" rx="55" ry="38" fill="#ffd8a8" stroke="#d9480f" stroke-width="4"/></g>`;
  const curva = (fn: (d: number) => number, cor: string, tracejado: string) => `<polyline points="${Array.from({ length: CICLO }, (_, i) => `${180 + i * 23.7},${565 - fn(i + 1) * 120}`).join(' ')}" fill="none" stroke="${cor}" stroke-width="5" stroke-dasharray="${tracejado}"/>`;
  return `${fundo('#fff0f6')}${lado(1)}${lado(-1)}
    <path d="M400 135q100-35 200 0 10 130-55 200l-20 70h-50l-20-70q-65-70-55-200z" fill="#f783ac" stroke="#a61e4d" stroke-width="5"/>
    <path d="M430 160q70-22 140 0 0 100-50 165h-40q-50-65-50-165z" fill="#c2255c"/>
    <path d="M430 160q70-22 140 0 0 100-50 165h-40q-50-65-50-165z" fill="#fff0f6" transform="translate(500 225) scale(${0.82 - 0.62 * e} ${0.86 - 0.36 * e}) translate(-500 -225)"/>
    ${f === 'menstruacao' ? [0, 1, 2].map((i) => `<circle cx="${488 + i * 12}" cy="${350 + ((t * 90 + i * 30) % 75)}" r="7" fill="#c92a2a"/>`).join('') : ''}
    ${foliculo ? `<circle cx="715" cy="245" r="${foliculo}" fill="#fff3bf" stroke="#e67700" stroke-width="3"/><circle cx="715" cy="245" r="6" fill="#7048e8"/>` : `<circle cx="715" cy="245" r="${dia < 26 ? 24 : 12}" fill="#ffd43b" stroke="#e67700" stroke-width="3"/>`}
    ${ovulo >= 0 ? `<circle cx="${700 - 110 * ovulo}" cy="${175 - 40 * Math.sin(ovulo * Math.PI)}" r="11" fill="#7048e8" stroke="#fff" stroke-width="3"/>` : ''}
    ${mostrar.has('nomes') ? `${texto('tuba uterina', 270, 98, 'class="comodo"')}${texto('ovário', 285, 310, 'class="comodo"')}${texto('útero', 620, 340, 'class="comodo"')}${texto('endométrio', 385, 340, 'class="comodo"')}<path d="M410 325l35-90" stroke="#3b3f55" stroke-width="2"/>${texto('vagina', 575, 405, 'class="comodo"')}` : ''}
    ${texto(`Dia ${dia} de ${CICLO}${mostrar.has('fase') ? ` · ${FASES[f].nome}` : ''}`, 500, 40)}
    ${mostrar.has('grafico') ? `<rect x="150" y="425" width="700" height="165" rx="10" fill="#fff"/>${curva(nivel.estrogenio, '#e8590c', '0')}${curva(nivel.progesterona, '#7048e8', '12 6')}${curva(nivel.lh, '#2f9e44', '4 5')}
      <path d="M${180 + (dia - 1) * 23.7} 432v140" stroke="#14182b" stroke-width="3"/>
      <g class="comodo"><text x="200" y="584" fill="#e8590c">estrogênio —</text><text x="400" y="584" fill="#7048e8">progesterona - -</text><text x="660" y="584" fill="#2b7a30">LH ···</text></g>`
      : `<g transform="translate(180 500)">${Array.from({ length: CICLO }, (_, i) => `<rect x="${i * 23}" y="0" width="20" height="30" rx="5" fill="${i + 1 === dia ? '#2b3fb8' : i < 5 ? '#ffa8a8' : '#ffffff'}" stroke="#a61e4d" stroke-width="2"/>`).join('')}</g>${texto('calendário do ciclo (vermelho: menstruação)', 500, 565, 'class="comodo"')}`}`;
}
