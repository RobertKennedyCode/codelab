/** Balança de dois pratos com caixas-surpresa e pesos de 1 kg. */
import { tx } from '../mat6/svg';
import { diferenca, type Balanca, type Prato } from './calculos';

export const EIXO = { x: 500, y: 200, braco: 215 };
export const inclinacao = (b: Balanca) => Math.max(-12, Math.min(12, diferenca(b) * 3));

const caixa = (x: number, y: number) => `<g transform="translate(${x} ${y})"><rect x="-17" y="-32" width="34" height="32" rx="4" fill="#ae3ec9" stroke="#5f1a70" stroke-width="3"/><path d="M0-32v32M-17-22h34" stroke="#ffd43b" stroke-width="3"/><circle cy="-13" r="9" fill="#fff"/><text y="-7" text-anchor="middle" style="font-size:17px">?</text></g>`;
const peso = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-10-20h20l5 20h-30z" fill="#868e96" stroke="#343a40" stroke-width="2"/><circle cy="-23" r="4" fill="none" stroke="#343a40" stroke-width="3"/></g>`;

function prato(p: Prato, x: number, y: number) {
  let s = `<path d="M${x} ${y}l-90 150M${x} ${y}l90 150" stroke="#495057" stroke-width="3"/><path d="M${x - 118} ${y + 150}h236q-10 26-40 26h-156q-30 0-40-26z" fill="#ffd43b" stroke="#8a6100" stroke-width="4"/>`;
  // Caixas embaixo, em fileiras de 6; pesos em cima, em fileiras de 7.
  for (let i = 0; i < p.caixas; i++) s += caixa(x - 95 + (i % 6) * 38, y + 149 - Math.floor(i / 6) * 34);
  const base = y + 149 - Math.ceil(p.caixas / 6) * 34;
  for (let i = 0; i < p.pesos; i++) s += peso(x - 96 + (i % 7) * 32, base - Math.floor(i / 7) * 30);
  return s;
}

export function cenaBalanca(b: Balanca, mostrar: ReadonlySet<string>, equacaoTexto: string, passos: string[], massaRevelada: boolean) {
  const a = (inclinacao(b) * Math.PI) / 180;
  const dx = Math.cos(a) * EIXO.braco;
  const dy = Math.sin(a) * EIXO.braco;
  const d = diferenca(b);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><path d="M-2000 500H3000V3000H-2000z" fill="#c9a37a"/><path d="M-2000 500H3000" stroke="#8a5a22" stroke-width="6"/>
    <path d="M482 ${EIXO.y}h36l12 290h-60z" fill="#5c7cfa" stroke="#1c2f8a" stroke-width="4"/><rect x="410" y="482" width="180" height="24" rx="10" fill="#1c2f8a"/>
    <path d="M${500 - dx} ${EIXO.y - dy}L${500 + dx} ${EIXO.y + dy}" stroke="#1c2f8a" stroke-width="14" stroke-linecap="round"/>
    <circle cx="500" cy="${EIXO.y}" r="16" fill="#ffd43b" stroke="#1c2f8a" stroke-width="5"/>
    ${prato(b.esq, 500 - dx, EIXO.y - dy)}${prato(b.dir, 500 + dx, EIXO.y + dy)}`;
  const estado = d === 0 ? '✔ Equilibrada' : d > 0 ? '↘ Pesa mais à direita' : '↙ Pesa mais à esquerda';
  s += `<rect x="330" y="506" width="340" height="34" rx="10" fill="#fff"/>` + tx(estado, 500, 531, '', d === 0 ? '#146c2e' : '#a61e1e');
  if (mostrar.has('equacao')) s += `<rect x="290" y="10" width="420" height="50" rx="12" fill="#14182b"/>` + tx(equacaoTexto, 500, 46, 'g', '#fff');
  if (mostrar.has('passos') && passos.length) s += tx(passos.slice(-2).join('  →  '), 500, 90, 'halo');
  if (massaRevelada) s += tx(`Cada caixa: ${b.x} kg`, 500, 583, 'g halo', '#5f1a70');
  return s;
}
