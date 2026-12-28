/** Matrizes e transformações no plano (Ensino Médio): colunas, determinante e composição. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { aplicar, det, FIGURA, iguais, multiplicar, pronta, PRONTAS, type M, type Pronta, type V } from './calculos';
import './estilo.css';

type Cena = 'transformar' | 'compor';
type Tela = Cena | 'desafio';
const inicial = () => ({ m: [1, 0, 0, 1] as M, p: 'giro' as Pronta, q: 'reflexoX' as Pronta });
let e = inicial();
let aba: Tela = 'transformar';
const palco = montarPalco<Tela>(document.body, {
  pagina: 'matrizes-transformacoes.html',
  titulo: 'Matrizes e transformações',
  descricao: 'Letra F no plano cartesiano, transformada por matrizes',
  roteiro: {
    objetivo: 'Interpretar uma matriz 2×2 como transformação do plano, relacionar o determinante à área e entender o produto de matrizes como composição.',
    perguntas: ['O que as colunas da matriz dizem sobre os vetores (1; 0) e (0; 1)?', 'O que significa um determinante negativo? E zero?', 'Por que AB e BA podem dar figuras diferentes?', 'Que matriz desfaz um giro de 90°?'],
    atividade: 'Cada dupla desenha a letra F em papel quadriculado, multiplica os vértices por uma matriz sorteada e desenha o resultado. Depois confere na tela e calcula o determinante pela razão das áreas. A turma pode criar uma pequena animação de um jogo, dizendo que matriz usaria em cada movimento. A translação fica de fora, porque uma matriz 2×2 sempre mantém a origem no lugar.',
  },
  abas: [
    { id: 'transformar', rotulo: 'Transformar', mostrar: [['vetores', 'Vetores das colunas'], ['det', 'Determinante'], ['conta', 'Conta de um ponto']] },
    { id: 'compor', rotulo: 'Compor', mostrar: [['meio', 'Passo do meio'], ['produto', 'Matriz do produto'], ['troca', 'Resultado na ordem trocada']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [['vetores', 'Vetores das colunas'], ['det', 'Determinante']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    palco.marcar('vetores');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const K = 56;
const O = { x: 500, y: 300 };
const tela = ([x, y]: V): V => [O.x + x * K, O.y - y * K];
const meio = (v: number) => limitar(Math.round(v * 2) / 2, -2, 2) + 0;
const mudar = (m: M) => { e.m = m; palco.atualizar(); };
const coluna = (k: 0 | 1, [x, y]: V) => { const m = [...e.m] as M; m[k] = meio(x); m[k + 2] = meio(y); mudar(m); };
const fundo = svg('g');
palco.mundo.append(fundo);
const CORES = ['#c92a2a', '#2b8a3e'];
const alcas = ([0, 1] as const).map((k) => {
  const no = svg('g', {}, svg('circle', { r: 13, fill: k ? '#69db7c' : '#ff8787', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 26 }));
  palco.mundo.append(no);
  const rotular = arrastavel(palco.cena, no, { rotulo: `Vetor da coluna ${k + 1}`, aoArrastar: (p) => coluna(k, [(p.x - O.x) / K, (O.y - p.y) / K]), aoMover: (dx, dy) => coluna(k, [e.m[k] + dx * 0.5, e.m[k + 2] - dy * 0.5]) });
  return { k, no, rotular };
});
const n = (v: number) => num(v, 2).replace('-', '−');
/** Matriz escrita com colchetes, com o centro em (x, y). */
const matriz = (m: M, x: number, y: number, cor = '#14182b') => `<path d="M${x - 46} ${y - 34}h-9v68h9M${x + 46} ${y - 34}h9v68h-9" fill="none" stroke="${cor}" stroke-width="3"/>${m.map((v, i) => letra(n(v), x + (i % 2 ? 24 : -24), y + (i > 1 ? 26 : -8), 21, cor)).join('')}`;
const plano = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="126" y="14" width="748" height="572" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/><clipPath id="q"><rect x="128" y="16" width="744" height="568"/></clipPath><path d="${Array.from({ length: 13 }, (_, i) => `M${O.x + (i - 6) * K} 18V582`).join('')}${Array.from({ length: 11 }, (_, i) => `M130 ${O.y + (i - 5) * K}H870`).join('')}" stroke="#e9ecef" stroke-width="2"/><path d="M130 ${O.y}H870M${O.x} 18V582" stroke="#495057" stroke-width="3"/>${[-4, -2, 2, 4].map((v) => letra(n(v), O.x + v * K, O.y + 24, 18, '#495057') + letra(n(v), O.x - 16, O.y - v * K + 6, 18, '#495057')).join('')}`;
const figura = (m: M, cor: string, op: number, extra = '') => `<path d="M${FIGURA.map((v) => tela(aplicar(m, v)).map((k) => k.toFixed(1)).join(' ')).join('L')}z" fill="${cor}" fill-opacity="${op}" stroke="${cor}" stroke-width="4" stroke-linejoin="round" clip-path="url(#q)" ${extra}/>`;
const ID: M = [1, 0, 0, 1];
function vetor(v: V, cor: string) {
  const [x, y] = tela(v);
  const a = Math.atan2(y - O.y, x - O.x);
  return Math.hypot(...v) < 0.1 ? '' : `<path d="M${O.x} ${O.y}L${x} ${y}" stroke="${cor}" stroke-width="6"/><path d="M${x - 13 * Math.cos(a)} ${y - 13 * Math.sin(a)}l${-17 * Math.cos(a - 0.45)} ${-17 * Math.sin(a - 0.45)}M${x - 13 * Math.cos(a)} ${y - 13 * Math.sin(a)}l${-17 * Math.cos(a + 0.45)} ${-17 * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>`;
}
function cenaTransformar(ver: ReadonlySet<string>) {
  const { m } = e;
  const D = det(m);
  let s = plano() + figura(ID, '#868e96', 0.12, 'stroke-dasharray="8 6"') + figura(m, '#364fc7', 0.35);
  if (ver.has('vetores')) s += vetor([m[0], m[2]], CORES[0]) + vetor([m[1], m[3]], CORES[1]);
  s += placa(140, 26, 150, 94) + matriz(m, 215, 72);
  if (ver.has('det')) s += placa(570, 26, 290, 84) + letra(`det = ${n(m[0])}·${m[3] < 0 ? `(${n(m[3])})` : n(m[3])} − ${m[1] < 0 ? `(${n(m[1])})` : n(m[1])}·${m[2] < 0 ? `(${n(m[2])})` : n(m[2])} = ${n(D)}`, 715, 58, 19, '#5f3dc4') + letra(D === 0 ? 'a figura achata' : `área × ${n(Math.abs(D))}${D < 0 ? ', e vira do avesso' : ''}`, 715, 92, 20, '#a33407');
  if (ver.has('conta')) { const [x, y] = aplicar(m, [1.5, 2]); s += placa(140, 500, 330, 76) + letra(`x: ${n(m[0])} · 1,5 + ${m[1] < 0 ? `(${n(m[1])})` : n(m[1])} · 2 = ${n(x)}`, 305, 531, 20) + letra(`y: ${n(m[2])} · 1,5 + ${m[3] < 0 ? `(${n(m[3])})` : n(m[3])} · 2 = ${n(y)}`, 305, 562, 20) + [[1.5, 2] as V, [x, y] as V].map((v, i) => { const [a, b] = tela(v); return `<circle cx="${a}" cy="${b}" r="8" fill="${i ? '#364fc7' : '#868e96'}" stroke="#fff" stroke-width="3"/>`; }).join(''); }
  return s;
}
function cenaCompor(ver: ReadonlySet<string>) {
  const [P, Q] = [pronta(e.p), pronta(e.q)];
  const [PQ, QP] = [multiplicar(P, Q), multiplicar(Q, P)];
  let s = plano() + figura(ID, '#868e96', 0.12, 'stroke-dasharray="8 6"');
  if (ver.has('meio')) s += figura(Q, '#e8590c', 0.18);
  if (ver.has('troca')) s += figura(QP, '#2b8a3e', 0.18, 'stroke-dasharray="14 6"');
  s += figura(PQ, '#364fc7', 0.4);
  if (ver.has('produto')) s += placa(140, 26, 440, 104) + matriz(P, 215, 78) + letra('·', 290, 84, 28) + matriz(Q, 360, 78, '#a33407') + letra('=', 435, 84, 26) + matriz(PQ, 510, 78, '#364fc7');
  const leg: Array<[string, string]> = [['cinza: original', '#495057'], ...(ver.has('meio') ? [['laranja: depois de B', '#a33407'] as [string, string]] : []), ['azul: A · B', '#364fc7'], ...(ver.has('troca') ? [[iguais(PQ, QP) ? 'verde: B · A (igual)' : 'verde: B · A', '#1b6b2c'] as [string, string]] : [])];
  return s + placa(140, 578 - leg.length * 28 - 12, 250, leg.length * 28 + 10) + leg.map(([t, c], i) => letra(t, 265, 578 - leg.length * 28 + 10 + i * 28, 20, c)).join('');
}

