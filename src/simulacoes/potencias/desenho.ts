import { cartao, fundo, num, tx } from '../mat8/ui';
import { comVirgula, porExtenso, potencia, type Objeto } from './calculos';

/** Geometria das casas da notação: compartilhada com o puxador da vírgula. */
export function casas(total: number) {
  const larg = Math.min(54, 700 / total);
  const x0 = 500 - (total * larg) / 2;
  return { x0, larg, y: 300 };
}

const figuras: Record<string, string> = {
  sol: `<circle cx="300" cy="100" r="62" fill="#ffd43b"/><circle cx="300" cy="100" r="82" fill="#ffd43b" opacity=".3"/><circle cx="720" cy="100" r="26" fill="#1c7ed6"/><path d="M708 90q14-8 20 8-8 14-22 6z" fill="#37b24d"/><path d="M378 100H684" stroke="#fff" stroke-width="4" stroke-dasharray="12 8"/>`,
  terra: `<circle cx="500" cy="105" r="85" fill="#1c7ed6"/><path d="M450 55q40-18 56 10t-18 34q-40 6-38-44M520 130q34-12 44 8-12 34-40 40z" fill="#37b24d"/><path d="M500 105h85" stroke="#fff" stroke-width="5"/><circle cx="500" cy="105" r="6" fill="#fff"/>`,
  predio: `<rect x="450" y="25" width="100" height="165" fill="#ced4da" stroke="#495057" stroke-width="3"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${462 + (i % 3) * 28}" y="${38 + Math.floor(i / 3) * 28}" width="18" height="18" fill="#4dabf7"/>`).join('')}<path d="M590 25v165m-12 0h24m-24-165h24" stroke="#fff" stroke-width="4"/>`,
  cabelo: `<path d="M180 150C320 20 420 210 560 95S760 60 830 120" fill="none" stroke="#5c3d1e" stroke-width="26" stroke-linecap="round"/><path d="M500 75v78" stroke="#fff" stroke-width="4"/>`,
  hemacia: `<ellipse cx="500" cy="105" rx="110" ry="80" fill="#e03131"/><ellipse cx="500" cy="105" rx="52" ry="34" fill="#a51111"/><path d="M390 196h220m-220-12v24m220-24v24" stroke="#fff" stroke-width="4"/>`,
  virus: `<circle cx="500" cy="105" r="58" fill="#9c36b5"/>${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${500 + 58 * Math.cos(a)} ${105 + 58 * Math.sin(a)}L${500 + 84 * Math.cos(a)} ${105 + 84 * Math.sin(a)}" stroke="#9c36b5" stroke-width="9"/><circle cx="${500 + 88 * Math.cos(a)}" cy="${105 + 88 * Math.sin(a)}" r="11" fill="#da77f2"/>`; }).join('')}`,
};

export function cenaNotacao(objeto: Objeto, virgulaAtual: number, mostrar: ReadonlySet<string>) {
  const { digitos, virgula } = porExtenso(objeto);
  const { x0, larg, y } = casas(digitos.length);
  const r = comVirgula(digitos, virgulaAtual, virgula);
  let s = fundo('#1c2541') + figuras[objeto.id] + tx(`${objeto.nome} (em metros)`, 500, 232, '', '#fff');
  [...digitos].forEach((d, i) => {
    s += `<rect x="${x0 + i * larg + 2}" y="${y - 40}" width="${larg - 4}" height="62" rx="8" fill="#fff"/>` + tx(d, x0 + (i + 0.5) * larg, y + 2, 'g');
  });
  // Um arco por casa que a vírgula andou desde a posição original.
  const passo = Math.sign(virgulaAtual - virgula);
  for (let i = 0; i < Math.abs(virgulaAtual - virgula); i++) {
    const xa = x0 + (virgula + passo * i) * larg;
    s += `<path d="M${xa} ${y + 42}q${(passo * larg) / 2} 30 ${passo * larg} 0" fill="none" stroke="#ffd43b" stroke-width="4"/>` + tx(i + 1, xa + (passo * larg) / 2, y + 82, 'p', '#ffd43b');
  }
  const xv = x0 + virgulaAtual * larg;
  s += `<path d="M${xv} ${y + 4}v34" stroke="#ffd43b" stroke-width="4"/>` + tx(',', xv, y + 22, 'gg', '#ff922b');
  s += cartao(180, 400, 640, 130, r.cientifica ? '#2f9e44' : '#e8590c');
  const pot = mostrar.has('potencia') ? String(r.expoente) : '?';
  const coef = r.texto.replace(/^\d+/, (i) => i.replace(/\B(?=(\d{3})+$)/g, '\u202f'));
  s += tx(`<tspan>${coef} × 10</tspan><tspan dy="-20" font-size="70%">${pot}</tspan><tspan dy="20"> m</tspan>`, 500, 462, 'gg');
  if (mostrar.has('regra'))
    s += tx(r.cientifica ? '✔ 1 ≤ coeficiente < 10: notação científica' : '✘ o coeficiente precisa ficar entre 1 e 10', 500, 508, 'p', r.cientifica ? '#146c2e' : '#a84300');
  else s += tx('Arraste a vírgula (ou use as setas)', 500, 508, 'p', '#495057');
  return s;
}

