/** Ciclo trigonométrico (Ensino Médio): ponto no ciclo, gráficos, transformações e roda-gigante. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { num, previsao } from '../mat8/ui';
import { altura, cosseno, emPi, exato, exatoCos, periodo, quadrante, seno, tangente, valor, type Onda, type Roda } from './calculos';
import './estilo.css';

type Cena = 'ciclo' | 'funcao' | 'roda';
type Tela = Cena | 'desafio';
const inicial = () => ({ g: 30, onda: { a: 1, b: 1, d: 0 } as Onda, roda: { raio: 20, centro: 24, volta: 60 } as Roda });
let e = inicial();
let aba: Tela = 'ciclo';
let bancada: Cena = 'ciclo';
const relCiclo = { duracao: 1e6, porSegundo: 1, passo: 1 };
const relRoda = { duracao: 120, porSegundo: 8, passo: 5 };
const verCiclo: Array<[string, string]> = [['seno', 'Seno'], ['cosseno', 'Cosseno'], ['tangente', 'Tangente'], ['valores', 'Valores']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'ciclo-trigonometrico.html',
  titulo: 'Ciclo trigonométrico',
  descricao: 'Ciclo de raio 1 com um ponto móvel ao lado dos gráficos de seno e cosseno',
  roteiro: {
    objetivo: 'Relacionar o ponto no ciclo às funções seno e cosseno, interpretar amplitude, período e deslocamento e modelar um fenômeno periódico.',
    perguntas: ['Em quais quadrantes o seno é positivo? E o cosseno?', 'Por que o seno nunca passa de 1?', 'O que muda no gráfico quando o coeficiente de x dobra?', 'Que outros fenômenos podem ser descritos por uma função seno?'],
    atividade: 'Os grupos montam uma tabela de seno e cosseno de 30° em 30° lendo o ciclo e desenham os dois gráficos. Depois escrevem a função da altura de uma cabine com outros valores de raio e período e conferem na aba Roda-gigante. Na roda, a rotação é considerada uniforme, e a cabine parte do ponto mais baixo.',
  },
  abas: [
    { id: 'ciclo', rotulo: 'Ciclo', relogio: relCiclo, mostrar: verCiclo },
    { id: 'funcao', rotulo: 'Função', mostrar: [['periodo', 'Período'], ['imagem', 'Imagem']] },
    { id: 'roda', rotulo: 'Roda-gigante', relogio: relRoda, mostrar: [['altura', 'Altura agora'], ['formula', 'Função da altura']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [...verCiclo, ['imagem', 'Imagem']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; antes = 0; if (nova === 'desafio') trilha.abrir(); if (nova === 'roda' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'ciclo';
    antes = 0;
    palco.marcar('seno');
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
let antes = 0;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const ponto = svg('g', {}, svg('circle', { r: 14, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 32 }));
palco.mundo.append(fundo, ponto);
const C = { x: 315, y: 290, r: 150 };
const G = { x: 520, l: 330 };
const girar = (g: number) => mudar({ g: ((Math.round(g / 5) * 5) % 360 + 360) % 360 });
const rotular = arrastavel(palco.cena, ponto, {
  rotulo: 'Ponto no ciclo',
  aoPegar: () => palco.relogio.pausar(),
  aoArrastar: (p) => girar((Math.atan2(C.y - p.y, p.x - C.x) * 180) / Math.PI),
  aoMover: (dx, dy) => girar(e.g + (dx - dy) * 5),
});

/* ---------- Cenas ---------- */
const papel = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#1f3a34"/><rect x="118" y="16" width="764" height="568" rx="12" fill="#fdfdfb" stroke="#7a4a21" stroke-width="10"/><path d="${Array.from({ length: 24 }, (_, i) => `M${140 + i * 32} 22V578`).join('')}${Array.from({ length: 17 }, (_, i) => `M124 ${40 + i * 32}H876`).join('')}" stroke="#e8eef8" stroke-width="1.5"/>`;
const [CS, CC, CT] = ['#c92a2a', '#1864ab', '#5f3dc4'];
function cenaCiclo(ver: ReadonlySet<string>) {
  const { g } = e;
  const [s, c, t] = [seno(g), cosseno(g), tangente(g)];
  const [x, y] = [C.x + C.r * c, C.y - C.r * s];
  const gx = (v: number) => G.x + (v / 360) * G.l;
  const curva = (f: (v: number) => number, ate: number) => Array.from({ length: Math.floor(ate / 3) + 1 }, (_, i) => `${gx(i * 3).toFixed(1)},${(C.y - C.r * f(i * 3)).toFixed(1)}`).join(' ');
  const arco = `M${C.x + 42} ${C.y}A42 42 0 ${g > 180 ? 1 : 0} 0 ${C.x + 42 * c} ${C.y - 42 * s}`;
  let d = `${papel}<circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="#f1f5ff" stroke="#14182b" stroke-width="4"/><path d="M${C.x - 178} ${C.y}H${C.x + 178}M${C.x} ${C.y - 178}V${C.y + 178}" stroke="#495057" stroke-width="2.5"/>${letra('1', C.x + C.r + 12, C.y + 24, 20)}${letra('1', C.x - 14, C.y - C.r - 6, 20)}<path d="${arco}" fill="none" stroke="#2b8a3e" stroke-width="5"/><path d="M${C.x} ${C.y}L${x} ${y}" stroke="#14182b" stroke-width="4"/>`;
  d += `<path d="M${G.x} ${C.y - 172}V${C.y + 172}M${G.x} ${C.y}H${G.x + G.l}" stroke="#495057" stroke-width="2.5"/>${[90, 180, 270, 360].map((v) => `<path d="M${gx(v)} ${C.y - 6}v12" stroke="#495057" stroke-width="2.5"/>${letra(`${v}°`, gx(v) - (v === 360 ? 6 : 0), C.y + 30, 18, '#495057')}`).join('')}`;
  if (ver.has('seno')) d += `<path d="M${x} ${C.y}V${y}" stroke="${CS}" stroke-width="7"/><polyline points="${curva(seno, 360)}" fill="none" stroke="${CS}" stroke-width="2" opacity=".35"/><polyline points="${curva(seno, g)}" fill="none" stroke="${CS}" stroke-width="6"/><path d="M${x} ${y}H${gx(g)}" stroke="${CS}" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${gx(g)}" cy="${y}" r="9" fill="${CS}"/>`;
  if (ver.has('cosseno')) d += `<path d="M${C.x} ${C.y}H${x}" stroke="${CC}" stroke-width="7"/><polyline points="${curva(cosseno, 360)}" fill="none" stroke="${CC}" stroke-width="2" opacity=".35"/><polyline points="${curva(cosseno, g)}" fill="none" stroke="${CC}" stroke-width="6"/><circle cx="${gx(g)}" cy="${C.y - C.r * c}" r="9" fill="${CC}"/>`;
  if (ver.has('tangente')) d += `<path d="M${C.x + C.r} ${C.y - 178}V${C.y + 178}" stroke="${CT}" stroke-width="2" stroke-dasharray="5 6"/>` + (t !== null && Math.abs(t) < 1.8 ? `<path d="M${C.x + C.r} ${C.y}V${C.y - C.r * t}" stroke="${CT}" stroke-width="7"/><path d="M${C.x} ${C.y}L${C.x + C.r} ${C.y - C.r * t}" stroke="${CT}" stroke-width="2" stroke-dasharray="6 6"/>` : '');
  d += letra(`${g}° = ${emPi(g)} rad · ${quadrante(g)}`, 500, 66, 26);
  if (ver.has('valores')) {
    const menos = (v: number) => num(v, 2).replace('-', '−');
    // Raiz é irracional: o decimal é só uma aproximação.
    const n = (v: number, x2: string | null) => (x2?.includes('√') ? `${x2} ≈ ${menos(v)}` : x2?.includes('/') ? `${x2} = ${menos(v)}` : x2 ?? `≈ ${menos(v)}`);
    d += placa(140, 502, 720, 62) + letra(`sen: ${n(s, exato(g))}`, 262, 541, 22, CS) + letra(`cos: ${n(c, exatoCos(g))}`, 500, 541, 22, CC) + letra(t === null ? 'tg não existe' : `tg ${Math.abs(t - Math.round(t)) < 1e-9 ? '=' : '≈'} ${menos(t)}`, 738, 541, 22, CT);
  }
  return d;
}
function cenaFuncao(ver: ReadonlySet<string>) {
  const [x0, l, y0, k] = [160, 680, 290, 56];
  const px = (v: number) => x0 + (v / (4 * Math.PI)) * l;
  const pts = (o: Onda) => Array.from({ length: 281 }, (_, i) => { const v = (i / 280) * 4 * Math.PI; return `${px(v).toFixed(1)},${(y0 - valor(o, v) * k).toFixed(1)}`; }).join(' ');
  const { a, b, d } = e.onda;
  const T = periodo(e.onda);
  let s = `${papel}<path d="M${x0} 70V512M${x0} ${y0}H${x0 + l + 14}" stroke="#495057" stroke-width="3"/>${[-3, -2, -1, 1, 2, 3].map((v) => letra(String(v).replace('-', '−'), x0 - 16, y0 - v * k + 7, 19, '#495057')).join('')}${[1, 2, 3, 4].map((v) => `<path d="M${px(v * Math.PI)} ${y0 - 6}v12" stroke="#495057" stroke-width="3"/>${letra(v === 1 ? 'π' : `${v}π`, px(v * Math.PI), y0 + 28, 20, '#495057')}`).join('')}<polyline points="${pts({ a: 1, b: 1, d: 0 })}" fill="none" stroke="#adb5bd" stroke-width="4" stroke-dasharray="9 7"/><polyline points="${pts(e.onda)}" fill="none" stroke="${CS}" stroke-width="6"/>`;
  if (ver.has('imagem')) s += [d + a, d - a].map((v) => `<path d="M${x0} ${y0 - v * k}H${x0 + l}" stroke="#2b8a3e" stroke-width="2.5" stroke-dasharray="7 6"/>`).join('') + placa(560, 524, 280, 44) + letra(`imagem: de ${num(d - Math.abs(a), 1)} a ${num(d + Math.abs(a), 1)}`.replaceAll('-', '−'), 700, 553, 20, '#2b8a3e');
  if (ver.has('periodo')) { const y = y0 - (d - Math.abs(a)) * k + 26; s += `<path d="M${px(0)} ${y}H${px(T)}M${px(0)} ${y - 9}v18M${px(T)} ${y - 9}v18" stroke="${CT}" stroke-width="4"/>` + placa(160, 524, 380, 44) + letra(`período = 2π ÷ ${num(b, 1)} ≈ ${num(T, 2)}`, 350, 553, 20, CT); }
  return s + letra(`y = ${a === 1 ? '' : `${num(a, 1)} · `}sen(${b === 1 ? '' : num(b, 1)}x)${d ? ` ${d > 0 ? '+' : '−'} ${num(Math.abs(d), 1)}` : ''}`, 500, 60, 30, CS);
}
function cenaRoda(t: number, ver: ReadonlySet<string>) {
  const { raio, centro, volta } = e.roda;
  const [k, cx, chao] = [5.4, 300, 500];
  const cy = chao - centro * k;
  const cab = (i: number) => { const a = (2 * Math.PI * t) / volta + (i * Math.PI) / 4; return { x: cx + raio * k * Math.sin(a), y: cy + raio * k * Math.cos(a) }; };
  const h = altura(e.roda, t);
  const [x0, l] = [540, 310];
  const px = (v: number) => x0 + (v / 120) * l;
  const py = (v: number) => chao - v * k;
  const pts = Array.from({ length: Math.floor(t) + 1 }, (_, i) => `${px(i).toFixed(1)},${py(altura(e.roda, i)).toFixed(1)}`).concat(`${px(t).toFixed(1)},${py(h).toFixed(1)}`).join(' ');
  const cores = ['#ffd43b', '#e64980', '#4dabf7', '#69db7c', '#ffa94d', '#b197fc', '#63e6be', '#ff8787'];
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#cfe8fa"/><path d="M-800 ${chao}Q-200 ${chao - 90} 240 ${chao - 30}T1800 ${chao}z" fill="#a9dba9"/><rect x="-2000" y="${chao}" width="5000" height="2000" fill="#69b36c"/><path d="M${cx - 80} ${chao}L${cx} ${cy}L${cx + 80} ${chao}" fill="none" stroke="#495057" stroke-width="13" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${raio * k}" fill="none" stroke="#c92a2a" stroke-width="8"/>${Array.from({ length: 8 }, (_, i) => { const p = cab(i); return `<path d="M${cx} ${cy}L${p.x} ${p.y}" stroke="#c92a2a" stroke-width="3"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="12" fill="#14182b"/>${Array.from({ length: 8 }, (_, i) => { const p = cab(i); return `<path d="M${p.x - 13} ${p.y + 4}h26l-4 17h-18z" fill="${cores[i]}" stroke="#14182b" stroke-width="${i ? 2 : 4}"/><path d="M${p.x - 15} ${p.y + 3}q15-17 30 0z" fill="${cores[i]}" stroke="#14182b" stroke-width="2"/>`; }).join('')}`;
  s += placa(512, chao - 300, 356, 330) + `<path d="M${x0} ${chao - 280}V${chao}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[10, 20, 30, 40, 50].map((v) => `<path d="M${x0} ${py(v)}h${l}" stroke="#dee2e6" stroke-width="2"/>${letra(String(v), x0 - 15, py(v) + 7, 20)}`).join('')}${[30, 60, 90, 120].map((v) => letra(`${v}`, px(v) - (v === 120 ? 10 : 0), chao + 22, 20)).join('')}<polyline points="${pts}" fill="none" stroke="${CS}" stroke-width="5"/><circle cx="${px(t)}" cy="${py(h)}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>${letra('altura (m) × tempo (s)', 690, chao - 310, 20)}`;
  const p0 = cab(0);
  if (ver.has('altura')) s += `<path d="M${p0.x} ${p0.y + 12}V${chao}" stroke="#5f3dc4" stroke-width="4" stroke-dasharray="8 6"/>` + placa(150, 526, 300, 48) + letra(`altura: ${num(h, 1)} m em ${num(t, 0)} s`, 300, 558, 21, CT);
  if (ver.has('formula')) s += placa(480, 536, 388, 48) + letra(`h = ${centro} − ${raio}·cos(2πt/${volta})`, 674, 568, 22, CS);
  return s;
}

