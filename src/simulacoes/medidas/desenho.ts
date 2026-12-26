/** Feira e cozinha: balança de dois pratos, jarra graduada e blocos de cubinhos. */
import { tx } from '../mat6/svg';
import { cubinhos, emCapacidade, emMassa, inclinacao, type Peso, somar } from './calculos';

export const OBJETOS = [
  { nome: 'Abacaxi', massa: 1300 },
  { nome: 'Pacote de arroz', massa: 1000 },
  { nome: 'Caixa de bombons', massa: 350 },
  { nome: 'Livro', massa: 650 },
  { nome: 'Caixa surpresa', massa: 850 },
];

const cozinha = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff0db"/>
  <path d="M-2000 90H3000M-2000 210H3000M-2000 330H3000M-2000 450H3000" stroke="#ffd8a8" stroke-width="3"/>
  <path d="M110-2000V500M250-2000V500M390-2000V500M530-2000V500M670-2000V500M810-2000V500M950-2000V500" stroke="#ffd8a8" stroke-width="3"/>
  <path d="M-2000 500H3000V3000H-2000z" fill="#a9744f"/><path d="M-2000 500H3000" stroke="#6b4327" stroke-width="10"/>`;

const FIGURAS = [
  `<path d="M0-96c-6-26 6-36 6-36s10 18 2 32c12-22 30-22 30-22s-6 26-26 30M-4-96c-12-22-30-22-30-22s6 26 28 30" fill="#2f9e44" stroke="#1b5e2a" stroke-width="3"/><ellipse cx="0" cy="-48" rx="42" ry="50" fill="#fab005" stroke="#a06a00" stroke-width="4"/><path d="M-32-78l60 62M-40-52l44 46M-10-94l48 50M32-78l-60 62M40-52l-44 46M10-94l-48 50" stroke="#a06a00" stroke-width="2"/>`,
  `<path d="M-46 0l6-96h80l6 96z" fill="#fff" stroke="#495057" stroke-width="4"/><rect x="-32" y="-76" width="64" height="40" rx="6" fill="#e03131"/><text y="-49" text-anchor="middle" class="p" fill="#fff">ARROZ</text>`,
  `<rect x="-52" y="-58" width="104" height="58" rx="6" fill="#862e9c" stroke="#4a1556" stroke-width="4"/><path d="M0-58v58M-52-30h104" stroke="#ffd43b" stroke-width="8"/><path d="M0-58q-30-28-30-4zM0-58q30-28 30-4z" fill="#ffd43b"/>`,
  `<path d="M-52-6h104v-20h-104z" fill="#fff" stroke="#495057" stroke-width="3"/><path d="M-56-26h112v-26h-112z" fill="#1971c2" stroke="#0b4f8a" stroke-width="4"/><path d="M-56 0h112v-6h-112z" fill="#0b4f8a"/><path d="M-36-39h50" stroke="#ffd43b" stroke-width="6"/>`,
  `<rect x="-48" y="-86" width="96" height="86" rx="10" fill="#0ca678" stroke="#05533c" stroke-width="4"/><text y="-28" text-anchor="middle" class="gg" fill="#fff">?</text>`,
];
const LARGURA: Record<Peso, number> = { 1000: 64, 500: 54, 200: 44, 100: 38, 50: 32 };
export const desenhoPeso = (p: Peso) => {
  const w = LARGURA[p];
  return `<rect x="-6" y="${-w * 0.8 - 10}" width="12" height="12" rx="4" fill="#868e96"/><path d="M${-w / 2} 0l5 ${-w * 0.8}h${w - 10}l5 ${w * 0.8}z" fill="#ced4da" stroke="#495057" stroke-width="3"/><text y="${-w * 0.25}" text-anchor="middle" class="p" fill="#14182b">${p === 1000 ? '1kg' : p}</text>`;
};

export function cenaBalanca(objeto: number, pesos: Peso[], mostrar: ReadonlySet<string>) {
  const { massa, nome } = OBJETOS[objeto];
  const total = somar(pesos);
  const k = inclinacao(massa, total);
  const dy = k * 46;
  let s = cozinha;
  s += `<path d="M470 500h60l-18-260h-24z" fill="#adb5bd" stroke="#495057" stroke-width="4"/><path d="M300 ${230 - dy}L700 ${230 + dy}" stroke="#495057" stroke-width="14" stroke-linecap="round"/><circle cx="500" cy="230" r="18" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  // Ponteiro: em pé = equilíbrio.
  s += `<path d="M500 230l${k * 34} -74" stroke="#c92a2a" stroke-width="6"/><path d="M500 140v-18" stroke="#14182b" stroke-width="5"/>`;
  const prato = (x: number, y: number) => `<path d="M${x} ${y}L${x - 70} ${y + 150}M${x} ${y}L${x + 70} ${y + 150}" stroke="#868e96" stroke-width="3"/><path d="M${x - 92} ${y + 150}h184q-14 26-92 26t-92-26z" fill="#dee2e6" stroke="#495057" stroke-width="4"/>`;
  s += prato(300, 230 - dy) + prato(700, 230 + dy);
  s += `<g transform="translate(300 ${380 - dy})">${FIGURAS[objeto]}</g>`;
  // Pesos empilhados em fileiras de três.
  pesos.slice(0, 12).forEach((p, i) => (s += `<g transform="translate(${636 + (i % 3) * 64} ${380 + dy - Math.floor(i / 3) * 56})">${desenhoPeso(p)}</g>`));
  s += tx(nome, 300, 120 - 30, '', '#14182b') + tx('Pesos', 700, 90);
  if (mostrar.has('total')) s += `<rect x="620" y="104" width="160" height="42" rx="10" fill="#fff"/>${tx(emMassa(total), 700, 133)}`;
  if (mostrar.has('estado')) s += `<rect x="340" y="24" width="320" height="42" rx="10" fill="#fff"/>${tx(k === 0 ? 'Em equilíbrio' : k < 0 ? 'Objeto mais pesado' : 'Pesos mais pesados', 500, 52, 'p')}`;
  return s;
}

