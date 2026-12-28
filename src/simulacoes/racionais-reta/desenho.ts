/** Cenas: o mar com a reta, boias para localizar e comparar, e saltos das operações. */
import { tx } from '../mat6/svg';
import { aproximado, comparar, decimal, escrever, misto, operar, racional, saltos, SINAIS, valor, type Operacao, type Racional } from './calculos';

export const Y = 320;
export const X0 = 180;
export const X1 = 820;
/** A reta vai de −alcance a +alcance. */
export const xDe = (v: number, alcance: number) => 500 + (v / alcance) * ((X1 - X0) / 2);
export const vDe = (x: number, alcance: number) => ((x - 500) / ((X1 - X0) / 2)) * alcance;

/** Fundo que não é redesenhado: ondas, peixes, barco e bolhas se movem por CSS (estilo.css). */
export const marVivo = () => `<rect x="-2000" y="-2000" width="5000" height="${Y + 2000}" fill="#d6f0ff"/><circle cx="905" cy="62" r="34" fill="#ffd43b"/><circle cx="905" cy="62" r="50" fill="#ffd43b" opacity=".3"/>
  <g class="rr-nuvem" fill="#fff"><path d="M60 250q-4-22 22-18 8-24 34-12 30-6 28 18 20 2 14 16H56z"/><path d="M700 226q-4-18 18-15 7-20 28-10 25-5 23 15 17 2 12 14H698z"/></g>
  <g transform="translate(676 130) scale(.6)"><g class="rr-barco"><path d="M330 ${Y - 14}h74l-14 24h-46z" fill="#e8590c" stroke="#14182b" stroke-width="3"/><path d="M366 ${Y - 16}v-66l38 52z" fill="#fff" stroke="#14182b" stroke-width="3"/><path d="M360 ${Y - 18}v-54l-26 46z" fill="#ffe066" stroke="#14182b" stroke-width="3"/></g></g>
  <path class="rr-onda" d="M-400 ${Y}${'q20-12 40 0t40 0'.repeat(40)}V3000H-400z" fill="#1c7ed6"/><path d="M-2000 ${Y + 14}H3000V3000H-2000z" fill="#1c7ed6"/><path d="M-2000 450H3000V3000H-2000z" fill="#1864ab"/>
  <path d="M-200 590q40-60 110-20t130-10 120 30 150-22 160 16 140-30 160 24 150-16 130 30V900H-200z" fill="#e8c887"/>
  <g fill="none" stroke-width="10" stroke-linecap="round"><path class="rr-alga" d="M230 590q-14-26 0-50t-2-44" stroke="#2f9e44"/><path class="rr-alga lenta" d="M258 592q12-22 0-40" stroke="#37b24d"/><path class="rr-alga" d="M790 590q14-26 0-52t4-38" stroke="#2f9e44"/></g>
  <g class="rr-peixe" fill="#ffa94d" stroke="#a84300" stroke-width="2"><path d="M250 520q26-24 56 0-30 24-56 0l-18 14v-28z"/></g><g class="rr-peixe volta" fill="#ff8787" stroke="#862e2e" stroke-width="2"><path d="M730 480q-26-24-56 0 30 24 56 0l18 14v-28z"/></g>
  <g fill="none" stroke="#fff" stroke-width="2.5"><circle class="rr-bolha" cx="430" cy="570" r="6"/><circle class="rr-bolha b2" cx="620" cy="575" r="9"/></g>`;

function reta(alcance: number, partes: number) {
  let s = `<rect x="${X0 - 30}" y="${Y - 4}" width="${X1 - X0 + 60}" height="8" rx="4" fill="#14182b"/>`;
  for (let i = -alcance * partes; i <= alcance * partes; i++) {
    const inteiro = i % partes === 0;
    const x = xDe(i / partes, alcance);
    s += `<path d="M${x} ${Y - (inteiro ? 18 : 9)}v${inteiro ? 36 : 18}" stroke="${inteiro ? '#14182b' : '#fff'}" stroke-width="${inteiro ? 4 : 2}"/>`;
    const i2 = i / partes;
    if (inteiro && (alcance <= 3 || i2 % 2 === 0)) s += `<rect x="${x - 17}" y="${Y + 24}" width="34" height="28" rx="8" fill="${i ? '#fff' : '#ffe066'}"/>` + tx(escrever([i2, 1]), x, Y + 45, 'p');
  }
  return s;
}

