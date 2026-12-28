/** Exponencial e logaritmo (Ensino Médio): juros, gráficos inversos e meia-vida. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { AMOSTRAS, compostos, log, reais, resta, simples, tempoPara } from './calculos';
import './estilo.css';

type Cena = 'juros' | 'funcao' | 'meia';
type Tela = Cena | 'desafio';
const inicial = () => ({ taxa: 2, capital: 1000, base: 2, x: 1, amostra: 'c14' });
let e = inicial();
let aba: Tela = 'juros';
let bancada: Cena = 'juros';
const MESES = 60;
const relJuros = { duracao: MESES, porSegundo: 8, passo: 1 };
const relMeia = { duracao: 6, porSegundo: 0.7, passo: 1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'exponencial.html',
  titulo: 'Exponencial, logaritmo e juros',
  descricao: 'Gráficos de juros simples e compostos, função exponencial com a inversa e decaimento radioativo',
  roteiro: {
    objetivo: 'Comparar crescimento linear e exponencial, reconhecer o logaritmo como função inversa e resolver problemas de juros e meia-vida.',
    perguntas: ['Por que no começo os dois tipos de juros quase não se distinguem?', 'Uma dívida com 10% de juros compostos ao mês dobra em quantos meses?', 'O que o logaritmo responde que a exponencial não responde diretamente?', 'Depois de duas meias-vidas, a amostra acaba?'],
    atividade: 'Cada grupo escolhe uma taxa, calcula no caderno o valor aos 12, 24 e 36 meses com os dois tipos de juros e confere. Depois estima o tempo para dobrar com a regra do 70 (70 dividido pela taxa em %) e compara com o cálculo por logaritmo. Para fechar, a turma discute o custo de atrasar a fatura do cartão. As taxas são exemplos, sem impostos nem inflação. As meias-vidas são arredondadas, e na amostra real o decaimento de cada átomo é ao acaso.',
  },
  abas: [
    { id: 'juros', rotulo: 'Juros', relogio: relJuros, mostrar: [['valores', 'Valores'], ['dobro', 'Tempo para dobrar']] },
    { id: 'funcao', rotulo: 'Funções', mostrar: [['log', 'Logaritmo'], ['espelho', 'Espelho y = x'], ['ponto', 'Valores do ponto']] },
    { id: 'meia', rotulo: 'Meia-vida', relogio: relMeia, mostrar: [['quanto', 'Quanto resta'], ['curva', 'Gráfico']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relJuros, mostrar: [['valores', 'Valores'], ['log', 'Logaritmo'], ['ponto', 'Valores do ponto']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); else if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'juros';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const correr = () => { r.voltar(); if (semMovimento()) r.irPara(r.duracao); else r.tocar(); };
const fundo = svg('g');
const ponto = svg('g', {}, svg('circle', { r: 13, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, ponto);

const quadro = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="122" y="14" width="756" height="572" rx="14" fill="#fff" stroke="#495057" stroke-width="4"/>';
const traco = (pts: Array<[number, number]>, cor: string, extra = '') => `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round" ${extra}/>`;
const [AZUL, VERM] = ['#1864ab', '#c92a2a'];
function cenaJuros(n: number, ver: ReadonlySet<string>) {
  const i = e.taxa / 100;
  const [x0, y0, l, a] = [230, 470, 610, 340];
  const maximo = compostos(e.capital, i, MESES);
  const passo = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000].find((p) => maximo / p <= 6) ?? 500000;
  const topo = Math.ceil(maximo / passo) * passo;
  const p = (m: number, v: number): [number, number] => [x0 + (m / MESES) * l, y0 - (v / topo) * a];
  const pts = (f: typeof simples) => Array.from({ length: 81 }, (_, k) => p((n * k) / 80, f(e.capital, i, (n * k) / 80)));
  let s = quadro + Array.from({ length: topo / passo + 1 }, (_, k) => { const y = p(0, k * passo)[1]; return `<path d="M${x0} ${y}h${l}" stroke="#e9ecef" stroke-width="2"/>${letra(reais(k * passo), x0 - 10, y + 7, 18, '#495057', 'end')}`; }).join('') + `<path d="M${x0} ${y0 - a - 8}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 12, 24, 36, 48, 60].map((m) => letra(String(m), p(m, 0)[0], y0 + 26, 20, '#495057')).join('')}${letra('meses', x0 + l / 2, y0 + 50, 20, '#495057')}`;
  s += traco(pts(simples), AZUL, 'stroke-dasharray="13 7"') + traco(pts(compostos), VERM);
  const d = tempoPara(2, i);
  if (ver.has('dobro') && d <= MESES) { const [x, y] = p(d, 2 * e.capital); s += `<path d="M${x0} ${y}H${x}V${y0}" fill="none" stroke="#5f3dc4" stroke-width="3" stroke-dasharray="7 6"/><circle cx="${x}" cy="${y}" r="8" fill="#5f3dc4"/>`; }
  if (ver.has('dobro')) s += letra(`dobra em log 2 ÷ log ${num(1 + i, 2)} ≈ ${num(d, 1)} meses`, 535, 568, 20, '#5f3dc4');
  const v = (t: string, k: number) => (ver.has('valores') ? `${t}: ${reais(k)}` : t);
  return s + letra(v('- - simples', simples(e.capital, i, n)), 340, 58, 22, AZUL) + letra(v('— compostos', compostos(e.capital, i, n)), 650, 58, 22, VERM) + letra(`mês ${Math.floor(n)}`, 500, 96, 22);
}
const K = 58;
const O = { x: 400, y: 380 };
const tela = (x: number, y: number): [number, number] => [O.x + x * K, O.y - y * K];
function cenaFuncao(ver: ReadonlySet<string>) {
  const b = e.base;
  const dentro = ([x, y]: [number, number]) => x > 130 && x < 870 && y > 24 && y < 578;
  const malha = Array.from({ length: 12 }, (_, i) => `M${O.x + (i - 4) * K} 22V578`).join('') + Array.from({ length: 10 }, (_, i) => `M130 ${O.y + (i - 6) * K}H870`).filter((_, i) => O.y + (i - 6) * K > 20 && O.y + (i - 6) * K < 580).join('');
  let s = quadro + `<path d="${malha}" stroke="#e9ecef" stroke-width="2"/><path d="M130 ${O.y}H870M${O.x} 22V578" stroke="#495057" stroke-width="3"/>${[-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7].map((v) => letra(String(v).replace('-', '−'), O.x + v * K, O.y + 26, 18, '#495057')).join('')}${[-3, -2, -1, 1, 2, 3, 4, 5, 6].map((v) => letra(String(v).replace('-', '−'), O.x - 16, O.y - v * K + 6, 18, '#495057')).join('')}`;
  if (ver.has('espelho')) s += `<path d="M${tela(-3.4, -3.4)}L${tela(6, 6)}" stroke="#868e96" stroke-width="3" stroke-dasharray="8 7"/>`;
  s += traco(Array.from({ length: 241 }, (_, i) => -4.6 + i / 20).map((x) => tela(x, b ** x)).filter(dentro), VERM);
  if (ver.has('log')) s += traco(Array.from({ length: 400 }, (_, i) => 0.01 * 1.0172 ** i).map((x) => tela(x, log(b, x))).filter(dentro), AZUL, 'stroke-dasharray="14 6"');
  const y = b ** e.x;
  const [px, py] = tela(e.x, y);
  s += `<path d="M${px} ${O.y}V${py}H${O.x}" fill="none" stroke="${VERM}" stroke-width="2.5" stroke-dasharray="6 6"/>`;
  if (ver.has('log')) { const [qx, qy] = tela(y, e.x); s += `<circle cx="${qx}" cy="${qy}" r="10" fill="${AZUL}" stroke="#fff" stroke-width="3"/>`; }
  s += placa(140, 30, 230, ver.has('log') ? 84 : 48) + letra(`y = ${num(b, 1)}ˣ`, 255, 63, 25, VERM) + (ver.has('log') ? letra(`y = log de x, base ${num(b, 1)}`, 255, 98, 19, AZUL) : '');
  const igual = Math.abs(y * 100 - Math.round(y * 100)) < 1e-9 ? '=' : '≈';
  if (ver.has('ponto')) s += placa(500, 480, 360, ver.has('log') ? 92 : 50) + letra(`${num(b, 1)} elevado a ${num(e.x, 1).replace('-', '−')} ${igual} ${num(y, 2)}`, 680, 513, 21, VERM) + (ver.has('log') ? letra(`log de ${num(y, 2)} ${igual} ${num(e.x, 1).replace('-', '−')}`, 680, 551, 21, AZUL) : '');
  return s;
}
const COL = 24;
const ATOMOS = 384;
/** Ordem fixa e embaralhada em que cada átomo decai. */
const ORDEM = Array.from({ length: ATOMOS }, (_, i) => (i * 157 + 61) % ATOMOS);
function cenaMeia(n: number, ver: ReadonlySet<string>) {
  const a = AMOSTRAS.find((x) => x.id === e.amostra)!;
  const vivos = Math.round(ATOMOS * resta(n));
  const largo = !ver.has('curva');
  const [w, x0] = largo ? [25, 200] : [14.5, 146];
  const bolas = ORDEM.map((o, i) => `<circle cx="${x0 + (i % COL) * w + w / 2}" cy="${120 + Math.floor(i / COL) * (largo ? 20.5 : 20.5)}" r="${largo ? 8.5 : 6.2}" fill="${o < vivos ? '#e8590c' : '#dee2e6'}" stroke="${o < vivos ? '#7a2b00' : '#adb5bd'}" stroke-width="1.5"/>`).join('');
  let s = quadro + bolas + letra(`${a.nome}: meia-vida de ${a.meia.toLocaleString('pt-BR')} ${a.unidade}`, 500, 58, 25) + letra(`usado para ${a.uso}`, 500, 88, 19, '#495057');
  s += placa(190, 470, 620, 98) + letra(`${num(n, 1)} meias-vidas = ${num(n * a.meia, 0)} ${a.unidade}`, 500, 508, 23) + letra(ver.has('quanto') ? `restam ${num(resta(n) * 100, 1)}% da amostra` : 'quanto resta?', 500, 546, 22, '#a33407');
  if (ver.has('curva')) {
    const [gx, gy, l, h] = [560, 430, 280, 290];
    s += `<path d="M${gx} ${gy - h}V${gy}H${gx + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[25, 50, 75, 100].map((v) => `<path d="M${gx} ${gy - (v / 100) * h}h${l}" stroke="#e9ecef" stroke-width="2"/>${letra(`${v}%`, gx - 8, gy - (v / 100) * h + 6, 18, '#495057', 'end')}`).join('')}${[1, 2, 3, 4, 5, 6].map((v) => letra(String(v), gx + (v / 6) * l, gy + 24, 18, '#495057')).join('')}` + traco(Array.from({ length: 61 }, (_, i) => [gx + ((n * i) / 60 / 6) * l, gy - resta((n * i) / 60) * h]), '#e8590c');
  }
  return s;
}

