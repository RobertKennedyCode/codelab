/** Cenas: barraca de laranjas, muro sendo pintado, táxi, cada uma com tabela e gráfico. */
import { tx } from '../mat6/svg';
import { BANDEIRADA, duracao, feira, horas, numero, POR_KM, reais, taxi } from './calculos';

/** Área do gráfico, comum às três cenas. */
export const G = { x: 500, y: 90, l: 320, a: 300 };
export const gx = (v: number, max: number) => G.x + (v / max) * G.l;
export const gy = (v: number, max: number) => G.y + G.a - (v / max) * G.a;

function grafico(maxX: number, passoX: number, maxY: number, passoY: number, nomeX: string, nomeY: string, f: (x: number) => number, pontos: number[], atual: number, linha: boolean, vistos?: ReadonlySet<number>, dica = '') {
  let s = `<rect x="${G.x - 56}" y="${G.y - 50}" width="${G.l + 86}" height="${G.a + 108}" rx="16" fill="#fff"/>`;
  for (let v = 0; v <= maxY; v += passoY) s += `<path d="M${G.x} ${gy(v, maxY)}h${G.l}" stroke="#dee2e6" stroke-width="2"/>` + tx(v, G.x - 8, gy(v, maxY) + 6, 'p', '#14182b', 'end');
  for (let v = 0; v <= maxX; v += passoX) s += `<path d="M${gx(v, maxX)} ${G.y}v${G.a}" stroke="#dee2e6" stroke-width="2"/>` + tx(v, gx(v, maxX), G.y + G.a + 24, 'p');
  s += `<path d="M${G.x} ${G.y}v${G.a}h${G.l}" fill="none" stroke="#14182b" stroke-width="4"/>`;
  s += tx(nomeY, G.x - 46, G.y - 24, 'p', '#14182b', 'start') + tx(nomeX, G.x + G.l, G.y + G.a + 50, 'p', '#14182b', 'end');
  if (linha) {
    const de = pontos[0];
    const ate = pontos[pontos.length - 1];
    const trajeto = Array.from({ length: 61 }, (_, i) => de + ((ate - de) * i) / 60).map((x) => `${gx(x, maxX)} ${gy(f(x), maxY)}`);
    s += `<path d="M${trajeto.join('L')}" fill="none" stroke="#7048e8" stroke-width="4" stroke-dasharray="10 6"/>`;
    for (const x of pontos) s += `<circle cx="${gx(x, maxX)}" cy="${gy(f(x), maxY)}" r="5" fill="#7048e8"/>`;
  }
  // Sem a linha pronta, o gráfico guarda só os pontos que a turma já descobriu.
  if (!linha && vistos) {
    if (!vistos.size) return s + tx(dica, G.x + G.l / 2, G.y + 130, 'p', '#495057');
    for (const v of vistos) s += `<circle cx="${gx(v, maxX)}" cy="${gy(f(v), maxY)}" r="8" fill="#7048e8" stroke="#fff" stroke-width="2"/>`;
    if (!vistos.has(atual)) return s;
  }
  const x = gx(atual, maxX);
  const y = gy(f(atual), maxY);
  s += `<path d="M${x} ${G.y + G.a}V${y}H${G.x}" fill="none" stroke="#e8590c" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${x}" cy="${y}" r="10" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  return s;
}

function tabela(nomeX: string, nomeY: string, xs: number[], f: (x: number) => string, atual: number) {
  let s = `<rect x="150" y="470" width="700" height="96" rx="14" fill="#fff"/><path d="M160 518h680" stroke="#adb5bd" stroke-width="2"/>` + tx(nomeX, 166, 501, 'p', '#14182b', 'start') + tx(nomeY, 166, 549, 'p', '#14182b', 'start');
  xs.forEach((x, i) => {
    const px = 340 + i * (480 / (xs.length - 1));
    if (x === atual) s += `<rect x="${px - 34}" y="476" width="68" height="84" rx="10" fill="#fff3bf"/>`;
    s += tx(x, px, 501, 'p') + tx(f(x), px, 549, 'p', '#1864ab');
  });
  return s;
}

const laranja = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="17" fill="#ff922b" stroke="#b35309" stroke-width="2"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#ffe8cc"/><path d="M${x} ${y - 17}q6-9 13-4-5 9-13 4" fill="#2f9e44"/>`;

export function cenaDireta(kg: number, preco: number, mostrar: ReadonlySet<string>, vistos?: ReadonlySet<number>, cai = 1) {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3fafc"/><path d="M-2000 420H3000V3000H-2000z" fill="#d9b88f"/>
    <rect x="150" y="40" width="270" height="56" fill="#fff"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${150 + i * 45} 40h45v60q-22 24-45 0z" fill="${i % 2 ? '#fff' : '#f03e3e'}" stroke="#a61e1e" stroke-width="2"/>`).join('')}
    <rect x="168" y="118" width="234" height="56" rx="12" fill="#2b8a3e" stroke="#14532d" stroke-width="4"/>${tx(`1 kg: ${reais(preco)}`, 285, 154, '', '#fff')}`;
  // Cada laranja desenhada vale meio quilo.
  for (let i = 0; i < kg * 2; i++) {
    const queda = cai < 1 && i >= kg * 2 - 2 ? (1 - Math.min(1, cai * 1.4 - (i % 2) * 0.2) ** 2) * 150 : 0;
    s += laranja(190 + (i % 5) * 46 + (Math.floor(i / 5) % 2) * 4, 352 - Math.floor(i / 5) * 34 - queda);
  }
  s += `<path d="M160 366h250l-22 46H182z" fill="#c98a3b" stroke="#8a5a22" stroke-width="5"/><rect x="200" y="412" width="170" height="44" rx="10" fill="#495057"/>${tx(`${kg} kg`, 285, 442, '', '#8ce99a')}`;
  const total = mostrar.has('total') ? reais(feira(kg, preco)) : 'R$ ?';
  s += `<rect x="168" y="188" width="234" height="44" rx="12" fill="#fff" stroke="#2b3fb8" stroke-width="3"/>${tx(`Total: ${total}`, 285, 218, '', '#2b3fb8')}`;
  if (vistos || mostrar.has('grafico')) s += grafico(10, 2, 80, 20, 'massa (kg)', 'preço (R$)', (x) => feira(x, preco), Array.from({ length: 11 }, (_, i) => i), kg, mostrar.has('grafico'), vistos, 'Ligue “Preço total” e mude a massa');
  if (mostrar.has('tabela')) s += tabela('massa (kg)', 'preço (R$)', [1, 2, 4, 5, 8, 10], (x) => numero(feira(x, preco)), kg);
  if (mostrar.has('razao')) s += `<rect x="190" y="568" width="620" height="34" rx="10" fill="#fff"/>` + tx(kg ? `preço ÷ massa = ${numero(feira(kg, preco))} ÷ ${kg} = ${numero(preco)} (sempre igual)` : 'Com 0 kg, o preço é zero.', 500, 592, 'p', '#5f3dc4');
  return s;
}

const pintor = (x: number, y: number, braco = 0) => `<g transform="translate(${x} ${y})"><circle cy="-34" r="11" fill="#c68642"/><path d="M-13-40q13-18 26 0z" fill="#ffd43b" stroke="#8a5a00" stroke-width="2"/><path d="M-13-22h26l3 30h-32z" fill="#1c7ed6"/><path d="M-8 8v22M8 8v22" stroke="#343a40" stroke-width="7"/><g transform="rotate(${braco} 12 -16)"><path d="M12-16l18-14" stroke="#c68642" stroke-width="6"/><rect x="22" y="-42" width="22" height="10" rx="4" fill="#12b886"/></g></g>`;

/** `t` em horas desde o começo da pintura. */
export function cenaInversa(n: number, t: number, mostrar: ReadonlySet<string>, vistos?: ReadonlySet<number>) {
  const fim = horas(n);
  const feito = Math.min(1, t / fim);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/><path d="M-2000 340H3000V3000H-2000z" fill="#8ccf7e"/>
    <rect x="160" y="90" width="270" height="250" fill="#dee2e6" stroke="#495057" stroke-width="5"/>`;
  // O muro é dividido em faixas, uma para cada pintor.
  const w = 270 / n;
  for (let i = 0; i < n; i++) s += `<rect x="${160 + i * w}" y="${340 - 250 * feito}" width="${w}" height="${250 * feito}" fill="#38d9a9"/><path d="M${160 + i * w} 90v250" stroke="#495057" stroke-width="1.5" stroke-dasharray="6 6"/>`;
  for (let i = 0; i < n; i++) s += pintor(182 + (i % 6) * 44, i < 6 ? 392 : 446, feito > 0 && feito < 1 ? 28 * Math.sin(t * 14 + i * 1.3) : 0);
  s += `<rect x="160" y="22" width="270" height="52" rx="12" fill="#14182b"/>${tx(feito >= 1 ? `Pronto em ${duracao(fim)}` : `Passou ${duracao(Math.floor(t * 4) / 4)}`, 295, 56, '', '#8ce99a')}`;
  if (vistos || mostrar.has('grafico')) s += grafico(12, 2, 24, 4, 'pintores', 'horas', horas, [1, 2, 3, 4, 6, 8, 12], n, mostrar.has('grafico'), vistos, 'Pinte o muro para marcar um ponto');
  if (mostrar.has('tabela')) s += tabela('pintores', 'horas', [1, 2, 3, 4, 6, 8, 12], (x) => numero(horas(x)), n);
  if (mostrar.has('produto')) s += `<rect x="190" y="568" width="620" height="34" rx="10" fill="#fff"/>` + tx(`pintores × horas = ${n} × ${numero(fim)} = 24 (sempre igual)`, 500, 592, 'p', '#5f3dc4');
  return s;
}

/** `onde` é o quilômetro em que o táxi está agora, durante a viagem. */
export function cenaTaxi(km: number, mostrar: ReadonlySet<string>, vistos?: ReadonlySet<number>, onde = km) {
  const carro = 170 + onde * 14;
  const rola = (onde * 90) % 360;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff0f6"/><path d="M-2000 320H3000V3000H-2000z" fill="#ced4da"/><path d="M-2000 392H3000" stroke="#fff" stroke-width="8" stroke-dasharray="36 26"/>
    ${[150, 235, 320].map((x, i) => `<rect x="${x}" y="${200 - i * 26}" width="66" height="${120 + i * 26}" fill="${['#b197fc', '#74c0fc', '#ffa8a8'][i]}"/>${[0, 1, 2].map((j) => `<path d="M${x + 10} ${214 - i * 26 + j * 30}h16M${x + 40} ${214 - i * 26 + j * 30}h16" stroke="#fff" stroke-width="12"/>`).join('')}`).join('')}
    <g transform="translate(${carro} 356)"><path d="M-44 6q-4-22 16-22l12-18h36l18 18q22 2 20 22z" fill="#fcc419" stroke="#8a5a00" stroke-width="4"/><path d="M-10-28h24l12 13h-44z" fill="#d0ebff"/><rect x="-8" y="-46" width="24" height="12" rx="3" fill="#14182b"/>${[-24, 30].map((x) => `<g transform="translate(${x} 10) rotate(${rola})"><circle r="11" fill="#343a40"/><path d="M-7 0H7M0-7V7" stroke="#adb5bd" stroke-width="3"/></g>`).join('')}</g>
    <rect x="160" y="50" width="270" height="96" rx="14" fill="#14182b"/>${tx(`${Math.floor(onde + 1e-6)} km rodados`, 295, 86, '', '#fff')}${tx(mostrar.has('total') ? reais(taxi(Math.floor(onde + 1e-6))) : 'R$ ?', 295, 126, '', '#8ce99a')}
    <rect x="146" y="420" width="298" height="40" rx="10" fill="#fff"/>${tx(`${reais(BANDEIRADA)} + ${reais(POR_KM)} por km`, 295, 447, 'p')}`;
  if (vistos || mostrar.has('grafico')) s += grafico(16, 4, 60, 10, 'distância (km)', 'preço (R$)', taxi, [0, 2, 4, 6, 8, 10, 12, 14, 16], km, mostrar.has('grafico'), vistos, 'Ligue “Preço total” e rode');
  if (mostrar.has('tabela')) s += tabela('distância (km)', 'preço (R$)', [1, 2, 4, 8, 16], (x) => numero(taxi(x)), km);
  if (mostrar.has('razao')) s += `<rect x="190" y="568" width="620" height="34" rx="10" fill="#fff"/>` + tx(km ? `preço ÷ km = ${numero(taxi(km))} ÷ ${km} ≈ ${numero(taxi(km) / km)} (muda!)` : 'Com 0 km já se paga a bandeirada.', 500, 592, 'p', '#a61e1e');
  return s;
}
