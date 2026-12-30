/** Pêndulo (Ensino Médio): período, energia e o caos do pêndulo duplo. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { duplo, em, energias, LUGARES, PASSO, periodo, periodoReal, separacao, simples, type Lugar } from './calculos';
import './estilo.css';

type Cena = 'simples' | 'duplo';
type Tela = Cena | 'desafio';
const DURA = { simples: 60, duplo: 30 };
const inicial = () => ({ l: 1, m: 1, ang: 20, lugar: LUGARES[0] as Lugar, a1: 120, dif: 0.1 });
let e = inicial();
let aba: Tela = 'simples';
let bancada: Cena = 'simples';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const relS = { duracao: DURA.simples, porSegundo: 1, passo: 0.1 };
const relD = { duracao: DURA.duplo, porSegundo: 1, passo: 0.1 };
const verS: Array<[string, string]> = [['formula', 'Período'], ['energia', 'Energia'], ['grafico', 'Gráfico do ângulo'], ['forcas', 'Forças']];
const verD: Array<[string, string]> = [['rastro', 'Rastro'], ['distancia', 'Gráfico da distância']];
const segundos = (t: number) => `${num(t, 1)} s`;
let caminho = simples(1, 9.8, 20, DURA.simples);
let gemeos = [duplo(1, 9.8, 120, 120, DURA.duplo), duplo(1, 9.8, 120.1, 120, DURA.duplo)];

const palco = montarPalco<Tela>(document.body, {
  pagina: 'pendulo.html',
  titulo: 'Pêndulo: do relógio ao caos',
  descricao: 'Pêndulo simples e dois pêndulos duplos soltos quase do mesmo lugar',
  roteiro: {
    objetivo: 'Descobrir de que depende o período do pêndulo, acompanhar as trocas de energia e reconhecer um sistema sensível às condições iniciais.',
    perguntas: ['Dobrar a massa muda o período? E dobrar o comprimento?', 'Em que ponto a velocidade é maior? E a tração no fio?', 'Por que um relógio de pêndulo atrasaria na Lua?', 'Se o pêndulo duplo segue as leis de Newton, por que é tão difícil prever onde ele estará?'],
    atividade: 'Cada grupo mede com o cronômetro o tempo de 10 oscilações para quatro comprimentos, divide por 10 e faz o gráfico de T² por L. Depois, repete com um barbante e uma porca, calcula g pela inclinação e compara com 9,8 m/s². O modelo não tem atrito, o fio não tem massa e, no pêndulo duplo, as hastes e as massas são iguais.',
  },
  abas: [
    { id: 'simples', rotulo: 'Pêndulo', relogio: relS, mostrar: verS, cronometro: segundos },
    { id: 'duplo', rotulo: 'Pêndulo duplo', relogio: relD, mostrar: verD },
    { id: 'desafio', rotulo: 'Desafio', relogio: relS, mostrar: [...verS, ...verD], cronometro: segundos },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; recomecar(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'simples';
    recomecar();
    palco.marcar('rastro');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
/** Solta de novo do repouso, com os valores atuais. */
function recomecar() {
  if (cenaAtual() === 'simples') caminho = simples(e.l, e.lugar.g, e.ang, DURA.simples);
  else gemeos = [duplo(1, 9.8, e.a1, e.a1, DURA.duplo), duplo(1, 9.8, e.a1 + e.dif, e.a1, DURA.duplo)];
  const andava = r.tocando;
  r.voltar();
  if (aba === 'desafio') r.configurar(bancada === 'simples' ? relS : relD);
  if (andava) r.tocar();
}
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); recomecar(); palco.atualizar(); };

const PINO = { x: 400, y: 70 };
/** 3 m ocupam 420 unidades. */
const K = 140;
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { class: 'pega', r: 34 }));
palco.mundo.append(fundo, alca);
const inclinar = (a: number) => mudar(cenaAtual() === 'simples' ? { ang: limitar(Math.round(a), -80, 80) } : { a1: limitar(Math.round(Math.abs(a)), 5, 170) });
const rotular = arrastavel(palco.cena, alca, {
  rotulo: 'Peso do pêndulo',
  aoArrastar: (p) => inclinar((Math.atan2(p.x - (cenaAtual() === 'simples' ? PINO.x : 500), p.y - (cenaAtual() === 'simples' ? PINO.y : 300)) * 180) / Math.PI),
  aoMover: (dx, dy) => inclinar((cenaAtual() === 'simples' ? e.ang : e.a1) + (dx - dy) * 5),
});