/* ---------- Controles ---------- */
const ctrlJuros = () => {
  const t = deslizante('Taxa ao mês', { min: 1, max: 10 }, (v) => `${v}%`, (taxa) => mudar({ taxa }));
  const c = deslizante('Capital inicial', { min: 500, max: 5000, passo: 500 }, reais, (capital) => mudar({ capital }));
  return { nos: [t.caixa, c.caixa], atualizar() { t.definir(e.taxa); c.definir(e.capital); } };
};
const ctrlFuncao = () => {
  const b = deslizante('Base', { min: 0.5, max: 3, passo: 0.5 }, (v) => num(v, 1), (v) => mudar({ base: v === 1 ? (e.base > 1 ? 0.5 : 1.5) : v }));
  const x = deslizante('Valor de x', { min: -3, max: 3, passo: 0.5 }, (v) => num(v, 1).replace('-', '−'), (v) => moverPonto(v));
  return { nos: [b.caixa, x.caixa], atualizar() { b.definir(e.base); x.definir(e.x); } };
};
const moverPonto = (x: number) => mudar({ x: limitar(Math.round(x * 2) / 2, -3, 3) });
const rotular = arrastavel(palco.cena, ponto, { rotulo: 'Ponto da exponencial', aoArrastar: (p) => moverPonto((p.x - O.x) / K), aoMover: (dx, dy) => moverPonto(e.x + (dx - dy) * 0.5) });
const [j1, j2, f1, f2] = [ctrlJuros(), ctrlJuros(), ctrlFuncao(), ctrlFuncao()];
const amostra = lista('Amostra', AMOSTRAS.map((a) => [a.id, a.nome] as [string, string]), (id) => { e.amostra = id; correr(); });
palco.painel('juros').append(...j1.nos, botao('Ver de novo', correr, 'opcional'));
palco.painel('funcao').append(...f1.nos);
palco.painel('meia').append(amostra.caixa, botao('Ver de novo', correr, 'opcional'));
const previsoes = [
  previsao({ pergunta: 'Uma dívida de R$ 1 000 cresce 10% ao mês, com juros compostos. Em 5 anos, ela chega perto de…', opcoes: ['R$ 7 mil', 'R$ 30 mil', 'R$ 300 mil'], certa: 2, explicacao: '1000 × 1,1⁶⁰ passa de R$ 304 mil. Com juros simples seriam R$ 7 mil. É por isso que dívida de cartão dispara.' }, () => { Object.assign(e, { taxa: 10, capital: 1000 }); palco.marcar('valores'); correr(); }),
  previsao({ pergunta: 'O gráfico do logaritmo de base 2 é o da exponencial 2ˣ…', opcoes: ['deslocado para baixo', 'refletido na reta y = x', 'mais inclinado'], certa: 1, explicacao: 'Funções inversas trocam x por y: cada ponto (a, b) vira (b, a), que é a reflexão na reta y = x.' }, () => { Object.assign(e, { base: 2, x: 2 }); for (const o of ['log', 'espelho', 'ponto']) palco.marcar(o); }),
  previsao({ pergunta: 'Depois de duas meias-vidas, quanto resta da amostra?', opcoes: ['Nada', 'Um quarto', 'Metade'], certa: 1, explicacao: 'A cada meia-vida resta metade do que havia: metade de metade é um quarto.' }, () => { palco.marcar('quanto'); palco.marcar('curva'); r.irPara(2); }),
];
(['juros', 'funcao', 'meia'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));

