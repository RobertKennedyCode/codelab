/** Lançamento de projéteis (Ensino Médio): lançar, comparar trajetórias e separar os movimentos. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { alcance, alturaMaxima, em, LUGARES, tempoDeQueda, tempoDeVoo, TORRE, type Lugar } from './calculos';
import './estilo.css';

type Cena = 'lancar' | 'queda';
type Tela = Cena | 'desafio';
const inicial = () => ({ v: 20, ang: 45, lugar: LUGARES[0] as Lugar, vx: 15, passadas: [] as Array<{ v: number; ang: number }> });
let e = inicial();
let aba: Tela = 'lancar';
let bancada: Cena = 'lancar';
let alvo = 0;
let pousou = false;
const CHAO = 490;
const X0 = 170;
const QUEDA = 7.6; // unidades do desenho por metro na aba Queda livre

// O relógio muda com o lançamento: a animação dura de 2 a 6 segundos em qualquer lugar.
const tempoLancar = { duracao: 1, porSegundo: 1, passo: 0.1 };
const tempoQueda = { duracao: tempoDeQueda(TORRE, 9.8), porSegundo: 0.8, passo: 0.5 };
const calibrar = () => {
  const d = tempoDeVoo(e.v, e.ang, e.lugar.g);
  Object.assign(tempoLancar, { duracao: d, porSegundo: Math.max(1, d / 5), passo: d / 8 });
};
calibrar();
const segundos = (t: number) => `${t.toFixed(2).replace('.', ',')} s`;
const verLancar: Array<[string, string]> = [['vetores', 'Velocidades'], ['medidas', 'Alcance e altura'], ['rastros', 'Lançamentos anteriores']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'projeteis.html',
  titulo: 'Lançamento de projéteis',
  descricao: 'Canhão em um campo com régua de distância, e torre com duas bolas em queda',
  roteiro: {
    objetivo: 'Interpretar o lançamento oblíquo como a composição de um movimento horizontal uniforme e um vertical com aceleração constante, e prever alcance, altura e tempo de voo.',
    perguntas: ['O que acontece com a velocidade horizontal durante o voo? E com a vertical?', 'Por que dois ângulos diferentes podem dar o mesmo alcance?', 'No ponto mais alto, a velocidade do projétil é zero?', 'Como o resultado mudaria se houvesse resistência do ar?'],
    atividade: 'Cada grupo mede o alcance para 15°, 30°, 45°, 60° e 75° com a mesma velocidade, monta a tabela, faz o gráfico alcance × ângulo e compara com v²·sen(2θ)/g. Depois resolve um lançamento no caderno e confere na tela. O modelo despreza a resistência do ar, trata a bola como um ponto e usa g constante: 9,8 m/s² na Terra, 3,7 em Marte e 1,6 na Lua. Bola e canhão estão fora de escala.',
  },
  abas: [
    { id: 'lancar', rotulo: 'Lançar', relogio: tempoLancar, mostrar: verLancar, cronometro: segundos, cronometroADireita: true },
    { id: 'queda', rotulo: 'Queda', relogio: tempoQueda, mostrar: [['niveis', 'Mesma altura'], ['vetores', 'Velocidades']], cronometro: segundos, cronometroADireita: true },
    { id: 'desafio', rotulo: 'Desafio', relogio: tempoLancar, mostrar: verLancar },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; pousou = false; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    alvo = 0;
    bancada = 'lancar';
    recalibrar();
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
/** Volta a bola ao canhão com os novos valores. */
function recalibrar() {
  calibrar();
  pousou = false;
  r.pausar();
  r.configurar(aba === 'queda' || (aba === 'desafio' && bancada === 'queda') ? tempoQueda : tempoLancar);
}
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); recalibrar(); };
function lancar() {
  r.voltar();
  pousou = false;
  if (semMovimento()) r.irPara(r.duracao);
  else r.tocar();
}

