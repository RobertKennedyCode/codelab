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

export function cenaEscada(base: number, n: number, mostrar: ReadonlySet<string>) {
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
  s += cartao(150, 40, 440, 110);
  const fatores = n > 0 ? Array(n).fill(base).join(' × ') : n === 0 ? '1' : `1 ÷ (${Array(-n).fill(base).join(' × ')})`;
  const [p, q] = potencia(base, n);
  s += tx(`${base}<tspan dy="-16" font-size="70%">${n}</tspan><tspan dy="16"> = ${mostrar.has('fatores') ? fatores : '?'}</tspan>`, 370, 100, 'g');
  s += tx(mostrar.has('valores') ? `= ${q === 1 ? num(p) : `1/${num(q)} = ${num(1 / q, 6)}`}` : 'Subir um degrau multiplica pela base', 370, 134, 'p');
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
