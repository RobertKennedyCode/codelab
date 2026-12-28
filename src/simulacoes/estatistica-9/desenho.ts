/** Cenas: gráficos de jornal, urna com árvore de possibilidades e a pesquisa na escola. */
import { cartao, fundo, num, tx } from '../mat9/comum';
import { amplitude, chance, media, mediana, moda, POPULACAO, simplificar, TRANSPORTE, type Cor, type Urna } from './calculos';

const jornal = (manchete: string) => `${fundo('#e9ecef')}<rect x="150" y="16" width="700" height="570" fill="#fffdf5" stroke="#495057" stroke-width="3"/>
  <path d="M170 78H830M170 84H830" stroke="#14182b" stroke-width="2"/>${tx(manchete, 500, 62, '', '#14182b')}`;

export type Truque = 'eixo' | 'figura' | 'tempo';

export function cenaEnganoso(truque: Truque, inicio: number, mostrar: ReadonlySet<string>) {
  const corrigido = mostrar.has('corrigido');
  const base = 500;
  if (truque === 'eixo') {
    const de = corrigido ? 0 : inicio;
    let s = jornal('MARCA A DISPARA NA PREFERÊNCIA!');
    const h = (v: number) => ((v - de) / (54 - de)) * 370;
    for (let i = 0; i <= 4; i++) {
      const v = de + ((54 - de) * i) / 4;
      s += `<path d="M260 ${base - h(v)}H800" stroke="#dee2e6" stroke-width="2"/>` + tx(`${num(v, 1)}%`, 250, base - h(v) + 6, 'p', '#495057', 'end');
    }
    for (const [x, v, nome, cor] of [[340, 52, 'Marca A', '#e03131'], [580, 48, 'Marca B', '#1971c2']] as const) {
      s += `<rect x="${x}" y="${base - h(v)}" width="140" height="${h(v)}" fill="${cor}"/>` + tx(nome, x + 70, base + 34);
      if (mostrar.has('valores')) s += tx(`${v}%`, x + 70, base - h(v) - 12);
    }
    s += `<path d="M260 110V${base}H800" fill="none" stroke="#14182b" stroke-width="3"/>`;
    return s + tx(de ? `o eixo começa em ${de}%, não em zero` : 'eixo a partir de zero', 500, 565, 'p', de ? '#a61e1e' : '#146c2e');
  }
  if (truque === 'figura') {
    let s = jornal('PRODUÇÃO DE MAÇÃS DOBRA');
    // No gráfico enganoso, largura e altura dobram: a figura fica com 4 vezes a área.
    const maca = (x: number, k: number) => `<g transform="translate(${x} ${base}) scale(${k})"><path d="M0-90C30-110 66-90 62-48C58-10 30 6 0-4C-30 6-58-10-62-48C-66-90-30-110 0-90z" fill="#e03131" stroke="#7a0b0b" stroke-width="2"/><path d="M0-90q-4-18 6-28" stroke="#6b4327" stroke-width="6" fill="none"/><path d="M6-106q22-18 34-4q-18 16-34 4z" fill="#40c057"/></g>`;
    if (corrigido) s += maca(300, 1) + maca(560, 1) + maca(700, 1);
    else s += maca(330, 1) + maca(640, 2);
    s += `<path d="M180 ${base}H820" stroke="#14182b" stroke-width="3"/>`;
    s += tx('2024', corrigido ? 300 : 330, base + 34) + tx('2025', corrigido ? 630 : 640, base + 34);
    if (mostrar.has('valores')) s += tx('100 t', corrigido ? 300 : 330, 150) + tx('200 t', corrigido ? 630 : 640, 150);
    return s + tx(corrigido ? 'uma figura para cada 100 t' : 'a figura de 2025 tem o dobro da altura e da largura', 500, 565, 'p', corrigido ? '#146c2e' : '#a61e1e');
  }
  let s = jornal('MATRÍCULAS EM ALTA ACELERADA');
  const anos = [2000, 2010, 2020, 2023, 2024, 2025];
  const valores = [100, 200, 300, 330, 340, 350];
  const X = (i: number) => (corrigido ? 260 + ((anos[i] - 2000) / 25) * 520 : 260 + i * 104);
  const Y = (v: number) => base - (v / 400) * 370;
  for (let v = 0; v <= 400; v += 100) s += `<path d="M250 ${Y(v)}H800" stroke="#dee2e6" stroke-width="2"/>` + tx(v, 240, Y(v) + 6, 'p', '#495057', 'end');
  s += `<polyline points="${valores.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="#5f3dc4" stroke-width="5"/>`;
  anos.forEach((a, i) => {
    s += `<circle cx="${X(i)}" cy="${Y(valores[i])}" r="7" fill="#5f3dc4"/>`;
    // Na escala correta os últimos anos ficam juntos: os rótulos se alternam.
    s += tx(a, X(i), base + 30 + (corrigido && i === 4 ? 26 : 0), 'p');
    if (mostrar.has('valores') && (!corrigido || i < 3 || i === 5)) s += tx(valores[i], X(i) - 6, Y(valores[i]) - 14, 'p');
  });
  s += `<path d="M250 110V${base}H810" fill="none" stroke="#14182b" stroke-width="3"/>`;
  return s + tx(corrigido ? 'anos na escala certa' : 'repare nos intervalos entre os anos', 500, 575, 'p', corrigido ? '#146c2e' : '#495057');
}

