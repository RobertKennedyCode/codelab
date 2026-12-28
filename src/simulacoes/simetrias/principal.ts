/** Transformações e simetrias (7º ano): transladar, refletir, girar e multiplicar coordenadas. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { aplicar, entre, FIGURAS, girar, iguais, limitarDeslocamento, METAS, multiplicar, num, refletir, transladar, type Comando, type Eixo, type Friso, type Giro, type P } from './calculos';
import { COPIAS, faixa, figura, friso, plano, pontos, U, X, Y, type Carimbo } from './desenho';
import './estilo.css';

type Id = 'mover' | 'espelhar' | 'girar' | 'multiplicar' | 'friso' | 'desafio';
const inicial = () => ({ fig: 0, dx: 0, dy: 0, eixo: 'y' as Eixo, giro: 90 as Giro, a: 1, b: 1, pts: FIGURAS[0].pontos, meta: null as P[] | null, friso: 'espelhar' as Friso, carimbo: 'folha' as Carimbo });
let e = inicial();
let aba: Id = 'mover';
const original = () => FIGURAS[e.fig].pontos;

const relogioDe = (id: Id) => (id === 'girar' ? { duracao: e.giro, porSegundo: 60, passo: 15 } : { duracao: 1, porSegundo: 0.5, passo: 0.25 });
const abas: Aba<Id>[] = [
  { id: 'mover', rotulo: 'Mover', mostrar: [['coords', 'Coordenadas'], ['setas', 'Setas do movimento'], ['regra', 'Regra']] },
  { id: 'espelhar', rotulo: 'Espelhar', relogio: relogioDe('espelhar'), mostrar: [['coords', 'Coordenadas'], ['distancias', 'Distâncias ao espelho'], ['regra', 'Regra']] },
  { id: 'girar', rotulo: 'Girar', relogio: relogioDe('girar'), mostrar: [['coords', 'Coordenadas'], ['caminho', 'Caminho dos vértices'], ['regra', 'Regra']] },
  { id: 'multiplicar', rotulo: 'Ampliar', mostrar: [['coords', 'Coordenadas'], ['raios', 'Linhas pela origem'], ['regra', 'Regra']] },
  { id: 'friso', rotulo: 'Frisos', relogio: { duracao: COPIAS, porSegundo: 1, passo: 1 }, mostrar: [['celulas', 'Espaço de cada cópia']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['coords', 'Coordenadas']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'simetrias.html',
  titulo: 'Transformações e simetrias',
  descricao: 'Plano cartesiano com um polígono e a imagem dele depois de uma transformação',
  roteiro: {
    objetivo: 'Reconhecer translação, reflexão e rotação, obter simétricos em relação aos eixos e à origem e ver o efeito de multiplicar as coordenadas por números inteiros.',
    perguntas: [
      'O que muda e o que não muda quando a figura é transladada?',
      'Que coordenada troca de sinal no reflexo pelo eixo x? E pelo eixo y?',
      'Girar 180° em torno da origem dá o mesmo que refletir em que lugar?',
      'Multiplicar as duas coordenadas por 2 dobra o comprimento dos lados. O que acontece com a área?',
    ],
    atividade: 'Em papel quadriculado, cada dupla desenha um polígono, escreve as coordenadas e produz três imagens (translação, reflexão e rotação). Depois troca de folha e descobre qual transformação gerou cada uma.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    de = null;
    aba = nova;
    if (nova === 'girar') relogio.configurar(relogioDe('girar'));
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    anima.parar();
    de = null;
    e = inicial();
    if (aba === 'girar' || aba === 'espelhar') relogio.configurar(relogioDe(aba));
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');

/* ---------- Arrastar a imagem (aba Mover) ---------- */
/** Imagem anterior, enquanto a nova se forma. */
let de: { pts: P[]; a: number; b: number; dx: number; dy: number; girou: boolean } | null = null;
const anima = animador(() => palco.atualizar());
function transformar(mudar: () => void, girou = false) {
  const antes = { pts: e.pts, a: e.a, b: e.b, dx: e.dx, dy: e.dy, girou };
  mudar();
  de = antes;
  anima.tocar(700, () => { de = null; });
}
function mover(dx: number, dy: number) {
  anima.parar();
  de = null;
  [e.dx, e.dy] = limitarDeslocamento(original(), dx, dy);
  palco.atualizar();
}
let pegada = { x: 0, y: 0, dx: 0, dy: 0 };
const area = svg('polygon', { class: 'area' });
const alca = svg('g', { class: 'alca' }, area);
const rotular = arrastavel(cena, alca, {
  rotulo: 'Figura',
  aoPegar: (p) => { pegada = { ...p, dx: e.dx, dy: e.dy }; },
  aoArrastar: (p) => mover(pegada.dx + Math.round((p.x - pegada.x) / U), pegada.dy - Math.round((p.y - pegada.y) / U)),
  aoMover: (x, y) => mover(e.dx + x, e.dy - y),
});
mundo.append(fundo, alca);

