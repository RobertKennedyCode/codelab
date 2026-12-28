/** Balança de dois pratos com caixas-surpresa e pesos de 1 kg. */
import { suave, trecho } from '../../base/animar';
import { tx } from '../mat6/svg';
import { diferenca, type Balanca, type Prato } from './calculos';

export const EIXO = { x: 500, y: 200, braco: 215 };
export const inclinacao = (b: Balanca) => Math.max(-12, Math.min(12, diferenca(b) * 3));

const caixa = (x: number, y: number, dentro: string | number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-17" y="-32" width="34" height="32" rx="4" fill="${dentro === '?' ? '#ae3ec9' : '#e599f7'}" stroke="#5f1a70" stroke-width="3"/><path d="M0-32v32M-17-22h34" stroke="#ffd43b" stroke-width="3"/><circle cy="-15" r="13" fill="#fff"/><text y="-7" text-anchor="middle" style="font-size:22px">${dentro}</text></g>`;
const peso = (x: number, y: number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-10-20h20l5 20h-30z" fill="#868e96" stroke="#343a40" stroke-width="2"/><path d="M-6-16l-3 12" stroke="#dee2e6" stroke-width="3" stroke-linecap="round"/><circle cy="-23" r="4" fill="none" stroke="#343a40" stroke-width="3"/></g>`;

/** Lugar de cada peça no prato: caixas embaixo, em fileiras de 6; pesos em cima, em fileiras de 7. */
const lugares = (p: Prato) => {
  const base = 149 - Math.ceil(p.caixas / 6) * 34;
  return {
    caixas: Array.from({ length: p.caixas }, (_, i) => [-95 + (i % 6) * 38, 149 - Math.floor(i / 6) * 34]),
    pesos: Array.from({ length: p.pesos }, (_, i) => [-96 + (i % 7) * 32, base - Math.floor(i / 7) * 30]),
  };
};
/** Peças novas caem no prato; as retiradas sobem; as outras se ajeitam. */
function pecas(p: Prato, de: Prato, x: number, y: number, f: number, dentro: string | number) {
  const [agora, antes] = [lugares(p), lugares(de)];
  let s = '';
  for (const tipo of ['caixas', 'pesos'] as const) {
    const [n, m] = [agora[tipo].length, antes[tipo].length];
    for (let i = 0; i < Math.max(n, m); i++) {
      const q = suave(trecho(f, 0, 0.55));
      const [ax, ay] = (i < m ? antes : agora)[tipo][i];
      const [bx, by] = (i < n ? agora : antes)[tipo][i];
      const alto = i >= m ? -260 * (1 - q) ** 2 : i >= n ? -240 * q * q : 0;
      const some = i >= n ? 1 - q : 1;
      if (some <= 0) continue;
      const d = [x + ax + (bx - ax) * q, y + ay + (by - ay) * q + alto] as const;
      s += `<g opacity="${some.toFixed(2)}">${tipo === 'caixas' ? caixa(...d, dentro) : peso(...d)}</g>`;
    }
  }
  return s;
}
const prato = (x: number, y: number) => `<path d="M${x} ${y}l-90 150M${x} ${y}l90 150" stroke="#495057" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="#ffd43b" stroke="#1c2f8a" stroke-width="3"/><path d="M${x - 118} ${y + 150}h236q-10 26-40 26h-156q-30 0-40-26z" fill="#ffd43b" stroke="#8a6100" stroke-width="4"/><path d="M${x - 92} ${y + 159}h120" stroke="#fff3bf" stroke-width="5" stroke-linecap="round"/>`;
const sala = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f5ff"/><path d="${Array.from({ length: 30 }, (_, i) => `M${-1000 + i * 110} -2000V500`).join('')}" stroke="#d6ebfa" stroke-width="34"/>
  <g transform="translate(850 96)"><rect x="-70" y="-60" width="150" height="130" rx="8" fill="#a5d8ff" stroke="#8a5a22" stroke-width="9"/><circle cx="42" cy="-28" r="16" fill="#ffd43b"/><path d="M-66 66q40-46 74-16 30-30 68-6v22z" fill="#69b85e"/><path d="M5-56v122M-66 4h142" stroke="#8a5a22" stroke-width="6"/></g>
  <path d="M-2000 500H3000V3000H-2000z" fill="#c9a37a"/><path d="M-2000 500H3000" stroke="#8a5a22" stroke-width="8"/>`;

/** `de` e `f`: como estava antes e quanto da mudança já passou; o travessão oscila até parar. */
export function cenaBalanca(b: Balanca, mostrar: ReadonlySet<string>, equacaoTexto: string, passos: string[], massaRevelada: boolean, de: Balanca = b, f = 1) {
  const [ini, fim] = [inclinacao(de), inclinacao(b)];
  // Oscilação que vai morrendo: o prato só se mexe depois que a peça chega.
  const g = trecho(f, 0.3, 1);
  const graus = f >= 1 ? fim : fim + (ini - fim) * Math.exp(-4.2 * g) * Math.cos(g * 9) * (1 - g * g * g);
  const a = (graus * Math.PI) / 180;
  const dx = Math.cos(a) * EIXO.braco;
  const dy = Math.sin(a) * EIXO.braco;
  const d = diferenca(b);
  const dentro = massaRevelada && f >= 1 ? b.x : '?';
  let s = `${sala}<ellipse cx="500" cy="512" rx="130" ry="10" fill="#8a5a22" opacity=".35"/>
    <path d="M482 ${EIXO.y}h36l12 290h-60z" fill="#5c7cfa" stroke="#1c2f8a" stroke-width="4"/><path d="M490 ${EIXO.y + 24}l-5 250" stroke="#bac8ff" stroke-width="6" stroke-linecap="round"/><rect x="410" y="482" width="180" height="24" rx="10" fill="#1c2f8a"/>
    <path d="M${500 - dx} ${EIXO.y - dy}L${500 + dx} ${EIXO.y + dy}" stroke="#1c2f8a" stroke-width="14" stroke-linecap="round"/>
    <circle cx="500" cy="${EIXO.y}" r="16" fill="#ffd43b" stroke="#1c2f8a" stroke-width="5"/><path d="M500 ${EIXO.y}l${(Math.sin(a) * 60).toFixed(1)} ${(-Math.cos(a) * 60).toFixed(1)}" stroke="#c92a2a" stroke-width="6" stroke-linecap="round"/><path d="M500 ${EIXO.y - 72}v-10" stroke="#146c2e" stroke-width="6"/>
    ${prato(500 - dx, EIXO.y - dy)}${prato(500 + dx, EIXO.y + dy)}${pecas(b.esq, de.esq, 500 - dx, EIXO.y - dy, f, dentro)}${pecas(b.dir, de.dir, 500 + dx, EIXO.y + dy, f, dentro)}`;
  const estado = f < 0.6 ? '…' : d === 0 ? '✔ Equilibrada' : d > 0 ? '↘ Pesa mais à direita' : '↙ Pesa mais à esquerda';
  s += `<rect x="330" y="506" width="340" height="34" rx="10" fill="#fff"/>` + tx(estado, 500, 531, '', d === 0 ? '#146c2e' : '#a61e1e');
  if (mostrar.has('equacao')) s += `<rect x="290" y="6" width="420" height="50" rx="12" fill="#14182b"/>` + tx(equacaoTexto, 500, 42, 'g', '#fff');
  if (mostrar.has('passos') && passos.length) s += tx(passos.slice(-2).join('  →  '), 500, 88, 'halo');
  if (massaRevelada) s += tx(`Cada caixa: ${b.x} kg`, 500, 583, 'g halo', '#5f1a70');
  return s;
}