/** `ml` é o que já caiu na jarra (até 1200 mL). */
export function cenaJarra(ml: number, copo: number, derramando: boolean, mostrar: ReadonlySet<string>) {
  const y = (v: number) => 490 - v * 0.31;
  let s = cozinha;
  s += `<path d="M410 90L420 490q0 10 14 10h132q14 0 14-10L590 90" fill="#fff" opacity=".55"/>`;
  if (ml > 0) s += `<path d="M${410 + 10 * ((y(ml) - 90) / 400)} ${y(ml)}H${590 - 10 * ((y(ml) - 90) / 400)}L580 490q0 10-14 10H434q-14 0-14-10z" fill="#4dabf7" opacity=".85"/>`;
  s += `<path d="M398 80l12 10L420 490q0 10 14 10h132q14 0 14-10L590 90l12-10" fill="none" stroke="#1864ab" stroke-width="7" stroke-linejoin="round"/>
    <path d="M588 130q84 0 74 90t-78 92" fill="none" stroke="#1864ab" stroke-width="14"/>`;
  for (let v = 100; v <= 1200; v += 100) {
    const grande = v % 500 === 0;
    s += `<path d="M420 ${y(v)}h${grande ? 40 : 22}" stroke="#14182b" stroke-width="${grande ? 4 : 2}"/>`;
    if (grande) s += tx(v === 1000 ? '1 L' : '500 mL', 466, y(v) + 7, 'p halo', '#14182b', 'start');
  }
  // Torneira.
  s += `<path d="M250 40h210q30 0 30 30v14h-28v-14q0-4-6-4H250z" fill="#adb5bd" stroke="#495057" stroke-width="4"/>`;
  if (derramando) s += `<rect x="468" y="84" width="16" height="${Math.max(0, y(ml) - 84)}" fill="#4dabf7" opacity=".8"/>`;
  s += `<g transform="translate(232 360)"><path d="M-44 0l8 138h72l8-138z" fill="#e7f5ff" stroke="#1864ab" stroke-width="4"/><path d="M-39 30l6 100h66l6-100z" fill="#4dabf7" opacity=".8"/></g>${tx(`copo: ${copo} mL`, 232, 340, 'p halo')}`;
  if (mostrar.has('volume')) s += `<rect x="680" y="330" width="170" height="90" rx="12" fill="#fff" stroke="#1864ab" stroke-width="4"/>${tx('Na jarra', 765, 362, 'p')}${tx(emCapacidade(Math.round(ml)), 765, 402, 'g')}`;
  if (mostrar.has('copos')) s += `<rect x="680" y="214" width="170" height="90" rx="12" fill="#fff" stroke="#1864ab" stroke-width="4"/>${tx('Copos', 765, 246, 'p')}${tx((ml / copo).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), 765, 286, 'g')}`;
  return s;
}