/* ---------- Controles ---------- */
function controlesSimples() {
  const l = deslizante('Comprimento', { min: 0.25, max: 3, passo: 0.05 }, (v) => `${num(v, 2)} m`, (v) => mudar({ l: v }));
  const m = deslizante('Massa', { min: 0.5, max: 5, passo: 0.5 }, (v) => `${num(v, 1)} kg`, (v) => mudar({ m: v }));
  const a = deslizante('Ângulo inicial', { min: -80, max: 80 }, (v) => `${num(v)}°`, (v) => mudar({ ang: v }));
  const onde = escolha<string>('Onde', `grade-lugares lugar${contador++}`, LUGARES.map((x) => [x.id, x.nome]), (id) => mudar({ lugar: LUGARES.find((x) => x.id === id)! }));
  return { nos: [l.caixa, m.caixa, a.caixa, onde.grupo], atualizar() { l.definir(e.l); m.definir(e.m); a.definir(e.ang); onde.marcar(e.lugar.id); } };
}
let contador = 0;
const c1 = controlesSimples();
const c2 = controlesSimples();
const quanto = deslizante('Ângulo inicial', { min: 5, max: 170, passo: 5 }, (v) => `${v}°`, (v) => mudar({ a1: v }));
const quantoD = deslizante('Ângulo inicial', { min: 5, max: 170, passo: 5 }, (v) => `${v}°`, (v) => mudar({ a1: v }));
const difere = deslizante('Diferença entre os dois', { min: 0, max: 2, passo: 0.1 }, (v) => `${num(v, 1)}°`, (v) => mudar({ dif: v }));
palco.painel('simples').append(...c1.nos);
palco.painel('duplo').append(botao('Soltar os dois', () => { r.voltar(); r.tocar(); }), quanto.caixa, difere.caixa);
const p1 = previsao({ pergunta: 'Você troca a bola de 1 kg por uma de 5 kg, com o mesmo fio. O período…', opcoes: ['aumenta', 'diminui', 'não muda'], certa: 2, explicacao: 'O peso é 5 vezes maior, mas a inércia também. A massa se cancela, e T depende só de L e de g.' }, () => { mudar({ m: 5, l: 1, ang: 20, lugar: LUGARES[0] }); palco.marcar('formula'); r.tocar(); }, 'Soltar a de 5 kg');
const p2 = previsao({ pergunta: 'Dois pêndulos duplos são soltos com só 0,1° de diferença. Depois de 20 segundos, eles…', opcoes: ['continuam juntos', 'ficam um pouco separados', 'fazem movimentos bem diferentes'], certa: 2, explicacao: 'O erro pequeno cresce depressa. O movimento segue as leis da Física, mas a previsão de longo prazo exigiria medir o começo com precisão enorme: é o caos.' }, () => { mudar({ a1: 120, dif: 0.1 }); palco.marcar('distancia'); r.tocar(); }, 'Soltar os dois');
palco.rodape('simples').append(p1.caixa);
palco.rodape('duplo').append(p2.caixa);