/* ---------- Controles ---------- */
const ctrlAng = () => { const d = deslizante('Ângulo', { min: 0, max: 360, passo: 5 }, (v) => `${v}°`, (g) => { palco.relogio.pausar(); mudar({ g: g % 360 }); }); return { nos: [d.caixa], atualizar: () => d.definir(Math.round(e.g)) }; };
const ctrlOnda = () => {
  const def = (p: Partial<Onda>) => mudar({ onda: { ...e.onda, ...p } });
  const a = deslizante('Amplitude (a)', { min: 0.5, max: 2, passo: 0.5 }, (v) => num(v, 1), (v) => def({ a: v }));
  const b = deslizante('Coeficiente de x (b)', { min: 0.5, max: 4, passo: 0.5 }, (v) => num(v, 1), (v) => def({ b: v }));
  const d = deslizante('Deslocamento vertical (d)', { min: -1.5, max: 1.5, passo: 0.5 }, (v) => num(v, 1), (v) => def({ d: v }));
  return { nos: [a.caixa, b.caixa, d.caixa], atualizar() { a.definir(e.onda.a); b.definir(e.onda.b); d.definir(e.onda.d); } };
};
const [a1, a2, o1, o2] = [ctrlAng(), ctrlAng(), ctrlOnda(), ctrlOnda()];
palco.painel('ciclo').append(...a1.nos);
palco.painel('funcao').append(...o1.nos);
const defRoda = (p: Partial<Roda>) => { e.roda = { ...e.roda, ...p }; e.roda.centro = e.roda.raio + 4; palco.relogio.voltar(); };
const rRaio = deslizante('Raio da roda', { min: 10, max: 22, passo: 2 }, (v) => `${v} m`, (raio) => defRoda({ raio }));
const rVolta = deslizante('Tempo de uma volta', { min: 30, max: 120, passo: 10 }, (v) => `${v} s`, (volta) => defRoda({ volta }));
palco.painel('roda').append(rRaio.caixa, rVolta.caixa);
const previsoes = [
  previsao({ pergunta: 'O seno de 30° é 0,5. Qual é o seno de 150°?', opcoes: ['0,5', '−0,5', '2,5'], certa: 0, explicacao: '150° e 30° ficam na mesma altura no ciclo: são simétricos em relação ao eixo vertical.' }, () => { palco.relogio.pausar(); e.g = 150; palco.marcar('seno'); palco.marcar('valores'); }),
  previsao({ pergunta: 'Em y = sen(2x), o que o 2 faz com o gráfico?', opcoes: ['Dobra a altura', 'Faz a onda se repetir na metade do espaço', 'Sobe o gráfico 2 unidades'], certa: 1, explicacao: 'O período é 2π ÷ 2 = π. A altura continua entre −1 e 1.' }, () => { e.onda = { a: 1, b: 2, d: 0 }; palco.marcar('periodo'); }),
  previsao({ pergunta: 'A roda tem raio 20 m, centro a 24 m e dá uma volta em 60 s. Partindo de baixo, a que altura a cabine está aos 15 s?', opcoes: ['10 m', '24 m', '44 m'], certa: 1, explicacao: '15 s são um quarto de volta: a cabine está na altura do centro.' }, () => { e.roda = { raio: 20, centro: 24, volta: 60 }; palco.marcar('altura'); palco.relogio.irPara(15); }),
];
(['ciclo', 'funcao', 'roda'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, f: () => void = () => {}) => () => { bancada = c; const n = inicial(); e.g = n.g; e.onda = n.onda; f(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve o ponto a um ângulo em que o cosseno vale −1/2.', explicacao: '120° e 240°: simétricos em relação ao eixo horizontal.', conferir: () => Math.abs(cosseno(e.g) + 0.5) < 1e-6, preparar: em('ciclo') },
  { enunciado: 'Leve o ponto ao quadrante em que seno e cosseno são negativos.', explicacao: 'É o 3º quadrante, entre 180° e 270°.', conferir: () => seno(e.g) < -1e-6 && cosseno(e.g) < -1e-6, preparar: em('ciclo') },
  { enunciado: 'Monte uma função com período π e imagem de −2 a 2.', explicacao: 'a = 2 e b = 2: y = 2·sen(2x).', conferir: () => e.onda.a === 2 && e.onda.b === 2 && e.onda.d === 0, preparar: em('funcao') },
  { enunciado: 'Qual é o valor de sen²(37°) + cos²(37°)?', opcoes: ['0', '1', 'depende do raio'], certa: 1, explicacao: 'É o teorema de Pitágoras no ciclo de raio 1, e vale para qualquer ângulo.', preparar: em('ciclo', () => { e.g = 35; }) },
  { enunciado: 'π/3 radianos equivalem a…', opcoes: ['30°', '60°', '90°'], certa: 1, explicacao: 'π radianos são 180°, e 180° ÷ 3 = 60°.', preparar: em('ciclo', () => { e.g = 0; }) },
]));
palco.painel('desafio').append(trilha.caixa, ...a2.nos, ...o2.nos);

