/** Cenas dos números reais: prancheta com a reta, zooms, cartas de potências e régua de tamanhos. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { contaDaPotencia, escreverPotencia, EXPOENTE, inicioDoIntervalo, NUMEROS, OBJETOS, porExtenso, SEGMENTOS, sobrescrito, type IdNumero, type IdSegmento } from './calculos';

export const RETA = { x0: 200, u: 130, y: 470 };
const X = (v: number) => RETA.x0 + v * RETA.u;

const prancheta = `${fundo('#e7d3ae')}<rect x="145" y="20" width="710" height="560" rx="16" fill="#fffdf6" stroke="#8a6d3b" stroke-width="5"/>
  <path d="${Array.from({ length: 13 }, (_, i) => `M148 ${40 + i * 43}H852`).join('')}" stroke="#e3ecf7" stroke-width="1.5"/>`;

function reta() {
  let s = `<path d="M160 ${RETA.y}H845" stroke="#14182b" stroke-width="4"/><path d="M835 ${RETA.y - 9}l15 9-15 9" fill="none" stroke="#14182b" stroke-width="4"/>`;
  for (let k = 0; k <= 48; k++) {
    const inteiro = k % 10 === 0;
    s += `<path d="M${X(k / 10)} ${RETA.y - (inteiro ? 14 : 6)}v${inteiro ? 28 : 12}" stroke="#14182b" stroke-width="${inteiro ? 3 : 1.5}"/>`;
    if (inteiro) s += tx(k / 10, X(k / 10), RETA.y + 42);
  }
  return s;
}

/** `t` de 0 a 1: a diagonal desce girando (ou a roda completa uma volta). */
export function cenaMedir(id: IdSegmento, t: number, mostrar: ReadonlySet<string>) {
  const seg = SEGMENTOS[id];
  let s = prancheta + reta();
  if (id === 'pi') {
    const r = RETA.u / 2;
    const dist = t * Math.PI;
    const giro = dist / 0.5;
    const cx = X(dist);
    const cy = RETA.y - r;
    const px = cx - r * Math.sin(giro);
    const py = cy + r * Math.cos(giro);
    s += `<circle cx="${X(0)}" cy="${cy}" r="${r}" fill="none" stroke="#adb5bd" stroke-dasharray="7 6" stroke-width="3"/>
      <path d="M${X(0)} ${RETA.y}H${cx}" stroke="#e8590c" stroke-width="9"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#d0ebff" fill-opacity=".7" stroke="#1864ab" stroke-width="6"/>
      <path d="M${cx} ${cy}L${px} ${py}M${cx} ${cy}L${2 * cx - px} ${2 * cy - py}" stroke="#1864ab" stroke-width="3"/>
      <circle cx="${px}" cy="${py}" r="9" fill="#c92a2a"/>`;
    s += tx('Roda de diâmetro 1: uma volta completa', 500, 62, '', '#14182b');
  } else {
    const [ax, ay] = [X(seg.a), RETA.y];
    const topo = RETA.y - seg.b * RETA.u;
    for (let i = 1; i < seg.a; i++) s += `<path d="M${X(i)} ${topo}V${RETA.y}" stroke="#ced4da" stroke-width="2"/>`;
    for (let j = 1; j < seg.b; j++) s += `<path d="M${X(0)} ${RETA.y - j * RETA.u}H${ax}" stroke="#ced4da" stroke-width="2"/>`;
    s += `<rect x="${X(0)}" y="${topo}" width="${ax - X(0)}" height="${ay - topo}" fill="#fff3bf" fill-opacity=".8" stroke="#8a6d3b" stroke-width="3"/>`;
    s += tx(seg.a, (X(0) + ax) / 2, topo - 12) + tx(seg.b, ax + 18, (topo + ay) / 2 + 7);
    const raio = seg.valor * RETA.u;
    const de = Math.atan2(seg.b, seg.a);
    const angulo = de * (1 - t);
    const ponta = { x: X(0) + raio * Math.cos(angulo), y: RETA.y - raio * Math.sin(angulo) };
    s += `<path d="M${X(0)} ${RETA.y}L${ax} ${topo}" stroke="#c92a2a" stroke-width="3" stroke-dasharray="9 6"/>`;
    if (t > 0) s += `<path d="M${ax} ${topo}A${raio} ${raio} 0 0 1 ${ponta.x} ${ponta.y}" fill="none" stroke="#e8590c" stroke-width="3" stroke-dasharray="4 5"/>`;
    s += `<path d="M${X(0)} ${RETA.y}L${ponta.x} ${ponta.y}" stroke="#c92a2a" stroke-width="7" stroke-linecap="round"/><circle cx="${ponta.x}" cy="${ponta.y}" r="9" fill="#c92a2a" stroke="#fff" stroke-width="3"/>`;
    s += `<circle cx="${X(0)}" cy="${RETA.y}" r="7" fill="#14182b"/>`;
  }
  if (mostrar.has('pitagoras') && id !== 'pi') s += tx(`diagonal² = ${seg.a}² + ${seg.b}² = ${seg.a ** 2 + seg.b ** 2}`, 670, 80, '', '#6b21a8');
  if (mostrar.has('valor')) s += cartao(540, 110, 260, 90, '#c92a2a') + tx(`${seg.nome} = ${num(Math.floor(seg.valor * 1e6) / 1e6, 6)}…`, 670, 148, '', '#a61e1e') + tx(id === 'pi' ? 'não termina nem repete' : 'infinito e não periódico', 670, 180, 'p');
  if (mostrar.has('nome') && t === 1) s += `<path d="M${X(seg.valor)} ${RETA.y + 6}v58" stroke="#c92a2a" stroke-width="4"/>` + tx(seg.nome, X(seg.valor), RETA.y + 92, 'g', '#a61e1e');
  return s;
}

