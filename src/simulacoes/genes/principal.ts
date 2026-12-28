/** Genética de populações (Ensino Médio): Hardy-Weinberg, deriva e seleção. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { genotipos, historia } from './calculos';
import './estilo.css';

type Cena = 'equilibrio' | 'geracoes';
type Tela = Cena | 'desafio';
const inicial = () => ({ p: 0.6, p0: 0.5, n: 10, s: 0, semente: 7 });
let e = inicial();
let aba: Tela = 'equilibrio';
let bancada: Cena = 'equilibrio';
const G = 40;
const POPS = 5;
const COR = ['#c92a2a', '#1864ab', '#2b8a3e', '#9c36b5', '#b35c00'];
const TRACO = ['', '12 6', '4 6', '18 5 4 5', '9 4'];
const rel = { duracao: G, porSegundo: 5, passo: 1 };
let linhas: number[][] = [];
const simularTudo = () => { linhas = Array.from({ length: POPS }, (_, k) => historia(e.p0, e.n, e.s, G, e.semente * 1000 + k * 97)); };
simularTudo();
const palco = montarPalco<Tela>(document.body, {
  pagina: 'genetica-populacoes.html',
  titulo: 'Genética de populações',
  descricao: 'Quadro de cruzamentos com áreas proporcionais e gráfico do alelo ao longo das gerações',
  roteiro: {
    objetivo: 'Calcular frequências de alelos e genótipos pelo equilíbrio de Hardy-Weinberg e distinguir os efeitos da deriva genética e da seleção natural.',
    perguntas: ['Um alelo dominante sempre fica mais comum com o tempo?', 'Por que as cinco populações, iguais no começo, terminam diferentes?', 'O que acontece com a deriva quando a população é grande?', 'Por que a seleção demora a eliminar um alelo recessivo raro?'],
    atividade: 'Cada grupo sorteia feijões de duas cores, com reposição, para formar a geração seguinte de uma população de 10 indivíduos. Repete por cinco gerações, registra as frequências e compara com a simulação. Depois calcula p² + 2pq + q² para um caso. Os besouros são inventados, com um gene de dois alelos: AA e Aa são escuros, e aa é claro. O equilíbrio supõe cruzamento ao acaso e nenhuma seleção, mutação ou migração. Nas gerações, cada alelo é sorteado (modelo de Wright-Fisher), e a seleção age só contra aa.',
  },
  abas: [
    { id: 'equilibrio', rotulo: 'Equilíbrio', mostrar: [['porcentagens', 'Porcentagens'], ['conta', 'Cálculo']] },
    { id: 'geracoes', rotulo: 'Gerações', relogio: rel, mostrar: [['media', 'Média das populações'], ['fim', 'Contar alelos perdidos']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['porcentagens', 'Porcentagens'], ['media', 'Média das populações']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'geracoes' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'equilibrio';
    simularTudo();
    palco.marcar('porcentagens');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const correr = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); simularTudo(); r.voltar(); if (semMovimento()) r.irPara(G); else r.tocar(); };
const Q = { x: 185, y: 110, l: 330 };
const mudarP = (p: number) => { e.p = limitar(Math.round(p * 20) / 20, 0, 1); palco.atualizar(); };
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { r: 14, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, alca);
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Frequência do alelo A', aoArrastar: (p) => mudarP((p.x - Q.x) / Q.l), aoMover: (dx, dy) => mudarP(e.p + (dx - dy) * 0.05) });

const ESCURO = '#5c3a21';
const CLARO = '#f2c879';
const besouro = (x: number, y: number, g: 'AA' | 'Aa' | 'aa', k = 1) => { const c = g === 'aa' ? CLARO : ESCURO; return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14-6l-7-4M-15 1h-8M-14 8l-7 5M14-6l7-4M15 1h8M14 8l7 5M-4-15l-5-8M4-15l5-8" stroke="#14182b" stroke-width="2.5" stroke-linecap="round"/><circle cy="-12" r="8" fill="#343a40"/><ellipse cy="3" rx="15" ry="16" fill="${c}" stroke="#14182b" stroke-width="2.5"/><path d="M0-12V19" stroke="#14182b" stroke-width="2"/><circle cx="-7" cy="1" r="2.500" fill="${g === 'aa' ? '#a8752a' : '#a07048'}"/><circle cx="7" cy="1" r="2.500" fill="${g === 'aa' ? '#a8752a' : '#a07048'}"/></g>`; };
const pct = (v: number) => `${num(v * 100, 1)}%`;
const chao = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dbeacb"/>`;
function cenaEquilibrio(ver: ReadonlySet<string>) {
  const { p } = e;
  const g = genotipos(p);
  const [a, b] = [p * Q.l, (1 - p) * Q.l];
  const cel = (x: number, y: number, l: number, h: number, gen: 'AA' | 'Aa' | 'aa', v: number) => (l < 1 || h < 1 ? '' : `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${gen === 'AA' ? '#b08968' : gen === 'Aa' ? '#d8b99a' : '#fbe8c0'}" stroke="#14182b" stroke-width="3"/>${l > 66 && h > 58 ? letra(gen, x + l / 2, y + h / 2 - (ver.has('porcentagens') ? 4 : -8), 24) + (ver.has('porcentagens') ? letra(pct(v), x + l / 2, y + h / 2 + 22, 20) : '') : ''}`);
  let s = chao + `<rect x="128" y="16" width="410" height="${ver.has('conta') ? 568 : 470}" rx="12" fill="#fff" stroke="#495057" stroke-width="3"/>${letra('gametas do pai', Q.x + Q.l / 2, 46, 20)}${letra('mãe', 157, Q.y + Q.l / 2 + 7, 20)}`;
  s += cel(Q.x, Q.y, a, a, 'AA', g.AA) + cel(Q.x + a, Q.y, b, a, 'Aa', g.Aa / 2) + cel(Q.x, Q.y + a, a, b, 'Aa', g.Aa / 2) + cel(Q.x + a, Q.y + a, b, b, 'aa', g.aa);
  s += (a > 60 ? letra(`A ${pct(p)}`, Q.x + a / 2, 90, 20, '#5c3a21') : '') + (b > 60 ? letra(`a ${pct(1 - p)}`, Q.x + a + b / 2, 90, 20, '#9a6700') : '');
  if (ver.has('conta')) s += letra(`p² + 2pq + q² = ${num(g.AA, 3)} + ${num(g.Aa, 3)} + ${num(g.aa, 3)} = 1`, 333, 520, 19, '#364fc7') + letra(`p = ${num(p, 2)} e q = ${num(1 - p, 2)}`, 333, 556, 20);
  const [nAA, naa] = [Math.round(g.AA * 100), Math.round(g.aa * 100)];
  s += placa(560, 16, 304, 470) + letra('em 100 besouros', 712, 48, 21) + Array.from({ length: 100 }, (_, i) => { const k = (i * 37) % 100; return besouro(581 + (i % 10) * 29, 88 + Math.floor(i / 10) * 40, k < nAA ? 'AA' : k >= 100 - naa ? 'aa' : 'Aa', 0.6); }).join('');
  return s + placa(560, 504, 304, 80) + letra(`${100 - naa} escuros (AA ou Aa)`, 712, 536, 21, '#5c3a21') + letra(`${naa} claros (aa)`, 712, 566, 21, '#9a6700');
}
function cenaGeracoes(t: number, ver: ReadonlySet<string>) {
  const g = Math.min(G, Math.floor(t + 1e-9));
  const [x0, y0, l, h] = [215, 520, 620, 290];
  const p = (k: number, v: number) => `${(x0 + (k / G) * l).toFixed(1)},${(y0 - v * h).toFixed(1)}`;
  const atual = genotipos(linhas[0][g]);
  const n = 34;
  const [nA, na] = [Math.round(atual.AA * n), Math.round(atual.aa * n)];
  let s = chao + placa(140, 10, 720, 46) + letra(`geração ${g} · população 1: alelo A em ${pct(linhas[0][g])}`, 500, 41, 22) + Array.from({ length: n }, (_, i) => { const k = (i * 13) % n; return besouro(160 + (i % 17) * 42.5, 92 + Math.floor(i / 17) * 58 + 5 * Math.sin(t * 2 + i), k < nA ? 'AA' : k >= n - na ? 'aa' : 'Aa', 0.95); }).join('');
  s += placa(130, 196, 740, 392) + `<path d="M${x0} ${y0 - h - 6}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 0.5, 1].map((v) => `<path d="M${x0} ${y0 - v * h}h${l}" stroke="#e9ecef" stroke-width="2"/>${letra(pct(v), x0 - 9, y0 - v * h + 7, 19, '#495057', 'end')}`).join('')}${[0, 10, 20, 30, 40].map((v) => letra(String(v), x0 + (v / G) * l, y0 + 25, 19, '#495057')).join('')}${letra('gerações', x0 + l / 2 - 78, y0 + 53, 20, '#495057')}${letra('frequência de A', x0 + 8, 220, 19, '#495057', 'start')}`;
  s += linhas.map((q, k) => `<polyline points="${q.slice(0, g + 1).map((v, i) => p(i, v)).join(' ')}" fill="none" stroke="${COR[k]}" stroke-width="${k ? 4 : 6}" stroke-dasharray="${TRACO[k]}" stroke-linejoin="round"/>`).join('');
  if (ver.has('media')) s += `<polyline points="${Array.from({ length: g + 1 }, (_, i) => p(i, linhas.reduce((a, q) => a + q[i], 0) / POPS)).join(' ')}" fill="none" stroke="#14182b" stroke-width="5"/>${letra('— média', 800, y0 + 53, 20)}`;
  if (ver.has('fim')) { const [f0, f1] = [0, 1].map((v) => linhas.filter((q) => q[g] === v).length); s += letra(`A perdido em ${f0} · a perdido em ${f1}`, 640, 221, 20, '#a33407'); }
  return s;
}

/* ---------- Controles ---------- */
const ctrlEq = () => { const p = deslizante('Frequência do alelo A', { min: 0, max: 1, passo: 0.05 }, pct, mudarP); return { nos: [p.caixa], atualizar: () => p.definir(e.p) }; };
const ctrlGer = () => {
  const n = lista('Tamanho da população', [['10', '10 besouros'], ['50', '50 besouros'], ['500', '500 besouros']] as Array<[string, string]>, (v) => correr({ n: Number(v) }));
  const s = deslizante('Seleção contra os claros', { min: 0, max: 0.5, passo: 0.1 }, (v) => (v ? `${num(v * 100)}% menos filhos` : 'nenhuma'), (v) => correr({ s: v }));
  const p = deslizante('Alelo A no começo', { min: 0.1, max: 0.9, passo: 0.1 }, pct, (v) => correr({ p0: v }));
  const b = botao('Sortear de novo', () => correr({ semente: e.semente + 1 }));
  return { nos: [n.caixa, s.caixa, p.caixa, b], atualizar() { n.definir(String(e.n)); s.definir(e.s); p.definir(e.p0); } };
};
const [q1, q2, g1, g2] = [ctrlEq(), ctrlEq(), ctrlGer(), ctrlGer()];
palco.painel('equilibrio').append(...q1.nos);
palco.painel('geracoes').append(...g1.nos);
const p1 = previsao({ pergunta: 'Numa população em equilíbrio, 9% dos besouros são claros (aa). Que parte é Aa?', opcoes: ['9%', '42%', '91%'], certa: 1, explicacao: 'q² = 0,09, então q = 0,3 e p = 0,7. Os heterozigotos são 2 · 0,7 · 0,3 = 0,42.' }, () => { palco.marcar('porcentagens'); palco.marcar('conta'); mudarP(0.7); });
const p2 = previsao({ pergunta: 'Sem seleção, cinco populações de 10 besouros começam com 50% de A. Depois de 40 gerações…', opcoes: ['todas continuam perto de 50%', 'cada uma vai para um lado, ao acaso', 'A domina em todas'], certa: 1, explicacao: 'É a deriva genética: em população pequena, o sorteio dos alelos muda muito a frequência, e um deles pode sumir. Com 500 besouros, quase não se nota.' }, () => { palco.marcar('fim'); correr({ n: 10, s: 0, p0: 0.5 }); });
palco.rodape('equilibrio').append(p1.caixa);
palco.rodape('geracoes').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; simularTudo(); r.pausar(); r.configurar(rel); if (c === 'geracoes') correr(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste a frequência para que 25% dos besouros sejam claros.', explicacao: 'q² = 0,25 dá q = 0,5, e portanto p = 0,5.', conferir: () => Math.abs(e.p - 0.5) < 1e-6, preparar: em('equilibrio', { p: 0.8 }) },
  { enunciado: 'Encontre a frequência em que há 32% de Aa e menos de 10% de claros.', explicacao: 'Com p = 0,8 e q = 0,2: 2pq = 0,32 e q² = 0,04.', conferir: () => Math.abs(e.p - 0.8) < 1e-6, preparar: em('equilibrio', { p: 0.5 }) },
  { enunciado: 'Deixe a deriva genética o mais fraca possível, sem seleção.', explicacao: 'Quanto maior a população, menor o peso do acaso.', conferir: () => e.n === 500 && e.s === 0, preparar: em('geracoes') },
  { enunciado: 'Por que um alelo recessivo prejudicial raro demora a sumir?', opcoes: ['Porque fica escondido nos Aa', 'Porque é mais forte', 'Porque sempre surge de novo por migração'], certa: 0, explicacao: 'Quando q é pequeno, quase todos os alelos a estão em indivíduos Aa, que a seleção não distingue dos AA.', preparar: em('geracoes', { n: 500, s: 0.5 }) },
  { enunciado: 'Qual situação mantém uma população em equilíbrio de Hardy-Weinberg?', opcoes: ['População pequena e isolada', 'População muito grande, com cruzamento ao acaso', 'Seleção forte'], certa: 1, explicacao: 'O equilíbrio pede população grande, cruzamento ao acaso e nenhuma seleção, mutação ou migração.', preparar: em('equilibrio') },
]));
palco.painel('desafio').append(trilha.caixa, ...q2.nos, ...g2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'equilibrio' ? cenaEquilibrio(mostrar) : cenaGeracoes(tempo, mostrar);
  alca.setAttribute('display', cena === 'equilibrio' ? 'inline' : 'none');
  alca.setAttribute('transform', `translate(${Q.x + e.p * Q.l} ${Q.y})`);
  rotular(`Frequência do alelo A: ${pct(e.p)}. Setas mudam.`);
  for (const c of [q1, q2, g1, g2]) c.atualizar();
  q2.nos.forEach((n) => (n.hidden = bancada !== 'equilibrio'));
  g2.nos.forEach((n) => (n.hidden = bancada !== 'geracoes'));
}
palco.marcar('porcentagens');
palco.iniciar();