export const boia = (x: number, letra: string, cor: string, alto: number) =>
  `<g transform="translate(${x} ${Y})"><path d="M0 0V${-alto}" stroke="#14182b" stroke-width="4"/><circle cy="${-alto - 18}" r="24" fill="${cor}" stroke="#14182b" stroke-width="4"/><circle r="8" fill="${cor}" stroke="#14182b" stroke-width="3"/><text y="${-alto - 11}" text-anchor="middle" fill="#14182b">${letra}</text></g>`;

const nome = (a: Racional) => `${escrever(a)}${a[1] !== 1 ? ` ${aproximado(a) ? '≈' : '='} ${decimal(a)}` : ''}`;
const cartao = (y: number, texto: string, cor = '#14182b', classe = 'p') => `<rect x="200" y="${y}" width="600" height="38" rx="12" fill="#fff" opacity=".95"/>${tx(texto, 500, y + 26, classe, cor)}`;

/** Valor guardado em quarentaavos; `partes` é em quantas cada unidade está dividida. */
export function cenaLocalizar(u: number, partes: number, mostrar: ReadonlySet<string>) {
  const a = racional(u, 40);
  let s = reta(3, partes) + boia(xDe(valor(a), 3), 'P', '#ffa94d', 70);
  s += cartao(20, `Cada unidade está dividida em ${partes} partes iguais.`);
  if (mostrar.has('fracao')) s += cartao(66, `Fração: ${escrever(a)}${misto(a) ? `  (${misto(a)})` : ''}`, '#5f3dc4');
  if (mostrar.has('decimal')) s += cartao(112, `Decimal: ${decimal(a)}`, '#1864ab');
  if (mostrar.has('contar') && u) {
    // Um arco por pedaço, do zero até a boia.
    const n = Math.abs(u) / (40 / partes);
    const s0 = Math.sign(u);
    for (let i = 0; i < n; i++) {
      const [x1, x2] = [xDe((s0 * i) / partes, 3), xDe((s0 * (i + 1)) / partes, 3)];
      s += `<path d="M${x1} ${Y + 60}q${(x2 - x1) / 2} ${Math.min(26, Math.abs(x2 - x1) * 0.7)} ${x2 - x1} 0" fill="none" stroke="${i % partes === partes - 1 ? '#fff' : '#ffe066'}" stroke-width="5"/>`;
    }
    s += `<rect x="${Math.min(700, Math.max(160, (500 + xDe(valor(a), 3)) / 2 - 100))}" y="${Y + 88}" width="200" height="38" rx="12" fill="#ffe066"/>${tx(`${n} ${n === 1 ? 'parte' : 'partes'} de 1/${partes}`, Math.min(700, Math.max(160, (500 + xDe(valor(a), 3)) / 2 - 100)) + 100, Y + 114, 'p')}`;
  }
  if (mostrar.has('oposto')) {
    s += boia(xDe(-valor(a), 3), 'O', '#d0bfff', 70) + cartao(158, `Oposto: ${escrever([-a[0] + 0, a[1]])}. Mesma distância do zero.`);
  }
  return s;
}

export function cenaComparar(ua: number, ub: number, mostrar: ReadonlySet<string>) {
  const a = racional(ua, 40);
  const b = racional(ub, 40);
  let s = reta(3, 4) + boia(xDe(valor(a), 3), 'A', '#ffa94d', 56) + boia(xDe(valor(b), 3), 'B', '#63e6be', 116);
  if (mostrar.has('valores')) s += cartao(20, `A = ${nome(a)}`, '#a84300') + cartao(66, `B = ${nome(b)}`, '#087f5b');
  if (mostrar.has('sinal')) {
    const c = comparar(a, b);
    s += cartao(112, `${escrever(a)} ${c > 0 ? '>' : c < 0 ? '<' : '='} ${escrever(b)}  (quem está à direita é maior)`, '#5f3dc4');
  }
  if (mostrar.has('distancia')) {
    const d = racional(Math.abs(ua - ub), 40);
    const x1 = xDe(valor(a), 3);
    const x2 = xDe(valor(b), 3);
    s += `<path d="M${x1} ${Y + 66}v16H${x2}v-16" fill="none" stroke="#ffe066" stroke-width="5"/>` + tx(`distância: ${nome(d)}`, 500, Y + 114, 'p halo');
  }
  return s;
}