export const ZOOM = { x0: 190, x1: 810, y: [130, 300, 470] };
const LARGO = ZOOM.x1 - ZOOM.x0;

/** Até três réguas empilhadas: cada uma amplia o trecho escolhido na de cima. A de baixo é a ativa. */
export function cenaZoom(id: IdNumero, casas: number, mostrar: ReadonlySet<string>) {
  let s = prancheta;
  const primeira = Math.max(0, casas - 2);
  for (let nivel = primeira; nivel <= casas; nivel++) {
    const linha = nivel - primeira;
    const y = ZOOM.y[linha];
    const de = inicioDoIntervalo(id, nivel);
    const passo = 10 ** -(nivel + 1);
    const ativa = nivel === casas;
    const escolhido = ativa ? -1 : Math.round((inicioDoIntervalo(id, nivel + 1) - de) / passo);
    if (linha > 0) {
      const a = ZOOM.x0 + (Math.round((de - inicioDoIntervalo(id, nivel - 1)) / 10 ** -nivel) * LARGO) / 10;
      s += `<path d="M${a} ${ZOOM.y[linha - 1] + 20}L${ZOOM.x0} ${y - 46}H${ZOOM.x1}L${a + LARGO / 10} ${ZOOM.y[linha - 1] + 20}z" fill="#ffe066" opacity=".35"/>`;
    }
    for (let d = 0; d < 10; d++) {
      const x = ZOOM.x0 + (d * LARGO) / 10;
      s += `<rect data-d="${ativa ? d : ''}" class="${ativa ? 'trecho' : ''}" x="${x}" y="${y - 24}" width="${LARGO / 10}" height="44" fill="${d === escolhido ? '#ffd43b' : ativa ? '#e7f5ff' : '#f1f3f5'}" stroke="#495057" stroke-width="2"/>`;
      if (d === escolhido) s += `<path d="M${x + 14} ${y - 4}l10 10 18-22" fill="none" stroke="#14182b" stroke-width="4"/>`;
    }
    for (let d = 0; d <= 10; d++) {
      const x = ZOOM.x0 + (d * LARGO) / 10;
      // Com muitas casas só cabe um rótulo sim, outro não.
      if (nivel < 2 || d % 5 === 0) s += tx((de + d * passo).toLocaleString('pt-BR', { minimumFractionDigits: nivel + 1, maximumFractionDigits: nivel + 1 }), x, y + 46, 'p');
    }
  }
  if (mostrar.has('ponto')) {
    const linha = casas - primeira;
    const de = inicioDoIntervalo(id, casas);
    const largura = 10 ** -casas;
    const exato = Number(NUMEROS[id].casas);
    const x = ZOOM.x0 + ((exato - de) / largura) * LARGO;
    s += `<path d="M${x} ${ZOOM.y[linha] - 44}l-11-20h22z" fill="#c92a2a"/><path d="M${x} ${ZOOM.y[linha] - 44}v64" stroke="#c92a2a" stroke-width="3"/>`;
  }
  const achado = inicioDoIntervalo(id, casas).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  s += cartao(340, 530, 320, 46, '#2b3fb8') + tx(`${NUMEROS[id].nome} = ${achado}…`, 500, 561, '', '#2b3fb8');
  return s;
}