const cena = (c: Cena, parte: Partial<typeof e>) => () => { bancada = c; e = { ...inicial(), ...parte }; recomecar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Na Terra, ajuste o fio para o pêndulo ir e voltar em 2 segundos.', explicacao: 'T = 2π√(L/g). Com L = 1 m, T ≈ 2,0 s: cada ida dura 1 segundo, como em muitos relógios antigos.', conferir: () => e.lugar.id === 'terra' && Math.abs(periodo(e.l, 9.8) - 2) < 0.06, preparar: cena('simples', { l: 0.4 }) },
  { enunciado: 'O fio tem 0,5 m. Mude só o comprimento para o período dobrar.', explicacao: 'O período cresce com a raiz do comprimento. Para dobrar T, L precisa ser 4 vezes maior: 2 m.', conferir: () => e.lugar.id === 'terra' && Math.abs(e.l - 2) < 0.01, preparar: cena('simples', { l: 0.5 }) },
  { enunciado: 'Com 1 m de fio, escolha o lugar em que o pêndulo oscila mais devagar.', explicacao: 'Quanto menor a gravidade, maior o período. Na Lua, ele passa de 2,0 s para cerca de 5,0 s.', conferir: () => e.lugar.id === 'lua' && e.l === 1, preparar: cena('simples', {}) },
  { enunciado: 'Em que ponto a energia cinética é maior?', opcoes: ['No ponto mais alto', 'No ponto mais baixo', 'É igual em todos'], certa: 1, explicacao: 'No ponto mais baixo, toda a energia potencial gravitacional virou cinética.', preparar: cena('simples', { ang: 60 }) },
  { enunciado: 'Encontre um ângulo inicial em que os dois pêndulos duplos fiquem juntos por 30 s, mesmo com 0,1° de diferença.', explicacao: 'Com ângulos pequenos, o movimento é regular e o erro quase não cresce. O caos aparece com muita energia.', conferir: () => e.dif >= 0.1 && Math.max(...gemeos[0].map((x, i) => separacao(1, x, gemeos[1][i]))) < 0.15, preparar: cena('duplo', { a1: 150 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...c2.nos, quantoD.caixa);

/* ---------- Desenho ---------- */
const CEU: Record<Lugar['id'], [string, string]> = { terra: ['#dcecfb', '#8fb573'], marte: ['#f3cfae', '#b5653a'], lua: ['#1a2140', '#9aa0ac'], jupiter: ['#f1dcc0', '#c79a6b'] };
const seta = (x: number, y: number, dx: number, dy: number, cor: string, nome: string) => {
  const c = Math.hypot(dx, dy);
  if (c < 6) return '';
  const a = Math.atan2(dy, dx);
  const [fx, fy] = [x + dx, y + dy];
  return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-14 * Math.cos(a - 0.45)} ${-14 * Math.sin(a - 0.45)}M${fx} ${fy}l${-14 * Math.cos(a + 0.45)} ${-14 * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="6" stroke-linecap="round" fill="none"/><text x="${fx + (dx < -4 ? -12 : 12)}" y="${fy + 6}" text-anchor="${dx < -4 ? 'end' : 'start'}" fill="${cor}" stroke="#fff" stroke-width="6" paint-order="stroke" style="font-size:21px">${nome}</text>`;
};
function cenaSimples(t: number, ver: ReadonlySet<string>) {
  const { l, m, lugar } = e;
  const estado = em(caminho, t);
  const [a, w] = estado;
  const [x, y] = [PINO.x + l * K * Math.sin(a), PINO.y + l * K * Math.cos(a)];
  const R = 15 + 7 * Math.cbrt(m);
  const [ceu, solo] = CEU[lugar.id];
  const max = (Math.abs(e.ang) * Math.PI) / 180;
  const ponta = (q: number) => `${(PINO.x + l * K * Math.sin(q)).toFixed(1)} ${(PINO.y + l * K * Math.cos(q)).toFixed(1)}`;
  const temLado = ver.has('formula') || ver.has('energia') || ver.has('grafico');
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${ceu}"/><rect x="-2000" y="548" width="5000" height="2000" fill="${solo}"/>`;
  let g = `<rect x="${PINO.x - 170}" y="${PINO.y - 24}" width="340" height="24" rx="6" fill="#7a4a21" stroke="#14182b" stroke-width="3"/>
    <path d="M${ponta(-max)}A${l * K} ${l * K} 0 0 0 ${ponta(max)}" fill="none" stroke="${lugar.id === 'lua' ? '#ced4da' : '#495057'}" stroke-width="3" stroke-dasharray="7 8"/><path d="M${PINO.x} ${PINO.y}V${PINO.y + l * K + 34}" stroke="${lugar.id === 'lua' ? '#ced4da' : '#495057'}" stroke-width="2" stroke-dasharray="4 7"/>
    <path d="M${PINO.x} ${PINO.y}L${x} ${y}" stroke="${lugar.id === 'lua' ? '#fff' : '#14182b'}" stroke-width="5"/><circle cx="${PINO.x}" cy="${PINO.y}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  if (ver.has('forcas')) {
    const peso = m * lugar.g;
    const tracao = m * (lugar.g * Math.cos(a) + l * w * w);
    const f = 95 / (m * lugar.g * (3 - 2 * Math.cos(max)));
    g += seta(x, y, 0, peso * f, '#c92a2a', 'Peso') + seta(x, y, -Math.sin(a) * tracao * f, -Math.cos(a) * tracao * f, '#1864ab', 'Tração');
  }
  g += `<circle cx="${x}" cy="${y}" r="${R}" fill="#e8590c" stroke="#14182b" stroke-width="4"/>${letra(`${num(m, 1)} kg`, x, y + 6, 17, '#fff')}`;
  // Sem os quadros da direita, o pêndulo fica no meio da cena.
  s += `<g transform="translate(${temLado ? 0 : 100} 0)">${g}</g>`;
  const [px, pl] = [600, 260];
  let topo = 14;
  if (ver.has('formula')) {
    const real = periodoReal(l, lugar.g, e.ang);
    s += placa(px, topo, pl, 134) + letra('T = 2π · √(L ÷ g)', px + pl / 2, topo + 36, 22, '#364fc7') + letra(`= 2π · √(${num(l, 2)} ÷ ${num(lugar.g, 1)})`, px + pl / 2, topo + 68, 20) + letra(`= ${num(periodo(l, lugar.g), 2)} s`, px + pl / 2, topo + 98, 22) + letra(`com ${num(Math.abs(e.ang))}°: ${num(real, 2)} s`, px + pl / 2, topo + 124, 18, '#a33407');
    topo += 146;
  }
  if (ver.has('energia')) {
    const { cinetica, potencial } = energias(m, l, lugar.g, estado);
    const total = energias(m, l, lugar.g, caminho[0]).potencial || 1;
    s += placa(px, topo, pl, 196);
    ([['cinética', cinetica, '#1c7ed6'], ['potencial', potencial, '#2f9e44'], ['soma', total, '#7048e8']] as const).forEach(([n, v, cor], i) => {
      const h = (v / total) * 118;
      s += `<rect x="${px + 22 + i * 80}" y="${topo + 156 - h}" width="56" height="${h}" fill="${cor}"/>${letra(n, px + 50 + i * 80, topo + 182, 17)}${letra(`${num(v, 1)} J`, px + 50 + i * 80, topo + 148 - h, 16)}`;
    });
    topo += 208;
  }
  if (ver.has('grafico')) {
    const h = 156;
    const janela = 10;
    const de = Math.max(0, t - janela);
    const pts = Array.from({ length: 201 }, (_, i) => de + (i / 200) * Math.min(janela, t)).map((q) => `${(px + 44 + ((q - de) / janela) * 200).toFixed(1)},${(topo + 76 - (em(caminho, q)[0] / (max || 1)) * 46).toFixed(1)}`);
    s += placa(px, topo, pl, h) + `<path d="M${px + 44} ${topo + 24}V${topo + 128}M${px + 44} ${topo + 76}H${px + 248}" stroke="#14182b" stroke-width="3" fill="none"/><polyline points="${pts.join(' ')}" fill="none" stroke="#e8590c" stroke-width="4"/>${letra(`${num(Math.abs(e.ang))}°`, px + 40, topo + 36, 17, '#495057', 'end')}${letra(`últimos ${janela} segundos`, px + 146, topo + 146, 17, '#495057')}`;
  }
  alca.setAttribute('transform', `translate(${x + (temLado ? 0 : 100)} ${y})`);
  return s;
}
function cenaDuplo(t: number, ver: ReadonlySet<string>) {
  const comGrafico = ver.has('distancia');
  // Com o gráfico embaixo, o pêndulo sobe e encolhe um pouco.
  const C = { x: 500, y: comGrafico ? 248 : 300 };
  const k = comGrafico ? 108 : 128;
  const cores = ['#ff922b', '#4dabf7'];
  const pos = ([a, , b]: number[]) => { const p = { x: C.x + k * Math.sin(a), y: C.y + k * Math.cos(a) }; return [p, { x: p.x + k * Math.sin(b), y: p.y + k * Math.cos(b) }]; };
  let s = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#0d1430"/>';
  if (ver.has('rastro')) s += gemeos.map((g, i) => {
    const fim = Math.round(t / PASSO);
    const pts = g.slice(Math.max(0, fim - 220), fim + 1).map((x) => { const q = pos(x)[1]; return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; });
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${cores[i]}" stroke-width="3" opacity=".55" stroke-linejoin="round"/>`;
  }).join('');
  const estados = gemeos.map((g) => em(g, t));
  s += estados.map((x, i) => { const [p, q] = pos(x); return `<path d="M${C.x} ${C.y}L${p.x} ${p.y}L${q.x} ${q.y}" fill="none" stroke="${cores[i]}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${p.x}" cy="${p.y}" r="13" fill="${cores[i]}" stroke="#fff" stroke-width="3"/><circle cx="${q.x}" cy="${q.y}" r="17" fill="${cores[i]}" stroke="#fff" stroke-width="3"/>`; }).join('') + `<circle cx="${C.x}" cy="${C.y}" r="9" fill="#fff"/>`;
  const d = separacao(1, estados[0], estados[1]);
  s += placa(140, 14, 250, 74) + letra(d < 0.3 ? 'andam juntos' : d < 1 ? 'começam a se separar' : 'bem diferentes', 265, 44, 21, d < 0.3 ? '#1b6b2c' : '#a33407') + letra(`distância: ${num(d, 2)} m`, 265, 74, 19, '#364fc7');
  if (comGrafico) {
    const [x0, y0, l, h] = [190, 562, 660, 62];
    const passo = Math.max(1, Math.floor(gemeos[0].length / 330));
    const pts = gemeos[0].flatMap((x, i) => (i % passo || i * PASSO > t ? [] : [`${(x0 + ((i * PASSO) / DURA.duplo) * l).toFixed(1)},${(y0 - (separacao(1, x, gemeos[1][i]) / 4) * h).toFixed(1)}`]));
    s += `<rect x="140" y="482" width="720" height="108" rx="8" fill="#fff" fill-opacity=".94" stroke="#495057" stroke-width="3"/><path d="M${x0} ${y0 - h}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/><polyline points="${pts.join(' ')}" fill="none" stroke="#7048e8" stroke-width="4"/>${letra('4 m', x0 - 6, y0 - h + 8, 17, '#495057', 'end')}${letra('0', x0 - 6, y0 + 4, 17, '#495057', 'end')}${[0, 10, 20, 30].map((q) => letra(`${q} s`, x0 + (q / 30) * l, y0 + 20, 16, '#495057')).join('')}${letra('distância entre as pontas', x0 + 14, y0 - h + 8, 17, '#7048e8', 'start')}`;
  }
  const [p] = pos(estados[0]);
  alca.setAttribute('transform', `translate(${p.x} ${p.y})`);
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const qual = cenaAtual();
  fundo.innerHTML = qual === 'simples' ? cenaSimples(tempo, mostrar) : cenaDuplo(tempo, mostrar);
  rotular(qual === 'simples' ? `Pêndulo solto de ${e.ang} graus. Setas mudam o ângulo.` : `Pêndulos duplos soltos de ${e.a1} graus. Setas mudam o ângulo.`);
  for (const c of [c1, c2]) c.atualizar();
  quanto.definir(e.a1);
  quantoD.definir(e.a1);
  difere.definir(e.dif);
  c2.nos.forEach((n) => (n.hidden = bancada !== 'simples'));
  quantoD.caixa.hidden = bancada !== 'duplo';
}
palco.marcar('rastro');
palco.iniciar();