/** Toca a animação; quem pede menos movimento vê direto o resultado. */
function animar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}

/* ---------- Painéis ---------- */
const figuras = (['mover', 'espelhar', 'girar', 'multiplicar'] as const).map((id) => {
  const c = escolha<string>('Figura', `figura-${id}`, FIGURAS.map((f, i) => [String(i), f.nome]), (v) => {
    Object.assign(e, { fig: Number(v), dx: 0, dy: 0 });
    if (id === 'espelhar' || id === 'girar') relogio.voltar();
    palco.atualizar();
  });
  c.grupo.classList.add('figuras');
  palco.painel(id).append(c.grupo);
  return c;
});

const ctrlX = deslizante('Para a direita (+) ou esquerda (−)', { min: -9, max: 7 }, num, (v) => mover(v, e.dy));
const ctrlY = deslizante('Para cima (+) ou baixo (−)', { min: -7, max: 5 }, num, (v) => mover(e.dx, v));
palco.painel('mover').append(ctrlX.caixa, ctrlY.caixa);

const eixos = escolha<Eixo>('Espelho', 'eixo', [['y', 'Eixo y'], ['x', 'Eixo x'], ['origem', 'Origem']], (v) => { e.eixo = v; animar(); });
palco.painel('espelhar').append(eixos.grupo, botao('Refletir', animar, 'observar'));

const giros = escolha<string>('Giro anti-horário', 'giro', [['90', '90°'], ['180', '180°'], ['270', '270°']], (v) => {
  e.giro = Number(v) as Giro;
  relogio.configurar(relogioDe('girar'));
  animar();
});
palco.painel('girar').append(giros.grupo, botao('Girar', animar, 'observar'));

const FATORES: Array<[string, string]> = [['-2', '−2'], ['-1', '−1'], ['1', '1'], ['2', '2']];
const fatorX = escolha<string>('Multiplicar x por', 'fator-x', FATORES, (v) => transformar(() => { e.a = Number(v); }));
const fatorY = escolha<string>('Multiplicar y por', 'fator-y', FATORES, (v) => transformar(() => { e.b = Number(v); }));
fatorX.grupo.classList.add('fatores');
fatorY.grupo.classList.add('fatores');
palco.painel('multiplicar').append(fatorX.grupo, fatorY.grupo);

const frisos = escolha<Friso>('Como repetir', 'duas friso', [['transladar', 'Deslocar'], ['espelhar', 'Espelhar'], ['girar', 'Girar 180°'], ['deslizar', 'Espelhar e deslizar']], (v) => { e.friso = v; animar(); });
const carimbos = escolha<Carimbo>('Carimbo', 'carimbo', [['folha', 'Folha'], ['onda', 'Onda'], ['passaro', 'Pássaro']], (v) => { e.carimbo = v; palco.atualizar(); });
palco.painel('friso').append(frisos.grupo, carimbos.grupo, botao('Carimbar', animar, 'observar'));
palco.rodape('friso').append(el('p', { class: 'explicacao' }, 'Frisos aparecem em cestos, azulejos, rendas e pinturas de muitos povos. Observe como cada cópia sai da anterior.'));