const ORDEM = [-3, -2, -1, 0, 1, 2, 3];
/** Sete cartas em escada: cada passo para a direita multiplica pela base. */
export function cenaPotencias(base: number, e: number, mostrar: ReadonlySet<string>) {
  let s = fundo('#1d2b52');
  s += tx(`Potências de ${base}`, 500, 62, 'g', '#fff');
  ORDEM.forEach((k, i) => {
    const x = 152 + i * 100;
    const y = 252 - i * 22;
    const atual = k === e;
    s += `<rect x="${x}" y="${y}" width="92" height="${342 - y}" rx="10" fill="${atual ? '#ffd43b' : '#dbe4ff'}" stroke="${atual ? '#fff' : '#748ffc'}" stroke-width="${atual ? 6 : 3}"/>`;
    s += tx(`${base}${sobrescrito(k)}`, x + 46, y + 36, 'g', '#14182b');
    s += tx(mostrar.has('valores') || k === 0 || k === 1 ? escreverPotencia(base, k) : '?', x + 46, 328, '', '#14182b');
    if (i) s += `<path d="M${x - 56} ${y + 2}q26-34 52-12" fill="none" stroke="#8ce99a" stroke-width="4"/><path d="M${x - 14} ${y - 12}l11 3-4 10" fill="none" stroke="#8ce99a" stroke-width="4"/>` + tx(`×${base}`, x - 34, y - 26, 'p', '#8ce99a');
  });
  s += cartao(170, 356, 660, 224, '#748ffc');
  const nome = Number.isInteger(e) ? `${base}${sobrescrito(e)}` : `${base} elevado a ${num(e * 2)}/2`;
  s += tx(`Escolhido: ${nome}`, 500, 392, '', '#14182b');
  if (!Number.isInteger(e)) {
    // Quadrado de área = base: o lado é a base elevada a 1/2.
    const lado = 130;
    s += `<g transform="translate(200 420)"><rect width="${lado}" height="${lado}" fill="#b2f2bb" stroke="#2b8a3e" stroke-width="4"/>${tx(`área ${base}`, lado / 2, lado / 2 + 7)}${tx(mostrar.has('valores') ? `lado ${escreverPotencia(base, 0.5)}` : 'lado ?', lado / 2, lado + 26, 'p')}</g>`;
    s += tx(`Expoente ½ é o lado do quadrado`, 590, 440, 'p') + tx(`cuja área é a base: √${base}`, 590, 468, 'p');
    if (mostrar.has('conta')) s += tx(contaDaPotencia(base, e), 590, 520, 'p', '#6b21a8');
  } else if (mostrar.has('conta')) s += tx(contaDaPotencia(base, e), 500, 480, '', '#6b21a8');
  else s += tx('O que acontece a cada passo para a esquerda?', 500, 480, 'p');
  return s;
}