export const ALCANCE_SALTOS = 6;

/** `t` conta os saltos já dados (pode parar no meio de um). */
export function cenaSaltos(op: Operacao, a: Racional, b: Racional, partes: number, t: number, mostrar: ReadonlySet<string>) {
  const lista = saltos(op, a, b);
  let s = reta(ALCANCE_SALTOS, partes);
  const x = (v: number) => xDe(Math.max(-6.4, Math.min(6.4, v)), ALCANCE_SALTOS);
  let onde = lista.length ? lista[0][0] : 0;
  let emVoo = false;
  lista.forEach(([de, ate], i) => {
    const feito = Math.max(0, Math.min(1, t - i));
    if (!feito) return;
    const fim = de + (ate - de) * feito;
    onde = fim;
    const x1 = x(de);
    const x2 = x(fim);
    const alto = Math.min(130, 30 + Math.abs(x2 - x1) * 0.5);
    const lado = Math.sign(x2 - x1) || 1;
    // Só a parte já percorrida do arco inteiro.
    const x3 = x(ate);
    const topo = Y - Math.min(130, 30 + Math.abs(x3 - x1) * 0.5) * 1.6;
    if (feito < 1) {
      const meio = (x1 + x3) / 2;
      const [cx, cy] = [x1 + (meio - x1) * feito, Y - 6 + (topo - Y + 6) * feito];
      const [ex, ey] = [cx + (meio + (x3 - meio) * feito - cx) * feito, cy + (topo + (Y - 6 - topo) * feito - cy) * feito];
      const giro = (Math.atan2(ey - cy, (ex - cx) * lado) * 180) / Math.PI;
      s += `<path d="M${x1} ${Y - 6}Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="${lado > 0 ? '#e8590c' : '#7048e8'}" stroke-width="6" ${lado > 0 ? '' : 'stroke-dasharray="12 6"'}/><g transform="translate(${ex} ${ey}) scale(${lado} 1) rotate(${giro.toFixed(1)})"><path d="M-42 0Q-10-26 30-6l18 4-18 8Q-6 20-42 4l-18 12 4-14-10-12z" fill="#4dabf7" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/><path d="M-12-13l-6-16 18 12z" fill="#4dabf7" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="-3" r="3" fill="#14182b"/></g>`;
      emVoo = true;
      return;
    }
    s += `<path d="M${x1} ${Y - 6}Q${(x1 + x2) / 2} ${Y - alto * 1.6} ${x2} ${Y - 6}" fill="none" stroke="${lado > 0 ? '#e8590c' : '#7048e8'}" stroke-width="6" ${lado > 0 ? '' : 'stroke-dasharray="12 6"'}/><path d="M${x2 - lado * 16} ${Y - 22}L${x2} ${Y - 4}l${-lado * 2} -24z" fill="${lado > 0 ? '#e8590c' : '#7048e8'}"/>`;
  });
  if (!emVoo) s += `<circle cx="${x(onde)}" cy="${Y}" r="13" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  const par = (r: Racional) => (r[0] < 0 ? `(${escrever(r)})` : escrever(r));
  s += cartao(20, `${par(a)} ${SINAIS[op]} ${par(b)} = ${mostrar.has('resultado') ? nome(operar(op, a, b)) : '?'}`, '#14182b', '');
  if (mostrar.has('leitura')) {
    const texto = {
      soma: `Sai de ${escrever(a)} e anda ${escrever(b)}: positivo vai para a direita.`,
      subtracao: `Subtrair ${escrever(b)} é somar o oposto, ${escrever([-b[0] + 0, b[1]])}.`,
      vezes: `${Math.abs(a[0])} ${Math.abs(a[0]) === 1 ? 'salto' : 'saltos'} de ${escrever(b)}${a[0] < 0 ? ', no sentido contrário' : ''}.`,
      divisao: `Quantos saltos de ${escrever(b)} chegam a ${escrever(a)}?`,
    }[op];
    s += cartao(66, texto, '#5f3dc4');
  }
  if (mostrar.has('decimais')) s += cartao(112, `Em decimais: ${decimal(a)} ${SINAIS[op]} ${decimal(b)}`, '#1864ab');
  return s;
}
