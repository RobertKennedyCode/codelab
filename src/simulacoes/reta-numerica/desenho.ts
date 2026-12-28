/** Cenas da reta numérica: três réguas em zoom e um sapo saltador. */
import { fracaoSvg, tx } from '../mat6/svg';
import { casas, comparar, decimal, fracao, janela, leitura, primeiraCasaDiferente, saltos, xNaReta } from './calculos';

export const X0 = 170;
export const X1 = 830;
export const RETAS = [
  { y: 175, passo: 10, tamanho: 1000, nome: 'de 1 em 1' },
  { y: 355, passo: 1, tamanho: 100, nome: 'em décimos' },
  { y: 525, passo: 1, tamanho: 10, nome: 'em centésimos' },
];
/** Altura do sapo B na aba Comparar. */
export const POLEIRO = 46;
export const inicioDaReta = (i: number, c: number) => (i ? janela(c, RETAS[i].tamanho) : 0);

/** Sapo original, com os pés em (x, y). */
export const sapo = (x: number, y: number, cor = '#37b24d', escuro = '#1b6b2c', escala = 1, letra = '') =>
  `<g transform="translate(${x} ${y}) scale(${escala})">
    <path d="M-30 0q-4-18 14-20M30 0q4-18-14-20" fill="none" stroke="${escuro}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="0" cy="-22" rx="24" ry="19" fill="${cor}" stroke="${escuro}" stroke-width="3"/>
    <ellipse cx="0" cy="-16" rx="14" ry="11" fill="#d8f5a2"/>
    <g fill="#fff" stroke="${escuro}" stroke-width="3"><circle cx="-12" cy="-42" r="10"/><circle cx="12" cy="-42" r="10"/></g>
    <circle cx="-11" cy="-42" r="4" fill="#14182b"/><circle cx="11" cy="-42" r="4" fill="#14182b"/>
    <path d="M-10-28q10 9 20 0" fill="none" stroke="#14182b" stroke-width="3" stroke-linecap="round"/>
    <path d="M-20 0h14M6 0h14" stroke="${escuro}" stroke-width="7" stroke-linecap="round"/>
    ${letra ? tx(letra, 0, -8, 'p', '#14182b') : ''}
  </g>`;

/** Régua i mostrando o trecho que começa em `inicio`. */
function regua(i: number, inicio: number) {
  const { y, tamanho, nome } = RETAS[i];
  const fim = inicio + tamanho;
  const miudo = tamanho / 100;
  let marcas = '';
  for (let k = 0; k <= 100; k++) {
    const c = inicio + k * miudo;
    const x = xNaReta(c, inicio, fim, X0, X1);
    const h = k % 10 === 0 ? 20 : k % 5 === 0 ? 13 : 7;
    marcas += `<path d="M${x} ${y}v${h}" stroke="#4a2c0f" stroke-width="${k % 10 ? 1.5 : 3}"/>`;
    // No primeiro nível, um rótulo por unidade; nos outros, um a cada décimo da régua.
    if (k % 10 === 0) marcas += tx(decimal(c), x, y + 41, 'p', '#2b1700');
  }
  return `<rect x="${X0 - 24}" y="${y}" width="${X1 - X0 + 48}" height="50" rx="10" fill="#f4c983" stroke="#8a5a22" stroke-width="3"/>
    <rect x="${X0 - 24}" y="${y}" width="${X1 - X0 + 48}" height="7" rx="3" fill="#ffe3b3"/>${marcas}
    ${tx(nome, X1 + 30, y - 12, 'p halo', '#14182b', 'end')}`;
}

/** Feixe que liga o trecho ampliado de uma régua à régua de baixo. */
function lupa(i: number, inicio: number) {
  const acima = RETAS[i - 1];
  const inicioAcima = i === 1 ? 0 : janela(inicio, acima.tamanho);
  const a = xNaReta(inicio, inicioAcima, inicioAcima + acima.tamanho, X0, X1);
  const b = xNaReta(inicio + RETAS[i].tamanho, inicioAcima, inicioAcima + acima.tamanho, X0, X1);
  return `<path d="M${a} ${acima.y + 50}L${b} ${acima.y + 50}L${X1} ${RETAS[i].y}H${X0}z" fill="#fff" opacity=".45" stroke="#1c7ed6" stroke-width="2" stroke-dasharray="8 6"/>
    <rect x="${a}" y="${acima.y - 3}" width="${b - a}" height="56" rx="6" fill="#4dabf7" fill-opacity=".3" stroke="#1864ab" stroke-width="3"/>`;
}

const tres = (c: number) => [0, 1, 2].map((i) => inicioDaReta(i, c));
const reguas = (inicios: number[]) => lupa(1, inicios[1]) + lupa(2, inicios[2]) + inicios.map((v, i) => regua(i, v)).join('');

