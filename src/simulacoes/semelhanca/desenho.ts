/** Cenas: triângulos numa mesa de desenho e sombras no pátio. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { candidato, CASOS, medidas, REFERENCIA, semelhantes, sombraDe, vertices, type Caso, type P } from './calculos';

const mesa = `${fundo('#d0bfa0')}<rect x="145" y="14" width="710" height="572" rx="10" fill="#fdfcf7" stroke="#8a6d3b" stroke-width="5"/><path d="${Array.from({ length: 23 }, (_, i) => `M${165 + i * 30} 18V582`).join('')}${Array.from({ length: 18 }, (_, i) => `M148 ${40 + i * 30}H852`).join('')}" stroke="#e7eefb" stroke-width="1.2"/>
  <g stroke="#14182b" stroke-width="2.5"><rect x="26" y="40" width="52" height="470" rx="4" fill="#ffe8a3"/><path d="${Array.from({ length: 23 }, (_, i) => `M78 ${50 + i * 20}h${i % 5 ? -12 : -22}`).join('')}"/><path d="M900 90h26v300l-13 44-13-44z" fill="#f59f00"/><path d="M906 412l7 22 7-22z" fill="#14182b"/><rect x="900" y="72" width="26" height="22" rx="5" fill="#f783ac"/><rect x="880" y="470" width="84" height="46" rx="8" fill="#fff"/><path d="M880 470h30v46h-22q-8 0-8-8z" fill="#4dabf7"/></g>`;
/** Original e cópia na mesma escala: × 1 tem de parecer igual. */
const ESCALA = 21;

interface Estilo { cor: string; nomes: string[]; lados?: boolean; angulos?: boolean; rotulo?: (i: number, v: number) => string }
/** Triângulo com arcos nos ângulos: 1, 2 ou 3 traços marcam os vértices correspondentes. */
function triangulo(t: [P, P, P], tela: (p: P) => P, e: Estilo) {
  const q = t.map(tela);
  const centro = [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3];
  const m = medidas(t);
  // Num triângulo achatado os ângulos não cabem dentro: vão para junto da letra.
  const lado = q.map((v, i) => Math.hypot(v[0] - q[(i + 1) % 3][0], v[1] - q[(i + 1) % 3][1]));
  const duplaArea = Math.abs((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]));
  const achatado = duplaArea / (lado[0] + lado[1] + lado[2]) < 42;
  let s = `<path d="M${q[0]}L${q[1]}L${q[2]}z" fill="${e.cor}" fill-opacity=".18" stroke="${e.cor}" stroke-width="5" stroke-linejoin="round"/>`;
  q.forEach((v, i) => {
    const [u, w] = [q[(i + 1) % 3], q[(i + 2) % 3]].map((p) => Math.atan2(p[1] - v[1], p[0] - v[0]));
    let d = w - u;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    for (let k = 0; k <= i; k++) {
      const r = 20 + k * 6;
      s += `<path d="M${v[0] + r * Math.cos(u)} ${v[1] + r * Math.sin(u)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(u + d)} ${v[1] + r * Math.sin(u + d)}" fill="none" stroke="${e.cor}" stroke-width="2.5"/>`;
    }
    const fora = [v[0] - centro[0], v[1] - centro[1]];
    const n = Math.hypot(fora[0], fora[1]) || 1;
    s += tx(e.angulos && achatado ? `${e.nomes[i]} ${num(m.angulos[i], 0)}°` : e.nomes[i], v[0] + (fora[0] / n) * (e.angulos && achatado ? 44 : 24), v[1] + (fora[1] / n) * 24 + 7, '', e.cor);
    if (e.angulos && !achatado) s += tx(`${num(m.angulos[i], 0)}°`, v[0] - (fora[0] / n) * 54, v[1] - (fora[1] / n) * 54 + 7, 'p halo', '#14182b');
  });
  if (e.lados)
    for (let i = 0; i < 3; i++) {
      const [u, w] = [q[(i + 1) % 3], q[(i + 2) % 3]];
      const meio = [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2];
      const fora = [meio[0] - centro[0], meio[1] - centro[1]];
      const n = Math.hypot(fora[0], fora[1]) || 1;
      s += tx(e.rotulo ? e.rotulo(i, m.lados[i]) : num(m.lados[i], 1), meio[0] + (fora[0] / n) * 26, meio[1] + (fora[1] / n) * 22 + 7, 'p halo', e.cor);
    }
  return s;
}

