/** Cenas: estrada, duas cidades vistas de cima, tanque com torneiras e mapa em escala. */
import { paisagem } from '../mat6/svg';
import { cartao, fundo, num, tx } from '../mat9/comum';
import { CM, densidade, distanciaNoMapa, distanciaPercorrida, espalhar, kmReais, nivel, tempoParaEncher, UMA_TORNEIRA } from './calculos';

const KM = 360;
const xKm = (km: number) => 190 + (km / KM) * 620;

const carro = (cor: string) => `<path d="M-46 0v-14l14-3 12-16h30l16 17 18 4v12z" fill="${cor}" stroke="#14182b" stroke-width="3"/><path d="M-14-30h14v12h-22zM6-30h9l11 12H6z" fill="#d0ebff"/><circle cx="-24" cy="2" r="10" fill="#343a40" stroke="#fff" stroke-width="3"/><circle cx="24" cy="2" r="10" fill="#343a40" stroke="#fff" stroke-width="3"/>`;

export function cenaVelocidade(va: number, vb: number, t: number, mostrar: ReadonlySet<string>) {
  let s = paisagem(150);
  const pistas: Array<[number, number, string, string]> = [[175, va, '#e03131', 'A'], [250, vb, '#1971c2', 'B']];
  for (const [y, v, cor, nome] of pistas) {
    const km = distanciaPercorrida(v, t);
    s += `<rect x="-2000" y="${y}" width="5000" height="66" fill="#495057"/><path d="M160 ${y + 33}H840" stroke="#fff" stroke-width="3" stroke-dasharray="22 16"/>`;
    s += `<g transform="translate(${xKm(Math.min(km, KM))} ${y + 40})">${carro(cor)}${tx(nome, -4, -2, 'p', '#fff')}</g>`;
    // Velocidade e distância dividem o mesmo cartão, no fim da pista.
    const dados = [...(mostrar.has('velocidades') ? [`${v} km/h`] : []), ...(mostrar.has('distancias') ? [`${num(km, 0)} km`] : [])];
    const larg = dados.length === 2 ? 216 : 130;
    if (dados.length) s += cartao(846 - larg, y + 4, larg, 34, cor) + tx(dados.join(' · '), 846 - larg / 2, y + 28, 'p', cor);
  }
  for (let km = 0; km <= KM; km += 60) s += `<path d="M${xKm(km)} 316v14" stroke="#14182b" stroke-width="3"/>` + tx(km, xKm(km), 350, 'p halo');
  s += cartao(170, 362, 660, 224, '#495057');
  const gx = (h: number) => 260 + (h / 3) * 520;
  const gy = (km: number) => 548 - (km / KM) * 150;
  s += `<path d="M260 392V548H790" fill="none" stroke="#14182b" stroke-width="3"/>` + tx('km', 232, 402, 'p') + tx('horas', 762, 538, 'p');
  for (let h = 0; h <= 3; h++) s += tx(h, gx(h), 576, 'p') + (h ? `<path d="M${gx(h)} 398V548" stroke="#dee2e6" stroke-width="2"/>` : '');
  if (mostrar.has('grafico')) {
    s += `<path d="M260 548L${gx(t)} ${gy(va * t)}" stroke="#e03131" stroke-width="5"/><path d="M260 548L${gx(t)} ${gy(vb * t)}" stroke="#1971c2" stroke-width="5" stroke-dasharray="12 5"/>`;
    s += tx('A: linha cheia', 390, 395, 'p', '#c92a2a') + tx('B: tracejada', 590, 395, 'p', '#1864ab');
  } else s += tx('gráfico distância × tempo', 520, 472, 'p', '#495057');
  return s;
}

const casinha = (x: number, y: number) => `<path d="M${x - 6} ${y + 6}v-8l6-6 6 6v8z" fill="#c92a2a" stroke="#fff" stroke-width="1"/>`;

export interface Cidade { habitantes: number; km2: number }
export function cenaDensidade(a: Cidade, b: Cidade, mostrar: ReadonlySet<string>) {
  let s = fundo('#d8f5a2');
  const desenhar = (c: Cidade, centro: number, nome: string, cor: string) => {
    // O lado é proporcional à raiz da área: a área desenhada é proporcional à área real.
    const lado = Math.sqrt(c.km2) * 48;
    const x = centro - lado / 2;
    const y = 270 - lado / 2;
    let t2 = `<rect x="${x}" y="${y}" width="${lado}" height="${lado}" fill="#fff9db" stroke="${cor}" stroke-width="5"/>`;
    if (mostrar.has('grade')) {
      const passo = 48;
      for (let k = passo; k < lado; k += passo) t2 += `<path d="M${x + k} ${y}v${lado}M${x} ${y + k}h${lado}" stroke="#868e96" stroke-width="1.5"/>`;
    }
    t2 += espalhar(c.habitantes / 100).map(([px, py]) => casinha(x + 10 + px * (lado - 20), y + 10 + py * (lado - 20))).join('');
    t2 += tx(nome, centro, 80, 'g', cor) + tx(`${c.habitantes.toLocaleString('pt-BR')} habitantes`, centro, 456, 'p') + tx(`${c.km2} km²`, centro, 486, 'p');
    if (mostrar.has('densidade')) t2 += cartao(centro - 130, 502, 260, 50, cor) + tx(`${num(densidade(c.habitantes, c.km2), 1)} hab/km²`, centro, 535, '', cor);
    return t2;
  };
  s += desenhar(a, 330, 'Vila A', '#862e9c') + desenhar(b, 670, 'Vila B', '#1864ab');
  s += tx('cada casinha: 100 habitantes', 500, 584, 'p', '#495057');
  return s;
}