function placaDoNumero(c: number, mostrar: ReadonlySet<string>) {
  const itens: string[] = [];
  if (mostrar.has('valor')) itens.push('v');
  if (mostrar.has('fracao')) itens.push('f');
  if (mostrar.has('leitura')) itens.push('l');
  let s = '';
  if (mostrar.has('valor')) s += `<rect x="180" y="18" width="170" height="68" rx="14" fill="#fff" stroke="#2b3fb8" stroke-width="4"/>${tx(decimal(c), 265, 68, 'gg', '#2b3fb8')}`;
  if (mostrar.has('fracao')) {
    const [n, d] = fracao(c);
    s += `<rect x="370" y="10" width="120" height="84" rx="14" fill="#fff" stroke="#9333ea" stroke-width="4"/>${d === 1 ? tx(n, 430, 68, 'gg', '#6b21a8') : fracaoSvg(n, d, 430, 52, 'g', '#6b21a8')}`;
  }
  if (mostrar.has('leitura')) s += tx(leitura(c), 500, 122, 'p halo');
  return s;
}

/** `pulo`: de onde o sapo vem e quanto já andou (0 a 1). */
export function cenaExplorar(c: number, mostrar: ReadonlySet<string>, pulo?: { de: number; f: number }) {
  const inicios = tres(c);
  const sapos = inicios.map((ini, i) => {
    const x = (v: number) => xNaReta(v, ini, ini + RETAS[i].tamanho, X0, X1);
    if (!pulo) return sapo(x(c), RETAS[i].y, '#37b24d', '#1b6b2c', i ? 0.8 : 1);
    // Se o trecho ampliado mudou, o sapo entra pela ponta mais próxima.
    const de = Math.min(X1, Math.max(X0, x(pulo.de)));
    const [xa, alto] = [de + (x(c) - de) * pulo.f, 4 * pulo.f * (1 - pulo.f) * Math.min(48, 12 + Math.abs(x(c) - de) * 0.5)];
    const estica = 1 + alto / 260;
    return `<ellipse cx="${xa}" cy="${RETAS[i].y + 3}" rx="${20 - alto / 5}" ry="4" fill="#000" opacity=".25"/><g transform="translate(${xa} ${RETAS[i].y - alto}) scale(${(1 / estica).toFixed(3)} ${estica.toFixed(3)})">${sapo(0, 0, '#37b24d', '#1b6b2c', i ? 0.8 : 1)}</g>`;
  }).join('');
  return reguas(inicios) + sapos + placaDoNumero(c, mostrar);
}

/** `t` conta saltos; a parte fracionária é o salto no ar. */
export function cenaSaltos(c: number, t: number, mostrar: ReadonlySet<string>, semArco: boolean) {
  const lista = saltos(c);
  const feitos = Math.min(lista.length, Math.floor(t + 1e-6));
  const parte = semArco ? 0 : Math.min(1, Math.max(0, t - feitos));
  const atual = feitos < lista.length ? lista[feitos] : null;
  const onde = feitos ? lista[feitos - 1].ate : 0;
  const inicios = tres(c);
  const nivel = (tamanho: number) => (tamanho === 100 ? 0 : tamanho === 10 ? 1 : 2);
  const CORES = ['#e8590c', '#7048e8', '#c2255c'];
  const arcos = lista.slice(0, feitos).map(({ de, ate, tamanho }) => {
    const i = nivel(tamanho);
    const [a, b] = [de, ate].map((v) => xNaReta(v, inicios[i], inicios[i] + RETAS[i].tamanho, X0, X1));
    return `<path d="M${a} ${RETAS[i].y}Q${(a + b) / 2} ${RETAS[i].y - 75} ${b} ${RETAS[i].y}" fill="none" stroke="${CORES[i]}" stroke-width="4"/><circle cx="${b}" cy="${RETAS[i].y}" r="4" fill="${CORES[i]}"/>`;
  }).join('');
  // O sapo fica na régua do próximo salto (ou do último).
  const i = nivel((atual ?? lista[lista.length - 1])?.tamanho ?? 100);
  const noNivel = (v: number) => xNaReta(v, inicios[i], inicios[i] + RETAS[i].tamanho, X0, X1);
  const x = atual ? noNivel(atual.de) + parte * (noNivel(atual.ate) - noNivel(atual.de)) : noNivel(onde);
  const y = RETAS[i].y - (atual ? 4 * parte * (1 - parte) * 45 : 0);
  const alvo = `<g transform="translate(${xNaReta(c, 0, 1000, X0, X1)} ${RETAS[0].y})"><path d="M0 0v-56" stroke="#14182b" stroke-width="4"/><path d="M0-56h30l-8 10 8 10H0z" fill="#e03131"/></g>`;
  const n = casas(onde);
  const soma = mostrar.has('soma')
    ? `<rect x="180" y="16" width="640" height="56" rx="14" fill="#fff" stroke="#2b3fb8" stroke-width="3"/>${tx(`<tspan fill="#a84300">${n.unidades}</tspan> + <tspan fill="#5f3dc4">${decimal(n.decimos * 10, 1)}</tspan> + <tspan fill="#a61e4d">${decimal(n.centesimos, 2)}</tspan> = ${decimal(onde, 2)}`, 500, 55, 'g')}`
    : '';
  return reguas(inicios) + alvo + arcos + sapo(x, y, '#37b24d', '#1b6b2c', 0.85) + soma;
}