export function cenaAmpliar(k: number, giro: number, mostrar: ReadonlySet<string>) {
  const original = vertices(REFERENCIA.ab, REFERENCIA.ac);
  const copia = original.map(([x, y]) => [x * k, y * k] as P) as [P, P, P];
  const e = { lados: mostrar.has('lados'), angulos: mostrar.has('angulos') };
  let s = mesa + triangulo(original, ([x, y]) => [178 + x * ESCALA, 310 - y * ESCALA], { cor: '#1864ab', nomes: ['A', 'B', 'C'], ...e });
  // A cópia gira em torno do próprio centro: a posição não muda a semelhança.
  const c = [(copia[0][0] + copia[1][0] + copia[2][0]) / 3, (copia[0][1] + copia[1][1] + copia[2][1]) / 3];
  const r = (giro * Math.PI) / 180;
  s += triangulo(copia, ([x, y]) => [605 + ((x - c[0]) * Math.cos(r) - (y - c[1]) * Math.sin(r)) * ESCALA, 236 - ((x - c[0]) * Math.sin(r) + (y - c[1]) * Math.cos(r)) * ESCALA], { cor: '#c2255c', nomes: ['A′', 'B′', 'C′'], ...e });
  if (mostrar.has('razoes')) s += cartao(180, 466, 640, 48, '#5f3dc4') + tx(`A′B′ ÷ AB = B′C′ ÷ BC = A′C′ ÷ AC = ${num(k)}`, 500, 498, 'p', '#5f3dc4');
  if (mostrar.has('areas')) s += cartao(180, 524, 640, 48, '#a84300') + tx(`perímetro × ${num(k)}  ·  área × ${num(k * k, 4)}`, 500, 556, 'p', '#a84300');
  return s;
}

export function cenaCasos(caso: Caso, livre: number, mostrar: ReadonlySet<string>) {
  const ref = vertices(REFERENCIA.ab, REFERENCIA.ac);
  const novo = candidato(caso, livre);
  const c = CASOS[caso];
  const lados = caso === 'lal' || caso === 'lll' || caso === 'lla';
  const dados = caso === 'lll' ? [0, 1, 2] : caso === 'lal' ? [1, 2] : caso === 'lla' ? [0, 2] : [];
  const rotulo = (i: number, v: number) => (mostrar.has('medidas') || dados.includes(i) ? num(v, 1) : '');
  const e = { lados: lados || mostrar.has('medidas'), angulos: mostrar.has('medidas'), rotulo };
  let s = mesa + cartao(190, 30, 620, 80, '#495057') + tx(c.nome, 500, 64, '', '#14182b') + tx(`Dado: ${c.dado}`, 500, 96, 'p', '#495057');
  s += triangulo(ref, ([x, y]) => [180 + x * 37, 400 - y * 37], { cor: '#1864ab', nomes: ['A', 'B', 'C'], ...e });
  s += triangulo(novo, ([x, y]) => [530 + x * 37, 400 - y * 37], { cor: '#c2255c', nomes: ['A′', 'B′', 'C′'], ...e });
  s += tx('referência', 300, 458, 'p', '#1864ab') + tx('um triângulo com o dado', 650, 458, 'p', '#c2255c');
  if (mostrar.has('veredito')) {
    const igual = semelhantes(ref, novo);
    s += cartao(230, 500, 540, 52, igual ? '#146c2e' : '#a61e1e') + tx(igual ? '✔ Estes dois são semelhantes' : '✘ Estes dois não são semelhantes', 500, 534, '', igual ? '#146c2e' : '#a61e1e');
  }
  return s;
}

export const CHAO = 470;
const METRO = 46;
export const ARVORE = { x: 260, altura: 6 };
export const PESSOA = { x: 640, altura: 1.6 };

