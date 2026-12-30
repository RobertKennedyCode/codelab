/** Soma de ondas (Ensino Médio): senos, harmônicos e séries de Fourier com círculos. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, numero as num, placa } from '../laboratorio';
import { previsao } from '../mat8/ui';
import { ideal, parcelas, somar, type Forma } from './calculos';
import './estilo.css';

type Cena = 'somar' | 'circulos';
type Tela = Cena | 'desafio';
const inicial = () => ({ a: [1, 0, 0, 0, 0], alvo: null as number[] | null, forma: 'quadrada' as Forma, k: 3 });
let e = inicial();
let aba: Tela = 'somar';
let bancada: Cena = 'somar';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const CORES = ['#1c7ed6', '#2f9e44', '#e8590c', '#7048e8', '#c2255c'];
const relogio = { duracao: 600, porSegundo: 1, passo: 0.1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'soma-de-ondas.html',
  titulo: 'Soma de ondas',
  descricao: 'Ondas em forma de seno que se somam, e círculos que giram desenhando uma onda',
  roteiro: {
    objetivo: 'Somar funções seno ponto a ponto, reconhecer amplitude e frequência e perceber que ondas de várias formas podem ser feitas só com senos.',
    perguntas: ['Como duas ondas podem se cancelar em um ponto?', 'O que muda na soma quando acrescento uma onda mais rápida?', 'Como senos lisos conseguem fazer uma onda quadrada, com cantos?', 'Por que a mesma nota soa diferente no violão e na flauta?'],
    atividade: 'Cada dupla desenha sen(x) e sen(2x) em papel milimetrado, soma as alturas em oito pontos e liga a curva. Depois confere na primeira aba. Fale das aplicações: música digital, imagens comprimidas e exames médicos usam essa ideia, de Joseph Fourier. A velocidade dos círculos foi escolhida para ser fácil de ver.',
  },
  abas: [
    { id: 'somar', rotulo: 'Somar', mostrar: [['parcelas', 'Cada onda'], ['formula', 'Fórmula']] },
    { id: 'circulos', rotulo: 'Círculos', relogio, mostrar: [['ideal', 'Onda ideal'], ['formula', 'Fórmula']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['parcelas', 'Cada onda'], ['ideal', 'Onda ideal'], ['formula', 'Fórmula']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); bancada = 'somar'; palco.marcar('parcelas'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
let grupos = 0;
function controles(c: Cena) {
  const d = [0, 1, 2, 3, 4].map((i) => deslizante(i ? `Amplitude de sen(${i + 1}x)` : 'Amplitude de sen(x)', { min: -1, max: 1, passo: 0.1 }, (v) => num(v, 1), (v) => mudar({ a: e.a.map((x, j) => (j === i ? v : x)) })));
  const f = escolha<Forma>('Onda', `duas-colunas onda${grupos++}`, [['quadrada', 'Quadrada'], ['triangular', 'Triangular'], ['serra', 'Serra']], (v) => mudar({ forma: v }));
  const k = deslizante('Número de círculos', { min: 1, max: 20 }, (v) => String(v), (v) => mudar({ k: v }));
  return { nos: (c === 'somar' ? d.map((x) => x.caixa) : [f.grupo, k.caixa]) as HTMLElement[], atualizar() { d.forEach((x, i) => x.definir(e.a[i])); f.marcar(e.forma); k.definir(e.k); } };
}
const cs = [controles('somar'), controles('circulos'), controles('somar'), controles('circulos')];
palco.painel('somar').append(...cs[0].nos, botao('Zerar todas', () => mudar({ a: [0, 0, 0, 0, 0] }), 'opcional'));
palco.painel('circulos').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'Somo sen(x) com −sen(x). O que aparece?', opcoes: ['Uma onda com o dobro da altura', 'Uma reta em zero', 'Uma onda mais rápida'], certa: 1, explicacao: 'Em cada ponto, uma sobe o que a outra desce. É o truque dos fones que cancelam o ruído.' }, () => mudar({ a: [0, 0, 0, 0, 0] }), 'Ver a soma');
const p2 = previsao({ pergunta: 'Se eu usar cada vez mais círculos, a onda desenhada…', opcoes: ['vira uma confusão', 'chega cada vez mais perto da onda quadrada', 'fica cada vez mais alta'], certa: 1, explicacao: 'Cada círculo corrige um pouco. Perto dos cantos sobra uma pontinha, que fica mais fina, mas não some.' }, () => { mudar({ k: 15, forma: 'quadrada' }); palco.marcar('ideal'); }, 'Usar 15 círculos');
palco.rodape('somar').append(p1.caixa);
palco.rodape('circulos').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const igual = () => e.alvo !== null && e.alvo.every((v, i) => Math.abs(v - e.a[i]) < 0.01);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça a soma ficar igual à linha tracejada: ela usa sen(x) e sen(3x).', explicacao: 'É sen(x) + 0,5 · sen(3x).', conferir: igual, preparar: em('somar', { alvo: [1, 0, 0.5, 0, 0] }) },
  { enunciado: 'A linha tracejada é uma onda só, rápida: descubra qual é e a sua amplitude.', explicacao: 'Entre 0 e 2π há 4 ondas completas: é sen(4x), com amplitude 0,8.', conferir: igual, preparar: em('somar', { alvo: [0, 0, 0, 0.8, 0] }) },
  { enunciado: 'Faça a soma ficar igual à linha tracejada: ela usa sen(x) e sen(2x), e uma delas está invertida.', explicacao: 'É sen(x) − 0,5 · sen(2x): começa a parecer um dente de serra.', conferir: igual, preparar: em('somar', { alvo: [1, -0.5, 0, 0, 0] }) },
  { enunciado: 'Desenhe a onda triangular com 5 círculos.', explicacao: 'Na triangular, as parcelas diminuem depressa: com poucos círculos ela já fica ótima.', conferir: () => e.forma === 'triangular' && e.k === 5, preparar: em('circulos') },
  { enunciado: 'A função sen(3x), entre 0 e 2π, faz quantas ondas completas?', opcoes: ['1', '3', '6'], certa: 1, explicacao: 'O número que multiplica x diz quantas vezes a onda se repete em 2π.', preparar: em('somar', { a: [0, 0, 1, 0, 0] }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

const [X0, L] = [160, 680];
const curva = (f: (x: number) => number, y: number, k: number) => Array.from({ length: 241 }, (_, i) => `${(X0 + (i / 240) * L).toFixed(1)},${(y - f((i / 240) * 4 * Math.PI) * k).toFixed(1)}`).join(' ');
function cenaSomar(ver: ReadonlySet<string>) {
  const ativas = e.a.map((v, i) => ({ v, i })).filter(({ v }) => v !== 0);
  const cima = ver.has('parcelas');
  const [y1, y2] = [154, cima ? 388 : 300];
  const alt = cima ? 46 : 62;
  let s = '';
  const eixo = (y: number, h: number) => placa(140, y - h, 720, 2 * h) + `<path d="M${X0} ${y}H${X0 + L}" stroke="#868e96" stroke-width="2"/>${[1, 2, 3, 4].map((q) => `<path d="M${X0 + (q * L) / 4} ${y - h + 8}V${y + h - 8}" stroke="#dee2e6" stroke-width="2"/>`).join('')}`;
  if (cima) s += eixo(y1, 82) + ativas.map(({ v, i }) => `<polyline points="${curva((x) => v * Math.sin((i + 1) * x), y1, 68)}" fill="none" stroke="${CORES[i]}" stroke-width="4"/>`).join('');
  s += eixo(y2, cima ? 128 : 206) + ['π', '2π', '3π', '4π'].map((q, i) => letra(q, X0 + ((i + 1) * L) / 4 - (i === 3 ? 10 : 0), y2 + (cima ? 120 : 196), 18, '#495057')).join('');
  if (e.alvo) s += `<polyline points="${curva((x) => somar(e.alvo!, x), y2, alt)}" fill="none" stroke="#868e96" stroke-width="7" stroke-dasharray="12 9"/>`;
  s += `<polyline points="${curva((x) => somar(e.a, x), y2, alt)}" fill="none" stroke="#14182b" stroke-width="6" stroke-linejoin="round"/>`;
  s += placa(140, 14, 720, 46) + letra(igual() ? 'As duas ondas são iguais!' : cima ? 'Em cima, cada onda. Embaixo, a soma de todas.' : 'Soma das ondas', 500, 45, 21, igual() ? '#1b6b2c' : '#364fc7');
  if (ver.has('formula')) s += placa(140, 528, 720, 56) + letra(`y = ${ativas.map(({ v, i }, j) => `${v < 0 ? (j ? ' − ' : '−') : j ? ' + ' : ''}${Math.abs(v) === 1 ? '' : `${num(Math.abs(v), 1)} · `}sen(${i ? i + 1 : ''}x)`).join('') || '0'}`, 500, 563, ativas.length > 3 ? 18 : 22);
  return s;
}
function cenaCirculos(t: number, ver: ReadonlySet<string>) {
  const R = 78;
  const [cx, cy, onda] = [262, 290, 420];
  const p = parcelas(e.forma, e.k);
  const w = t * 1.4;
  let [x, y] = [cx, cy];
  let s = placa(140, 76, 720, 428);
  for (const { n, a } of p) {
    const raio = Math.abs(a) * R;
    const ang = n * w + (a < 0 ? Math.PI : 0);
    const [nx, ny] = [x + raio * Math.cos(ang), y - raio * Math.sin(ang)];
    if (raio > 1) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${raio.toFixed(1)}" fill="#1c7ed6" fill-opacity=".06" stroke="#74a7dd" stroke-width="2.500"/>`;
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="#14182b" stroke-width="3"/>`;
    [x, y] = [nx, ny];
  }
  const f = (u: number) => p.reduce((q, { n, a }) => q + a * Math.sin(n * u), 0);
  const pts = Array.from({ length: 281 }, (_, i) => (i / 280) * 420);
  s += `<path d="M${onda} ${cy}H846M${onda} 150V430" stroke="#adb5bd" stroke-width="2"/>`;
  if (ver.has('ideal')) s += `<polyline points="${pts.map((d) => `${onda + d},${(cy - ideal(e.forma, w - d / 34) * R).toFixed(1)}`).join(' ')}" fill="none" stroke="#ffa94d" stroke-width="7" opacity=".7"/>`;
  s += `<polyline points="${pts.map((d) => `${onda + d},${(cy - f(w - d / 34) * R).toFixed(1)}`).join(' ')}" fill="none" stroke="#e8590c" stroke-width="5" stroke-linejoin="round"/><path d="M${x} ${y}H${onda}" stroke="#c92a2a" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${x}" cy="${y}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/><circle cx="${onda}" cy="${y}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  s += placa(140, 14, 720, 48) + letra(`${e.k} ${e.k === 1 ? 'círculo girando' : 'círculos girando, um na ponta do outro'}`, 500, 46, 22, '#364fc7');
  if (ver.has('formula')) s += placa(140, 516, 720, 66) + letra(`y = ${p.slice(0, 4).map(({ n, a }, j) => `${a < 0 ? (j ? ' − ' : '−') : j ? ' + ' : ''}${num(Math.abs(a), 2)} · sen(${n === 1 ? '' : n}x)`).join('')}${p.length > 4 ? ' + …' : ''}`, 500, 556, 19);
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cenaAtual();
  fundo.innerHTML = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>` + (c === 'somar' ? cenaSomar(mostrar) : cenaCirculos(tempo, mostrar));
  cs.forEach((x) => x.atualizar());
  cs[2].nos.forEach((n) => (n.hidden = bancada !== 'somar'));
  cs[3].nos.forEach((n) => (n.hidden = bancada !== 'circulos'));
}
palco.marcar('parcelas');
palco.iniciar();