const fundo = svg('g');
const boca = svg('g', {}, svg('circle', { r: 12, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, boca);
const mirar = (ang: number) => mudar({ ang: limitar(Math.round(ang), 10, 80) });
const rotular = arrastavel(palco.cena, boca, {
  rotulo: 'Boca do canhão',
  aoArrastar: (p) => mirar((Math.atan2(CHAO - 14 - p.y, Math.max(1, p.x - X0)) * 180) / Math.PI),
  aoMover: (dx, dy) => mirar(e.ang - dy - dx),
});

/* ---------- Controles ---------- */
function controles(nome: string) {
  const vel = deslizante('Velocidade', { min: 10, max: 30 }, (v) => `${v} m/s`, (v) => mudar({ v }));
  const ang = deslizante('Ângulo', { min: 10, max: 80 }, (v) => `${v}°`, (a) => mudar({ ang: a }));
  const onde = escolha<Lugar['id']>('Onde', `tres-${nome}`, LUGARES.map((l) => [l.id, l.nome]), (id) => mudar({ lugar: LUGARES.find((l) => l.id === id)!, passadas: [] }));
  onde.grupo.classList.add('tres');
  const ir = botao('Lançar', lancar);
  return { nos: [vel.caixa, ang.caixa, onde.grupo, ir], atualizar() { vel.definir(e.v); ang.definir(e.ang); onde.marcar(e.lugar.id); } };
}
const c1 = controles('lancar');
const c2 = controles('desafio');
const limpar = botao('Apagar trajetórias', () => mudar({ passadas: [] }), 'opcional');
palco.painel('lancar').append(...c1.nos, limpar);
const horizontal = deslizante('Velocidade da bola azul', { min: 5, max: 25 }, (v) => `${v} m/s`, (vx) => { e.vx = vx; r.voltar(); });
palco.painel('queda').append(horizontal.caixa, botao('Soltar as duas', lancar));
const p1 = previsao({ pergunta: 'Com a mesma velocidade, qual ângulo leva a bola mais longe?', opcoes: ['30°', '45°', '60°'], certa: 1, explicacao: 'O alcance é v²·sen(2θ)/g, máximo quando 2θ = 90°. Repare que 30° e 60° caem no mesmo lugar.' }, () => {
  mudar({ v: 25, ang: 45, lugar: LUGARES[0], passadas: [{ v: 25, ang: 30 }, { v: 25, ang: 60 }] });
  palco.marcar('rastros');
  lancar();
}, 'Lançar e observar');
palco.rodape('lancar').append(p1.caixa);
const p2 = previsao({ pergunta: 'Uma bola é solta e outra é lançada na horizontal, da mesma altura e ao mesmo tempo. Qual chega primeiro ao chão?', opcoes: ['A que foi solta', 'A que foi lançada', 'As duas juntas'], certa: 2, explicacao: 'A velocidade horizontal não interfere na queda: as duas têm a mesma velocidade vertical em cada instante.' }, () => { palco.marcar('niveis'); lancar(); }, 'Soltar e observar');
palco.rodape('queda').append(p2.caixa);

/* ---------- Desafios ---------- */
const comAlvo = (d: number) => () => { bancada = 'lancar'; alvo = d; mudar({ v: 15, ang: 45, lugar: LUGARES[0], passadas: [] }); };
const acertou = () => pousou && Math.abs(alcance(e.v, e.ang, e.lugar.g) - alvo) <= 1;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Acerte o alvo a 40 m. Lance e confira.', explicacao: 'Uma solução é 20 m/s a 45°, com alcance de 40,8 m. A tolerância é de 1 m.', conferir: acertou, preparar: comAlvo(40) },
  { enunciado: 'Acerte o alvo a 60 m com um ângulo maior que 50°.', explicacao: 'Por exemplo, 25 m/s a 55°. O ângulo complementar, 35°, dá o mesmo alcance.', conferir: () => acertou() && e.ang > 50, preparar: comAlvo(60) },
  { enunciado: 'No ponto mais alto da trajetória oblíqua, o que é zero?', opcoes: ['A aceleração', 'A velocidade vertical', 'A velocidade horizontal'], certa: 1, explicacao: 'A horizontal continua a mesma, e a aceleração é sempre g, para baixo.', preparar: comAlvo(0) },
  { enunciado: 'Mesma velocidade e mesmo ângulo: na Lua (g = 1,6), o alcance é cerca de…', opcoes: ['6 vezes o da Terra', '2 vezes o da Terra', 'igual ao da Terra'], certa: 0, explicacao: 'O alcance é inversamente proporcional a g: 9,8 ÷ 1,6 ≈ 6.', preparar: comAlvo(0) },
  { enunciado: 'Uma bola sai na horizontal, a 15 m/s, de 45 m de altura. Qual é a distância até o ponto de queda? (g = 9,8)', opcoes: ['cerca de 45 m', 'cerca de 15 m', 'cerca de 30 m'], certa: 0, explicacao: 'A queda dura cerca de 3 s, e 15 × 3 = 45 m.', preparar: () => { bancada = 'queda'; e.vx = 15; recalibrar(); } },
]));
palco.painel('desafio').append(trilha.caixa, ...c2.nos);