export function cenaTorneiras(n: number, t: number, historico: number[], mostrar: ReadonlySet<string>) {
  const cheio = nivel(n, t);
  let s = fundo('#e3fafc') + `<path d="M-2000 500H3000V3000H-2000z" fill="#ced4da"/>`;
  s += `<rect x="170" y="70" width="300" height="24" fill="#868e96"/>`;
  for (let i = 0; i < n; i++) {
    const x = 195 + i * 50;
    s += `<path d="M${x} 94v26h-10v14h30v-14h-10v-26" fill="#adb5bd" stroke="#495057" stroke-width="3"/>`;
    if (cheio < 1 && t > 0) s += `<rect x="${x + 1}" y="134" width="8" height="${356 - cheio * 320}" fill="#4dabf7"/>`;
  }
  s += `<rect x="175" y="${490 - cheio * 320}" width="290" height="${cheio * 320}" fill="#4dabf7"/><path d="M175 150v340h290V150" fill="none" stroke="#1864ab" stroke-width="8"/>`;
  for (let k = 1; k < 4; k++) s += `<path d="M175 ${490 - k * 80}h24" stroke="#1864ab" stroke-width="4"/>`;
  s += tx(`${n} ${n === 1 ? 'torneira' : 'torneiras'}`, 320, 532) + tx(`tempo: ${num(t, 1)} h${cheio >= 1 ? ' · cheio' : ''}`, 320, 564);
  // Gráfico torneiras × tempo: os pontos só aparecem depois de cada enchimento observado.
  const gx = (q: number) => 545 + q * 46;
  const gy = (h: number) => 440 - (h / UMA_TORNEIRA) * 330;
  s += cartao(495, 60, 355, 440, '#1864ab') + `<path d="M545 100V440H830" fill="none" stroke="#14182b" stroke-width="3"/>`;
  for (let q = 1; q <= 6; q++) s += tx(q, gx(q), 466, 'p');
  for (let h = 3; h <= 12; h += 3) s += tx(h, 537, gy(h) + 6, 'p', '#495057', 'end') + `<path d="M545 ${gy(h)}H830" stroke="#dee2e6" stroke-width="2"/>`;
  s += tx('horas', 570, 90, 'p') + tx('torneiras', 770, 492, 'p');
  if (mostrar.has('curva')) s += `<polyline points="${Array.from({ length: 51 }, (_, i) => `${gx(1 + i / 10)},${gy(tempoParaEncher(1 + i / 10))}`).join(' ')}" fill="none" stroke="#e8590c" stroke-width="4"/>`;
  for (const q of historico) s += `<circle cx="${gx(q)}" cy="${gy(tempoParaEncher(q))}" r="9" fill="#e8590c" stroke="#fff" stroke-width="3"/>`;
  if (mostrar.has('produto') && historico.length) s += tx(historico.slice(-3).map((q) => `${q} × ${num(tempoParaEncher(q), 1)} h`).join('  ·  '), 672, 544, 'p', '#a84300') + tx(`todos dão ${UMA_TORNEIRA}`, 672, 574, 'p', '#a84300');
  return s;
}

export function cenaMapa(a: { x: number; y: number }, b: { x: number; y: number }, n: number, mostrar: ReadonlySet<string>) {
  let s = fundo('#a5d8ff') + `<path d="M180 90Q330 20 520 80T830 110Q880 260 800 380T760 540Q580 590 420 520T170 470Q120 300 180 90z" fill="#d8f5a2" stroke="#5c940d" stroke-width="5"/>`;
  s += `<path d="M230 120Q330 250 470 260T640 420T780 480" fill="none" stroke="#4dabf7" stroke-width="10" stroke-linecap="round"/>`;
  s += [[300, 390], [345, 420], [610, 170], [660, 200], [520, 380]].map(([x, y]) => `<path d="M${x - 26} ${y}l26-40 26 40z" fill="#8ce99a" stroke="#2b8a3e" stroke-width="2"/>`).join('');
  s += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#14182b" stroke-width="3" stroke-dasharray="10 7"/>`;
  s += tx('Porto Azul', a.x, a.y - 30, '', '#14182b') + tx('Serra Alta', b.x, Math.abs(a.x - b.x) < 170 && Math.abs(a.y - b.y) < 45 ? b.y + 44 : b.y - 30, '', '#14182b');
  s += cartao(170, 522, 250, 68, '#495057') + `<path d="M255 556h${CM}M255 548v16M${255 + CM} 548v16" stroke="#14182b" stroke-width="4"/>` + tx('1 cm', 275, 544, 'p') + tx(`Escala 1 : ${n.toLocaleString('pt-BR')}`, 295, 583, 'p');
  const cm = distanciaNoMapa(a, b);
  if (mostrar.has('mapa')) s += cartao(440, 522, 180, 68, '#495057') + tx('no mapa', 530, 548, 'p') + tx(`${num(cm, 1)} cm`, 530, 578);
  if (mostrar.has('real')) s += cartao(640, 522, 200, 68, '#c92a2a') + tx('no terreno', 740, 548, 'p') + tx(`${num(kmReais(cm, n), 1)} km`, 740, 578, '', '#a61e1e');
  return s;
}
