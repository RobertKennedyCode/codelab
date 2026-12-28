/** Duas crianças repartem adesivos de estrela numa mesa de piquenique. */
import { suave, trecho } from '../../base/animar';
import { tx } from '../mat6/svg';
import { razao } from './calculos';

export const FILA = { x0: 170, x1: 830, y: 330 };
const COR = ['#7048e8', '#0ca678'];
export const NOMES = ['Bia', 'Davi'];

const crianca = (x: number, i: number, pulo = 0) => `<g transform="translate(${x} ${92 - pulo})">
  <path d="M-46 96q0-52 46-52t46 52z" fill="${COR[i]}"/><circle r="36" fill="${i ? '#8d5a3b' : '#e0a878'}"/>
  <path d="${i ? 'M-37-6q2-38 37-36t37 36q-18-20-37-16T-37-6z' : 'M-38 22q-12-66 38-66t38 66q-12-6-8-30-32 4-52-20-4 30-16 50z'}" fill="#2b1d12"/>
  <circle cx="-12" cy="0" r="4" fill="#14182b"/><circle cx="12" cy="0" r="4" fill="#14182b"/><path d="M-13 15q13 12 26 0" fill="none" stroke="#14182b" stroke-width="3" stroke-linecap="round"/></g>${tx(NOMES[i], x, 222, 'halo', '#14182b')}`;

const estrela = (x: number, y: number, r: number, i: number) => {
  const pontos = Array.from({ length: 10 }, (_, k) => {
    const a = (k * Math.PI) / 5 - Math.PI / 2;
    const raio = k % 2 ? r * 0.48 : r;
    return `${(x + Math.cos(a) * raio).toFixed(1)},${(y + Math.sin(a) * raio).toFixed(1)}`;
  }).join(' ');
  // Forma e cor: as do Davi têm um furo no meio.
  return `<polygon points="${pontos}" fill="${COR[i]}" stroke="#14182b" stroke-width="1.5"/>${i ? `<circle cx="${x}" cy="${y}" r="${r * 0.22}" fill="#fff"/>` : ''}`;
};

export interface Vista {
  total: number;
  /** Quanto fica com a primeira criança. */
  a: number;
  mostrar: ReadonlySet<string>;
  /** Grupos de a:b desenhados com contorno. */
  grupo?: [number, number];
  /** Andamento da distribuição, de 0 a 1. */
  f?: number;
  /** Na partilha com diferença, quantos a mais saem primeiro. */
  extra?: number;
}
/** Em que vez cada adesivo é entregue, e em que rodada: em grupos na razão, ou os extras e depois um a um. */
export function ordemDeEntrega(total: number, a: number, grupo?: [number, number], extra = 0): Array<{ vez: number; rodada: number }> {
  const l: Array<{ vez: number; rodada: number }> = [];
  for (let k = 0; k < total; k++) {
    const [dono, i] = k < a ? [0, k] : [1, k - a];
    const rodada = grupo ? Math.floor(i / grupo[dono]) : dono === 0 && i < extra ? 0 : dono === 0 ? i - extra + 1 : i + 1;
    l.push({ rodada, vez: 0 });
  }
  l.map((x, k) => ({ x, k })).sort((p, q) => p.x.rodada - q.x.rodada || p.k - q.k).forEach(({ x }, vez) => (x.vez = vez));
  return l;
}

