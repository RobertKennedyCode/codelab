/** Pista de energia (Ensino Médio): energia cinética, potencial e térmica de um skatista. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num as numero, previsao } from '../mat8/ui';
import { curva, descer, em, energias, type P } from './calculos';
import './estilo.css';

/** Número com o sinal de menos tipográfico e sem "−0". */
const num = (v: number, casas = 2) => { const t = numero(v, casas); return /^-0(,0*)?$/.test(t) ? t.slice(1) : t.replace('-', '−'); };

type Tela = 'pista' | 'atrito' | 'desafio';
const XS = [0, 2.25, 4.5, 6.75, 9];
const PISTAS: Record<string, { nome: string; ys: number[] }> = { u: { nome: 'Rampa em U', ys: [5.6, 1.7, 0.5, 1.7, 5.6] }, morro: { nome: 'Com um morro', ys: [5.4, 0.9, 3, 0.9, 5.4] }, descida: { nome: 'Descida', ys: [5.6, 3.6, 1.8, 0.8, 0.5] }, onda: { nome: 'Ondas', ys: [5.6, 1.2, 3.4, 0.8, 2.2] } };
const LUGARES = [['terra', 'Terra', 9.8], ['lua', 'Lua', 1.6], ['jupiter', 'Júpiter', 24.8]] as const;
const inicial = () => ({ ys: [...PISTAS.u.ys], pista: 'u', x: 0.4, m: 60, mu: 0, lugar: 'terra' as string });
let e = inicial();
let aba: Tela = 'pista';
const DURA = 40;
const relogio = { duracao: DURA, porSegundo: 1, passo: 0.1 };
const g = () => LUGARES.find(([id]) => id === e.lugar)![2];
const pontos = (): P[] => XS.map((x, i) => ({ x, y: e.ys[i] }));
let f = curva(pontos());
let percurso = descer(f, e.x, 9, 9.8, 0, DURA);
const ver: Array<[string, string]> = [['barras', 'Barras de energia'], ['grafico', 'Gráfico no tempo'], ['velocidade', 'Velocidade'], ['grade', 'Grade de alturas']];