const bola = (x: number, y: number, c: Cor, r = 24) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c === 'v' ? '#e03131' : '#1971c2'}" stroke="#14182b" stroke-width="2"/>${tx(c === 'v' ? 'V' : 'A', x, y + 7, 'p', '#fff')}`;

export interface Registro { vezes: number; contagem: Record<string, number> }
export function cenaUrna(urna: Urna, repor: boolean, ultimo: [Cor, Cor] | null, registro: Registro, mostrar: ReadonlySet<string>) {
  let s = fundo('#fff0f6') + `<path d="M180 140q-24 240 40 260h130q64-20 40-260" fill="#d0ebff" fill-opacity=".7" stroke="#495057" stroke-width="6"/><ellipse cx="285" cy="140" rx="105" ry="18" fill="none" stroke="#495057" stroke-width="6"/>`;
  const bolas: Cor[] = [...Array<Cor>(urna.vermelhas).fill('v'), ...Array<Cor>(urna.azuis).fill('a')];
  bolas.forEach((c, i) => (s += bola(235 + (i % 3) * 50 + (Math.floor(i / 3) % 2) * 8, 372 - Math.floor(i / 3) * 50, c)));
  s += tx(`${urna.vermelhas} vermelhas · ${urna.azuis} azuis`, 285, 432, 'p') + tx(repor ? 'com reposição' : 'sem reposição', 285, 462, '', '#862e9c');
  if (ultimo) s += tx('saiu:', 210, 82, 'p') + bola(275, 76, ultimo[0]) + bola(335, 76, ultimo[1]);
  // Árvore: primeiro sorteio, depois o segundo.
  const folhas: Array<[Cor, Cor, number]> = [['v', 'v', 120], ['v', 'a', 210], ['a', 'v', 320], ['a', 'a', 410]];
  const [ox, oy] = [440, 265];
  for (const [c, y] of [['v', 165], ['a', 365]] as const) {
    s += `<path d="M${ox} ${oy}L560 ${y}" stroke="#495057" stroke-width="3"/>`;
    if (mostrar.has('arvore')) s += tx(simplificar(chance(urna, [c], repor)), 490, (oy + y) / 2 + (c === 'v' ? -10 : 22), 'p halo');
  }
  for (const [a, b, y] of folhas) {
    const yMeio = a === 'v' ? 165 : 365;
    s += `<path d="M560 ${yMeio}L680 ${y}" stroke="#495057" stroke-width="3"/>`;
    const [n1] = chance(urna, [a], repor);
    const [n, d] = chance(urna, [a, b], repor);
    if (mostrar.has('arvore') && n1) {
      const resto = repor ? urna : { vermelhas: urna.vermelhas - (a === 'v' ? 1 : 0), azuis: urna.azuis - (a === 'a' ? 1 : 0) };
      s += tx(simplificar(chance(resto, [b], repor)), 622, (yMeio + y) / 2 + (b === 'v' ? -8 : 20), 'p halo');
    }
    s += bola(696, y, b, 17);
    if (mostrar.has('chance')) s += tx(simplificar([n, d]), 748, y + 7, 'p');
    if (registro.vezes) s += tx(`${num(((registro.contagem[a + b] ?? 0) / registro.vezes) * 100, 0)}%`, 815, y + 7, 'p', '#862e9c');
  }
  s += bola(560, 165, 'v', 20) + bola(560, 365, 'a', 20) + `<circle cx="${ox}" cy="${oy}" r="9" fill="#495057"/>`;
  s += tx('1ª', 560, 462, 'p') + tx('2ª', 696, 462, 'p');
  if (mostrar.has('chance')) s += tx('chance', 748, 72, 'p');
  if (registro.vezes) s += tx('saiu', 815, 72, 'p', '#862e9c') + tx(`${registro.vezes} pares sorteados`, 500, 540, '', '#862e9c');
  return s;
}