export function cenaPartilha({ total, a, mostrar, grupo, f = 1, extra = 0 }: Vista) {
  const b = total - a;
  const w = (FILA.x1 - FILA.x0) / total;
  const r = Math.min(20, w * 0.62);
  const andando = f < 1;
  const entrega = ordemDeEntrega(total, a, grupo, extra);
  const chegada = entrega.map(({ vez }) => suave(trecho(f, (vez / total) * 0.88, (vez / total) * 0.88 + 0.12)));
  const tem = [0, 1].map((i) => chegada.filter((q, k) => q >= 1 && (k < a ? 0 : 1) === i).length);
  const pula = (i: number) => (andando ? 10 * Math.abs(Math.sin(f * 40 + i)) * (chegada.some((q, k) => q > 0.6 && q < 1 && (k < a ? 0 : 1) === i) ? 1 : 0) : 0);
  // Toalha e cesta de piquenique, no chão, na frente da mesa.
  const toalha = `<g><path d="M290 488h420l70 98H220z" fill="#fff" stroke="#a61e1e" stroke-width="4"/><path d="M335 488l-38 98M430 488l-20 98M525 488l5 98M620 488l28 98M268 520h464M246 552h508" stroke="#ff8787" stroke-width="13" opacity=".6"/><path d="M290 488h420l70 98H220z" fill="none" stroke="#a61e1e" stroke-width="4"/><g transform="translate(620 548)"><path d="M-44-26q44-62 88 0" fill="none" stroke="#7a4a21" stroke-width="8"/><path d="M-52-26h104l-12 48h-80z" fill="#d9a066" stroke="#7a4a21" stroke-width="4"/><path d="M-48-10h96M-44 6h88M-20-26l4 48M20-26l-4 48" stroke="#7a4a21" stroke-width="3"/></g><g transform="translate(385 545)"><path d="M-34 0a34 34 0 0 0 68 0z" fill="#e03131" stroke="#1b6b2c" stroke-width="7"/><path d="M-14 10v6M0 14v6M14 10v6" stroke="#14182b" stroke-width="4" stroke-linecap="round"/></g></g>`;
  let s = `${mostrar.has('partes') || mostrar.has('todo') ? '' : toalha}<rect x="150" y="262" width="700" height="140" rx="14" fill="#fff4e6" stroke="#8a5a22" stroke-width="6"/><path d="M178 402v44M822 402v44" stroke="#8a5a22" stroke-width="16" stroke-linecap="round"/>` + crianca(220, 0, pula(0)) + crianca(780, 1, pula(1));
  let voando = '';
  for (let k = 0; k < total; k++) {
    // Os adesivos saem do monte, no meio, e vão para o lugar de quem recebe.
    const [fx, fy, q] = [FILA.x0 + (k + 0.5) * w, FILA.y + (total > 24 ? (k % 2 ? 22 : -22) : 0), chegada[k]];
    const [x, y] = [500 + ((k * 37) % 60) - 30 + (fx - 500 - ((k * 37) % 60) + 30) * q, 170 + ((k * 23) % 36) + (fy - 170 - ((k * 23) % 36)) * q - 60 * 4 * q * (1 - q)];
    const d = estrela(q >= 1 ? fx : x, q >= 1 ? fy : y, total > 24 ? Math.min(16, w) : r, k < a ? 0 : 1);
    if (q < 1) voando += d;
    else s += d;
  }
  s += voando;
  s += `<path d="M${FILA.x0 + a * w} 268v128" stroke="#c92a2a" stroke-width="6" stroke-dasharray="12 6"/>`;
  if (mostrar.has('quantidades') || andando)
    s += `<rect x="290" y="66" width="120" height="70" rx="14" fill="#fff" stroke="${COR[0]}" stroke-width="5"/>${tx(andando ? tem[0] : a, 350, 113, 'g')}<rect x="590" y="66" width="120" height="70" rx="14" fill="#fff" stroke="${COR[1]}" stroke-width="5"/>${tx(andando ? tem[1] : b, 650, 113, 'g')}`;
  if (!andando) s += tx(`${total} adesivos`, 500, 252, 'halo');
  if (andando) {
    const rodada = Math.max(0, ...entrega.filter((_, k) => chegada[k] > 0).map((x) => x.rodada));
    s += `<rect x="190" y="420" width="620" height="50" rx="12" fill="#ffe066" stroke="#14182b" stroke-width="4"/>${tx(grupo ? `Rodada ${rodada + 1}: ${grupo[0]} para ${NOMES[0]}, ${grupo[1]} para ${NOMES[1]}` : rodada === 0 && extra ? `Primeiro, os ${extra} a mais de ${NOMES[0]}` : 'Agora, um para cada, até acabar', 500, 453)}`;
  }
  if (grupo && !andando) {
    const n = total / (grupo[0] + grupo[1]);
    for (let k = 0; k < n; k++) {
      const x = 500 - (Math.min(n, 8) * 76) / 2 + (k % 8) * 76;
      const y = 414 + Math.floor(k / 8) * 34;
      s += `<rect x="${x + 2}" y="${y}" width="72" height="30" rx="8" fill="#fff" stroke="#14182b" stroke-width="2"/>`;
      const t = grupo[0] + grupo[1];
      for (let j = 0; j < t; j++) s += estrela(x + 8 + (j + 0.5) * (60 / t), y + 15, Math.min(9, 36 / t), j < grupo[0] ? 0 : 1);
    }
  }
  const [x, y] = razao(a, b);
  const linhas: string[] = [];
  if (mostrar.has('partes')) linhas.push(`Entre as partes: ${NOMES[0]} : ${NOMES[1]} = ${a} : ${b}${x !== a ? ` = ${x} : ${y}` : ''}`);
  if (mostrar.has('todo')) {
    const [p, q] = razao(a, total);
    linhas.push(`${NOMES[0]} no todo: ${a}/${total}${q !== total ? ` = ${p}/${q}` : ''}`);
  }
  if (!andando) linhas.forEach((l, i) => (s += `<rect x="160" y="${486 + i * 54}" width="680" height="46" rx="12" fill="#fff"/>` + tx(l, 500, 518 + i * 54)));
  return s;
}