/* ---------- Controles ---------- */
const NOMES = ['1ª linha, 1ª coluna', '1ª linha, 2ª coluna', '2ª linha, 1ª coluna', '2ª linha, 2ª coluna'];
const ctrl = () => {
  const l = NOMES.map((rot, i) => deslizante(rot, { min: -2, max: 2, passo: 0.5 }, n, (v) => mudar(e.m.map((x, j) => (j === i ? v : x)) as M)));
  return { nos: l.map((x) => x.caixa), atualizar: () => l.forEach((x, i) => x.definir(e.m[i])) };
};
const nomes = (Object.keys(PRONTAS) as Pronta[]).map((k) => [k, PRONTAS[k][0]] as [Pronta, string]);
const modelo = lista('Modelo', [...nomes, ['livre', 'Livre']] as Array<[Pronta | 'livre', string]>, (v) => { if (v !== 'livre') mudar(pronta(v)); });
const [c1, c2] = [ctrl(), ctrl()];
const [la, lb] = [lista('A: aplicada depois', nomes, (p) => { e.p = p; palco.atualizar(); }), lista('B: aplicada primeiro', nomes, (q) => { e.q = q; palco.atualizar(); })];
palco.painel('transformar').append(modelo.caixa, ...c1.nos);
palco.painel('compor').append(lb.caixa, la.caixa);
const p1 = previsao({ pergunta: 'Uma matriz tem determinante −1. O que acontece com a figura?', opcoes: ['Fica negativa e some', 'Mantém a área e vira do avesso', 'Diminui'], certa: 1, explicacao: 'O valor absoluto dá o fator da área, aqui 1. O sinal negativo indica reflexão: o F fica espelhado.' }, () => { mudar(pronta('reflexoY')); palco.marcar('det'); });
const p2 = previsao({ pergunta: 'Girar 90° e depois refletir dá o mesmo que refletir e depois girar?', opcoes: ['Sim, sempre', 'Não, a ordem importa'], certa: 1, explicacao: 'O produto de matrizes não é comutativo: A·B e B·A levam o F a posições diferentes.' }, () => { e.p = 'giro'; e.q = 'reflexoX'; for (const o of ['meio', 'troca', 'produto']) palco.marcar(o); palco.atualizar(); });
palco.rodape('transformar').append(p1.caixa);
palco.rodape('compor').append(p2.caixa);
const em = (m: M = ID) => () => { e = { ...inicial(), m: [...m] as M }; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte a matriz que gira a figura 90° no sentido anti-horário.', explicacao: '(1; 0) vai para (0; 1) e (0; 1) vai para (−1; 0): essas são as colunas.', conferir: () => iguais(e.m, pronta('giro')), preparar: em() },
  { enunciado: 'Deixe a figura com 4 vezes a área, sem espelhar.', explicacao: 'O determinante precisa ser 4, como na matriz com 2 e 2 na diagonal.', conferir: () => Math.abs(det(e.m) - 4) < 1e-9, preparar: em() },
  { enunciado: 'Reflita a figura no eixo y.', explicacao: 'O x troca de sinal e o y fica: a diagonal é −1 e 1.', conferir: () => iguais(e.m, pronta('reflexoY')), preparar: em() },
  { enunciado: 'O determinante é zero. A matriz tem inversa?', opcoes: ['Sim', 'Não'], certa: 1, explicacao: 'A figura vira um segmento ou um ponto. Muitos pontos caem no mesmo lugar, e não dá para desfazer.', preparar: em(pronta('achata')) },
  { enunciado: 'No produto A · B · v, qual transformação age primeiro sobre v?', opcoes: ['A', 'B', 'As duas juntas'], certa: 1, explicacao: 'A que está encostada no vetor: primeiro B, depois A.', preparar: em() },
]));
palco.painel('desafio').append(trilha.caixa, ...c2.nos);

function desenhar({ aba: atual, mostrar }: Quadro<Tela>) {
  aba = atual;
  fundo.innerHTML = atual === 'compor' ? cenaCompor(mostrar) : cenaTransformar(mostrar);
  for (const { k, no, rotular } of alcas) {
    no.setAttribute('display', atual !== 'compor' && mostrar.has('vetores') ? 'inline' : 'none');
    no.setAttribute('transform', `translate(${tela([e.m[k], e.m[k + 2]]).join(' ')})`);
    rotular(`Vetor da coluna ${k + 1}: ${n(e.m[k])}; ${n(e.m[k + 2])}. Setas movem.`);
  }
  c1.atualizar();
  c2.atualizar();
  modelo.definir(nomes.find(([p]) => iguais(pronta(p), e.m))?.[0] ?? 'livre');
  la.definir(e.p);
  lb.definir(e.q);
}
palco.marcar('vetores');
palco.iniciar();