export type Grafico = 'colunas' | 'setores' | 'linha';
export function cenaSono(dados: number[], mostrar: ReadonlySet<string>) {
  let s = fundo('#ebfbee') + cartao(160, 24, 680, 552, '#2b8a3e') + tx('Quantas horas você dormiu esta noite?', 500, 64, '', '#14182b');
  const X = (h: number) => 250 + (h - 4) * 84;
  const pontos = (lista: number[], base: number, alto: number, cor: string) => {
    const conta = new Map<number, number>();
    const max = Math.max(1, ...[4, 5, 6, 7, 8, 9, 10].map((h) => lista.filter((v) => v === h).length));
    const passo = Math.min(20, alto / max);
    let t = `<path d="M205 ${base}H800" stroke="#14182b" stroke-width="3"/>`;
    for (let h = 4; h <= 10; h++) t += tx(`${h} h`, X(h), base + 28, 'p');
    for (const v of lista) {
      const n = conta.get(v) ?? 0;
      conta.set(v, n + 1);
      t += `<circle cx="${X(v)}" cy="${base - 10 - n * passo}" r="${Math.min(9, Math.max(2.5, passo / 2))}" fill="${cor}"/>`;
    }
    return t;
  };
  if (mostrar.has('populacao')) s += tx('escola inteira (200)', 205, 100, 'p', '#495057', 'start') + pontos(POPULACAO, 236, 120, '#adb5bd');
  s += tx(dados.length ? `amostra sorteada (${dados.length})` : 'sorteie uma amostra', 205, mostrar.has('populacao') ? 294 : 110, 'p', '#2b8a3e', 'start');
  s += pontos(dados, 452, mostrar.has('populacao') ? 130 : 310, '#2b8a3e');
  if (dados.length) {
    if (mostrar.has('media')) s += `<path d="M${X(media(dados))} 456l-11 20h22z" fill="#e8590c"/>`;
    const linhas = [
      mostrar.has('media') ? `média ${num(media(dados))} h` : '',
      mostrar.has('mediana') ? `mediana ${num(mediana(dados))} h` : '',
      mostrar.has('moda') ? `moda ${moda(dados).map((v) => `${v} h`).join(' e ') || 'não há'}` : '',
      mostrar.has('amplitude') ? `amplitude ${amplitude(dados)} h` : '',
    ].filter(Boolean);
    linhas.forEach((l, i) => (s += tx(l, i % 2 ? 650 : 350, 520 + Math.floor(i / 2) * 34, '', '#a84300')));
  }
  if (mostrar.has('populacao')) s += tx(`média da escola: ${num(media(POPULACAO))} h`, 800, 100, 'p', '#495057', 'end');
  return s;
}

const CORES = ['#2f9e44', '#1971c2', '#e8590c', '#7048e8'];
export function cenaTransporte(tipo: Grafico, mostrar: ReadonlySet<string>) {
  let s = fundo('#ebfbee') + cartao(160, 24, 680, 552, '#2b8a3e') + tx('Como você vem para a escola? (200 respostas)', 500, 64, '', '#14182b');
  const texto = (n: number) => (mostrar.has('percentual') ? `${num(n / 2)}%` : String(n));
  if (tipo === 'setores') {
    let de = -Math.PI / 2;
    TRANSPORTE.forEach(([nome, n], i) => {
      const ate = de + (n / 200) * 2 * Math.PI;
      const p = (a: number, r: number) => `${400 + r * Math.cos(a)} ${320 + r * Math.sin(a)}`;
      s += `<path d="M400 320L${p(de, 190)}A190 190 0 ${ate - de > Math.PI ? 1 : 0} 1 ${p(ate, 190)}z" fill="${CORES[i]}" stroke="#fff" stroke-width="4"/>`;
      if (mostrar.has('valores')) s += tx(texto(n), 400 + 130 * Math.cos((de + ate) / 2), 327 + 130 * Math.sin((de + ate) / 2), '', '#fff');
      s += `<rect x="640" y="${230 + i * 50}" width="26" height="26" fill="${CORES[i]}"/>` + tx(nome, 678, 250 + i * 50, 'p', '#14182b', 'start');
      de = ate;
    });
    return s;
  }
  const X = (i: number) => 300 + i * 140;
  const Y = (n: number) => 480 - n * 4.2;
  for (let v = 0; v <= 80; v += 20) s += `<path d="M240 ${Y(v)}H800" stroke="#dee2e6" stroke-width="2"/>` + tx(mostrar.has('percentual') ? `${v / 2}%` : v, 230, Y(v) + 6, 'p', '#495057', 'end');
  if (tipo === 'linha') s += `<polyline points="${TRANSPORTE.map(([, n], i) => `${X(i)},${Y(n)}`).join(' ')}" fill="none" stroke="#495057" stroke-width="5"/>`;
  TRANSPORTE.forEach(([nome, n], i) => {
    s += tipo === 'colunas' ? `<rect x="${X(i) - 46}" y="${Y(n)}" width="92" height="${480 - Y(n)}" fill="${CORES[i]}"/>` : `<circle cx="${X(i)}" cy="${Y(n)}" r="9" fill="${CORES[i]}"/>`;
    s += tx(nome, X(i), 514, 'p');
    if (mostrar.has('valores')) s += tx(texto(n), X(i), Y(n) - 16, 'p halo');
  });
  s += `<path d="M240 100V480H800" fill="none" stroke="#14182b" stroke-width="3"/>`;
  return s;
}