/* ---------- Desenho ---------- */
const ceus: Record<Lugar['id'], [ceu: string, longe: string, chao: string]> = { terra: ['#cfe8fa', '#a9dba9', '#69b36c'], marte: ['#f3c9a5', '#d9905f', '#b5562b'], lua: ['#10142b', '#5c6370', '#9aa1ab'] };
function paisagem(id: Lugar['id']) {
  const [ceu, longe, chao] = ceus[id];
  const enfeite = id === 'lua' ? Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % 1100 - 50}" cy="${(i * 53) % 330}" r="${1 + (i % 3) * 0.6}" fill="#fff"/>`).join('') + '<circle cx="800" cy="95" r="34" fill="#4dabf7"/><path d="M780 82q16-10 26 2t-4 18q-14 4-22-20zM812 104q12-2 12 10-12 8-12-10z" fill="#51a866"/>'
    : id === 'terra' ? [[260, 80], [610, 55], [900, 120]].map(([x, y]) => `<g fill="#fff"><ellipse cx="${x}" cy="${y}" rx="52" ry="16"/><circle cx="${x - 14}" cy="${y - 13}" r="19"/><circle cx="${x + 14}" cy="${y - 17}" r="24"/></g>`).join('') : '<circle cx="790" cy="90" r="20" fill="#fff4d6"/>';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${ceu}"/>${enfeite}<path d="M-800 ${CHAO}Q-200 ${CHAO - 110} 220 ${CHAO - 40}T800 ${CHAO - 60}T1800 ${CHAO}z" fill="${longe}"/><rect x="-2000" y="${CHAO}" width="5000" height="2000" fill="${chao}"/>`;
}
const regua = (escala: number, passo: number, cor: string) => Array.from({ length: Math.floor(690 / (passo * escala)) + 1 }, (_, i) => `<path d="M${X0 + i * passo * escala} ${CHAO}v16" stroke="${cor}" stroke-width="3"/>${letra(`${i * passo}`, X0 + i * passo * escala, CHAO + 38, 20, cor)}`).join('') + letra('distância (m)', 500, CHAO + 68, 20, cor);
const seta = (x: number, y: number, dx: number, dy: number, cor: string) => {
  if (Math.hypot(dx, dy) < 6) return '';
  const a = Math.atan2(dy, dx);
  const [fx, fy] = [x + dx, y + dy];
  return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-13 * Math.cos(a - 0.45)} ${-13 * Math.sin(a - 0.45)}M${fx} ${fy}l${-13 * Math.cos(a + 0.45)} ${-13 * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
};
const caminho = (v: number, ang: number, g: number, ate: number, k: number) => Array.from({ length: 61 }, (_, i) => { const p = em(v, ang, g, (ate * i) / 60); return `${(X0 + p.x * k).toFixed(1)},${(CHAO - Math.max(0, p.y) * k).toFixed(1)}`; }).join(' ');

