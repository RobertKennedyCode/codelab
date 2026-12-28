/** Bancada e fogão em SVG (texto). Coordenadas 1000 × 600; o recipiente fica no centro. */
import { suave } from '../../base/animar';
import { porId, type Id } from './calculos';

export const ALVO = { x: 470, y: 390 };
export const ORIGEM = { x: 230, y: 340 };

export const texto = (t: string, x: number, y: number, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#14182b" stroke="#fff" stroke-width="5" paint-order="stroke" ${extra}>${t}</text>`;

const mistura = (a: string, b: string, p: number) => {
  const n = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p)).join(',')})`;
};
/** Bolhas que sobem, com posição calculada pelo tempo. */
const bolhas = (n: number, x0: number, largura: number, base: number, alto: number, t: number) =>
  Array.from({ length: n }, (_, i) => {
    const f = (t * (0.5 + (i % 4) * 0.15) + i * 0.137) % 1;
    return `<circle cx="${(x0 + ((i * 47) % largura) + Math.sin(t * 3 + i) * 4).toFixed(1)}" cy="${(base - f * alto).toFixed(1)}" r="${3 + (i % 3) * 2.5}" fill="#fff" fill-opacity=".55" stroke="#4c6ef5" stroke-width="1.5"/>`;
  }).join('');
const graos = (n: number, x0: number, largura: number, y0: number, alto: number, cor: string, r = 3) =>
  Array.from({ length: n }, (_, i) => `<circle cx="${x0 + ((i * 61) % largura)}" cy="${y0 + ((i * 23) % alto)}" r="${r}" fill="${cor}" stroke="#495057" stroke-width=".6"/>`).join('');

/** Ícone do que se arrasta, centrado em (0,0). */
export function ingrediente(id: Id, aberto = false) {
  const pote = (cor: string, miolo: string) => `<path d="M-34-22h68v62q0 12-12 12h-44q-12 0-12-12z" fill="#e7f5ff" stroke="#14182b" stroke-width="3"/><path d="M-30 0h60v38q0 9-9 9h-42q-9 0-9-9z" fill="${cor}"/>${miolo}${aberto ? '' : '<rect x="-38" y="-36" width="76" height="14" rx="5" fill="#e8590c" stroke="#14182b" stroke-width="3"/>'}`;
  const garrafa = (cor: string) => `<path d="M-10-52h20v18q18 10 18 28v52q0 8-8 8h-40q-8 0-8-8V-6q0-18 18-28z" fill="${cor}" stroke="#14182b" stroke-width="3"/>${aberto ? '' : '<rect x="-12" y="-62" width="24" height="12" rx="3" fill="#1c7ed6"/>'}`;
  const panela = (dentro: string) => `<path d="M-46-10h92v32q0 18-18 18h-56q-18 0-18-18z" fill="#adb5bd" stroke="#14182b" stroke-width="3"/><path d="M46-2h30" stroke="#14182b" stroke-width="9" stroke-linecap="round"/>${dentro}`;
  switch (id) {
    case 'efervescencia': return pote('#ffffff', graos(14, -24, 48, 6, 30, '#f1f3f5'));
    case 'sal': return pote('#ffffff', graos(16, -24, 48, 6, 30, '#dee2e6', 4));
    case 'areia': return pote('#e8c07a', graos(16, -24, 48, 6, 30, '#c49a55'));
    case 'leite': return garrafa('#fff9db');
    case 'ferrugem': return garrafa('#a5d8ff');
    case 'bolo': return `<path d="M-46-6h92l-10 40h-72z" fill="#adb5bd" stroke="#14182b" stroke-width="3"/><ellipse cy="-6" rx="46" ry="10" fill="#ffe8a3" stroke="#14182b" stroke-width="3"/>`;
    case 'gelo': return [[-34, -8], [0, -20], [10, 8]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="#d0ebff" stroke="#1c7ed6" stroke-width="3"/>`).join('');
    case 'fervura': return panela('<ellipse cy="-10" rx="46" ry="9" fill="#74c0fc" stroke="#14182b" stroke-width="3"/>');
    case 'caramelo': return panela('<ellipse cy="-10" rx="46" ry="9" fill="#fff" stroke="#14182b" stroke-width="3"/>');
    case 'vela': return `<path d="M-30 30L24-24" stroke="#d9a55b" stroke-width="9" stroke-linecap="round"/><path d="M24-24q-6-20 14-34 14 22 4 36-10 10-18-2z" fill="#ff922b" stroke="#c92a2a" stroke-width="2"/>`;
  }
}