const previsoes = {
  mover: { botao: 'Mover e observar', fazer: () => { e.fig = 0; mover(0, 0); transformar(() => { e.dx = -6; }); }, p: { pergunta: 'O vértice A está em (1; 1). Movendo a figura 6 unidades para a esquerda, onde ele fica?', opcoes: ['(−5; 1)', '(1; −5)', '(−6; 1)'], certa: 0, explicacao: 'Para a esquerda, só o x muda: 1 − 6 = −5. O y continua 1. Todos os vértices andam o mesmo tanto, por isso a forma e o tamanho não mudam.' } },
  espelhar: { botao: 'Refletir e observar', fazer: () => { e.fig = 0; e.eixo = 'x'; animar(); }, p: { pergunta: 'Refletindo o ponto B (4; 1) no eixo x, qual é a imagem?', opcoes: ['(4; −1)', '(−4; 1)', '(1; 4)'], certa: 0, explicacao: 'O eixo x é o espelho: o ponto fica à mesma distância dele, do outro lado. O x se mantém e o y troca de sinal.' } },
  girar: { botao: 'Girar e observar', fazer: () => { e.fig = 0; e.giro = 90; relogio.configurar(relogioDe('girar')); animar(); }, p: { pergunta: 'Girando B (4; 1) em 90° no sentido anti-horário, em torno da origem, onde ele para?', opcoes: ['(−1; 4)', '(1; −4)', '(−4; −1)'], certa: 0, explicacao: 'Um quarto de volta leva o que estava “4 para a direita e 1 para cima” a ficar “4 para cima e 1 para a esquerda”: (−1; 4). A distância até a origem não muda.' } },
  multiplicar: { botao: 'Multiplicar e observar', fazer: () => { e.fig = 0; transformar(() => { e.a = e.b = 2; }); }, p: { pergunta: 'O triângulo tem área de 3 quadradinhos. Multiplicando x e y por 2, qual será a área?', opcoes: ['12 quadradinhos', '6 quadradinhos', '5 quadradinhos'], certa: 0, explicacao: 'A base passa de 3 para 6 e a altura de 2 para 4: área 6 × 4 ÷ 2 = 12. Os lados dobram e a área fica 4 vezes maior.' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).append(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios ---------- */
function comando(c: Comando) {
  const nova = aplicar(e.pts, c);
  if (iguais(nova, e.pts)) return palco.atualizar();
  transformar(() => { e.pts = nova; }, c === 'girar');
}
const COMANDOS: Array<[Comando, string, string]> = [
  ['esq', '←', 'Mover 1 para a esquerda'], ['dir', '→', 'Mover 1 para a direita'], ['cima', '↑', 'Mover 1 para cima'], ['baixo', '↓', 'Mover 1 para baixo'],
  ['espX', 'Espelhar no x', 'Espelhar no eixo x'], ['espY', 'Espelhar no y', 'Espelhar no eixo y'], ['girar', 'Girar 90°', 'Girar 90 graus no sentido anti-horário'], ['dobrar', 'x e y × 2', 'Multiplicar x e y por 2'],
];
const teclado = el('div', { class: 'comandos', role: 'group', 'aria-label': 'Comandos' },
  ...COMANDOS.map(([c, t, nome]) => {
    const b = botao(t, () => comando(c), 'opcional');
    b.setAttribute('aria-label', nome);
    return b;
  }),
  botao('Voltar ao começo', () => { e.pts = FIGURAS[0].pontos; palco.atualizar(); }, 'opcional largo'));
const zerar = (meta: P[] | null) => () => {
  e.pts = FIGURAS[0].pontos;
  e.meta = meta;
  teclado.hidden = !meta;
  palco.atualizar();
};
const levar = (enunciado: string, meta: P[], explicacao: string) => ({ enunciado, explicacao, conferir: () => iguais(e.pts, meta), preparar: zerar(meta) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: zerar(null) });
const trilha = trilhaDeDesafios(misturar([
  levar('leve o triângulo azul até o contorno verde, cada letra no seu lugar.', METAS.mover, 'Foi uma translação: 6 para a esquerda e 5 para baixo, ou (x; y) → (x − 6; y − 5).'),
  levar('faça o triângulo coincidir com o reflexo verde.', METAS.espelhar, 'Reflexão no eixo y: (x; y) → (−x; y).'),
  levar('leve o triângulo até a figura verde, do outro lado da origem.', METAS.meiaVolta, 'Meia-volta em torno da origem: (x; y) → (−x; −y). Dois giros de 90°, ou um espelho em cada eixo.'),
  levar('faça o triângulo ficar do tamanho do contorno verde.', METAS.ampliar, 'Multiplicando x e y por 2, cada lado dobra e os ângulos continuam os mesmos.'),
  levar('use mais de uma transformação para chegar ao contorno verde.', METAS.combinar, 'Um caminho: espelhar no eixo x e depois mover 5 para a esquerda.'),
  perguntar('o simétrico do ponto (3; −2) em relação à origem é…', ['(−3; 2)', '(3; 2)', '(−3; −2)'], 'Em relação à origem, as duas coordenadas trocam de sinal.'),
  perguntar('multiplicando só o x de uma figura por −1, o que se obtém?', ['o reflexo no eixo y', 'o reflexo no eixo x', 'uma translação'], 'O y fica igual e o x passa para o outro lado do eixo y.'),
]));
palco.painel('desafio').append(trilha.caixa, teclado);

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  const o = original();
  const coords = mostrar.has('coords');
  const f = de && anima.ativo ? suave(anima.f) : 1;
  const antes = de && anima.ativo ? de : null;
  const passa = (k: 'a' | 'b' | 'dx' | 'dy') => (antes ? antes[k] + (e[k] - antes[k]) * f : e[k]);
  let s = plano();
  let regra = '';
  const setas = (de: P[], ate: P[]) => de.map(([x, y], i) => `<path d="M${X(x)} ${Y(y)}L${X(ate[i][0])} ${Y(ate[i][1])}" stroke="#c92a2a" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${X(ate[i][0])}" cy="${Y(ate[i][1])}" r="7" fill="#c92a2a"/>`).join('');
  if (atual === 'friso') s = friso(e.friso, e.carimbo, tempo, mostrar.has('celulas'));
  else if (atual === 'mover') {
    const imagem = transladar(o, passa('dx'), passa('dy'));
    s += figura(o, 'original', coords);
    if (e.dx || e.dy) s += figura(imagem, 'imagem', coords);
    if (mostrar.has('setas')) s += setas(o, imagem);
    regra = `(x; y) → (x ${e.dx < 0 ? '−' : '+'} ${Math.abs(e.dx)}; y ${e.dy < 0 ? '−' : '+'} ${Math.abs(e.dy)})`;
    area.setAttribute('points', pontos(imagem));
    rotular(`Figura movida ${num(e.dx)} na horizontal e ${num(e.dy)} na vertical. Arraste ou use as setas.`);
  } else if (atual === 'espelhar') {
    const imagem = refletir(o, e.eixo);
    s += e.eixo === 'origem' ? '<circle cx="500" cy="300" r="13" fill="none" stroke="#7048e8" stroke-width="6"/>'
      : `<path d="${e.eixo === 'x' ? `M${X(-8)} 300H${X(8)}` : `M500 ${Y(-6)}V${Y(6)}`}" stroke="#7048e8" stroke-width="9" opacity=".6"/>`;
    s += figura(o, 'original', coords);
    if (tempo > 0) s += figura(entre(o, imagem, tempo), 'imagem', coords && tempo >= 1);
    if (mostrar.has('distancias') && tempo >= 1) s += setas(o, imagem);
    regra = e.eixo === 'x' ? '(x; y) → (x; −y)' : e.eixo === 'y' ? '(x; y) → (−x; y)' : '(x; y) → (−x; −y)';
  } else if (atual === 'girar') {
    s += figura(o, 'original', coords);
    if (mostrar.has('caminho'))
      for (const [x, y] of o) {
        const r = Math.hypot(x, y) * U;
        const fim = girar([[x, y]], Math.max(0.01, tempo))[0];
        s += `<path d="M500 300L${X(x)} ${Y(y)}" stroke="#7048e8" stroke-width="2"/><path d="M500 300L${X(fim[0])} ${Y(fim[1])}" stroke="#7048e8" stroke-width="2"/>`;
        if (tempo > 0) s += `<path d="M${X(x)} ${Y(y)}A${r} ${r} 0 ${tempo > 180 ? 1 : 0} 0 ${X(fim[0])} ${Y(fim[1])}" fill="none" stroke="#7048e8" stroke-width="3" stroke-dasharray="7 5"/>`;
      }
    if (tempo > 0) s += figura(girar(o, tempo), 'imagem', coords && tempo >= e.giro);
    s += '<circle cx="500" cy="300" r="8" fill="#7048e8"/>';
    regra = e.giro === 90 ? '(x; y) → (−y; x)' : e.giro === 180 ? '(x; y) → (−x; −y)' : '(x; y) → (y; −x)';
  } else if (atual === 'multiplicar') {
    const imagem = multiplicar(o, passa('a'), passa('b'));
    if (mostrar.has('raios')) s += imagem.map(([x, y], i) => `<path d="M${X(o[i][0])} ${Y(o[i][1])}L500 300L${X(x)} ${Y(y)}" fill="none" stroke="#7048e8" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
    s += figura(o, 'original', coords);
    if (e.a !== 1 || e.b !== 1 || antes) s += figura(imagem, 'imagem', coords);
    regra = `(x; y) → (${num(e.a)}·x; ${num(e.b)}·y)`;
  } else {
    if (e.meta) s += figura(e.meta, 'meta');
    s += figura(!antes ? e.pts : antes.girou ? girar(antes.pts, 90 * f) : entre(antes.pts, e.pts, f), 'original', coords && !antes);
  }
  if (regra && mostrar.has('regra')) s += faixa(regra);
  pintar(fundo, s);
  alca.setAttribute('display', atual === 'mover' ? 'inline' : 'none');
  figuras.forEach((c) => c.marcar(String(e.fig)));
  eixos.marcar(e.eixo);
  frisos.marcar(e.friso);
  carimbos.marcar(e.carimbo);
  giros.marcar(String(e.giro));
  fatorX.marcar(String(e.a));
  fatorY.marcar(String(e.b));
  ctrlX.definir(e.dx);
  ctrlY.definir(e.dy);
}

novaPrevisao();
palco.iniciar();