const palco = montarPalco<Tela>(document.body, {
  pagina: 'pista-energia.html',
  titulo: 'Pista de energia',
  descricao: 'Skatista em uma pista que pode ser moldada',
  roteiro: {
    objetivo: 'Acompanhar a transformação de energia potencial gravitacional em cinética e térmica e usar a conservação da energia para prever alturas e velocidades.',
    perguntas: ['Onde o skatista é mais rápido? E onde ele para por um instante?', 'Um skatista mais pesado chega mais rápido ao fundo?', 'Sem atrito, ele pode subir mais alto do que o ponto de onde saiu?', 'Com atrito, a energia some? Para onde ela vai?'],
    atividade: 'Cada grupo desenha uma pista, escolhe a altura de saída e calcula a velocidade no ponto mais baixo com v = √(2 · g · Δh). Depois liga a velocidade na tela e compara. Em seguida, liga o atrito e mede quantas idas e voltas o skatista faz antes de parar. O skatista é tratado como um ponto que desliza grudado na pista, sem resistência do ar.',
  },
  abas: [
    { id: 'pista', rotulo: 'Sem atrito', relogio, mostrar: ver },
    { id: 'atrito', rotulo: 'Com atrito', relogio, mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = { ...inicial(), mu: nova === 'atrito' ? 0.1 : 0 }; refazer(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = { ...inicial(), mu: aba === 'atrito' ? 0.1 : 0 }; refazer(); palco.marcar('barras'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
/** Refaz a pista e solta o skatista do repouso. */
function refazer() {
  f = curva(pontos());
  percurso = descer(f, e.x, 9, g(), e.mu, DURA);
  const andava = r.tocando;
  r.voltar();
  if (andava) r.tocar();
}
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); refazer(); palco.atualizar(); };

const K = 80;
const X = (x: number) => 140 + x * K;
const Y = (y: number) => 560 - y * K;
const fundo = svg('g');
const frente = svg('g');
palco.mundo.append(fundo);
const alcas = XS.map((x, i) => {
  const a = svg('g', {}, svg('circle', { r: 12, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 26 }));
  const por = (y: number) => mudar({ ys: e.ys.map((v, j) => (j === i ? limitar(Math.round(y * 10) / 10, 0.3, 6) : v)), pista: '' });
  const rotular = arrastavel(palco.cena, a, { rotulo: `Altura do ponto ${i + 1}`, aoArrastar: (p) => por((560 - p.y) / K), aoMover: (dx, dy) => por(e.ys[i] + (dx - dy) * 0.1) });
  palco.mundo.append(a);
  return { a, x, i, rotular };
});
palco.mundo.append(frente);
const corpo = svg('g', {}, svg('circle', { class: 'pega', cy: -30, r: 40 }));
const rotularCorpo = arrastavel(palco.cena, corpo, { rotulo: 'Skatista', aoArrastar: (p) => mudar({ x: limitar(Math.round(((p.x - 140) / K) * 20) / 20, 0.1, 8.9) }), aoMover: (dx, dy) => mudar({ x: limitar(e.x + (dx - dy) * 0.1, 0.1, 8.9) }) });
palco.mundo.append(corpo);

function controles(comAtrito: boolean) {
  const qual = lista('Pista', [...Object.entries(PISTAS).map(([k, v]) => [k, v.nome] as [string, string]), ['', 'Minha pista']], (k) => { if (k) mudar({ pista: k, ys: [...PISTAS[k].ys] }); });
  const m = deslizante('Massa', { min: 20, max: 100, passo: 5 }, (v) => `${v} kg`, (v) => mudar({ m: v }));
  const mu = deslizante('Atrito (μ)', { min: 0, max: 0.4, passo: 0.02 }, (v) => num(v, 2), (v) => mudar({ mu: v }));
  const onde = escolha<string>('Onde', `duas-colunas onde${contador++}`, LUGARES.map(([id, n]) => [id, n]), (lugar) => mudar({ lugar }));
  return { nos: [qual.caixa, m.caixa, ...(comAtrito ? [mu.caixa] : []), onde.grupo], atualizar() { qual.definir(e.pista); m.definir(e.m); mu.definir(e.mu); onde.marcar(e.lugar); } };
}
let contador = 0;
const cs = [controles(false), controles(true), controles(true)];
palco.painel('pista').append(...cs[0].nos);
palco.painel('atrito').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'Dois skatistas, de 40 kg e de 80 kg, saem da mesma altura, sem atrito. Quem é mais rápido no fundo?', opcoes: ['O de 40 kg', 'O de 80 kg', 'Os dois têm a mesma velocidade'], certa: 2, explicacao: 'm · g · h = m · v² ÷ 2: a massa se cancela. O de 80 kg tem o dobro de energia, mas a mesma velocidade.' }, () => { mudar({ m: 80 }); palco.marcar('velocidade'); r.tocar(); }, 'Soltar o de 80 kg');
const p2 = previsao({ pergunta: 'Com atrito, a cada volta o skatista sobe menos. A energia total…', opcoes: ['diminui', 'continua a mesma', 'aumenta'], certa: 1, explicacao: 'Parte da energia vira térmica: a pista e as rodas esquentam. Somando as três formas, o total é o mesmo.' }, () => { mudar({ mu: 0.1 }); palco.marcar('barras'); palco.marcar('grafico'); r.tocar(); }, 'Soltar com atrito');
palco.rodape('pista').append(p1.caixa);
palco.rodape('atrito').append(p2.caixa);

const cena = (parte: Partial<typeof e>) => () => { e = { ...inicial(), ...parte }; refazer(); palco.atualizar(); };
const fundoDaPista = () => Math.min(...percurso.map((q) => q.y));
const maxV = () => Math.max(...percurso.map((q) => Math.abs(q.v)));
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Molde a pista e a saída para o skatista passar pelo morro do meio e chegar ao outro lado, sem atrito.', explicacao: 'Ele só passa se sair de um ponto mais alto que o morro.', conferir: () => e.mu === 0 && e.ys[2] >= 2 && e.x < 2 && Math.max(...percurso.map((q) => q.x)) > 6.7, preparar: cena({ ys: [3, 0.8, 3.6, 0.8, 3], pista: '', x: 0.4 }) },
  { enunciado: 'Na Terra, faça a velocidade máxima ficar entre 8 e 8,5 m/s, sem atrito.', explicacao: 'v = √(2 · g · Δh). Para 8,2 m/s, a diferença de altura é de cerca de 3,4 m.', conferir: () => e.lugar === 'terra' && e.mu === 0 && maxV() >= 8 && maxV() <= 8.5, preparar: cena({ x: 0.3 }) },
  { enunciado: 'Escolha o lugar em que o skatista chega ao fundo mais devagar.', explicacao: 'Na Lua, g é menor: há menos energia potencial na mesma altura.', conferir: () => e.lugar === 'lua', preparar: cena({}) },
  { enunciado: 'Se a altura de saída ficar 4 vezes maior, a velocidade no fundo fica…', opcoes: ['4 vezes maior', '2 vezes maior', '16 vezes maior'], certa: 1, explicacao: 'v depende da raiz de h: √4 = 2.', preparar: cena({}) },
  { enunciado: 'Faça toda a energia do movimento virar térmica antes de 15 segundos, sem mudar a pista.', explicacao: 'Com mais atrito, ele para antes. A energia não sumiu: a pista esquentou.', conferir: () => e.pista === 'u' && Math.abs(em(percurso, 15).v) < 0.01 && em(percurso, 15).x > 2 && fundoDaPista() < 1, preparar: cena({ mu: 0.02 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, botao('Soltar', () => { r.voltar(); r.tocar(); }));

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const q = em(percurso, tempo);
  const pts = Array.from({ length: 181 }, (_, i) => { const x = (i / 180) * 9; return `${X(x).toFixed(1)} ${Y(f(x).y).toFixed(1)}`; });
  const lua = e.lugar === 'lua';
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${lua ? '#1a2140' : e.lugar === 'jupiter' ? '#f1dcc0' : '#dcecfb'}"/><rect x="-2000" y="560" width="5000" height="2000" fill="${lua ? '#9aa0ac' : e.lugar === 'jupiter' ? '#c79a6b' : '#8fb573'}"/>`;
  if (mostrar.has('grade')) s += [1, 2, 3, 4, 5, 6].map((h) => `<path d="M140 ${Y(h)}H860" stroke="${lua ? '#5c6bc0' : '#868e96'}" stroke-width="2" stroke-dasharray="6 7"/>${letra(`${h} m`, 856, Y(h) - 6, 18, lua ? '#fff' : '#495057', 'end')}`).join('');
  const E = energias(e.m, g(), q);
  const total = energias(e.m, g(), percurso[0]).potencial;
  const formas = [['cinética', E.cinetica, '#1c7ed6'], ['potencial', E.potencial, '#2f9e44'], ['térmica', E.termica, '#e8590c'], ['total', E.cinetica + E.potencial + E.termica, '#7048e8']] as const;
  let t = '';
  // Os quadros ficam no alto, no meio da pista, onde ela costuma ser baixa.
  if (mostrar.has('barras')) t += placa(330, 14, 340, 172) + formas.map(([n, v, c], i) => { const h = (v / total) * 104; return `<rect x="${352 + i * 80}" y="${140 - h}" width="56" height="${h}" fill="${c}"/>${letra(n, 380 + i * 80, 164, 17)}${letra(`${num(v / 1000, 2)} kJ`, 380 + i * 80, 178, 13, '#495057')}`; }).join('');
  if (mostrar.has('grafico')) {
    const [x0, y0, l, h] = [366, mostrar.has('barras') ? 316 : 142, 290, 92];
    const n = Math.max(1, Math.floor(tempo / 0.1));
    const passo = Math.max(1, Math.ceil(n / 140));
    const linhaDe = (pega: (i: number) => number, c: string) => `<polyline points="${Array.from({ length: Math.floor(n / passo) + 1 }, (_, i) => `${(x0 + ((i * passo * 0.1) / Math.max(10, tempo)) * l).toFixed(1)},${(y0 - (pega(i * passo * 0.1) / total) * h).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3.5"/>`;
    const en = (q2: number) => energias(e.m, g(), em(percurso, q2));
    t += placa(330, y0 - h - 22, 340, h + 50) + `<path d="M${x0} ${y0 - h - 6}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${linhaDe((i) => en(i).cinetica, '#1c7ed6')}${linhaDe((i) => en(i).potencial, '#2f9e44')}${linhaDe((i) => en(i).termica, '#e8590c')}${letra(`energia nos primeiros ${num(Math.max(10, tempo), 0)} s`, 500, y0 + 21, 16, '#495057')}`;
  }
  // Os quadros ficam atrás da pista, para um morro alto não sumir.
  s += `<path d="M${X(0)} 560L${pts.join('L')}L${X(9)} 560z" fill="#b08968" fill-opacity=".55"/>${t}<path d="M${pts.join('L')}" fill="none" stroke="#14182b" stroke-width="15" stroke-linecap="round"/><path d="M${pts.join('L')}" fill="none" stroke="${e.mu ? '#e8590c' : '#ced4da'}" stroke-width="7" stroke-linecap="round"/>`;
  fundo.innerHTML = s;
  t = '';
  // Skatista: em pé sobre a pista, inclinado como ela.
  const a = (Math.atan(f(q.x).inclinacao) * 180) / Math.PI;
  t += `<g transform="translate(${X(q.x)} ${Y(q.y) - 7}) rotate(${-a})"><path d="M-24-10H24" stroke="#7048e8" stroke-width="7" stroke-linecap="round"/><circle cx="-15" cy="-4" r="5" fill="#14182b"/><circle cx="15" cy="-4" r="5" fill="#14182b"/><path d="M-9-12L-3-32L8-12M-3-32L-1-52M-16-44L-1-50L15-42" fill="none" stroke="#14182b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-32L-1-50" stroke="#e8590c" stroke-width="13" stroke-linecap="round"/><circle cx="0" cy="-65" r="11" fill="#7a4a2a" stroke="#14182b" stroke-width="2.5"/><path d="M-12-67a12 12 0 0 1 24 0z" fill="#e8590c"/></g>`;
  if (mostrar.has('velocidade')) t += placa(limitar(X(q.x) - 62, 140, 736), limitar(Y(q.y) - 128, 8, 500), 124, 36) + letra(`${num(Math.abs(q.v), 1)} m/s`, limitar(X(q.x), 202, 798), limitar(Y(q.y) - 128, 8, 500) + 26, 21, '#1864ab');
  frente.innerHTML = t;
  corpo.setAttribute('transform', `translate(${X(q.x)} ${Y(q.y)})`);
  rotularCorpo(`Skatista solto a ${num(f(e.x).y, 1)} metros de altura. Setas mudam a saída.`);
  for (const { a: no, x, i, rotular } of alcas) { no.setAttribute('transform', `translate(${X(x)} ${Y(e.ys[i])})`); rotular(`Ponto ${i + 1} da pista: ${num(e.ys[i], 1)} metros. Setas mudam a altura.`); }
  cs.forEach((c) => c.atualizar());
}
palco.marcar('barras');
palco.iniciar();