const LIQUIDOS: Partial<Record<Id, string>> = { leite: '#fff9db', ferrugem: '#74c0fc' };
const GRAOS: Partial<Record<Id, string>> = { efervescencia: '#ffffff', sal: '#ffffff', areia: '#c49a55' };
/** Onde fica e quanto gira o material enquanto é levado; `f` de 0 a 1. */
export function voo(id: Id, onde: 'bancada' | 'calor', de: { x: number; y: number }, f: number) {
  const despeja = onde === 'bancada';
  const fim = despeja ? { x: ALVO.x + 45, y: 190 } : id === 'vela' ? { x: 450, y: 345 } : ALVO;
  const q = suave(Math.min(1, f / (despeja ? 0.45 : 1)));
  return {
    x: de.x + (fim.x - de.x) * q,
    y: de.y + (fim.y - de.y) * q - 70 * Math.sin(Math.PI * q) * (despeja ? 0.4 : 1),
    giro: despeja ? -112 * suave(Math.max(0, Math.min(1, (f - 0.4) / 0.2))) : 0,
  };
}
/** O que cai do pote ou da garrafa durante o despejo. */
export function jorro(id: Id, f: number) {
  if (f < 0.58) return '';
  const q = (f - 0.58) / 0.42;
  const fundo = id === 'ferrugem' ? 470 : 340;
  if (LIQUIDOS[id]) return `<path d="M458 212Q450 220 450 ${212 + (fundo - 212) * Math.min(1, q * 2.5)}" fill="none" stroke="${LIQUIDOS[id]}" stroke-width="15" stroke-linecap="round"/>`;
  return Array.from({ length: 26 }, (_, i) => {
    const g = q * 1.8 - (i / 26) * 0.8;
    return g < 0 || g > 1 ? '' : `<circle cx="${480 + ((i * 7) % 15) - 7 - 8 * g}" cy="${205 + (fundo - 205) * g * g}" r="4" fill="${GRAOS[id] ?? '#fff'}" stroke="#495057" stroke-width="1"/>`;
  }).join('');
}

