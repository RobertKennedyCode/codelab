/** Desenhos originais: órbita da Lua, aparência da Lua, eclipses e estações. Fora de escala. */
import {
  anguloNaOrbita, dataDoDia, declinacao, desenhoDaFase, distancia, duracaoDoDia, eclipse, estacao, iluminada, INCLINACAO_EIXO,
  latitudeDaLua, nasce, nomeDaFase, sePoe, type Alinhamento, type Hemisferio,
} from './calculos';

const texto = (t: string, x: number, y: number, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;
/** Céu estrelado: camada fixa, para as estrelas poderem cintilar. */
export const ceu = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0f1430"/>${Array.from({ length: 110 }, (_, i) => `<circle cx="${(i * 173) % 1100 - 50}" cy="${(i * 97 + (i % 7) * 31) % 640 - 20}" r="${1 + (i % 3) * 0.6}" fill="${['#dfe6ff', '#fff3c4', '#cfe3ff'][i % 3]}" class="estrela e${i % 4}"/>`).join('')}`;
const fundo = '';
const hora = (h: number) => `${Math.floor(h)}h`;

/* ---------- Fases ---------- */
export const ORBITA_LUA = { x: 400, y: 320, r: 170 };
export const posicaoDaLua = (angulo: number): [number, number] => [
  ORBITA_LUA.x - ORBITA_LUA.r * Math.cos((angulo * Math.PI) / 180),
  ORBITA_LUA.y + ORBITA_LUA.r * Math.sin((angulo * Math.PI) / 180),
];
export const anguloDoPonto = (x: number, y: number) => ((Math.atan2(y - ORBITA_LUA.y, ORBITA_LUA.x - x) * 180) / Math.PI + 360) % 360;

/** A Lua como é vista no céu. */
export function disco(angulo: number, x: number, y: number, r: number, hemisferio: Hemisferio) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#2b3158" stroke="#6b73a8" stroke-width="2"/><path d="${desenhoDaFase(angulo, r, hemisferio)}" fill="#f4efd8"/>
    ${[[-0.3, -0.35, 0.14], [0.25, 0.1, 0.2], [-0.15, 0.4, 0.1], [0.4, -0.4, 0.08]].map(([a, b, c]) => `<circle cx="${a * r}" cy="${b * r}" r="${c * r}" fill="#8b8b9c" opacity=".22"/>`).join('')}</g>`;
}

export function cenaFases(angulo: number, hemisferio: Hemisferio, mostrar: ReadonlySet<string>): string {
  const { x, y, r } = ORBITA_LUA;
  const raios = [130, 200, 270, 340, 410, 480].map((yy) => `<path d="M140 ${yy}h50m-14-10l14 10-14 10" fill="none" stroke="#ffd43b" stroke-width="5"/>`).join('');
  return `${fundo}${raios}${texto('luz do Sol', 205, 90, 'class="claro"')}
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#6b73a8" stroke-width="3" stroke-dasharray="6 9"/>
    <g transform="translate(${x} ${y})"><circle r="46" fill="#1c3f80"/><path d="M0-46a46 46 0 0 0 0 92z" fill="#4dabf7"/><path d="M-30-10q10-20 24-8t-6 22-18-14z" fill="#51cf66"/></g>
    ${texto('Terra', x, y + 74, 'class="claro"')}
    ${mostrar.has('mes') ? '' : texto('vista de cima (fora de escala)', x, 585, 'class="claro menor"')}
    ${mostrar.has('mes') ? Array.from({ length: 8 }, (_, i) => { const aqui = Math.round(angulo / 45) % 8 === i; return `${aqui ? `<circle cx="${220 + i * 80}" cy="564" r="24" fill="none" stroke="#ffd43b" stroke-width="4"/>` : ''}${disco(i * 45, 220 + i * 80, 564, 17, hemisferio)}`; }).join('') : ''}
    <clipPath id="janela-ceu"><rect x="622" y="118" width="238" height="238" rx="18"/></clipPath><rect x="622" y="118" width="238" height="238" rx="18" fill="#1a2150" stroke="#6b73a8" stroke-width="3"/>
    <g clip-path="url(#janela-ceu)"><path d="M600 360V338q40-16 70-6t70-8 60 6 80-6V360z" fill="#0a0e22"/><path d="M640 342v-30h26v30M642 312l11-13 11 13" fill="#0a0e22"/><rect x="648" y="319" width="9" height="9" fill="#ffd43b"/></g>
    ${texto('Lua vista da Terra', 740, 100, 'class="claro"')}${disco(angulo, 740, 226, 92, hemisferio)}
    ${texto(`hemisfério ${hemisferio}`, 740, 372, 'class="claro menor"')}
    ${mostrar.has('nome') ? texto(nomeDaFase(angulo), 740, 410, 'class="claro"') : ''}
    ${mostrar.has('iluminado') ? texto(`${Math.round(iluminada(angulo) * 100)}% do disco iluminado`, 740, 442, 'class="claro menor"') : ''}
    ${mostrar.has('horarios') ? texto(`nasce ~${hora(nasce(angulo))} · se põe ~${hora(sePoe(angulo))}`, 740, 474, 'class="claro menor"') : ''}
    ${mostrar.has('principais') ? [0, 90, 180, 270].map((a, i) => { const [px, py] = posicaoDaLua(a); return texto(['nova', 'quarto crescente', 'cheia', 'quarto minguante'][i], px + [-4, 0, 6, 0][i], py + [-32, 44, -32, -30][i], 'class="claro menor"'); }).join('') : ''}`;
}

/** A Lua na vista de cima: a metade voltada para o Sol está sempre iluminada. */
export const luaDeCima = '<circle r="34" class="pega"/><circle r="22" fill="#3a406a"/><path d="M0-22a22 22 0 0 0 0 44z" fill="#f4efd8"/>';

/* ---------- Eclipses ---------- */
/** O que se vê no céu, no melhor lugar da Terra para olhar. 130 unidades = 1 grau. */
function vistaDaTerra(nova: boolean, beta: number, tipo: string) {
  const [x, y] = [790, 118];
  const sinal = beta < 0 ? 1 : -1;
  // Quem está perto do polo vê a Lua até cerca de 1° deslocada: só a sobra impede o alinhamento.
  const desvio = nova ? sinal * Math.max(0, Math.abs(beta) - 0.95) * 130 : -beta * 130;
  const conteudo = nova
    ? `<rect x="700" y="28" width="180" height="180" fill="${tipo === 'solar' && Math.abs(desvio) < 6 ? '#16204a' : '#5aa9e6'}"/>${tipo === 'solar' && Math.abs(desvio) < 6 ? `<circle cx="${x}" cy="${y}" r="58" fill="#fff" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="36" fill="#ffd43b"/><circle cx="${x + desvio * 0.5}" cy="${y + desvio}" r="36.500" fill="${tipo === 'solar' ? '#0b1026' : 'none'}" stroke="#fff" stroke-width="${tipo === 'solar' ? 0 : 2}" stroke-dasharray="5 5"/>`
    : `<rect x="700" y="28" width="180" height="180" fill="#16204a"/><circle cx="${x}" cy="${y}" r="36" fill="#f4efd8"/><clipPath id="disco-lua"><circle cx="${x}" cy="${y}" r="36"/></clipPath><circle cx="${x}" cy="${y - desvio}" r="92" fill="#8f2f14" opacity=".82" clip-path="url(#disco-lua)"/><circle cx="${x}" cy="${y - desvio}" r="92" fill="none" stroke="#c0552f" stroke-width="2" stroke-dasharray="6 6"/>`;
  return `<clipPath id="janela-eclipse"><rect x="710" y="38" width="150" height="158" rx="16"/></clipPath><g clip-path="url(#janela-eclipse)">${conteudo}</g><rect x="710" y="38" width="150" height="158" rx="16" fill="none" stroke="#fff" stroke-width="3"/>${texto('como se vê', 785, 24, 'class="claro menor"')}`;
}

export function cenaEclipse(alinhamento: Alinhamento, doNo: number, mostrar: ReadonlySet<string>): string {
  const nova = alinhamento === 'nova';
  const beta = latitudeDaLua(nova ? doNo : doNo + 180);
  const xl = nova ? 420 : 750;
  const yl = 300 - beta * 30;
  const tipo = eclipse(alinhamento, doNo);
  const terra = { x: 590, y: 300, r: 55 };
  const sombraTerra = `<path d="M${terra.x} ${terra.y - terra.r}L900 ${terra.y - 100}V${terra.y + 100}L${terra.x} ${terra.y + terra.r}z" fill="#000" opacity=".3"/><path d="M${terra.x} ${terra.y - terra.r}L880 ${terra.y - 26}V${terra.y + 26}L${terra.x} ${terra.y + terra.r}z" fill="#000" opacity=".75"/>`;
  const sombraLua = `<path d="M${xl} ${yl - 24}L${terra.x} ${yl - 55}V${yl + 55}L${xl} ${yl + 24}z" fill="#000" opacity=".3"/><path d="M${xl} ${yl - 24}L${terra.x - 8} ${yl}L${xl} ${yl + 24}z" fill="#000" opacity=".75"/>`;
  const lua = `<circle cx="${xl}" cy="${yl}" r="24" fill="${tipo === 'lunar' ? '#c0552f' : '#d8d5c4'}"/><path d="M${xl} ${yl - 24}a24 24 0 0 1 0 48z" fill="#000" opacity="${tipo === 'lunar' ? 0 : 0.6}"/>`;
  return `${fundo}<circle cx="200" cy="300" r="80" fill="#ffd43b"/>${texto('Sol', 200, 416, 'class="claro"')}
    ${mostrar.has('ceu') ? vistaDaTerra(nova, beta, tipo) : ''}
    <path d="M200 220L${terra.x} ${terra.y - terra.r}M200 380L${terra.x} ${terra.y + terra.r}" stroke="#ffe066" stroke-width="2" opacity=".35"/>
    <path d="M150 300H880" stroke="#8ea2ff" stroke-width="2" stroke-dasharray="10 8"/>
    ${mostrar.has('plano') ? texto('plano da órbita da Terra', 390, 285, 'class="claro menor"') : ''}
    ${mostrar.has('sombras') ? sombraTerra + (nova ? sombraLua : '') : ''}
    <circle cx="${terra.x}" cy="${terra.y}" r="${terra.r}" fill="#1c3f80"/><path d="M${terra.x} ${terra.y - terra.r}a${terra.r} ${terra.r} 0 0 0 0 ${terra.r * 2}z" fill="#4dabf7"/>
    ${nova && tipo === 'solar' && mostrar.has('sombras') ? `<circle cx="${terra.x - terra.r + 10}" cy="${yl}" r="9" fill="#05071a"/>` : ''}
    ${lua}${texto('Terra', terra.x, 390, 'class="claro"')}${texto(`Lua ${alinhamento}`, xl, yl - 42, 'class="claro"')}
    ${texto(`A Lua está ${Math.abs(beta).toFixed(1).replace('.', ',')}° ${Math.abs(beta) < 0.05 ? 'do plano' : beta > 0 ? 'acima do plano' : 'abaixo do plano'}`, 500, 532, 'class="claro menor"')}
    ${texto('Vista de lado, com as alturas exageradas', 500, 565, 'class="claro menor"')}
    ${mostrar.has('resultado') ? texto(tipo === 'solar' ? 'Eclipse solar em parte da Terra' : tipo === 'lunar' ? 'Eclipse lunar' : 'Sem eclipse: a sombra passa fora', 500, 48, 'class="claro"') : ''}`;
}

/* ---------- Estações ---------- */
export const ORBITA_TERRA = { x: 430, y: 370, rx: 220, ry: 110 };
export function posicaoDaTerra(dia: number): [number, number] {
  const a = (anguloNaOrbita(dia) * Math.PI) / 180;
  return [ORBITA_TERRA.x + ORBITA_TERRA.rx * Math.cos(a), ORBITA_TERRA.y - ORBITA_TERRA.ry * Math.sin(a)];
}
export const anguloDaTerra = (x: number, y: number) => (Math.atan2((ORBITA_TERRA.y - y) / ORBITA_TERRA.ry, (x - ORBITA_TERRA.x) / ORBITA_TERRA.rx) * 180) / Math.PI;

function miniTerra(dia: number, x: number, y: number, r: number, inclinacao: number) {
  const a = (anguloNaOrbita(dia) * Math.PI) / 180;
  const fase = (Math.acos(-0.6 * Math.sin(a)) * 180) / Math.PI;
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#152a55"/><path d="${desenhoDaFase(fase, r, Math.cos(a) < 0 ? 'norte' : 'sul')}" fill="#4dabf7"/>
    <g transform="rotate(${inclinacao})"><path d="M0 ${-r - 16}V${r + 16}" stroke="#fff" stroke-width="3"/><ellipse rx="${r}" ry="${r * 0.3}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4"/>${texto('N', 0, -r - 20, 'class="claro menor"')}</g></g>`;
}

/** Corte visto de lado: o Sol ilumina pela esquerda. */
function globo(dia: number, inclinacao: number, latitude: number, nome: string, mostrar: ReadonlySet<string>) {
  const d = declinacao(dia, inclinacao);
  const r = 85;
  const paralelo = (lat: number, cor: string) => {
    const s = Math.sin((lat * Math.PI) / 180) * r;
    const c = Math.cos((lat * Math.PI) / 180) * r;
    return `<path d="M${-c} ${-s}H${c}" stroke="${cor}" stroke-width="${lat === 0 ? 3 : 1.5}" ${lat === 0 ? '' : 'stroke-dasharray="6 4"'}/>`;
  };
  const f = (latitude * Math.PI) / 180;
  return `<g transform="translate(740 165)">${[-50, 0, 50].map((yy) => `<path d="M-150 ${yy}h38m-10-7l10 7-10 7" fill="none" stroke="#ffd43b" stroke-width="4"/>`).join('')}
    <circle r="${r}" fill="#4dabf7"/>
    <g transform="rotate(${-d})"><path d="M0 ${-r - 20}V${r + 20}" stroke="#fff" stroke-width="3"/>${paralelo(0, '#fff')}${paralelo(23.4, '#ffe066')}${paralelo(-23.4, '#ffe066')}
      <circle cx="${-r * Math.cos(f)}" cy="${-r * Math.sin(f)}" r="8" fill="#e8590c" stroke="#fff" stroke-width="3"/></g>
    <path d="M0 ${-r}a${r} ${r} 0 0 1 0 ${2 * r}z" fill="#050a24" opacity=".62"/></g>
    ${texto(`● ${nome}`, 740, 292, 'class="claro menor"')}${mostrar.has('nomes') ? texto('Equador e trópicos', 740, 318, 'class="claro menor"') : ''}`;
}

/** As 24 horas do dia: parte clara e parte escura na cidade escolhida. */
function barraDoDia(dia: number, latitude: number, inclinacao: number, cidade: string) {
  const luz = duracaoDoDia(latitude, dia, inclinacao);
  const x = (h: number) => 560 + (h / 24) * 300;
  return `<rect x="560" y="498" width="300" height="34" rx="8" fill="#2b3158" stroke="#fff" stroke-width="2"/><rect x="${x(12 - luz / 2)}" y="500" width="${(luz / 24) * 300}" height="30" fill="#ffd43b"/>${texto(`${cidade}: ${luz.toFixed(1).replace('.', ',')} h de luz`, 710, 486, 'class="claro menor"')}${[0, 6, 12, 18, 24].map((h) => texto(`${h}h`, x(h) + (h === 0 ? 8 : h === 24 ? -10 : 0), 556, 'class="claro menor"')).join('')}`;
}

export interface Estado { dia: number; semInclinacao: boolean; latitude: number; cidade: string }
export function cenaEstacoes({ dia, semInclinacao, latitude, cidade }: Estado, mostrar: ReadonlySet<string>): string {
  const { x, y, rx, ry } = ORBITA_TERRA;
  const inclinacao = semInclinacao ? 0 : INCLINACAO_EIXO;
  const marcos: Array<[number, string, number, number]> = [[172, '21 jun', -26, 48], [266, '23 set', 0, 62], [355, '21 dez', 38, 48], [80, '21 mar', 0, -50]];
  return `${fundo}<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#6b73a8" stroke-width="3" stroke-dasharray="6 9"/>
    <circle cx="${x}" cy="${y}" r="38" fill="#ffd43b"/><circle cx="${x}" cy="${y}" r="50" fill="#ffd43b" opacity=".2"/>
    ${mostrar.has('nomes') ? marcos.map(([m, n, dx, dy]) => { const [px, py] = posicaoDaTerra(m); return texto(n, px + dx, py + dy, 'class="claro menor"'); }).join('') : ''}
    ${miniTerra(dia, ...posicaoDaTerra(dia), 30, inclinacao)}
    ${globo(dia, inclinacao, latitude, cidade, mostrar)}
    ${texto(dataDoDia(dia), 420, 44, 'class="claro"')}
    ${mostrar.has('estacao') ? texto(semInclinacao ? 'sem inclinação, não há estações' : `sul: ${estacao(dia, 'sul')} · norte: ${estacao(dia, 'norte')}`, 420, 78, 'class="claro menor"') : ''}
    ${mostrar.has('distancia') ? texto(`distância ao Sol: ${distancia(dia).toFixed(1).replace('.', ',')} milhões de km`, 420, 112, 'class="claro menor"') : ''}
    ${mostrar.has('dia') ? barraDoDia(dia, latitude, inclinacao, cidade) : ''}
    ${texto('órbita vista em perspectiva; tamanhos fora de escala', 500, 588, 'class="claro menor"')}`;
}
