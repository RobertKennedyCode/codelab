/** Distribuição normal (Ensino Médio): tábua de Galton, áreas e escore z. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { acumulada, binomial, caminho, densidade, entre, escoreZ, FILEIRAS, resumo, sorteio } from './calculos';
import './estilo.css';

type Cena = 'galton' | 'curva' | 'comparar';
type Tela = Cena | 'desafio';
const inicial = () => ({ p: 0.5, semente: 11, media: 170, dp: 8, a: 162, b: 178, na: 8, nb: 8 });
let e = inicial();
let aba: Tela = 'galton';
let bancada: Cena = 'galton';
const BOLAS = 500;
const VOO = FILEIRAS + 3;
const rel = { duracao: BOLAS + VOO, porSegundo: 14, passo: 25 };
let bolas: number[][] = [];
const lancar = () => { const r = sorteio(e.semente); bolas = Array.from({ length: BOLAS }, () => caminho(r, e.p)); };
lancar();
const TURMAS = [{ nome: 'prova de Matemática', media: 6, dp: 1 }, { nome: 'prova de História', media: 7, dp: 1.5 }];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'distribuicao-normal.html',
  titulo: 'Distribuição normal',
  descricao: 'Bolinhas caindo entre pinos e curvas em forma de sino com áreas marcadas',
  roteiro: {
    objetivo: 'Entender como muitos acasos independentes formam a curva em sino e usar média e desvio-padrão para estimar porcentagens e comparar resultados.',
    perguntas: ['Por que há mais bolinhas no meio do que nas pontas?', 'O que muda na curva quando o desvio-padrão aumenta?', 'Que parte dos valores fica a até um desvio-padrão da média?', 'Uma nota 8 vale o mesmo em duas provas diferentes?'],
    atividade: 'A turma mede a altura de todos, sem anotar nomes, calcula a média e o desvio-padrão e verifica quantos ficam a até um e dois desvios da média. Quem não quiser ser medido pode usar outro dado, como o tempo do caminho até a escola. Depois os grupos resolvem um problema de escore z. As alturas e notas da simulação são inventadas. Nas provas, a normal é uma aproximação: notas reais param no 0 e no 10. Muitos dados, como a renda, não seguem essa curva.',
  },
  abas: [
    { id: 'galton', rotulo: 'Bolinhas', relogio: rel, mostrar: [['teoria', 'Previsão da teoria'], ['resumo', 'Média e desvio-padrão']] },
    { id: 'curva', rotulo: 'Curva normal', mostrar: [['area', 'Porcentagem da área'], ['desvios', 'Marcar os desvios-padrão']] },
    { id: 'comparar', rotulo: 'Comparar notas', mostrar: [['z', 'Escore z'], ['abaixo', 'Quem ficou abaixo']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['area', 'Porcentagem da área'], ['desvios', 'Marcar os desvios-padrão'], ['z', 'Escore z']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'galton' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'galton';
    lancar();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const correr = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); lancar(); r.voltar(); if (semMovimento()) r.irPara(rel.duracao); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const base = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>';
const VERM = '#c92a2a';

function cenaGalton(t: number, ver: ReadonlySet<string>) {
  const [cx, passo, topo, fila] = [500, 46, 66, 25];
  const chao = 560;
  const caidas = bolas.slice(0, limitar(Math.floor(t - VOO) + 1, 0, BOLAS)).map((c) => c.reduce((a, b) => a + b, 0));
  const conta = Array.from({ length: FILEIRAS + 1 }, (_, k) => caidas.filter((v) => v === k).length);
  const altura = 205;
  const maior = Math.max(8, BOLAS * 0.27 * Math.max(0.15, caidas.length / BOLAS), ...conta);
  const xDe = (k: number) => cx + (k - FILEIRAS / 2) * passo;
  let s = base + `<rect x="222" y="14" width="556" height="${chao - 6}" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/><path d="M470 16h60l-16 26h-28z" fill="#adb5bd" stroke="#495057" stroke-width="3"/>`;
  for (let f = 0; f < FILEIRAS; f++) for (let k = 0; k <= f; k++) s += `<circle cx="${cx + (k - f / 2) * passo}" cy="${topo + f * fila}" r="6" fill="#364fc7"/>`;
  s += conta.map((n, k) => { const h = (n / maior) * altura; return `<rect x="${xDe(k) - 19}" y="${chao - h}" width="38" height="${h}" fill="#ff922b" stroke="#a33407" stroke-width="2"/>${n ? letra(String(n), xDe(k), chao - h - 6, 18) : ''}`; }).join('') + `<path d="${Array.from({ length: FILEIRAS + 2 }, (_, k) => `M${xDe(k) - passo / 2} ${chao - altura - 8}V${chao}`).join('')}" stroke="#868e96" stroke-width="4"/>`;
  for (let j = Math.max(0, Math.floor(t - VOO) + 1); j <= Math.min(BOLAS - 1, Math.floor(t)); j++) {
    const d = t - j;
    const f = Math.min(FILEIRAS, Math.floor(Math.max(0, d - 1)));
    const c = bolas[j];
    const lado = c.slice(0, f).reduce((a, b) => a + b * 2 - 1, 0);
    const q = Math.max(0, d - 1) - f;
    const x = cx + ((lado + (f < FILEIRAS ? (c[f] * 2 - 1) * Math.min(1, q) : 0)) * passo) / 2;
    const y = d < 1 ? 36 + d * (topo - 50) : f < FILEIRAS ? topo - 14 + (f + q * q) * fila + (q < 0.3 ? -4 : 0) : topo + FILEIRAS * fila + (d - 1 - FILEIRAS) * 90;
    if (t > 0 && y < chao - 8) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#ff922b" stroke="#a33407" stroke-width="2"/>`;
  }
  if (ver.has('teoria') && caidas.length) s += `<polyline points="${Array.from({ length: FILEIRAS + 1 }, (_, k) => `${xDe(k)},${(chao - ((binomial(FILEIRAS, k, e.p) * caidas.length) / maior) * altura).toFixed(1)}`).join(' ')}" fill="none" stroke="${VERM}" stroke-width="5" stroke-linejoin="round"/>`;
  s += placa(236, 28, 176, 46) + letra(`${caidas.length} bolinhas`, 324, 59, 21);
  if (ver.has('resumo') && caidas.length) { const m = resumo(caidas); s += placa(598, 28, 166, 76) + letra(`média ${num(m.media, 2)}`, 681, 59, 21) + letra(`desvio ${num(m.dp, 2)}`, 681, 90, 21); }
  return s + Array.from({ length: FILEIRAS + 1 }, (_, k) => letra(String(k), xDe(k), chao + 25, 19, '#495057')).join('');
}
const [EIXO0, EIXO1] = [140, 200];
const X = (cm: number) => 160 + ((cm - EIXO0) / (EIXO1 - EIXO0)) * 680;
const CHAO = 470;
function sino(f: (v: number) => number, d: (x: number) => number, de: number, ate: number, kY: number, y0: number, corte: [number, number], cor: string) {
  const pt = (x: number) => `${f(x).toFixed(1)} ${(y0 - d(x) * kY).toFixed(1)}`;
  const n = 160;
  const curva = Array.from({ length: n + 1 }, (_, i) => pt(de + ((ate - de) * i) / n)).join('L');
  const [a, b] = [Math.max(de, corte[0]), Math.min(ate, corte[1])];
  const area = b > a ? `<path d="M${f(a).toFixed(1)} ${y0}L${Array.from({ length: 81 }, (_, i) => pt(a + ((b - a) * i) / 80)).join('L')}L${f(b).toFixed(1)} ${y0}z" fill="${cor}" opacity=".45"/>` : '';
  return `${area}<path d="M${curva}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round"/>`;
}
function cenaCurva(ver: ReadonlySet<string>) {
  let s = base + `<rect x="126" y="14" width="748" height="572" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/>`;
  if (ver.has('desvios')) s += [-3, -2, -1, 0, 1, 2, 3].map((k) => [k, e.media + k * e.dp]).filter(([, v]) => v >= EIXO0 && v <= EIXO1).map(([k, v]) => `<path d="M${X(v)} 112V${CHAO}" stroke="${k ? '#9775fa' : '#5f3dc4'}" stroke-width="3" stroke-dasharray="8 6"/>${X(v) > 150 && X(v) < 850 ? letra(k ? `${k > 0 ? '+' : '−'}${Math.abs(k)}` : 'média', X(v), 104, 19, '#5f3dc4') : ''}`).join('');
  s += sino(X, (x) => densidade(x, e.media, e.dp), EIXO0, EIXO1, 3600, CHAO, [e.a, e.b], '#1864ab') + `<path d="M140 ${CHAO}H860" stroke="#14182b" stroke-width="3"/>${[140, 150, 160, 170, 180, 190, 200].map((v) => `<path d="M${X(v)} ${CHAO}v9" stroke="#14182b" stroke-width="3"/>${letra(String(v), X(v), CHAO + 52, 20, '#495057')}`).join('')}`;
  return s + placa(190, 26, 620, 50) + letra(ver.has('area') ? `entre ${e.a} e ${e.b} cm: ${num(entre(e.a, e.b, e.media, e.dp) * 100, 1)}% das pessoas` : `quantas pessoas têm entre ${e.a} e ${e.b} cm?`, 500, 59, 23, '#1864ab') + letra(`altura (cm) · média ${e.media}, desvio-padrão ${e.dp}`, 500, 566, 21);
}
const notas = () => [e.na, e.nb];
function cenaComparar(ver: ReadonlySet<string>) {
  const x = (n: number) => 170 + ((n - 2) / 10) * 660;
  return base + TURMAS.map((T, i) => {
    const y0 = 250 + i * 285;
    const n = notas()[i];
    const z = escoreZ(n, T.media, T.dp);
    const cor = i ? '#9c36b5' : '#1864ab';
    const textos = [...(ver.has('z') ? [`z = (${num(n, 1)} − ${T.media}) ÷ ${num(T.dp, 1)} = ${num(z, 2).replace('-', '−')}`] : []), ...(ver.has('abaixo') ? [`${num(acumulada(z) * 100, 0)}% da turma abaixo`] : [])];
    const largo = 332;
    return `<rect x="126" y="${y0 - 236}" width="748" height="276" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/>` + sino(x, (v) => densidade(v, T.media, T.dp), 2, 12, 330, y0, ver.has('abaixo') ? [2, n] : [0, 0], cor) + `<path d="M150 ${y0}H850" stroke="#14182b" stroke-width="3"/>${[2, 4, 6, 8, 10].map((v) => letra(String(v), x(v), y0 + 26, 19, '#495057')).join('')}<path d="M${x(n)} ${y0 - 116}V${y0}" stroke="#e8590c" stroke-width="5"/><circle cx="${x(n)}" cy="${y0 - 116}" r="11" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>${letra(num(n, 1), x(n), y0 - 134, 22, '#a33407')}${letra(T.nome, 146, y0 - 204, 21, cor, 'start')}${letra(`média ${T.media}, desvio ${num(T.dp, 1)}`, 146, y0 - 178, 19, '#495057', 'start')}${textos.length ? placa(864 - largo, y0 - 228, largo, 10 + textos.length * 27) + textos.map((s, k) => letra(s, 864 - largo / 2, y0 - 203 + k * 27, 20, '#364fc7')).join('') : ''}`;
  }).join('');
}

/* ---------- Limites arrastáveis ---------- */
const moverLimite = (q: 'a' | 'b', v: number) => { const x = limitar(Math.round(v), EIXO0, EIXO1); mudar(q === 'a' ? { a: Math.min(x, e.b - 1) } : { b: Math.max(x, e.a + 1) }); };
const alcas = (['a', 'b'] as const).map((q) => {
  const no = svg('g', {}, svg('path', { d: 'M0-6l15 17v14h-30v-14z', fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', cy: 10, r: 28 }));
  palco.mundo.append(no);
  const rotular = arrastavel(palco.cena, no, { rotulo: q === 'a' ? 'Limite de baixo' : 'Limite de cima', aoArrastar: (p) => moverLimite(q, EIXO0 + ((p.x - 160) / 680) * (EIXO1 - EIXO0)), aoMover: (dx, dy) => moverLimite(q, e[q] + dx - dy) });
  return { q, no, rotular };
});

/* ---------- Controles ---------- */
const ctrlCurva = () => {
  const m = deslizante('Média', { min: 160, max: 180 }, (v) => `${v} cm`, (media) => mudar({ media }));
  const d = deslizante('Desvio-padrão', { min: 4, max: 12 }, (v) => `${v} cm`, (dp) => mudar({ dp }));
  const a = deslizante('De', { min: 140, max: 199 }, (v) => `${v} cm`, (v) => moverLimite('a', v));
  const b = deslizante('Até', { min: 141, max: 200 }, (v) => `${v} cm`, (v) => moverLimite('b', v));
  return { nos: [m.caixa, d.caixa, a.caixa, b.caixa], atualizar() { m.definir(e.media); d.definir(e.dp); a.definir(e.a); b.definir(e.b); } };
};
const ctrlNotas = () => {
  const a = deslizante('Nota em Matemática', { min: 3, max: 10, passo: 0.5 }, (v) => num(v, 1), (na) => mudar({ na }));
  const b = deslizante('Nota em História', { min: 3, max: 10, passo: 0.5 }, (v) => num(v, 1), (nb) => mudar({ nb }));
  return { nos: [a.caixa, b.caixa], atualizar() { a.definir(e.na); b.definir(e.nb); } };
};
const pinos = deslizante('Chance de ir para a direita', { min: 0.2, max: 0.8, passo: 0.1 }, (v) => `${num(v * 100)}%`, (p) => correr({ p }));
const [c1, c2, n1, n2] = [ctrlCurva(), ctrlCurva(), ctrlNotas(), ctrlNotas()];
palco.painel('galton').append(pinos.caixa, botao('Soltar 500 bolinhas', () => correr({ semente: e.semente + 1 })));
palco.painel('curva').append(...c1.nos);
palco.painel('comparar').append(...n1.nos);
const previsoes = [
  previsao({ pergunta: 'Em cada pino, a bolinha vai para a direita ou para a esquerda ao acaso. Como ficam as colunas no fim?', opcoes: ['Todas parecidas', 'Mais altas no meio', 'Mais altas nas pontas'], certa: 1, explicacao: 'Para chegar à ponta, só há um caminho; para o meio, são 252. Muitos acasos somados formam a curva em sino.' }, () => { palco.marcar('teoria'); correr({ p: 0.5 }); }, 'Soltar e observar'),
  previsao({ pergunta: 'Alturas com média 170 cm e desvio-padrão 8 cm. Que parte das pessoas mede entre 162 e 178 cm?', opcoes: ['Perto de 50%', 'Perto de 68%', 'Perto de 95%'], certa: 1, explicacao: 'É o intervalo de um desvio-padrão para cada lado da média: cerca de 68%. Com dois desvios, 95%.' }, () => { mudar({ media: 170, dp: 8, a: 162, b: 178 }); palco.marcar('area'); palco.marcar('desvios'); }),
  previsao({ pergunta: 'Um aluno tirou 8 nas duas provas. Em qual se destacou mais em relação à turma?', opcoes: ['Matemática (média 6, desvio 1)', 'História (média 7, desvio 1,5)', 'Igual nas duas'], certa: 0, explicacao: 'Em Matemática ele ficou 2 desvios acima da média; em História, só 0,67.' }, () => { mudar({ na: 8, nb: 8 }); palco.marcar('z'); palco.marcar('abaixo'); }),
];
(['galton', 'curva', 'comparar'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; lancar(); r.pausar(); r.irPara(c === 'galton' ? rel.duracao : 0); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Sem mexer na média (170) nem no desvio (8), marque o intervalo de dois desvios-padrão para cada lado.', explicacao: 'De 154 a 186 cm: cerca de 95% das pessoas.', conferir: () => e.media === 170 && e.dp === 8 && e.a === 154 && e.b === 186, preparar: em('curva') },
  { enunciado: 'Deixe a curva o mais concentrada possível em torno da média.', explicacao: 'Desvio-padrão menor: valores mais próximos da média, curva mais alta e estreita.', conferir: () => e.dp === 4, preparar: em('curva') },
  { enunciado: 'A nota de Matemática é 7,5. Ache a de História com o mesmo escore z.', explicacao: 'z = 1,5 em Matemática. Em História, 7 + 1,5 × 1,5 = 9,25; no controle, 9 ou 9,5 chegam perto.', conferir: () => e.na === 7.5 && Math.abs(e.nb - 9.25) <= 0.25, preparar: em('comparar', { na: 7.5, nb: 6 }) },
  { enunciado: 'Uma máquina enche pacotes com média de 500 g e desvio de 5 g. Quantos, em 1 000, terão menos de 490 g?', opcoes: ['Cerca de 23', 'Cerca de 160', 'Cerca de 320'], certa: 0, explicacao: '490 está 2 desvios abaixo. Fora do intervalo de 2 desvios ficam 5%, metade de cada lado: uns 2,3%.', preparar: em('curva') },
  { enunciado: 'Se os pinos mandarem a bolinha para a direita em 80% das vezes, a coluna mais alta será a…', opcoes: ['2', '5', '8'], certa: 2, explicacao: 'A média é 10 pinos × 0,8 = 8.', preparar: em('galton') },
]));
palco.painel('desafio').append(trilha.caixa, ...c2.nos, ...n2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'galton' ? cenaGalton(tempo, mostrar) : cena === 'curva' ? cenaCurva(mostrar) : cenaComparar(mostrar);
  for (const { q, no, rotular } of alcas) {
    no.setAttribute('display', cena === 'curva' ? 'inline' : 'none');
    no.setAttribute('transform', `translate(${X(e[q])} ${CHAO + 4})`);
    rotular(`${q === 'a' ? 'Limite de baixo' : 'Limite de cima'}: ${e[q]} centímetros. Setas mudam.`);
  }
  pinos.definir(e.p);
  for (const c of [c1, c2, n1, n2]) c.atualizar();
  c2.nos.forEach((n) => (n.hidden = bancada !== 'curva'));
  n2.nos.forEach((n) => (n.hidden = bancada !== 'comparar'));
}
palco.iniciar();
if (!semMovimento()) r.tocar();