export const REGUA = { x0: 180, x1: 820, y: 390 };
export const xDoExpoente = (v: number) => REGUA.x0 + ((v - EXPOENTE.min) / (EXPOENTE.max - EXPOENTE.min)) * (REGUA.x1 - REGUA.x0);

const ICONES = [
  '<circle r="5" fill="#1c7ed6"/><ellipse rx="22" ry="9" fill="none" stroke="#14182b" stroke-width="2"/><circle cx="22" r="4" fill="#c92a2a"/>',
  '<circle r="13" fill="#be4bdb"/><path d="M0-13v-10M0 13v10M-13 0h-10M13 0h10M-9-9l-7-7M9 9l7 7M-9 9l-7 7M9-9l7-7" stroke="#86198f" stroke-width="4"/>',
  '<ellipse rx="24" ry="20" fill="#f03e3e"/><ellipse rx="10" ry="8" fill="#c92a2a"/>',
  '<path d="M-22 22C-6 14 8-4 22-24" fill="none" stroke="#6b4327" stroke-width="7" stroke-linecap="round"/>',
  '<g fill="#343a40"><circle cx="-16" r="8"/><circle r="7"/><circle cx="17" r="11"/></g><path d="M-6 0l-8 16M0 0v18M8 0l8 16M-6 0l-8-14M6 0l8-14" stroke="#343a40" stroke-width="3"/>',
  '<circle cy="-18" r="8" fill="#e8590c"/><path d="M0-10v18M-13-2H13M0 8l-10 18M0 8l10 18" stroke="#e8590c" stroke-width="5" stroke-linecap="round"/>',
  '<path d="M-30 20L-6-22l8 14 6-8 22 36z" fill="#5c940d"/><path d="M-6-22l-7 13 7-3 6 4z" fill="#fff"/>',
  '<circle r="24" fill="#1c7ed6"/><path d="M-14-12q12-8 14 4t14 2q2 10-12 12t-6 12q-12-4-10-14z" fill="#40c057"/>',
  '<circle cx="-18" r="17" fill="#fab005"/><circle cx="24" r="6" fill="#1c7ed6"/><path d="M0 0h16" stroke="#14182b" stroke-width="2" stroke-dasharray="3 3"/>',
];

export function cenaNotacao(objeto: number, m: number, e: number, mostrar: ReadonlySet<string>) {
  const o = OBJETOS[objeto];
  let s = fundo('#eef6ff');
  s += cartao(170, 30, 660, 170, '#1864ab') + `<g transform="translate(260 115) scale(1.8)">${ICONES[objeto]}</g>`;
  s += tx(o.nome, 560, 90, 'g') + tx(`mede cerca de ${porExtenso(o.m, o.e)} m`, 560, 140);
  s += tx('Escreva em notação científica', 560, 180, 'p', '#495057');
  s += tx(`Sua resposta: ${num(m, 1)} × 10${sobrescrito(e)} m`, 500, 260, 'g', '#2b3fb8');
  if (mostrar.has('decimal')) s += tx(`= ${porExtenso(m, e)} m`, 500, 300, '', '#2b3fb8');
  s += `<path d="M${REGUA.x0} ${REGUA.y}H${REGUA.x1}" stroke="#14182b" stroke-width="5"/>`;
  for (let k = EXPOENTE.min; k <= EXPOENTE.max; k++) {
    s += `<path d="M${xDoExpoente(k)} ${REGUA.y - 10}v20" stroke="#14182b" stroke-width="2"/>`;
    if (k % 2 === 0) s += tx(`10${sobrescrito(k)}`, xDoExpoente(k), REGUA.y + 42, 'p');
  }
  if (mostrar.has('escala'))
    OBJETOS.forEach((ob, i) => (s += `<g transform="translate(${xDoExpoente(ob.e + Math.log10(ob.m))} ${i % 2 ? 505 : 465}) scale(.75)">${ICONES[i]}</g>`));
  s += tx('Régua de tamanhos: cada marca é 10 vezes a anterior', 500, 565, 'p', '#495057');
  return s;
}