function desenhar({ aba: tela, tempo, tocando, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  // Com o tempo passando, o ponto dá uma volta em 12 segundos.
  if (tela === 'ciclo' && tempo > antes) e.g = (e.g + (tempo - antes) * (tocando ? 30 : 15)) % 360;
  antes = tempo;
  if (tela === 'ciclo' && !tocando) e.g = Math.round(e.g / 5) * 5 % 360;
  const g = e.g;
  const redondo = Math.round(g);
  e.g = tocando ? redondo : g;
  fundo.innerHTML = cena === 'ciclo' ? cenaCiclo(mostrar) : cena === 'funcao' ? cenaFuncao(mostrar) : cenaRoda(tempo, mostrar);
  e.g = g;
  ponto.setAttribute('display', cena === 'ciclo' ? 'inline' : 'none');
  ponto.setAttribute('transform', `translate(${C.x + C.r * cosseno(g)} ${C.y - C.r * seno(g)})`);
  rotular(`Ponto no ciclo a ${redondo} graus. Setas giram.`);
  for (const c of [a1, a2, o1, o2]) c.atualizar();
  a2.nos.forEach((n) => (n.hidden = bancada !== 'ciclo'));
  o2.nos.forEach((n) => (n.hidden = bancada !== 'funcao'));
  rRaio.definir(e.roda.raio);
  rVolta.definir(e.roda.volta);
}
palco.marcar('seno');
palco.iniciar();
