import { cartao, fundo, num, tx } from '../mat8/ui';
import { aplicar, digitosDe, escrever, expandir, geratriz, type Decimal } from './calculos';

export function cenaDivisao(n: number, d: number, passos: number, mostrar: ReadonlySet<string>) {
  const x = expandir(n, d);
  const casas = Math.min(passos, 12);
  const usados = Math.min(passos, x.restos.length);
  const fim = passos >= x.restos.length;
  let s = fundo('#f8f0fc') + cartao(150, 30, 700, 150);
  s += tx(n, 225, 90, 'g') + `<path d="M195 105h60" stroke="#14182b" stroke-width="4"/>` + tx(d, 225, 140, 'g') + tx('=', 280, 115, 'g');
  const digitos = digitosDe(x, casas);
  s += tx(!passos && x.restos.length ? '?' : `${x.inteiro}${x.restos.length ? ',' : ''}`, 356, 122, 'gg', '#14182b', 'end');
  [...digitos].forEach((c, i) => {
    const repete = mostrar.has('periodo') && fim && i >= x.ante.length;
    const px = 378 + i * 34;
    if (repete) s += `<rect x="${px - 15}" y="76" width="30" height="62" rx="6" fill="#ffe066"/>`;
    s += tx(c, px, 122, 'gg');
  });
  if (!x.restos.length) s += tx('a divisão já acabou', 560, 120, '');
  // Os restos em roda: quando um resto volta, os algarismos voltam a se repetir.
  const cx = 500;
  const cy = 385;
  const raio = 145;
  const k = x.restos.length;
  const em = (i: number) => {
    const a = -Math.PI / 2 + (i / Math.max(k, 1)) * 2 * Math.PI;
    return [cx + raio * 1.6 * Math.cos(a), cy + raio * Math.sin(a)];
  };
  s += tx('Restos da divisão', 260, 225, 'p');
  for (let i = 1; i < usados; i++) {
    const [a, b] = em(i - 1);
    const [c, e] = em(i);
    s += `<path d="M${a} ${b}L${c} ${e}" stroke="#7048e8" stroke-width="4"/>`;
  }
  if (fim && x.periodo) {
    const [a, b] = em(k - 1);
    const [c, e] = em(x.ante.length);
    s += `<path d="M${a} ${b}Q${cx} ${cy} ${c} ${e}" fill="none" stroke="#e8590c" stroke-width="6" stroke-dasharray="12 7"/>`;
    if (mostrar.has('periodo')) s += tx(`volta: período ${x.periodo}`, cx, cy, '', '#a84300');
  }
  for (let i = 0; i < usados; i++) {
    const [a, b] = em(i);
    s += `<circle cx="${a}" cy="${b}" r="24" fill="#fff" stroke="#7048e8" stroke-width="4"/>` + tx(x.restos[i], a, b + 7);
  }
  // O resto da vez: depois da volta, ele percorre o período de novo.
  if (usados) {
    const vez = passos <= k ? passos - 1 : x.periodo ? x.ante.length + ((passos - 1 - x.ante.length) % x.periodo.length) : k - 1;
    const [a, b] = em(vez);
    s += `<circle cx="${a}" cy="${b}" r="31" fill="#ffd43b" stroke="#e8590c" stroke-width="5"/>` + tx(x.restos[vez], a, b + 7) + (passos > k && x.periodo ? '' : tx(`${x.restos[vez]}0 ÷ ${d} = ${Math.floor((x.restos[vez] * 10) / d)}`, cx, cy + (x.periodo && fim ? 40 : 6), '', '#5f3dc4'));
  }
  if (!passos) s += tx('Toque em "Próximo algarismo" para dividir', cx, cy, '');
  if (fim && mostrar.has('decimal')) s += tx(`${n}/${d} = ${escrever(x)}`, 500, 585, 'g', '#5f3dc4');
  return s;
}