const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.configurar(c === 'meia' ? relMeia : relJuros); r.irPara(c === 'meia' ? 0 : MESES); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ache a menor taxa que dobra o capital em menos de 24 meses, com juros compostos.', explicacao: 'Com 3%, dobra em 23,4 meses; com 2%, leva 35.', conferir: () => e.taxa === 3, preparar: em('juros', { taxa: 1 }) },
  { enunciado: 'Leve o ponto até onde 2ˣ = 4.', explicacao: 'x = 2: é o logaritmo de 4 na base 2.', conferir: () => e.base === 2 && e.x === 2, preparar: em('funcao', { x: 0 }) },
  { enunciado: 'Deixe a exponencial decrescente.', explicacao: 'Com base entre 0 e 1, a função diminui quando x aumenta.', conferir: () => e.base < 1, preparar: em('funcao') },
  { enunciado: 'log₂ 32 é igual a…', opcoes: ['5', '16', '64'], certa: 0, explicacao: '2⁵ = 32: o logaritmo é o expoente.', preparar: em('funcao') },
  { enunciado: 'Um osso tem 1/8 do carbono-14 original. Com meia-vida de 5 730 anos, a idade é cerca de…', opcoes: ['5 700 anos', '17 200 anos', '46 000 anos'], certa: 1, explicacao: '1/8 são 3 meias-vidas: 3 × 5 730 = 17 190 anos.', preparar: em('meia') },
]));
palco.painel('desafio').append(trilha.caixa, ...j2.nos, ...f2.nos);

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Tela>) {
  aba = atual;
  const cena: Cena = atual === 'desafio' ? bancada : atual;
  fundo.innerHTML = cena === 'juros' ? cenaJuros(tempo, mostrar) : cena === 'funcao' ? cenaFuncao(mostrar) : cenaMeia(tempo, mostrar);
  const [x, y] = tela(e.x, e.base ** e.x);
  ponto.setAttribute('display', cena === 'funcao' ? 'inline' : 'none');
  ponto.setAttribute('transform', `translate(${x} ${Math.max(30, y)})`);
  rotular(`Ponto da exponencial: x ${num(e.x, 1)}. Setas movem.`);
  for (const c of [j1, j2, f1, f2]) c.atualizar();
  amostra.definir(e.amostra);
  j2.nos.forEach((n) => (n.hidden = bancada !== 'juros'));
  f2.nos.forEach((n) => (n.hidden = bancada !== 'funcao'));
}
palco.iniciar();
