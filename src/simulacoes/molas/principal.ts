/** Molas (Ensino Médio): lei de Hooke, associação e movimento harmônico. */
import { escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { grafico, letra, numero as num, parede, placa, seta } from '../laboratorio';
import { limitar, previsao } from '../mat8/ui';
import { alongamento, energiaDaMola, equivalente, G, oscilar, periodo, type Montagem } from './calculos';
import './estilo.css';

type Cena = 'forca' | 'oscila';
type Tela = Cena | 'desafio';
const inicial = () => ({ m: 0.5, k: 50, tipo: 'uma' as Montagem, a: 0.1, b: 0 });
let e = inicial();
let aba: Tela = 'forca';
let bancada: Cena = 'forca';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const DURA = 20;
const relogio = { duracao: DURA, porSegundo: 1, passo: 0.05 };
const cronometro = (t: number) => `${num(t, 2)} s`;
const verF: Array<[string, string]> = [['regua', 'Régua'], ['forcas', 'Forças'], ['grafico', 'Gráfico F × x']];
const verO: Array<[string, string]> = [['forcas', 'Força da mola'], ['grafico', 'Gráfico no tempo'], ['energia', 'Energia'], ['periodo', 'Conta do período']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'molas.html',
  titulo: 'Molas e oscilações',
  descricao: 'Corpo pendurado em uma mola, que estica e oscila',
  roteiro: {
    objetivo: 'Reconhecer que a força da mola é proporcional à deformação e investigar de que depende o período de um sistema massa-mola.',
    perguntas: ['Se a massa dobra, o alongamento dobra?', 'Duas molas lado a lado ficam mais duras ou mais moles que uma?', 'Puxar mais para baixo muda o tempo de cada vaivém?', 'O período mudaria na Lua?'],
    atividade: 'Com uma mola de caderno, clipes e régua, cada grupo mede o alongamento para cinco massas e desenha o gráfico. Depois compara com o da tela. Na segunda aba, a turma mede dez oscilações com o cronômetro, divide por dez e confere com T = 2π√(m/k). A mola da tela não tem massa e nunca passa do limite elástico.',
  },
  abas: [
    { id: 'forca', rotulo: 'Esticar', mostrar: verF },
    { id: 'oscila', rotulo: 'Oscilar', relogio, cronometro, cronometroADireita: true, mostrar: verO },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['regua', 'Régua'], ...verO] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); r.voltar(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); bancada = 'forca'; palco.marcar('forcas'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const TETO = 96;
const NATURAL = 130;
/** Escala: 460 unidades por metro ao esticar e 700 ao oscilar. */
const [EF, EO] = [460, 700];
const EQUILIBRIO = 300;
const fundo = svg('g');
palco.mundo.append(fundo);
const alca = svg('g', {}, svg('rect', { class: 'pega', x: -55, y: -10, width: 110, height: 90 }));
const rotular = arrastavel(palco.cena, alca, {
  rotulo: 'Bloco',
  aoArrastar: (p) => { if (cenaAtual() !== 'oscila') return; r.pausar(); r.voltar(); mudar({ a: limitar(Math.round(((p.y - 30 - EQUILIBRIO) / EO) * 100) / 100, -0.15, 0.15) }); },
  aoMover: (_, dy) => { if (cenaAtual() !== 'oscila') return; r.pausar(); r.voltar(); mudar({ a: limitar(Math.round((e.a + dy * 0.01) * 100) / 100, -0.15, 0.15) }); },
});
alca.addEventListener('pointerup', () => { if (cenaAtual() === 'oscila') r.tocar(); });
palco.mundo.append(alca);

let grupos = 0;
function controles(c: Cena) {
  const m = deslizante('Massa', { min: 0.1, max: c === 'forca' ? 1 : 2, passo: 0.1 }, (v) => `${num(v, 1)} kg`, (v) => mudar({ m: v }));
  const k = deslizante('Dureza da mola (k)', { min: c === 'forca' ? 40 : 10, max: c === 'forca' ? 200 : 100, passo: c === 'forca' ? 10 : 5 }, (v) => `${v} N/m`, (v) => mudar({ k: v }));
  const tipo = escolha<Montagem>('Montagem', `duas-colunas montagem${grupos++}`, [['uma', 'Uma mola'], ['serie', 'Em série'], ['paralelo', 'Em paralelo']], (t) => mudar({ tipo: t }));
  const a = deslizante('Puxar', { min: -0.15, max: 0.15, passo: 0.01 }, (v) => `${num(v * 100, 0)} cm`, (v) => mudar({ a: v }));
  const b = deslizante('Atrito', { min: 0, max: 1, passo: 0.1 }, (v) => (v ? `${num(v, 1)} kg/s` : 'sem atrito'), (v) => mudar({ b: v }));
  return { nos: c === 'forca' ? [m.caixa, k.caixa, tipo.grupo] : [m.caixa, k.caixa, a.caixa, b.caixa], atualizar() { m.definir(e.m); k.definir(e.k); tipo.marcar(e.tipo); a.definir(e.a); b.definir(e.b); } };
}
const cs = [controles('forca'), controles('oscila'), controles('forca'), controles('oscila')];
palco.painel('forca').append(...cs[0].nos);
palco.painel('oscila').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'Um bloco estica uma mola 10 cm. Com duas molas iguais lado a lado (em paralelo), ele estica…', opcoes: ['20 cm', '10 cm', '5 cm'], certa: 2, explicacao: 'Cada mola segura metade do peso. O conjunto fica duas vezes mais duro: 2k.' }, () => { mudar({ m: 0.5, k: 50, tipo: 'paralelo' }); palco.marcar('regua'); }, 'Montar em paralelo');
const p2 = previsao({ pergunta: 'Se eu puxar o bloco o dobro da distância, o período…', opcoes: ['dobra', 'fica igual', 'cai pela metade'], certa: 1, explicacao: 'O caminho é maior, mas a força também é. O período só depende da massa e da mola.' }, () => { mudar({ a: 0.14 }); palco.marcar('grafico'); r.voltar(); r.tocar(); }, 'Puxar mais');
palco.rodape('forca').append(p1.caixa);
palco.rodape('oscila').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.voltar(); if (c === 'oscila') r.tocar(); palco.atualizar(); };
const quanto = () => alongamento(e.m, equivalente(e.k, e.tipo));
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Com uma mola de 70 N/m, faça o alongamento ser de 7 cm.', explicacao: 'F = k · x = 70 · 0,07 = 4,9 N, que é o peso de 0,5 kg.', conferir: () => e.k === 70 && e.tipo === 'uma' && Math.abs(quanto() - 0.07) < 0.0005, preparar: em('forca', { m: 0.2, k: 70 }) },
  { enunciado: 'Sem mexer na massa nem no k, monte as molas para o alongamento ser o maior possível.', explicacao: 'Em série, cada mola segura o peso todo, e os alongamentos se somam.', conferir: () => e.tipo === 'serie' && e.m === 0.5 && e.k === 60, preparar: em('forca', { k: 60 }) },
  { enunciado: 'Faça o bloco de 1 kg oscilar com período de 1 segundo (aceito até 0,03 s de diferença).', explicacao: 'k = 4π² · m ÷ T² ≈ 39,5 N/m. Com 40 N/m chega bem perto.', conferir: () => e.m === 1 && Math.abs(periodo(e.m, e.k) - 1) < 0.03, preparar: em('oscila', { m: 1, k: 80 }) },
  { enunciado: 'Se a massa fica 4 vezes maior, o período fica…', opcoes: ['4 vezes maior', '2 vezes maior', 'igual'], certa: 1, explicacao: 'T depende da raiz da massa: √4 = 2.', preparar: em('oscila') },
  { enunciado: 'Faça o bloco oscilar com período maior que 2 segundos.', explicacao: 'Massa grande e mola mole: movimento lento.', conferir: () => periodo(e.m, e.k) > 2, preparar: em('oscila', { m: 0.5, k: 60 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

function mola(x: number, y0: number, y1: number, cor = '#495057') {
  const n = 11;
  const passo = (y1 - y0 - 24) / n;
  return `<path d="M${x} ${y0}V${y0 + 12}${Array.from({ length: n }, (_, i) => `L${x + (i % 2 ? -17 : 17)} ${(y0 + 12 + (i + 0.5) * passo).toFixed(1)}`).join('')}L${x} ${y1 - 12}V${y1}" fill="none" stroke="${cor}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const bloco = (x: number, y: number, m: number) => { const l = 46 + 22 * Math.cbrt(m); return `<rect x="${x - l / 2}" y="${y}" width="${l}" height="${l}" rx="7" fill="#e8590c" stroke="#14182b" stroke-width="4"/>${letra(`${num(m, 1)} kg`, x, y + l / 2 + 7, 19, '#fff')}`; };
const teto = (x: number) => `<rect x="${x - 120}" y="${TETO - 20}" width="240" height="20" fill="#7a4a21"/>`;

function cenaForca(ver: ReadonlySet<string>) {
  const x = 290;
  const d = quanto();
  const k = equivalente(e.k, e.tipo);
  const y = TETO + NATURAL + d * EF;
  let s = teto(x);
  if (ver.has('regua')) s += `<rect x="${x + 82}" y="${TETO + NATURAL - 14}" width="66" height="290" fill="#ffe8a3" stroke="#8a6d1f" stroke-width="3"/>${Array.from({ length: 30 }, (_, i) => i).map((i) => `<path d="M${x + 82} ${TETO + NATURAL + i * 0.02 * EF}h${i % 5 ? 10 : 20}" stroke="#14182b" stroke-width="2"/>${i % 5 ? '' : letra(String(i * 2), x + 126, TETO + NATURAL + i * 0.02 * EF + 6, 17)}`).join('')}<path d="M${x - 70} ${TETO + NATURAL}H${x + 82}M${x + 30} ${y}H${x + 100}" stroke="#c92a2a" stroke-width="3" stroke-dasharray="7 6"/>${letra('cm', x + 115, TETO + NATURAL + 268, 17)}`;
  if (e.tipo === 'serie') { const meio = TETO + (y - TETO) / 2; s += mola(x, TETO, meio) + mola(x, meio, y, '#1c7ed6') + `<circle cx="${x}" cy="${meio}" r="6" fill="#14182b"/>`; }
  else if (e.tipo === 'paralelo') s += mola(x - 32, TETO, y - 8) + mola(x + 32, TETO, y - 8, '#1c7ed6') + `<path d="M${x - 46} ${y - 5}H${x + 46}" stroke="#14182b" stroke-width="8" stroke-linecap="round"/>`;
  else s += mola(x, TETO, y);
  s += bloco(x, y, e.m);
  const P = e.m * G;
  if (ver.has('forcas')) s += seta(x - 62, y + 34, 0, 26 + P * 7, '#c92a2a', '') + letra(`P = ${num(P, 1)} N`, x - 74, y + 66, 19, '#a51111', 'end') + seta(x - 62, y + 22, 0, -(26 + P * 7), '#1864ab', '') + letra(`F = ${num(P, 1)} N`, x - 74, y - 10, 19, '#1864ab', 'end');
  s += placa(140, 14, 720, 46) + letra(`x = P ÷ k = ${num(P, 1)} ÷ ${num(k)} = ${num(d * 100, 1)} cm`, 500, 45, 22, '#364fc7');
  if (e.tipo !== 'uma') s += placa(500, 482, 360, 52) + letra(`k do conjunto: ${num(k)} N/m`, 680, 515, 20, '#495057');
  if (ver.has('grafico')) {
    const g = grafico(500, 100, 360, 360, { x: [0, 50], y: [0, 12], nomeX: 'alongamento (cm)', nomeY: 'força (N)', marcasX: [0, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), marcasY: [0, 4, 8, 12].map((v) => [v, String(v)]) });
    const fim = Math.min(50, (12 / k) * 100);
    s += g.quadro + g.linha([[0, 0], [fim, (fim / 100) * k]], '#1c7ed6') + `<circle cx="${g.X(d * 100)}" cy="${g.Y(P)}" r="9" fill="#e8590c" stroke="#14182b" stroke-width="3"/>`;
  }
  return s;
}
function cenaOscila(t: number, ver: ReadonlySet<string>) {
  const x = 290;
  const { x: d, v } = oscilar(t, e.a, e.m, e.k, e.b);
  const y = EQUILIBRIO + d * EO;
  const T = periodo(e.m, e.k);
  let s = teto(x) + `<path d="M150 ${EQUILIBRIO}H430" stroke="#2f9e44" stroke-width="3" stroke-dasharray="9 7"/>${letra('equilíbrio', 152, EQUILIBRIO - 9, 18, '#1b6b2c', 'start')}` + mola(x, TETO, y) + bloco(x, y, e.m);
  if (ver.has('forcas')) s += seta(x + 74, y + 34, 0, -d * e.k * 16, '#7048e8', 'F');
  s += placa(140, 14, 720, 46) + letra(ver.has('periodo') ? `T = 2π · √(m ÷ k) = 2π · √(${num(e.m, 1)} ÷ ${num(e.k)}) = ${num(T, 2)} s` : `Posição: ${num(d * 100, 1)} cm · velocidade: ${num(v, 2)} m/s`, 500, 45, 22, '#364fc7');
  if (ver.has('grafico')) {
    const fim = Math.max(6, t);
    const g = grafico(480, 76, 380, 230, { x: [fim - 6, fim], y: [-0.16, 0.16], nomeX: 'tempo (s)', nomeY: 'posição (cm)', marcasX: [0, 2, 4, 6].map((q) => [fim - 6 + q, num(fim - 6 + q, 1)]), marcasY: [-15, 0, 15].map((q) => [q / 100, num(q)]) });
    s += g.quadro + g.linha(Array.from({ length: 200 }, (_, i) => fim - 6 + (i / 199) * 6).filter((q) => q <= t + 1e-6).map((q) => [q, oscilar(q, e.a, e.m, e.k, e.b).x] as const), '#e8590c');
  }
  if (ver.has('energia')) {
    const [Ep, Ec, E0] = [energiaDaMola(e.k, d), (e.m * v * v) / 2, energiaDaMola(e.k, e.a) || 1];
    s += placa(480, 316, 380, 118) + ([['elástica', Ep, '#7048e8'], ['cinética', Ec, '#1c7ed6'], ['perdida', Math.max(0, E0 - Ep - Ec), '#e8590c']] as const).map(([n, q, c], i) => `${letra(n, 580, 346 + i * 34, 18, '#14182b', 'end')}<rect x="592" y="${331 + i * 34}" width="${(q / E0) * 246}" height="20" fill="${c}"/>`).join('');
  }
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const oscila = cenaAtual() === 'oscila';
  fundo.innerHTML = parede() + (oscila ? cenaOscila(tempo, mostrar) : cenaForca(mostrar));
  alca.setAttribute('display', oscila ? 'inline' : 'none');
  alca.setAttribute('transform', `translate(290 ${EQUILIBRIO + oscilar(tempo, e.a, e.m, e.k, e.b).x * EO})`);
  rotular(`Bloco puxado ${num(e.a * 100, 0)} centímetros. Setas para cima e para baixo mudam.`);
  cs.forEach((c) => c.atualizar());
  cs[2].nos.forEach((n) => (n.hidden = bancada !== 'forca'));
  cs[3].nos.forEach((n) => (n.hidden = bancada !== 'oscila'));
}
palco.marcar('forcas');
palco.iniciar();