/** Lupa imaginária: conjuntos de bolinhas que se rearranjam (material novo) ou continuam iguais. */
function modelo(id: Id, posto: boolean, p: number, t: number) {
  const q = posto ? suave(p) : 0;
  const { nova } = porId(id);
  const estado = id === 'gelo' || id === 'fervura';
  const quebra = id === 'bolo' || id === 'caramelo';
  const lugar = (k: number, extra = 0, aperto = 1) => {
    const a = ((90 + (k + 0.5) * 45 + extra) * Math.PI) / 180;
    const r = (k % 2 ? 36 : 66) * aperto;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const meio = (a: number[], b: number[]) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  const lado = (k: number, j: number) => { const a = k * 1.1; return [(j ? 10 : -10) * Math.cos(a), (j ? 10 : -10) * Math.sin(a)]; };
  const treme = (id === 'fervura' ? 2 + 5 * q : id === 'gelo' ? 0.6 + 3 * q : 2) * (posto ? 1 : 0.7);
  // Dezesseis bolinhas em oito pares; cada uma sabe onde começa e onde termina.
  const atomos = Array.from({ length: 16 }, (_, i) => {
    const [k, j] = [i >> 1, i % 2];
    const soma = (a: number[], b: number[]) => [a[0] + b[0], a[1] + b[1]];
    let tipo = k < 4 ? 0 : 1;
    let [de, ate] = [soma(lugar(k), lado(k, j)), soma(lugar(k), lado(k, j))];
    if (nova) {
      const n = i % 8;
      const separado = soma(lugar(k), lado(k, j));
      const junto = soma(lugar(n), lado(n, tipo));
      [de, ate] = quebra ? [junto, separado] : [separado, junto];
    } else if (estado) {
      tipo = j;
      const aperto = id === 'gelo' ? [0.62, 1] : [0.85, 1.08];
      [de, ate] = [soma(lugar(k, 0, aperto[0]), lado(k, j)), soma(lugar(k, 60 * q, aperto[1]), lado(k, j))];
    } else ate = soma(id === 'areia' ? lugar(k, 90) : lugar((k * 3) % 8), lado(k, j));
    const [x, y] = meio(de, ate);
    return { tipo, par: k, x: x + treme * Math.sin(t * 5 + (nova ? i : k) * 1.7), y: y + treme * Math.cos(t * 4.3 + (nova ? i : k) * 2.3) };
  });
  const liga = (a: number, b: number, op: number) => (op > 0.03 ? `<path d="M${atomos[a].x} ${atomos[a].y}L${atomos[b].x} ${atomos[b].y}" stroke="#14182b" stroke-width="6" opacity="${op.toFixed(2)}"/>` : '');
  const separados = Array.from({ length: 8 }, (_, k) => liga(k * 2, k * 2 + 1, nova ? Math.max(0, 1 - (quebra ? 1 - q : q) * 2.5) : 1)).join('');
  const juntos = nova ? Array.from({ length: 8 }, (_, n) => liga(n, n + 8, Math.max(0, 1 - (quebra ? q : 1 - q) * 2.5))).join('') : '';
  const legenda = !posto ? 'antes' : p < 1 ? 'observe…' : nova ? 'pares novos!' : 'mesmos pares';
  return `<g transform="translate(262 128)"><circle r="104" fill="#fff" stroke="#14182b" stroke-width="7"/>${separados}${juntos}${atomos.map((a) => `<circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="11" fill="${a.tipo ? '#ff922b' : '#4c6ef5'}" stroke="#14182b" stroke-width="2.5"/>`).join('')}</g>${texto(legenda, 262, 262)}`;
}

/** Prateleira com potes, ao fundo. */
const prateleira = `<rect x="640" y="132" width="230" height="12" rx="3" fill="#8d6e47" stroke="#5c3d1e" stroke-width="2"/>${[['#ffd43b', 664], ['#ff8787', 716], ['#69db7c', 768], ['#b197fc', 820]].map(([c, x]) => `<rect x="${x}" y="84" width="34" height="48" rx="6" fill="#f8f9fa" stroke="#868e96" stroke-width="2"/><rect x="${Number(x) + 3}" y="102" width="28" height="27" rx="4" fill="${c}"/><rect x="${Number(x) - 2}" y="76" width="38" height="10" rx="3" fill="#8d6e47"/>`).join('')}`;

/** Copo com o líquido e o que acontece nele. `p` vai de 0 (nada) a 1 (fim). */
function copo(id: Id, posto: boolean, p: number, t: number) {
  const vidro = `<path d="M370 250v220q0 30 30 30h140q30 0 30-30V250" fill="none" stroke="#14182b" stroke-width="6" stroke-linecap="round"/><path d="M386 275v180" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
  const liquido = (cor: string, topo: number) => `<path d="M373 ${topo}h194v${470 - topo}q0 27-27 27H400q-27 0-27-27z" fill="${cor}"/><path d="M373 ${topo}h194" stroke="#fff" stroke-width="3" opacity=".8"/>`;
  if (id === 'ferrugem') {
    const cor = mistura('#868e96', '#d9480f', posto ? p : 0);
    const palha = Array.from({ length: 34 }, (_, i) => {
      const x = 400 + ((i * 53) % 130);
      const y = 420 + ((i * 29) % 60);
      return `<path d="M${x} ${y}q${20 - (i % 5) * 9} -34 ${38 - (i % 7) * 11} ${(i % 3) * 8}" fill="none" stroke="${i % 3 === 0 && posto && p > 0.3 ? '#e8590c' : cor}" stroke-width="4"/>`;
    }).join('');
    return `${posto ? liquido('rgba(116,192,252,.45)', 455) : ''}${palha}${posto && p > 0.5 ? graos(Math.round(30 * p), 400, 140, 470, 20, '#d9480f') : ''}${vidro}`;
  }
  const leite = id === 'leite';
  const base = leite ? mistura('#fffdf0', '#f3e8a8', posto ? p : 0) : id === 'efervescencia' ? '#fff3bf' : '#a5d8ff';
  let extra = '';
  if (posto && id === 'efervescencia') {
    const espuma = 90 * Math.sin(Math.PI * Math.min(1, p * 0.75));
    extra = `${bolhas(Math.round(36 * (1 - p * 0.5)), 385, 170, 485, 150, t)}${Array.from({ length: 16 }, (_, i) => `<circle cx="${385 + i * 11.5}" cy="${338 - (espuma * ((i * 7) % 10)) / 10}" r="${6 + espuma / 9}" fill="#fff" stroke="#adb5bd"/>`).join('')}${bolhas(8, 400, 130, 250, 110, t * 0.6)}`;
  }
  if (posto && id === 'sal') extra = graos(Math.round(40 * (1 - p)), 385, 170, 350 + Math.round(p * 120), 30, '#fff', 4);
  if (posto && id === 'areia') extra = `<path d="M373 ${500 - 45 * p}q97 ${-16 * p} 194 0v0q0 0 -27 0H400q-27 0-27 0z" fill="#c49a55"/><rect x="374" y="${496 - 40 * p}" width="192" height="${40 * p}" fill="#c49a55"/>${graos(Math.round(40 * (1 - p)), 385, 170, 340 + Math.round(p * 100), 60, '#c49a55')}`;
  if (posto && leite) extra = Array.from({ length: Math.round(34 * p) }, (_, i) => `<circle cx="${392 + ((i * 67) % 158)}" cy="${350 + ((i * 41) % 130)}" r="${7 + (i % 4) * 3}" fill="#fff" stroke="#ced4da" stroke-width="2"/>`).join('');
  return `${liquido(base, 340)}${extra}${vidro}`;
}

/** Fogão, forno ou vela. */
function calor(id: Id, posto: boolean, p: number, t: number) {
  const q = posto ? p : 0;
  if (id === 'bolo') {
    const alto = 40 + 70 * q;
    return `<rect x="320" y="220" width="300" height="290" rx="18" fill="#495057" stroke="#14182b" stroke-width="5"/><rect x="345" y="260" width="250" height="200" rx="10" fill="${posto ? '#5c3310' : '#212529'}"/>
      <path d="M360 448h220" stroke="${posto ? '#ff6b00' : '#868e96'}" stroke-width="7"/>${[370, 415, 460].map((x) => `<circle cx="${x + 10}" cy="240" r="9" fill="${posto ? '#ffd43b' : '#adb5bd'}"/>`).join('')}
      ${posto ? `<path d="M390 420q80 ${-alto} 160 0z" fill="${mistura('#ffe8a3', '#c77b30', q)}"/><path d="M385 418h170l-12 26H397z" fill="#adb5bd" stroke="#14182b" stroke-width="3"/>${graos(Math.round(14 * q), 420, 100, 420 - Math.round(alto / 3), Math.round(alto / 4) + 1, '#fff3bf')}` : ''}
      ${[0, 1, 2].map((i) => (q > 0.3 ? `<path d="M${400 + i * 70} 205q-20-30 0-55t0-55" fill="none" stroke="#e8590c" stroke-width="5" stroke-linecap="round" opacity="${0.4 + 0.3 * Math.sin(t * 3 + i)}"/>` : '')).join('')}`;
  }
  if (id === 'vela') {
    const h = 150 - 45 * q;
    const chama = posto && p > 0.08 ? `<g transform="translate(470 ${490 - h - 14}) scale(1 ${1 + 0.1 * Math.sin(t * 9)})"><circle cy="-28" r="70" fill="#ffd43b" opacity=".25"/><path d="M0 0q-28-26 0-76 28 50 0 76z" fill="#ff922b"/><path d="M0 -4q-12-16 0-40 12 24 0 40z" fill="#fff3bf"/></g>` : '';
    return `<ellipse cx="470" cy="500" rx="90" ry="14" fill="#adb5bd" stroke="#14182b" stroke-width="3"/><rect x="432" y="${490 - h}" width="76" height="${h}" rx="8" fill="#ffc9c9" stroke="#c92a2a" stroke-width="4"/>
      ${posto && p > 0.3 ? `<path d="M432 ${496 - h}q10 ${50 * q} 18 4" fill="#ffc9c9" stroke="#c92a2a" stroke-width="3"/>` : ''}<path d="M470 ${490 - h}v-18" stroke="#14182b" stroke-width="4"/>${chama}`;
  }
  const fogo = posto ? [0, 1, 2, 3, 4].map((i) => `<path d="M${410 + i * 30} 470q-14-16 0-${30 + 8 * Math.sin(t * 8 + i)} 14 16 0 ${30 + 8 * Math.sin(t * 8 + i)}z" fill="#4dabf7" stroke="#1c7ed6"/>`).join('') : '';
  const fogao = `<rect x="340" y="468" width="260" height="42" rx="8" fill="#343a40" stroke="#14182b" stroke-width="4"/>${fogo}`;
  if (!posto) return `${fogao}<path d="M390 440h160" stroke="#868e96" stroke-width="6"/>`;
  const cabo = '<path d="M580 385h90" stroke="#14182b" stroke-width="16" stroke-linecap="round"/>';
  const panela = '<path d="M360 350v70q0 22 24 22h172q24 0 24-22v-70" fill="none" stroke="#343a40" stroke-width="8"/>';
  let dentro = '';
  if (id === 'gelo') {
    const lado = 56 * (1 - q);
    dentro = `<rect x="364" y="${438 - 36 * q}" width="212" height="${36 * q}" fill="#74c0fc"/>${lado > 3 ? [395, 450, 505].map((x) => `<rect x="${x}" y="${436 - 30 * q - lado}" width="${lado}" height="${lado}" rx="8" fill="#d0ebff" stroke="#1c7ed6" stroke-width="3"/>`).join('') : ''}`;
  }
  if (id === 'fervura') dentro = `<rect x="364" y="${378 + 12 * q}" width="212" height="${60 - 12 * q}" fill="#74c0fc"/>${q > 0.4 ? bolhas(24, 372, 190, 434, 55, t) : ''}${q > 0.5 ? [0, 1, 2].map((i) => `<path d="M${410 + i * 60} 340q-24-34 0-62t0-66" fill="none" stroke="#868e96" stroke-width="9" stroke-linecap="round" opacity="${0.35 + 0.2 * Math.sin(t * 3 + i)}"/>`).join('') : ''}`;
  if (id === 'caramelo') {
    const cor = q < 0.45 ? mistura('#ffffff', '#ffe066', q / 0.45) : mistura('#ffe066', '#8a3b0c', (q - 0.45) / 0.55);
    dentro = q < 0.45 ? `<path d="M380 438q90 ${-70 + 110 * q} 180 0z" fill="${cor}" stroke="#adb5bd" stroke-width="2"/>` : `<rect x="364" y="414" width="212" height="24" fill="${cor}"/>${bolhas(10, 380, 170, 434, 22, t)}`;
  }
  return `${fogao}${dentro}${cabo}${panela}`;
}

export function cena(o: { id: Id; onde: 'bancada' | 'calor'; posto: boolean; p: number; t: number; temp: number; mostrar: ReadonlySet<string>; rotulo: string; voando: boolean }) {
  const azulejos = Array.from({ length: 22 }, (_, i) => `<path d="M${-300 + i * 80} -600V520" stroke="#fff" stroke-width="3"/>`).join('') + [80, 160, 240, 320, 400, 480].map((y) => `<path d="M-2000 ${y}H3000" stroke="#fff" stroke-width="3"/>`).join('');
  const nivel = Math.max(6, Math.min(1, (o.temp + 10) / 210) * 190);
  const termometro = o.mostrar.has('termometro')
    ? `<rect x="712" y="190" width="26" height="220" rx="13" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="725" cy="420" r="24" fill="#e03131" stroke="#14182b" stroke-width="3"/><rect x="719" y="${405 - nivel}" width="12" height="${nivel}" fill="#e03131"/>${texto(o.temp >= 600 ? 'chama: muito quente' : `${o.temp} °C`, 725, 170)}`
    : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dbe9f4"/>${azulejos}${prateleira}
    <rect x="-2000" y="505" width="5000" height="2000" fill="#b08968"/><path d="M-2000 507H3000" stroke="#7f5539" stroke-width="8"/>
    ${o.onde === 'bancada' ? copo(o.id, o.posto, o.p, o.t) : calor(o.id, o.posto, o.p, o.t)}
    ${o.posto || o.voando ? '' : `<path d="M${ORIGEM.x + 62} ${ORIGEM.y - 50}q70-80 170-40" fill="none" stroke="#14182b" stroke-width="4" stroke-dasharray="10 9"/><path d="M${ORIGEM.x + 232} ${ORIGEM.y - 90}l4 24-24-4" fill="none" stroke="#14182b" stroke-width="4"/>`}
    ${termometro}${o.mostrar.has('modelo') ? modelo(o.id, o.posto, o.p, o.t) : ''}${texto(o.rotulo, 500, 565)}`;
}