export function cenaSombra(sol: number, mostrar: ReadonlySet<string>) {
  const nuvem = (x: number, y: number) => `<g fill="#fff"><ellipse cx="${x}" cy="${y}" rx="52" ry="16"/><circle cx="${x - 15}" cy="${y - 13}" r="19"/><circle cx="${x + 14}" cy="${y - 16}" r="24"/></g>`;
  // Pátio da escola ao fundo.
  const escola = `<g opacity=".75"><rect x="700" y="${CHAO - 118}" width="420" height="118" fill="#ffe8cc" stroke="#b08968" stroke-width="3"/><path d="M684 ${CHAO - 118}h452l-26-30H710z" fill="#c2622d"/>${[728, 800, 872, 944, 1016].map((x) => `<rect x="${x}" y="${CHAO - 88}" width="44" height="40" fill="#a5d8ff" stroke="#b08968" stroke-width="3"/>`).join('')}</g>`;
  let s = `${fundo('#d0ebff')}${nuvem(90, 90)}${nuvem(560, 60)}${nuvem(930, 130)}<path d="M-700 ${CHAO}Q-200 ${CHAO - 120} 150 ${CHAO - 50}T900 ${CHAO - 70}T1800 ${CHAO}z" fill="#a9dba9"/>${escola}<rect x="-2000" y="${CHAO}" width="5000" height="3000" fill="#5cab5a"/>`;
  const objeto = (x: number, altura: number, corpo: string, cor: string) => {
    const sombra = sombraDe(altura, sol);
    const fim = x + sombra * METRO;
    const topo = CHAO - altura * METRO;
    let t = `<ellipse cx="${(x + fim) / 2}" cy="${CHAO + 6}" rx="${(fim - x) / 2}" ry="7" fill="#14182b" opacity=".35"/>${corpo}`;
    if (mostrar.has('triangulos')) t += `<path d="M${x} ${CHAO}V${topo}L${fim} ${CHAO}z" fill="${cor}" fill-opacity=".2" stroke="${cor}" stroke-width="3"/>`;
    else t += `<path d="M${x} ${topo}L${fim} ${CHAO}" stroke="#ffd43b" stroke-width="3" stroke-dasharray="9 8"/>`;
    t += `<path d="M${x} ${CHAO + 24}H${fim}M${x} ${CHAO + 16}v16M${fim} ${CHAO + 16}v16" stroke="#fff" stroke-width="3"/>`;
    if (mostrar.has('sombras')) t += tx(`sombra ${num(sombra, 2)} m`, (x + fim) / 2, CHAO + 54, 'p halo');
    return t;
  };
  const arvore = `<path d="M${ARVORE.x - 9} ${CHAO}v-140h18v140z" fill="#8a5a22"/><circle cx="${ARVORE.x}" cy="${CHAO - 6 * METRO + 64}" r="64" fill="#2f9e44"/><circle cx="${ARVORE.x - 42}" cy="${CHAO - 150}" r="42" fill="#37b24d"/><circle cx="${ARVORE.x + 42}" cy="${CHAO - 156}" r="40" fill="#2b8a3e"/>`;
  const h = PESSOA.altura * METRO;
  const pessoa = `<g transform="translate(${PESSOA.x} ${CHAO})"><circle cy="${-h + 10}" r="10" fill="#f1b07a" stroke="#8a3600" stroke-width="2"/><path d="M0 ${-h + 20}V-28M0 ${-h + 30}l-12 18M0 ${-h + 30}l12 18M0 -28l-10 28M0 -28l10 28" stroke="#e8590c" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
  s += objeto(ARVORE.x, ARVORE.altura, arvore, '#5f3dc4') + objeto(PESSOA.x, PESSOA.altura, pessoa, '#c2255c');
  const ang = (sol * Math.PI) / 180;
  const [sx, sy] = [500 - 330 * Math.cos(ang), 300 - 260 * Math.sin(ang)];
  s += `<circle cx="${sx}" cy="${sy}" r="30" fill="#ffd43b" stroke="#e8590c" stroke-width="3"/>`;
  s += tx(mostrar.has('sombras') ? 'pessoa: 1,6 m' : '1,6 m', PESSOA.x, CHAO - h - 14, 'p halo') + tx(mostrar.has('altura') ? 'árvore: 6 m' : 'árvore: ? m', ARVORE.x + 90, CHAO - 6 * METRO + 10, 'halo');
  if (mostrar.has('conta')) s += cartao(430, 40, 420, 90, '#5f3dc4') + tx(`altura ÷ 1,6 = ${num(sombraDe(6, sol), 2)} ÷ ${num(sombraDe(1.6, sol), 2)}`, 640, 76, 'p', '#5f3dc4') + tx('sombras e alturas: mesma razão', 640, 108, 'p', '#495057');
  return s;
}
