/** Duas crianças repartem adesivos de estrela numa mesa de piquenique. */
import { paisagem, tx } from '../mat6/svg';
import { razao } from './calculos';

export const FILA = { x0: 170, x1: 830, y: 330 };
const COR = ['#7048e8', '#0ca678'];
export const NOMES = ['Bia', 'Davi'];

const crianca = (x: number, i: number) => `<g transform="translate(${x} 92)">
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
}

export function cenaPartilha({ total, a, mostrar, grupo }: Vista) {
  const b = total - a;
  const w = (FILA.x1 - FILA.x0) / total;
  const r = Math.min(20, w * 0.62);
  let s = paisagem(250) + `<rect x="150" y="262" width="700" height="140" rx="14" fill="#fff4e6" stroke="#8a5a22" stroke-width="6"/>` + crianca(220, 0) + crianca(780, 1);
  for (let k = 0; k < total; k++) s += estrela(FILA.x0 + (k + 0.5) * w, FILA.y + (total > 24 ? (k % 2 ? 22 : -22) : 0), total > 24 ? Math.min(16, w) : r, k < a ? 0 : 1);
  s += `<path d="M${FILA.x0 + a * w} 268v128" stroke="#c92a2a" stroke-width="6" stroke-dasharray="12 6"/>`;
  if (mostrar.has('quantidades') || grupo)
    s += `<rect x="290" y="66" width="120" height="70" rx="14" fill="#fff" stroke="${COR[0]}" stroke-width="5"/>${tx(a, 350, 113, 'g')}<rect x="590" y="66" width="120" height="70" rx="14" fill="#fff" stroke="${COR[1]}" stroke-width="5"/>${tx(b, 650, 113, 'g')}`;
  s += tx(`${total} adesivos`, 500, 248, 'halo');
  if (grupo) {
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
  linhas.forEach((l, i) => (s += `<rect x="160" y="${486 + i * 54}" width="680" height="46" rx="12" fill="#fff"/>` + tx(l, 500, 518 + i * 54)));
  return s;
}