function cenaLancar(t: number, ver: ReadonlySet<string>) {
  const { v, ang, lugar } = e;
  const { g, escala: k } = lugar;
  const cor = lugar.id === 'lua' ? '#14182b' : '#14182b';
  const p = em(v, ang, g, t);
  const [x, y] = [X0 + p.x * k, CHAO - Math.max(0, p.y) * k];
  let s = paisagem(lugar.id) + regua(k, lugar.id === 'terra' ? 10 : lugar.id === 'marte' ? 25 : 50, cor);
  if (alvo && aba === 'desafio') s += `<g transform="translate(${X0 + alvo * k} ${CHAO})"><ellipse rx="26" ry="8" fill="#fff" stroke="#c92a2a" stroke-width="5"/><ellipse rx="10" ry="3" fill="#c92a2a"/><path d="M0 0V-58l30 11-30 11" fill="#c92a2a" stroke="#14182b" stroke-width="3"/></g>`;
  if (ver.has('rastros')) s += e.passadas.map((q) => `<polyline points="${caminho(q.v, q.ang, g, tempoDeVoo(q.v, q.ang, g), k)}" fill="none" stroke="${lugar.id === 'lua' ? '#ced4da' : '#495057'}" stroke-width="3" stroke-dasharray="4 8"/>${letra(`${q.ang}°`, X0 + (alcance(q.v, q.ang, g) * k) / 2, CHAO - alturaMaxima(q.v, q.ang, g) * k - 10, 19, lugar.id === 'lua' ? '#fff' : '#14182b')}`).join('');
  s += `<polyline points="${caminho(v, ang, g, t, k)}" fill="none" stroke="#e8590c" stroke-width="5"/>`;
  s += `<g transform="translate(${X0} ${CHAO - 14})"><g transform="rotate(${-ang})"><rect x="-22" y="-15" width="80" height="30" rx="9" fill="#343a40" stroke="#14182b" stroke-width="3"/><rect x="50" y="-18" width="12" height="36" rx="4" fill="#495057" stroke="#14182b" stroke-width="3"/></g><circle r="19" fill="#7a4a21" stroke="#14182b" stroke-width="4"/><circle r="5" fill="#14182b"/></g>`;
  if (t > 0) s += `<circle cx="${x}" cy="${y}" r="11" fill="#212529" stroke="#fff" stroke-width="3"/>`;
  if (ver.has('vetores') && t > 0) s += seta(x, y, p.vx * 3.2, 0, '#1864ab') + seta(x, y, 0, -p.vy * 3.2, '#c92a2a') + placa(330, 14, 360, 66) + letra(`horizontal: ${num(p.vx, 1)} m/s`, 510, 40, 20, '#1864ab') + letra(`vertical: ${num(p.vy, 1).replace('-', '−')} m/s`, 510, 68, 20, '#c92a2a');
  if (ver.has('medidas') && pousou) s += placa(250, 88, 520, 42) + letra(`alcance ${num(alcance(v, ang, g), 1)} m · altura ${num(alturaMaxima(v, ang, g), 1)} m · ${num(tempoDeVoo(v, ang, g), 1)} s`, 510, 116, 20);
  return s;
}
function cenaQueda(t: number, ver: ReadonlySet<string>) {
  const topo = CHAO - TORRE * QUEDA;
  const y = (q: number) => CHAO - Math.max(0, TORRE - 4.9 * q * q) * QUEDA;
  let s = paisagem('terra') + regua(QUEDA, 10, '#14182b') + `<rect x="${X0 - 38}" y="${topo + 12}" width="44" height="${CHAO - topo - 12}" fill="#c2622d" stroke="#14182b" stroke-width="3"/><path d="${Array.from({ length: 10 }, (_, i) => `M${X0 - 38} ${topo + 46 + i * 33}h44`).join('')}" stroke="#8a3f18" stroke-width="3"/><rect x="${X0 - 48}" y="${topo + 4}" width="72" height="12" rx="4" fill="#495057" stroke="#14182b" stroke-width="3"/>${letra('45 m', X0 - 14, topo - 14, 20)}`;
  const foto = (q: number, op: number) => `<g opacity="${op}">${ver.has('niveis') ? `<path d="M${X0 + 16} ${y(q)}H${X0 + 16 + e.vx * q * QUEDA}" stroke="#5f3dc4" stroke-width="2.5" stroke-dasharray="6 6"/>` : ''}<circle cx="${X0 + 16}" cy="${y(q)}" r="11" fill="#e03131" stroke="#14182b" stroke-width="3"/><circle cx="${X0 + 16 + e.vx * q * QUEDA}" cy="${y(q)}" r="11" fill="#1c7ed6" stroke="#14182b" stroke-width="3"/></g>`;
  for (let q = 0; q < t; q += 0.5) s += foto(q, 0.4);
  s += foto(t, 1);
  if (ver.has('vetores') && t > 0) for (const x of [X0 + 16, X0 + 16 + e.vx * t * QUEDA]) s += seta(x, y(t), 0, 9.8 * t * 2.6, '#c92a2a') + (x > X0 + 16 ? seta(x, y(t), e.vx * 2.6, 0, '#1864ab') : '');
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  if (cena === 'lancar' && !pousou && tempo > 0 && tempo >= tempoLancar.duracao - 1e-9) {
    pousou = true;
    if (!e.passadas.some((p) => p.v === e.v && p.ang === e.ang)) e.passadas = [...e.passadas.slice(-4), { v: e.v, ang: e.ang }];
  }
  fundo.innerHTML = cena === 'lancar' ? cenaLancar(tempo, mostrar) : cenaQueda(tempo, mostrar);
  boca.setAttribute('display', cena === 'lancar' ? 'inline' : 'none');
  const a = (e.ang * Math.PI) / 180;
  boca.setAttribute('transform', `translate(${X0 + 78 * Math.cos(a)} ${CHAO - 14 - 78 * Math.sin(a)})`);
  rotular(`Boca do canhão a ${e.ang} graus. Setas mudam o ângulo.`);
  c1.atualizar();
  c2.atualizar();
  c2.nos.forEach((n) => (n.hidden = bancada !== 'lancar'));
  horizontal.definir(e.vx);
  limpar.disabled = !e.passadas.length;
}
palco.iniciar();
r.pausar();
