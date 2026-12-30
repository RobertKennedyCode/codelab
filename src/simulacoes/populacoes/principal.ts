/** Ecologia de populações (Ensino Médio): crescimento com limite e ciclo de predador e presa. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { num, previsao } from '../mat8/ui';
import { EQUILIBRIO, exponencial, logistico, PASSO, serie } from './calculos';
import './estilo.css';

type Cena = 'uma' | 'duas';
type Tela = Cena | 'desafio';
const inicial = () => ({ n0: 10, r: 0.5, k: 120, presas: 80, predadores: 10, retirada: 0 });
let e = inicial();
let aba: Tela = 'uma';
let bancada: Cena = 'uma';
const ANOS = { uma: 20, duas: 40 };
const relUma = { duracao: ANOS.uma, porSegundo: 1.6, passo: 1 };
const relDuas = { duracao: ANOS.duas, porSegundo: 2.5, passo: 1 };
let curvas = serie([e.presas, e.predadores], ANOS.duas, e.retirada);
const palco = montarPalco<Tela>(document.body, {
  pagina: 'populacoes.html',
  titulo: 'Populações: predador e presa',
  descricao: 'Campo com preás e jaguatiricas ao lado do gráfico das populações',
  roteiro: {
    objetivo: 'Interpretar gráficos de crescimento populacional, reconhecer a capacidade de suporte do ambiente e analisar como predadores e presas se regulam.',
    perguntas: ['Por que nenhuma população cresce para sempre?', 'No ciclo, quem atinge o máximo primeiro: presas ou predadores? Por quê?', 'O que acontece com as presas quando os predadores são caçados?', 'Que fatores reais este modelo deixa de fora?'],
    atividade: 'Cada grupo prevê o gráfico para uma situação (mais alimento, menos predadores, caça) e compara com a tela. Depois pesquisa um caso brasileiro de desequilíbrio, como a retirada de um predador ou a chegada de uma espécie exótica, e aponta o que o modelo explica e o que não explica. As curvas vêm dos modelos logístico e de Lotka-Volterra, com taxas inventadas para a aula. O modelo de predador e presa supõe alimento sem limite para as presas e ignora doenças, estações, refúgios e migração. As figuras no campo representam grupos de animais.',
  },
  abas: [
    { id: 'uma', rotulo: 'Uma população', relogio: relUma, mostrar: [['suporte', 'Capacidade de suporte'], ['sem', 'Crescimento sem limite']] },
    { id: 'duas', rotulo: 'Predador e presa', relogio: relDuas, mostrar: [['numeros', 'Quantidades'], ['equilibrio', 'Ponto de equilíbrio']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relDuas, mostrar: [['suporte', 'Capacidade de suporte'], ['numeros', 'Quantidades']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); else if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'uma';
    refazer();
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
function refazer() { curvas = serie([e.presas, e.predadores], ANOS.duas, e.retirada); }
/** Muda as condições e recomeça o tempo. */
function mudar(parte: Partial<typeof e>) {
  Object.assign(e, parte);
  refazer();
  r.voltar();
  if (!semMovimento()) r.tocar();
}
const ver = (tempo: number) => { r.voltar(); if (semMovimento()) r.irPara(tempo); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

const preaDesenho = (x: number, y: number, d: number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${d} 1)"><ellipse rx="14" ry="9" fill="#9c6b3f" stroke="#4a2f18" stroke-width="2"/><circle cx="12" cy="-4" r="7" fill="#9c6b3f" stroke="#4a2f18" stroke-width="2"/><circle cx="14" cy="-5" r="1.6"/><path d="M-6 8v4M6 8v4" stroke="#4a2f18" stroke-width="3"/></g>`;
const gato = (x: number, y: number, d: number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${d} 1)"><path d="M-24 0q-16-4-14-18" fill="none" stroke="#d9932f" stroke-width="6" stroke-linecap="round"/><ellipse rx="25" ry="12" fill="#f0b04a" stroke="#5a3415" stroke-width="2.5"/><path d="M22-14l3-9 6 6 6-6 2 10z" fill="#f0b04a" stroke="#5a3415" stroke-width="2"/><circle cx="29" cy="-7" r="10" fill="#f0b04a" stroke="#5a3415" stroke-width="2.5"/><circle cx="32" cy="-9" r="2"/><path d="M-14 10v9M-6 11v9M10 11v9M17 10v9" stroke="#5a3415" stroke-width="5"/><g fill="#5a3415"><circle cx="-12" cy="-2" r="3"/><circle cx="-2" cy="3" r="3"/><circle cx="6" cy="-4" r="3"/><circle cx="14" cy="3" r="3"/></g></g>`;
/** Campo do lado de cima; os bichos passeiam em torno de um ponto fixo. */
function campo(presas: number, predadores: number, t: number) {
  const bichos: Array<[number, string]> = [];
  const por = (n: number, forma: typeof gato, s: number, amp: number) => { for (let i = 0; i < Math.min(90, Math.round(n)); i++) { const x = 160 + ((i * 167 + s) % 690) + Math.sin(t * 0.8 + i * 1.7) * amp; const y = 92 + ((i * 73 + s) % 165); bichos.push([y, forma(x, y, Math.cos(t * 0.8 + i * 1.7) > 0 ? 1 : -1)]); } };
  por(presas, preaDesenho, 13, 14);
  por(predadores, gato, 71, 26);
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#cfe8fa"/><path d="M-800 80Q-200 10 240 62T1000 40T1800 80V300H-800z" fill="#8fce8f"/><rect x="-2000" y="74" width="5000" height="2000" fill="#a5cf7a"/>${Array.from({ length: 50 }, (_, i) => `<path d="M${(i * 131) % 1240 - 120} ${100 + ((i * 47) % 170)}l4-13 4 13 5-11 1 11z" fill="#6da544"/>`).join('')}${bichos.sort((a, b) => a[0] - b[0]).map((b) => b[1]).join('')}`;
}
const Q = { x: 200, y: 312, l: 640, a: 210 };
function eixos(anos: number, topo: number, passo: number) {
  const linhas = Array.from({ length: Math.floor(topo / passo) + 1 }, (_, i) => { const y = Q.y + Q.a - ((i * passo) / topo) * Q.a; return `<path d="M${Q.x} ${y}h${Q.l}" stroke="#e1e6ef" stroke-width="2"/>${letra(String(i * passo), Q.x - 10, y + 7, 19, '#495057', 'end')}`; }).join('');
  return placa(130, 292, 740, 294) + linhas + `<path d="M${Q.x} ${Q.y - 4}V${Q.y + Q.a}H${Q.x + Q.l}" fill="none" stroke="#14182b" stroke-width="3"/>${Array.from({ length: 5 }, (_, i) => letra(String((anos / 4) * i), Q.x + (Q.l / 4) * i, Q.y + Q.a + 24, 19, '#495057')).join('')}${letra('anos', Q.x + Q.l / 2 - 80, Q.y + Q.a + 50, 19, '#495057')}`;
}
const linha = (n: number, f: (i: number) => [number, number], cor: string, extra = '') => `<polyline points="${Array.from({ length: n + 1 }, (_, i) => f(i).map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${cor}" stroke-width="5" stroke-linejoin="round" ${extra}/>`;

function cenaUma(t: number, m: ReadonlySet<string>) {
  const topo = 250;
  const p = (tt: number, v: number): [number, number] => [Q.x + (tt / ANOS.uma) * Q.l, Q.y + Q.a - (Math.min(topo * 1.02, v) / topo) * Q.a];
  const n = logistico(e.n0, e.r, e.k, t);
  let s = campo(n / 2, 0, t) + eixos(ANOS.uma, topo, 50);
  if (m.has('suporte')) s += `<path d="M${Q.x} ${p(0, e.k)[1]}h${Q.l}" stroke="#2b8a3e" stroke-width="3" stroke-dasharray="9 7"/>${letra(`suporte do ambiente: ${e.k}`, Q.x + Q.l - 8, p(0, e.k)[1] - 9, 19, '#2b8a3e', 'end')}`;
  if (m.has('sem')) { const fim = Math.min(t, Math.log(topo / e.n0) / e.r); s += linha(80, (i) => p((fim * i) / 80, exponencial(e.n0, e.r, (fim * i) / 80)), '#868e96', 'stroke-dasharray="6 8"'); }
  const [cx, cy] = p(t, n);
  return s + linha(100, (i) => p((t * i) / 100, logistico(e.n0, e.r, e.k, (t * i) / 100)), '#9c4a12') + `<circle cx="${cx}" cy="${cy}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>` + placa(130, 14, 740, 44) + letra(`${Math.round(n)} preás no ano ${num(t, 0)}`, 500, 43, 21);
}
function cenaDuas(t: number, m: ReadonlySet<string>) {
  const i = Math.min(curvas.length - 1, Math.round(t / PASSO));
  const [x, y] = curvas[i];
  const maior = Math.max(...curvas.map((q) => Math.max(...q)));
  const topo = maior <= 100 ? 100 : maior <= 200 ? 200 : Math.ceil(maior / 100) * 100;
  const p = (k: number, v: number): [number, number] => [Q.x + ((k * PASSO) / ANOS.duas) * Q.l, Q.y + Q.a - (v / topo) * Q.a];
  const n = Math.max(1, Math.floor(i / 3));
  let s = campo(x / 2, y / 2, t) + eixos(ANOS.duas, topo, topo / 4);
  if (m.has('equilibrio')) s += ([[EQUILIBRIO.presas * (0.5 + e.retirada) / 0.5, '#9c4a12'], [EQUILIBRIO.predadores, '#1864ab']] as const).map(([v, cor]) => `<path d="M${Q.x} ${p(0, v)[1]}h${Q.l}" stroke="${cor}" stroke-width="2.5" stroke-dasharray="8 8"/>`).join('');
  s += linha(n, (k) => p((i * k) / n, curvas[Math.round((i * k) / n)][0]), '#9c4a12') + linha(n, (k) => p((i * k) / n, curvas[Math.round((i * k) / n)][1]), '#1864ab', 'stroke-dasharray="14 5"');
  s += letra('— preás', 640, 572, 20, '#9c4a12') + letra('- - jaguatiricas', 770, 572, 20, '#1864ab');
  return s + placa(130, 14, 740, 44) + letra(m.has('numeros') ? `ano ${num(t, 0)}: ${Math.round(x)} preás e ${Math.round(y)} jaguatiricas` : `ano ${num(t, 0)}`, 500, 43, 21);
}

/* ---------- Controles ---------- */
const ctrlUma = () => {
  const a = deslizante('População inicial', { min: 5, max: 200, passo: 5 }, String, (n0) => mudar({ n0 }));
  const b = deslizante('Taxa de crescimento', { min: 0.1, max: 1, passo: 0.1 }, (v) => `${num(v, 1)} por ano`, (x) => mudar({ r: x }));
  const c = deslizante('Capacidade de suporte', { min: 40, max: 200, passo: 20 }, String, (k) => mudar({ k }));
  return { nos: [a.caixa, b.caixa, c.caixa], atualizar() { a.definir(e.n0); b.definir(e.r); c.definir(e.k); } };
};
const ctrlDuas = () => {
  const a = deslizante('Preás no início', { min: 10, max: 120, passo: 10 }, String, (presas) => mudar({ presas }));
  const b = deslizante('Jaguatiricas no início', { min: 0, max: 40, passo: 5 }, String, (predadores) => mudar({ predadores }));
  const c = deslizante('Caça de jaguatiricas', { min: 0, max: 0.4, passo: 0.1 }, (v) => (v ? `${Math.round(v * 100)}% ao ano` : 'nenhuma'), (retirada) => mudar({ retirada }));
  return { nos: [a.caixa, b.caixa, c.caixa], atualizar() { a.definir(e.presas); b.definir(e.predadores); c.definir(e.retirada); } };
};
const [u1, u2, d1, d2] = [ctrlUma(), ctrlUma(), ctrlDuas(), ctrlDuas()];
palco.painel('uma').append(...u1.nos);
palco.painel('duas').append(...d1.nos);
const p1 = previsao({ pergunta: 'Dez preás chegam a um campo com alimento para 120. Como a população evolui?', opcoes: ['Cresce sempre, cada vez mais rápido', 'Cresce rápido e depois se estabiliza', 'Cresce em linha reta'], certa: 1, explicacao: 'Com muita gente, falta alimento e espaço: nascimentos e mortes se igualam perto da capacidade de suporte.' }, () => { Object.assign(e, { n0: 10, r: 0.5, k: 120 }); palco.marcar('suporte'); palco.marcar('sem'); ver(ANOS.uma); });
const p2 = previsao({ pergunta: 'O número de preás aumenta. O que acontece com as jaguatiricas?', opcoes: ['Aumentam logo depois', 'Diminuem', 'Não mudam'], certa: 0, explicacao: 'Com mais alimento, nascem mais predadores, mas com atraso. Depois eles reduzem as presas, passam fome e diminuem: o ciclo recomeça.' }, () => { Object.assign(e, inicial()); refazer(); palco.marcar('numeros'); ver(ANOS.duas); });
palco.rodape('uma').append(p1.caixa);
palco.rodape('duas').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e>) => () => { bancada = c; e = { ...inicial(), ...parte }; refazer(); r.configurar(c === 'uma' ? relUma : relDuas); if (!semMovimento()) r.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste o campo para que a população se estabilize em 80 preás.', explicacao: 'Quem decide o valor final é a capacidade de suporte, e não a população inicial.', conferir: () => e.k === 80, preparar: em('uma', {}) },
  { enunciado: 'Faça a população diminuir desde o começo, sem mudar a capacidade de suporte de 120.', explicacao: 'Se há mais indivíduos do que o ambiente sustenta, a população cai até o limite.', conferir: () => e.k === 120 && e.n0 > 120, preparar: em('uma', {}) },
  { enunciado: 'Escolha as quantidades iniciais que deixam as duas populações constantes, sem caça.', explicacao: 'No equilíbrio, 50 preás e 20 jaguatiricas: nascimentos e mortes se compensam.', conferir: () => e.presas === 50 && e.predadores === 20 && e.retirada === 0, preparar: em('duas', {}) },
  { enunciado: 'No modelo, retirar parte das jaguatiricas todo ano faz a média de preás…', opcoes: ['diminuir', 'aumentar', 'ficar igual'], certa: 1, explicacao: 'Com menos predação, as presas aumentam em média. Na natureza, isso pode levar à falta de vegetação.', preparar: em('duas', { retirada: 0.2 }) },
  { enunciado: 'No gráfico do ciclo, o pico dos predadores vem…', opcoes: ['antes do pico das presas', 'depois do pico das presas', 'junto com ele'], certa: 1, explicacao: 'É preciso haver muitas presas para que os predadores se alimentem e se reproduzam.', preparar: em('duas', {}) },
]));
palco.painel('desafio').append(trilha.caixa, ...u2.nos, ...d2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'uma' ? cenaUma(Math.min(tempo, ANOS.uma), mostrar) : cenaDuas(tempo, mostrar);
  for (const c of [u1, u2, d1, d2]) c.atualizar();
  u2.nos.forEach((n) => (n.hidden = bancada !== 'uma'));
  d2.nos.forEach((n) => (n.hidden = bancada !== 'duas'));
}
palco.iniciar();