export function cenaGeratriz(x: Decimal, passo: number, mostrar: ReadonlySet<string>, f = 1) {
  /** A linha do passo atual desliza para o lugar. */
  const chega = (k: number, desenho: string) => (k === passo && f < 1 ? `<g transform="translate(${(60 * (1 - f)).toFixed(1)} 0)" opacity="${f.toFixed(2)}">${desenho}</g>` : desenho);
  const g = geratriz(x);
  let s = fundo('#fff9db');
  const linha = (rotulo: string, casas: number, y: number) => {
    const todos = `${x.inteiro}${digitosDe(x, casas + 6)}`;
    const corte = String(x.inteiro).length + casas;
    const inteira = todos.slice(0, corte).replace(/^0+(?=\d)/, '');
    return tx(`${rotulo} = `, 380, y, 'g', '#14182b', 'end') + tx(inteira + ',', 470, y, 'g', '#14182b', 'end') +
      tx(todos.slice(corte, corte + 6) + '…', 472, y, 'g', mostrar.has('cauda') ? '#e8590c' : '#14182b', 'start');
  };
  s += cartao(150, 50, 700, 500);
  s += linha('x', 0, 120);
  const nome = (f: number) => (f === 1 ? 'x' : `${num(f)}x`);
  if (passo >= 1) s += chega(1, linha(nome(g.pequeno), x.ante.length, 195) + tx('antes do período', 742, 190, 'p', '#495057'));
  if (passo >= 2) s += chega(2, linha(nome(g.grande), x.ante.length + x.periodo.length, 270) + tx('um período adiante', 748, 265, 'p', '#495057'));
  // As caudas iguais são riscadas quando uma linha é subtraída da outra.
  if (passo >= 3) { const corte = passo === 3 ? f : 1; s += `<path d="M476 188h${(140 * corte).toFixed(0)}M476 263h${(140 * corte).toFixed(0)}" stroke="#e03131" stroke-width="5"/>`; }
  if (passo >= 3) s += `<path d="M230 305H770" stroke="#14182b" stroke-width="3"/>` + tx(`${num(g.fator)}x = ${num(g.diferenca)}`, 500, 360, 'g') + tx('as caudas iguais se cancelam na subtração', 500, 395, 'p', '#495057');
  if (passo >= 4) {
    const [a, b] = g.fracao;
    s += tx(`x = ${g.diferenca}/${g.fator}${b !== g.fator ? ` = ${a}/${b}` : ''}`, 500, 480, 'gg', '#5f3dc4');
  }
  return s;
}

export const RETA = { x0: 200, x1: 800, y: 400 };
export const xDaTaxa = (t: number) => RETA.x0 + ((t + 50) / 100) * (RETA.x1 - RETA.x0);

export function cenaPorcento(centavos: number, taxa: number, mostrar: ReadonlySet<string>) {
  const final = aplicar(centavos, taxa);
  const r = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  let s = fundo('#e7f5ff') + cartao(160, 40, 680, 250);
  const larg = (c: number) => (c / (centavos * 1.5)) * 500;
  s += tx('antes', 215, 108, 'p') + `<rect x="260" y="78" width="${larg(centavos)}" height="48" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/>` + tx(`${r(centavos)} (100%)`, 260 + larg(centavos) / 2, 109, 'p');
  s += tx('depois', 215, 188, 'p') + `<rect x="260" y="158" width="${larg(final)}" height="48" fill="${taxa < 0 ? '#8ce99a' : '#ffc078'}" stroke="#14182b" stroke-width="3"/>` + tx(mostrar.has('resultado') ? r(final) : '?', 260 + larg(final) / 2, 189, 'p');
  s += tx(taxa < 0 ? `desconto de ${num(-taxa)}%` : taxa > 0 ? `acréscimo de ${num(taxa)}%` : 'sem mudança', 500, 250, 'g');
  if (mostrar.has('um')) s += tx(`1% = ${r(centavos / 100)}`, 500, 320, '', '#1864ab');
  s += `<path d="M${RETA.x0} ${RETA.y}H${RETA.x1}" stroke="#14182b" stroke-width="6"/>`;
  for (let t = -50; t <= 50; t += 10) s += `<path d="M${xDaTaxa(t)} ${RETA.y - 12}v24" stroke="#14182b" stroke-width="3"/>` ;
  for (const t of [-50, -25, 0, 25, 50]) s += tx(`${t > 0 ? '+' : ''}${t}%`, xDaTaxa(t), RETA.y + 48, 'p');
  if (mostrar.has('fator')) s += cartao(250, 480, 500, 70, '#5f3dc4') + tx(`novo valor = ${r(centavos)} × ${num((100 + taxa) / 100)}`, 500, 524, '');
  return s;
}