export function cenaEscada(base: number, n: number, mostrar: ReadonlySet<string>, de = n, f = 1) {
  let s = fundo('#e7f5ff');
  const passos = Array.from({ length: 9 }, (_, i) => i - 3);
  passos.forEach((e, i) => {
    const x = 150 + i * 78;
    const h = 60 + i * 34;
    const atual = e === n;
    s += `<rect x="${x}" y="${470 - h}" width="72" height="${h}" rx="8" fill="${atual ? '#ffa94d' : '#fff'}" stroke="${atual ? '#a84300' : '#74c0fc'}" stroke-width="${atual ? 5 : 2}"/>`;
    s += tx(`${base}<tspan dy="-12" font-size="70%">${e}</tspan>`, x + 36, 500);
    const [p, q] = potencia(base, e);
    if (mostrar.has('valores')) s += tx(q === 1 ? num(p) : `1/${num(q)}`, x + 36, 470 - h - 10, 'p halo');
    if (i) s += tx(`×${base}`, x - 3, 470 - h - 40, 'pp', '#1864ab');
  });
  // Quem sobe a escada salta um degrau por vez.
  const passo = Math.sign(n - de);
  const andou = Math.abs(n - de) * f;
  const i = Math.min(Math.abs(n - de), Math.floor(andou));
  const g = andou - i;
  const pe = (e: number) => ({ x: 150 + (e + 3) * 78 + 36, y: 470 - (60 + (e + 3) * 34) });
  const [a, b] = [pe(de + passo * i), pe(de + passo * Math.min(Math.abs(n - de), i + 1))];
  const [px, py] = [a.x + (b.x - a.x) * g, a.y + (b.y - a.y) * g - 46 * Math.sin(Math.PI * g)];
  if (!mostrar.has('valores')) s += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" stroke="#14182b" stroke-width="2.5"><path d="M-7 0v-16M7 0v-16" stroke="#343a40" stroke-width="7"/><path d="M-13-14q0-24 13-24t13 24z" fill="#2b8a3e"/><circle cy="-48" r="11" fill="#8d5a3b"/><path d="M-11-50q0-13 11-13t11 13q-6-5-11-5t-11 5z" fill="#14182b"/></g>`;
  s += cartao(150, 40, 440, 110);
  const fatores = n > 0 ? Array(n).fill(base).join(' × ') : n === 0 ? '1' : `1 ÷ (${Array(-n).fill(base).join(' × ')})`;
  const [p, q] = potencia(base, n);
  s += tx(`${base}<tspan dy="-16" font-size="70%">${n}</tspan><tspan dy="16"> = ${mostrar.has('fatores') ? fatores : '?'}</tspan>`, 370, 100, 'g');
  s += tx(mostrar.has('valores') ? `= ${q === 1 ? num(p) : `1/${num(q)} = ${num(1 / q, 6)}`}` : 'Subir um degrau multiplica pela base', 370, 134, 'p');
  return s;
}

