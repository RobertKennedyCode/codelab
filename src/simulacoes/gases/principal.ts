/** Gases (Ensino Médio): PV = nRT e transformações isotérmica, isobárica e isocórica. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, grafico, letra, numero as num, parede, placa } from '../laboratorio';
import { limitar, previsao } from '../mat8/ui';
import { dobrar, emAtm, INICIAL, pressao, trabalho, transformar, type Processo } from './calculos';
import './estilo.css';

type Cena = 'livre' | 'processo';
type Tela = Cena | 'desafio';
const inicial = () => ({ n: 1, t: 300, v: 20, tipo: 'isotermica' as Processo, volume: 20, temp: 300 });
let e = inicial();
let aba: Tela = 'livre';
let bancada: Cena = 'livre';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const relogio = { duracao: 600, porSegundo: 1, passo: 0.25 };
const NOME: Record<Processo, string> = { isotermica: 'Isotérmica', isobarica: 'Isobárica', isocorica: 'Isocórica' };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'gases.html',
  titulo: 'Gases: pressão, volume e temperatura',
  descricao: 'Cilindro com êmbolo e partículas de gás em movimento',
  roteiro: {
    objetivo: 'Relacionar pressão, volume, temperatura e quantidade de gás e explicar as relações pelas batidas das partículas.',
    perguntas: ['Por que apertar o êmbolo aumenta a pressão?', 'Com o êmbolo travado, o que acontece ao aquecer?', 'Por que a temperatura precisa estar em kelvin?', 'Em qual transformação o gás não realiza trabalho?'],
    atividade: 'Com uma seringa sem agulha e tampada, a turma aperta o êmbolo e sente a pressão crescer. Na tela, cada grupo anota P e V em cinco pontos da isotérmica e confere que P · V é constante. O gás é ideal: as partículas não se atraem. A tela mostra uma amostra delas, muito mais devagar que na realidade.',
  },
  abas: [
    { id: 'livre', rotulo: 'Êmbolo livre', relogio, mostrar: [['conta', 'Conta PV = nRT'], ['celsius', 'Temperatura em °C']] },
    { id: 'processo', rotulo: 'Transformações', relogio, mostrar: [['conta', 'Conta'], ['trabalho', 'Trabalho']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['conta', 'Conta'], ['trabalho', 'Trabalho']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); bancada = 'livre'; palco.marcar('conta'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const agora = () => (cenaAtual() === 'livre' ? { p: pressao(e.n, e.t, e.v), v: e.v, t: e.t } : transformar(e.tipo, e.tipo === 'isocorica' ? e.temp : e.volume));
const BASE = 500;
const [ESQ, LARG] = [170, 230];
const alto = (v: number) => v * 7;
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { r: 12, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 32 }));
palco.mundo.append(fundo, alca);
const porVolume = (v: number) => { const x = limitar(Math.round(v), 10, 50); if (cenaAtual() === 'livre') mudar({ v: x }); else if (e.tipo !== 'isocorica') mudar({ volume: limitar(x, 10, 40) }); };
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Êmbolo', aoArrastar: (p) => porVolume((BASE - p.y) / 7), aoMover: (dx, dy) => porVolume(agora().v + dx - dy) });

let grupos = 0;
function controles(c: Cena) {
  const v = deslizante('Volume', { min: 10, max: 50 }, (x) => `${x} L`, (x) => mudar({ v: x }));
  const t = deslizante('Temperatura', { min: 100, max: 600, passo: 10 }, (x) => `${x} K`, (x) => mudar({ t: x }));
  const n = deslizante('Quantidade de gás', { min: 0.5, max: 3, passo: 0.5 }, (x) => `${num(x, 1)} mol`, (x) => mudar({ n: x }));
  const tipo = escolha<Processo>('Transformação', `processo${grupos++}`, [['isotermica', 'Isotérmica (T constante)'], ['isobarica', 'Isobárica (P constante)'], ['isocorica', 'Isocórica (V constante)']], (x) => mudar({ tipo: x, volume: 20, temp: 300 }));
  const volume = deslizante('Levar o volume até', { min: 10, max: 40 }, (x) => `${x} L`, (x) => mudar({ volume: x }));
  const temp = deslizante('Levar a temperatura até', { min: 150, max: 600, passo: 10 }, (x) => `${x} K`, (x) => mudar({ temp: x }));
  const nos = c === 'livre' ? [v.caixa, t.caixa, n.caixa] : [tipo.grupo, volume.caixa, temp.caixa];
  return { nos, atualizar(ativo: boolean) { v.definir(e.v); t.definir(e.t); n.definir(e.n); tipo.marcar(e.tipo); volume.definir(e.volume); temp.definir(e.temp); nos.forEach((x) => (x.hidden = !ativo)); if (ativo && c === 'processo') { volume.caixa.hidden = e.tipo === 'isocorica'; temp.caixa.hidden = e.tipo !== 'isocorica'; } } };
}
const cs = [controles('livre'), controles('processo'), controles('livre'), controles('processo')];
palco.painel('livre').append(...cs[0].nos);
palco.painel('processo').append(...cs[1].nos, botao('Voltar ao estado inicial', () => mudar({ volume: 20, temp: 300 }), 'opcional'));
const p1 = previsao({ pergunta: 'Aperto o êmbolo até a metade do volume, sem mudar a temperatura. A pressão…', opcoes: ['dobra', 'cai pela metade', 'não muda'], certa: 0, explicacao: 'As partículas têm a mesma velocidade, mas batem nas paredes duas vezes mais vezes.' }, () => mudar({ v: 10, t: 300, n: 1 }), 'Apertar');
const p2 = previsao({ pergunta: 'Com o volume travado, a temperatura vai de 300 K para 600 K. A pressão…', opcoes: ['dobra', 'fica 4 vezes maior', 'não muda'], certa: 0, explicacao: 'A pressão é proporcional à temperatura em kelvin. De 27 °C para 327 °C, ela dobra.' }, () => mudar({ tipo: 'isocorica', temp: 600 }), 'Aquecer');
palco.rodape('livre').append(p1.caixa);
palco.rodape('processo').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Sem mudar a temperatura nem a quantidade, faça a pressão cair pela metade.', explicacao: 'Com o dobro do volume, a pressão cai pela metade (lei de Boyle).', conferir: () => e.v === 40 && e.t === 300 && e.n === 1, preparar: em('livre') },
  { enunciado: 'Dobre o volume do gás com a pressão constante e veja a temperatura final.', explicacao: 'V ÷ T é constante: 40 ÷ 600 = 20 ÷ 300. A temperatura chega a 600 K.', conferir: () => e.tipo === 'isobarica' && e.volume === 40, preparar: em('processo') },
  { enunciado: 'Deixe 2 mol de gás com a mesma pressão do começo, sem mudar a temperatura.', explicacao: 'O dobro de gás precisa do dobro de espaço para ter a mesma pressão.', conferir: () => e.n === 2 && e.t === 300 && e.v === 40, preparar: em('livre', { n: 2 }) },
  { enunciado: 'Um pneu esquenta na estrada. A pressão sobe porque as partículas…', opcoes: ['ficam maiores', 'batem mais rápido e mais vezes', 'aumentam em número'], certa: 1, explicacao: 'O volume quase não muda, e a temperatura maior deixa as partículas mais rápidas.', preparar: em('processo', { tipo: 'isocorica' }) },
  { enunciado: 'Escolha a transformação em que o gás não realiza trabalho e leve a pressão ao dobro.', explicacao: 'Na isocórica o êmbolo não anda. Com 600 K, a pressão dobra.', conferir: () => e.tipo === 'isocorica' && e.temp === 600, preparar: em('processo') },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

/** Caminho andado pelas partículas: cresce com a raiz da temperatura e nunca dá saltos. */
let andado = 0;
let antes = 0;
const PARTICULAS = Array.from({ length: 105 }, (_, i) => ({ x: (i * 0.618) % 2, y: (i * 0.367) % 2, vx: 90 * Math.cos(i * 2.4), vy: 90 * Math.sin(i * 2.4) }));
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cenaAtual();
  const g = agora();
  const n = c === 'livre' ? e.n : 1;
  andado += (tempo - antes) * Math.sqrt(g.t / 300) * 1.6;
  antes = tempo;
  const h = alto(g.v);
  const topo = BASE - h;
  const quente = limitar((g.t - 100) / 500, 0, 1);
  const cor = `rgb(${Math.round(60 + 190 * quente)},${Math.round(120 - 40 * quente)},${Math.round(230 - 190 * quente)})`;
  let s = parede() + bancadaDeMadeira(BASE + 34);
  s += `<rect x="${ESQ}" y="${topo}" width="${LARG}" height="${h}" fill="${cor}" fill-opacity=".14"/>`;
  s += PARTICULAS.slice(0, Math.round(n * 35)).map((p) => `<circle cx="${(ESQ + 9 + dobrar(p.x + (p.vx * andado) / (LARG - 18)) * (LARG - 18)).toFixed(1)}" cy="${(BASE - 9 - dobrar(p.y + (p.vy * andado) / (h - 18)) * (h - 18)).toFixed(1)}" r="7" fill="${cor}" stroke="#14182b" stroke-width="1.500"/>`).join('');
  s += `<path d="M${ESQ - 6} 118V${BASE + 6}H${ESQ + LARG + 6}V118" fill="none" stroke="#5c7c99" stroke-width="12" stroke-linejoin="round"/><rect x="${ESQ}" y="${topo - 22}" width="${LARG}" height="22" fill="#868e96" stroke="#14182b" stroke-width="3"/><rect x="${ESQ + LARG / 2 - 11}" y="${topo - 78}" width="22" height="56" fill="#adb5bd" stroke="#14182b" stroke-width="3"/>`;
  s += g.t > 300 ? [-50, 0, 50].map((d) => `<path d="M${ESQ + LARG / 2 + d - 14} ${BASE + 32}q-2-${14 + quente * 16} 14-${18 + quente * 16}q16 ${4} 14 ${18 + quente * 16}z" fill="#ff922b" stroke="#e8590c" stroke-width="3"/>`).join('') : g.t < 300 ? [-60, -20, 20, 60].map((d) => `<rect x="${ESQ + LARG / 2 + d - 15}" y="${BASE + 10}" width="30" height="24" rx="4" fill="#d0ebff" stroke="#4dabf7" stroke-width="3"/>`).join('') : '';
  s += placa(140, 14, 720, 48) + letra(`P = ${num(g.p, 0)} kPa (${num(emAtm(g.p), 2)} atm) · V = ${num(g.v, 0)} L · T = ${mostrar.has('celsius') ? `${num(g.t - 273, 0)} °C` : `${num(g.t, 0)} K`}`, 500, 46, 22, '#364fc7');
  if (c === 'livre') {
    // Manômetro: ponteiro de 0 a 1.500 kPa.
    const a = -210 + limitar(g.p / 1500, 0, 1) * 240;
    const [mx, my] = [640, 236];
    s += `<path d="M${ESQ + LARG + 6} 470H${mx}V${my}" fill="none" stroke="#868e96" stroke-width="12"/><circle cx="${mx}" cy="${my}" r="126" fill="#fff" stroke="#14182b" stroke-width="6"/>${Array.from({ length: 16 }, (_, i) => { const b = ((-210 + i * 16) * Math.PI) / 180; const L = i % 5 ? 10 : 20; return `<path d="M${mx + 114 * Math.cos(b)} ${my + 114 * Math.sin(b)}L${mx + (114 - L) * Math.cos(b)} ${my + (114 - L) * Math.sin(b)}" stroke="${i > 11 ? '#c92a2a' : '#14182b'}" stroke-width="4"/>${i % 5 ? '' : letra(num(i * 100), mx + 76 * Math.cos(b), my + 76 * Math.sin(b) + 6, 18)}`; }).join('')}<path d="M${mx} ${my}L${mx + 96 * Math.cos((a * Math.PI) / 180)} ${my + 96 * Math.sin((a * Math.PI) / 180)}" stroke="#c92a2a" stroke-width="7" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="11" fill="#14182b"/>${letra('kPa', mx, my + 84, 20, '#495057')}`;
    if (mostrar.has('conta')) s += placa(450, 392, 410, 116) + letra('P = n · R · T ÷ V', 655, 426, 22) + letra(`${num(e.n, 1)} · 8,31 · ${e.t} ÷ ${e.v}`, 655, 460, 21, '#495057') + letra(`= ${num(g.p, 0)} kPa`, 655, 493, 22, '#364fc7');
  } else {
    const q = grafico(450, 76, 410, 332, { x: [0, 45], y: [0, 270], nomeX: 'volume (L)', nomeY: 'pressão (kPa)', marcasX: [0, 10, 20, 30, 40].map((v) => [v, String(v)]), marcasY: [0, 100, 200].map((v) => [v, String(v)]) });
    const iso = (t: number, k: string, w: number) => q.linha(Array.from({ length: 81 }, (_, i) => 4 + i / 2).filter((v) => pressao(1, t, v) <= 268).map((v) => [v, pressao(1, t, v)] as const), k, w);
    const caminho = Array.from({ length: 41 }, (_, i) => { const f = i / 40; const x = transformar(e.tipo, e.tipo === 'isocorica' ? 300 + (e.temp - 300) * f : 20 + (e.volume - 20) * f); return [x.v, x.p] as const; });
    s += q.quadro + iso(300, '#ced4da', 3) + iso(g.t, cor, 3);
    if (mostrar.has('trabalho') && e.tipo !== 'isocorica') s += `<polygon points="${q.X(20)},${q.Y(0)} ${caminho.map(([v, p]) => `${q.X(v)},${q.Y(p)}`).join(' ')} ${q.X(g.v)},${q.Y(0)}" fill="#ffd43b" fill-opacity=".5"/>`;
    s += q.linha(caminho, '#e8590c', 6) + `<circle cx="${q.X(20)}" cy="${q.Y(INICIAL.p)}" r="7" fill="#fff" stroke="#14182b" stroke-width="3"/><circle cx="${q.X(g.v)}" cy="${q.Y(g.p)}" r="9" fill="#e8590c" stroke="#14182b" stroke-width="3"/>`;
    const w = trabalho(e.tipo, g);
    if (mostrar.has('conta')) s += placa(450, 418, 410, 50) + letra(e.tipo === 'isotermica' ? `P · V = ${num(g.p, 0)} · ${num(g.v)} = ${num(g.p * g.v, 0)}` : e.tipo === 'isobarica' ? `V ÷ T = ${num(g.v)} ÷ ${num(g.t, 0)} = ${num(g.v / g.t, 3)}` : `P ÷ T = ${num(g.p, 0)} ÷ ${num(g.t, 0)} = ${num(g.p / g.t, 2)}`, 655, 450, 20, '#364fc7');
    if (mostrar.has('trabalho')) s += placa(450, 476, 410, 50) + letra(`${NOME[e.tipo]}: trabalho = ${num(w, 0)} J`, 655, 508, 20, '#8a5300');
  }
  fundo.innerHTML = s;
  alca.setAttribute('display', c === 'processo' && e.tipo === 'isocorica' ? 'none' : 'inline');
  alca.setAttribute('transform', `translate(${ESQ + LARG / 2} ${topo - 78})`);
  rotular(`Êmbolo: ${num(g.v, 0)} litros. Setas mudam o volume.`);
  cs.forEach((x, i) => x.atualizar(i < 2 || bancada === (i === 2 ? 'livre' : 'processo')));
}
palco.marcar('conta');
palco.iniciar();