/** Bloco c × l × a em perspectiva isométrica; só as faces à vista são desenhadas. */
export function cenaBlocos(c: number, l: number, a: number, mostrar: ReadonlySet<string>) {
  const camadas = mostrar.has('camadas');
  // Camadas separadas ocupam mais altura; o bloco precisa caber entre as duas faixas de texto.
  const folga = camadas ? (a - 1) * 0.45 : 0;
  const u = Math.min(46, 640 / ((c + l) * 0.87), 400 / ((c + l) / 2 + a + folga));
  const meio = 322 + (folga * u) / 2;
  const P = (x: number, y: number, z: number) => `${(500 + (x - y - (c - l) / 2) * u * 0.866).toFixed(1)} ${(meio + (x + y - (c + l) / 2) * u * 0.5 - (z - a / 2) * u).toFixed(1)}`;
  const face = (cor: string, ...p: string[]) => `<path d="M${p.join('L')}Z" fill="${cor}" stroke="#7a3e00" stroke-width="2" stroke-linejoin="round"/>`;
  let s = cozinha;
  for (let z = 0; z < a; z++) {
    const sobe = camadas ? z * 0.45 : 0;
    const topo = camadas || z === a - 1;
    for (let x = 0; x < c; x++) s += face('#f59f00', P(x, l, z + sobe), P(x + 1, l, z + sobe), P(x + 1, l, z + 1 + sobe), P(x, l, z + 1 + sobe));
    for (let y = l - 1; y >= 0; y--) s += face('#e8590c', P(c, y, z + sobe), P(c, y + 1, z + sobe), P(c, y + 1, z + 1 + sobe), P(c, y, z + 1 + sobe));
    if (topo) for (let x = 0; x < c; x++) for (let y = 0; y < l; y++) s += face('#ffd43b', P(x, y, z + 1 + sobe), P(x + 1, y, z + 1 + sobe), P(x + 1, y + 1, z + 1 + sobe), P(x, y + 1, z + 1 + sobe));
  }
  s += `<rect x="150" y="16" width="700" height="44" rx="12" fill="#fff"/>${tx(`comprimento ${c} cm · largura ${l} cm · altura ${a} cm`, 500, 45, 'p')}`;
  if (mostrar.has('camada')) s += `<rect x="190" y="530" width="620" height="44" rx="12" fill="#fff"/>${tx(`1 camada: ${c} × ${l} = ${c * l} cubinhos; ${a} camada(s)`, 500, 559, 'p')}`;
  if (mostrar.has('total')) s += `<rect x="290" y="70" width="420" height="44" rx="12" fill="#fff" stroke="#2b3fb8" stroke-width="3"/>${tx(`${cubinhos(c, l, a)} cm³ = ${emCapacidade(cubinhos(c, l, a))}`, 500, 99)}`;
  return s;
}