/** Viagem pelas potências de 10: o expoente da largura mostrada na tela. */
export const ESCALA = { de: -6.8, ate: 11.6 };
/** Cada coisa com o seu tamanho em metros; o desenho ocupa 200 unidades quando está “no ponto”. */
const COISAS: Array<{ nome: string; metros: number; texto: string; arte: string }> = [
  { nome: 'vírus', metros: 1.2e-7, texto: '1,2 × 10⁻⁷ m', arte: `<circle r="72" fill="#9c36b5"/>${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30})"><path d="M70 0h22" stroke="#9c36b5" stroke-width="10"/><circle cx="96" r="11" fill="#da77f2"/></g>`).join('')}` },
  { nome: 'hemácia', metros: 7.5e-6, texto: '7,5 × 10⁻⁶ m', arte: '<ellipse rx="100" ry="76" fill="#e03131"/><ellipse rx="46" ry="30" fill="#a51111"/>' },
  { nome: 'fio de cabelo', metros: 8e-5, texto: '8 × 10⁻⁵ m', arte: '<path d="M-100-1600H100V1600H-100z" fill="#5c3d1e"/><path d="M-60-1600V1600M10-1600V1600M60-1600V1600" stroke="#7a5230" stroke-width="8"/>' },
  { nome: 'formiga', metros: 5e-3, texto: '5 × 10⁻³ m', arte: '<g stroke="#14182b" stroke-width="7" fill="none"><path d="M-10 10l-34 44M8 12l0 46M22 8l34 44M-10-6l-34-34M8-8v-44M22-6l34-34"/><path d="M70-14l26-26M74-4l30-6"/></g><ellipse cx="-58" rx="42" ry="27" fill="#5c1f0f"/><ellipse cx="8" rx="30" ry="16" fill="#7a2e12"/><circle cx="60" r="22" fill="#5c1f0f"/>' },
  { nome: 'criança', metros: 1.4, texto: '1,4 × 10⁰ m', arte: '<path d="M-16 100V40M16 100V40" stroke="#343a40" stroke-width="22" stroke-linecap="round"/><path d="M-32 46Q-34-38 0-38T32 46z" fill="#e8590c"/><path d="M-26-14l-26 44M26-14l26 44" stroke="#8d5a3b" stroke-width="13" stroke-linecap="round"/><circle cy="-66" r="31" fill="#8d5a3b"/><path d="M-31-70q0-33 31-31t31 31q-14-14-31-12t-31 12z" fill="#14182b"/><circle cx="-10" cy="-64" r="4"/><circle cx="10" cy="-64" r="4"/>' },
  { nome: 'prédio', metros: 45, texto: '4,5 × 10¹ m', arte: `<rect x="-42" y="-100" width="84" height="200" fill="#ced4da" stroke="#495057" stroke-width="4"/>${Array.from({ length: 18 }, (_, i) => `<rect x="${-32 + (i % 3) * 24}" y="${-90 + Math.floor(i / 3) * 31}" width="16" height="19" fill="#4dabf7"/>`).join('')}` },
  { nome: 'Pico da Neblina', metros: 3e3, texto: '3 × 10³ m', arte: '<path d="M-190 100L-60-30-20 6 30-100 110 10 140-20 230 100z" fill="#5c7a5a"/><path d="M30-100L4-46l22-10 14 16 16-22 18 12z" fill="#e9f5ea"/>' },
  { nome: 'Brasil', metros: 4.3e6, texto: '4,3 × 10⁶ m', arte: '<path d="M-70-70l36-26 30 14 26-16 14 32 60 20 4 34-28 30-10 42-34 14-22 26-18-8 6-30-24-22-4-34-34-14-14-30z" fill="#37b24d" stroke="#1b6b2c" stroke-width="5" stroke-linejoin="round"/>' },
  { nome: 'Terra', metros: 1.27e7, texto: '1,27 × 10⁷ m', arte: '<circle r="100" fill="#1c7ed6"/><path d="M-60-56q44-26 64 6t-20 44q-40 4-44-50zM24 20q46-16 54 10-20 46-52 46zM-30 40q22-10 26 12t-18 14z" fill="#37b24d"/>' },
  { nome: 'Sol', metros: 1.39e9, texto: '1,39 × 10⁹ m', arte: '<circle r="122" fill="#ffd43b" opacity=".3"/><circle r="100" fill="#ffd43b"/>' },
  { nome: 'órbita da Terra', metros: 3e11, texto: '3 × 10¹¹ m', arte: '<circle r="100" fill="none" stroke="#74c0fc" stroke-width="3" stroke-dasharray="8 6"/><circle r="5" fill="#ffd43b"/><circle cx="100" r="5" fill="#4dabf7"/>' },
];
export function cenaEscala(z: number) {
  let s = fundo(z > 6.6 ? '#0b1026' : z > 0.4 ? '#cfe8ff' : z > -3.4 ? '#e9f5e1' : '#fff0f0');
  const escalaDe = (m: number) => 10 ** (Math.log10(m) - z);
  for (const c of [...COISAS].reverse()) {
    const e = escalaDe(c.metros);
    if (e < 0.012 || e > 9) continue;
    s += `<g transform="translate(500 270) scale(${e.toFixed(4)})" opacity="${Math.min(1, (9 - e) / 5).toFixed(2)}">${c.arte}</g>`;
  }
  const perto = COISAS.reduce((a, b) => (Math.abs(Math.log10(b.metros) - z) < Math.abs(Math.log10(a.metros) - z) ? b : a));
  s += cartao(250, 14, 500, 82, '#5f3dc4') + tx(perto.nome, 500, 46, '') + tx(perto.texto, 500, 80, 'p', '#5f3dc4');
  // Régua: o comprimento de uma potência inteira de 10.
  const k = Math.floor(z + 0.35);
  const larg = 200 * 10 ** (k - z);
  s += cartao(250, 490, 500, 96, '#495057') + `<path d="M${500 - larg / 2} 552v-22m0 11h${larg}m0-11v22" fill="none" stroke="#e8590c" stroke-width="6"/>` + tx(`10<tspan dy="-10" font-size="70%">${k}</tspan><tspan dy="10"> m</tspan>`, 500, 520, '');
  return s;
}

export const QUADRADO = { x: 190, y: 510, u: 38 };

export function cenaRaiz(lado: number, forma: 'quadrado' | 'cubo', mostrar: ReadonlySet<string>) {
  const { x, y, u } = QUADRADO;
  let s = fundo('#fff4e6');
  const cubo = forma === 'cubo';
  const k = cubo ? 30 : u;
  const a = lado * k;
  if (!cubo) {
    s += `<rect x="${x}" y="${y - a}" width="${a}" height="${a}" fill="#ffc078" stroke="#a84300" stroke-width="4"/>`;
    for (let i = 1; i < lado; i++) s += `<path d="M${x + i * k} ${y - a}v${a}M${x} ${y - i * k}h${a}" stroke="#a84300" stroke-width="1" opacity=".6"/>`;
  } else {
    const d = a * 0.45;
    s += `<path d="M${x} ${y - a}l${d} ${-d}h${a}l${-d} ${d}z" fill="#ffd8a8" stroke="#a84300" stroke-width="3"/><path d="M${x + a} ${y - a}l${d} ${-d}v${a}l${-d} ${d}z" fill="#f59f00" stroke="#a84300" stroke-width="3"/><rect x="${x}" y="${y - a}" width="${a}" height="${a}" fill="#ffc078" stroke="#a84300" stroke-width="3"/>`;
    for (let i = 1; i < lado; i++) s += `<path d="M${x + i * k} ${y - a}v${a}M${x} ${y - i * k}h${a}" stroke="#a84300" stroke-width="1" opacity=".6"/>`;
  }
  const total = lado ** (cubo ? 3 : 2);
  s += tx(`lado ${mostrar.has('lado') ? lado : '?'}`, x + a / 2, y + 30);
  s += cartao(590, 120, 270, 220);
  s += tx(cubo ? 'Volume' : 'Área', 725, 160, 'p') + tx(`${num(total)}`, 725, 210, 'gg');
  s += tx(cubo ? 'cubinhos' : 'quadradinhos', 725, 240, 'p');
  if (mostrar.has('raiz')) {
    const indice = cubo ? 3 : 2;
    s += tx(`${cubo ? '∛' : '√'}${total} = ${total}<tspan dy="-12" font-size="70%">1/${indice}</tspan><tspan dy="12"> = ${lado}</tspan>`, 725, 290, '');
    s += tx(`porque ${lado}<tspan dy="-10" font-size="70%">${indice}</tspan><tspan dy="10"> = ${total}</tspan>`, 725, 320, 'p');
  }
  return s;
}