/** `corrida` de 0 a 1: os dois saem do zero e param cada um no seu número. */
export function cenaComparar(a: number, b: number, mostrar: ReadonlySet<string>, corrida = 1) {
  const mesma = janela(a, 100) === janela(b, 100);
  const ini = mesma ? janela(a, 100) : 0;
  const tam = mesma ? 100 : 1000;
  // O sapo B fica num poleiro, para os dois não se esconderem quando estão perto.
  const marca = (v: number, letra: string, cor: string, escuro: string, y: number, inicio: number, tamanho: number) => {
    const x = xNaReta(tamanho === 1000 ? v * corrida : v, inicio, inicio + tamanho, X0, X1);
    const pulo = tamanho === 1000 && corrida < 1 ? Math.abs(Math.sin(corrida * Math.PI * Math.max(1, Math.round(v / 100)))) * 26 : 0;
    const alto = (letra === 'B' ? POLEIRO : 0) + pulo;
    return (alto ? `<path d="M${x} ${y}v${-alto}" stroke="${escuro}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="${escuro}"/>` : '') + sapo(x, y - alto, cor, escuro, 0.85, letra);
  };
  const fim = corrida === 1;
  // Lagoa que ocupa a parte de baixo enquanto não há ampliação nem quadro.
  const lagoa = `<ellipse cx="500" cy="475" rx="330" ry="82" fill="#4dabf7" stroke="#d9b98a" stroke-width="10"/><path d="M300 455q20-8 40 0m180-24q20-8 40 0m90 60q20-8 40 0m-300 30q20-8 40 0" fill="none" stroke="#e7f5ff" stroke-width="4" stroke-linecap="round"/>${[[345, 495, 1], [470, 470, 1.2], [600, 515, 0.9], [700, 452, 1.1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0L34-5A36 14 0 1 0 34 5z" fill="#37b24d" stroke="#1b6b2c" stroke-width="3"/>${k > 1 ? '<path d="M-8-4l-7-13 9 5 4-13 5 13 9-5-7 13z" fill="#fcc2d7" stroke="#a61e4d" stroke-width="2"/>' : ''}</g>`).join('')}`;
  const amplia = mostrar.has('zoom') && fim && mesma;
  let s = (amplia || (mostrar.has('casas') && fim) ? '' : lagoa) + regua(0, 0) + marca(a, 'A', '#69db7c', '#1b6b2c', 175, 0, 1000) + marca(b, 'B', '#ffa94d', '#a84300', 175, 0, 1000);
  if (mostrar.has('zoom') && fim)
    s += mesma
      ? lupa(1, ini) + regua(1, ini) + marca(a, 'A', '#69db7c', '#1b6b2c', 355, ini, tam) + marca(b, 'B', '#ffa94d', '#a84300', 355, ini, tam)
      : tx('Partes inteiras diferentes: a régua de cima já decide.', 500, 310, 'p halo');
  if (mostrar.has('casas') && fim) {
    const dif = primeiraCasaDiferente(a, b);
    const colunas = [['unidades', 'Unid.'], ['decimos', 'Déc.'], ['centesimos', 'Cent.']] as const;
    s += `<rect x="290" y="428" width="420" height="160" rx="14" fill="#fff" stroke="#2b3fb8" stroke-width="3"/>`;
    colunas.forEach(([k, nome], i) => {
      const x = 420 + i * 100;
      if (dif === k) s += `<rect x="${x - 44}" y="434" width="88" height="148" rx="10" fill="#ffe066"/>`;
      s += tx(nome, x, 462, 'p') + tx(casas(a)[k], x, 515, 'g') + tx(casas(b)[k], x, 565, 'g');
    });
    s += `<path d="M300 475h400" stroke="#767c99" stroke-width="2"/><circle cx="470" cy="518" r="4"/><circle cx="470" cy="568" r="4"/>` + tx('A', 330, 515, 'g', '#1b6b2c') + tx('B', 330, 565, 'g', '#a84300');
  }
  const sinal = mostrar.has('sinal') && fim ? comparar(a, b) : '?';
  s += `<rect x="290" y="14" width="420" height="72" rx="16" fill="#fff" stroke="#14182b" stroke-width="3"/>` + tx(decimal(a), 375, 66, 'gg', '#1b6b2c') + tx(sinal === '<' ? '&lt;' : sinal === '>' ? '&gt;' : sinal, 500, 66, 'gg') + tx(decimal(b), 625, 66, 'gg', '#a84300');
  return s;
}
