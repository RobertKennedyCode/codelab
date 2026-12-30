/** Plano cartesiano (6º ano): marcar pontos, desenhar polígonos, ampliar, reduzir e desafios. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { angulos, area, encaixar, escreverPar, lados, LETRAS, mesmoPonto, mesmosVertices, perimetro, semelhantes, transformar, X_MAXIMO, Y_MAXIMO, type Par } from './calculos';
import { buraco, caminhada, guias, naTela, noPlano, plano, poligono, raios, tesouro } from './desenho';
import './estilo.css';

type Id = 'pontos' | 'poligono' | 'ampliar' | 'desafio';
type Figura = 'casa' | 'foguete' | 'barco';
type Fator = '0.5' | '1' | '2' | '3';
type Modo = 'ambos' | 'x' | 'y';

const FIGURAS: Record<Figura, Par[]> = {
  casa: [[1, 0], [3, 0], [3, 2], [2, 3], [1, 2]],
  foguete: [[0, 0], [2, 1], [4, 0], [3, 1], [2, 3], [1, 1]],
  barco: [[1, 0], [3, 0], [4, 1], [2, 1], [2, 3], [0, 1]],
};
const MODELOS: Record<number, Par[]> = {
  3: [[2, 1], [8, 2], [4, 6]],
  4: [[2, 2], [8, 2], [8, 6], [2, 6]],
  5: [[2, 1], [7, 1], [9, 5], [5, 8], [1, 5]],
};
const inicio = () => ({
  ponto: [2, 2] as Par,
  alvo: [5, 3] as Par,
  achou: false,
  lados: '3' as '3' | '4' | '5',
  vertices: MODELOS[3],
  figura: 'casa' as Figura,
  fator: '2' as Fator,
  modo: 'ambos' as Modo,
});
let e = inicio();
let aba: Id = 'pontos';

const abas: Aba<Id>[] = [
  { id: 'pontos', rotulo: 'Pontos', mostrar: [['guias', 'Guias até os eixos'], ['par', 'Par ordenado']] },
  { id: 'poligono', rotulo: 'Polígono', mostrar: [['pares', 'Pares ordenados'], ['guias', 'Guias até os eixos']] },
  { id: 'ampliar', rotulo: 'Ampliar', mostrar: [['pares', 'Pares ordenados'], ['medidas', 'Lados e ângulos'], ['raios', 'Linhas da origem'], ['resumo', 'Perímetro e área']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['pares', 'Pares ordenados']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'plano-cartesiano.html',
  titulo: 'Plano cartesiano e ampliação',
  descricao: 'Ilha com o primeiro quadrante do plano cartesiano',
  roteiro: {
    objetivo: 'Associar pares ordenados a pontos do 1º quadrante e construir ampliações e reduções de figuras, percebendo o que se conserva e o que muda.',
    perguntas: [
      'Os pares (3, 5) e (5, 3) marcam o mesmo ponto? O que cada número indica?',
      'Ao multiplicar as duas coordenadas por 2, o que acontece com os lados, os ângulos, o perímetro e a área?',
      'E se só a primeira coordenada for multiplicada por 2? A figura continua com a mesma forma?',
      'Qual é o par ordenado de um ponto que está sobre o eixo x? E sobre o eixo y?',
    ],
    atividade: 'Em papel quadriculado, cada aluno cria uma figura com até seis vértices, anota os pares ordenados e entrega a lista a um colega, que a desenha sem ver o original. Depois os dois ampliam a figura por 2 e comparam lados e ângulos.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
    if (nova === 'poligono') e.vertices = MODELOS[Number(e.lados)];
  },
  aoReiniciar: () => {
    parar();
    e = inicio();
    escala = escalaAntes = multiplicadores();
    novaPrevisaoPonto();
    novaPrevisaoFator();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** O que está em movimento: a caminhada até a bandeira, a escavação ou a figura mudando de tamanho. */
let cenaViva: 'andar' | 'cavar' | 'crescer' | null = null;
let cavado = false;
let escala: [number, number] = [2, 2];
let escalaAntes: [number, number] = [2, 2];
function parar() { anima.parar(); cenaViva = null; cavado = false; }
const fazer = (qual: NonNullable<typeof cenaViva>, ms: number) => { parar(); cenaViva = qual; anima.tocar(ms, () => { if (qual !== 'cavar') cenaViva = null; }); };
const andar = () => fazer('andar', 700 + (e.ponto[0] + e.ponto[1]) * 260);
/** Multiplicadores de x e de y, conforme o fator e as coordenadas escolhidas. */
const multiplicadores = (): [number, number] => [e.modo === 'y' ? 1 : Number(e.fator), e.modo === 'x' ? 1 : Number(e.fator)];
function redimensionar() { escalaAntes = escala; escala = multiplicadores(); fazer('crescer', 900); }

/* ---------- Peças arrastáveis ---------- */
const fundo = svg('g');
fundo.innerHTML = plano();
const desenhoMundo = svg('g');

const bandeira = svg('g', { class: 'alca' });
bandeira.innerHTML = '<circle r="30" class="foco"/><circle r="14" fill="#14182b" stroke="#fff" stroke-width="4"/><path d="M0 0V-52" stroke="#5c3d1e" stroke-width="6"/><path d="M2-52h36l-10 12l10 12H2z" fill="#e03131" stroke="#7a0b0b" stroke-width="2"/>';
function moverPonto(p: Par) {
  parar();
  e.ponto = encaixar(p);
  e.achou = mesmoPonto(e.ponto, e.alvo) && e.achou;
  palco.atualizar();
}
const rotularBandeira = arrastavel(cena, bandeira, {
  rotulo: 'Bandeira',
  aoArrastar: (p) => moverPonto(noPlano(p)),
  aoMover: (dx, dy) => moverPonto([e.ponto[0] + dx, e.ponto[1] - dy]),
});

/** Uma alça por vértice; as que sobram ficam escondidas. */
const alcas = LETRAS.slice(0, 5).map((letra, i) => {
  const g = svg('g', { class: 'alca' },
    svg('circle', { r: 27, class: 'foco' }),
    svg('circle', { r: 14, fill: '#fff', 'fill-opacity': 0.35, stroke: '#14182b', 'stroke-width': 2.5 }));
  const mover = (p: Par) => {
    const novo = encaixar(p);
    // Dois vértices não podem ocupar o mesmo ponto.
    if (e.vertices.some((v, j) => j !== i && mesmoPonto(v, novo))) return;
    e.vertices = e.vertices.map((v, j) => (j === i ? novo : v));
    palco.atualizar();
  };
  const rotular = arrastavel(cena, g, {
    rotulo: `Vértice ${letra}`,
    aoArrastar: (p) => mover(noPlano(p)),
    // No teclado, pula o ponto em que já há outro vértice, para não travar.
    aoMover: (dx, dy) => {
      const [x, y] = e.vertices[i];
      const livre = [1, 2, 3, 4, 5].find((k) => !e.vertices.some((v, j) => j !== i && mesmoPonto(v, [x + dx * k, y - dy * k])));
      if (livre) mover([x + dx * livre, y - dy * livre]);
    },
  });
  return { g, rotular, letra };
});
mundo.append(fundo, desenhoMundo, bandeira, ...alcas.map((a) => a.g));

/* ---------- Aba Pontos ---------- */
const leitura = el('p', { class: 'medida' });
const missao = el('p', { class: 'veredito medida' });
const retorno = el('p', { class: 'explicacao', role: 'status' });
const ctrlX = deslizante('x (para a direita)', { min: 0, max: X_MAXIMO }, String, (v) => moverPonto([v, e.ponto[1]]));
const ctrlY = deslizante('y (para cima)', { min: 0, max: Y_MAXIMO }, String, (v) => moverPonto([e.ponto[0], v]));
const poePonto = preverObservarExplicar('▶ Levar a bandeira e observar', () => { moverPonto([2, 6]); andar(); });
const novaPrevisaoPonto = () => {
  retorno.textContent = '';
  poePonto.definir({
    pergunta: 'A bandeira em (2, 6) fica no mesmo lugar que em (6, 2)?',
    opcoes: ['Sim, são os mesmos números', 'Não, a ordem muda o ponto', 'Só se o plano for quadrado'],
    certa: 1,
    explicacao: 'No par ordenado, o primeiro número anda no eixo x e o segundo no eixo y. Por isso (2, 6) e (6, 2) são pontos diferentes.',
  });
};
palco.painel('pontos').append(
  missao,
  botao('Cavar aqui', () => {
    e.achou = mesmoPonto(e.ponto, e.alvo);
    const [x, y] = e.ponto;
    retorno.textContent = e.achou ? '✔ Tesouro encontrado!' : x === e.alvo[1] && y === e.alvo[0] ? '✘ Você trocou a ordem: primeiro x, depois y.' : '✘ Nada aqui. Confira primeiro o x e depois o y.';
    if (e.achou) confete();
    fazer('cavar', 700);
    cavado = true;
  }, 'observar'),
  botao('Andar da origem até a bandeira', andar),
  retorno,
  botao('Novo tesouro', () => {
    const antes = e.alvo;
    do e.alvo = [1 + Math.floor(Math.random() * (X_MAXIMO - 2)), 1 + Math.floor(Math.random() * (Y_MAXIMO - 1))];
    while (mesmoPonto(e.alvo, antes) || mesmoPonto(e.alvo, e.ponto));
    e.achou = false;
    parar();
    retorno.textContent = '';
    palco.atualizar();
  }),
);
palco.rodape('pontos').append(
  secao('⌨ Mover pelos valores', false, ctrlX.caixa, ctrlY.caixa),
  secao('Investigar: prever e observar', false, poePonto.caixa),
  leitura,
);

/* ---------- Aba Polígono ---------- */
const nLados = escolha<'3' | '4' | '5'>('Quantos vértices', 'grade lados', [['3', 'Triângulo'], ['4', 'Quadrilátero'], ['5', 'Pentágono']], (v) => {
  e.lados = v;
  e.vertices = MODELOS[Number(v)];
  palco.atualizar();
});
const tabelaVertices = el('tbody');
palco.painel('poligono').append(
  nLados.grupo,
  el('p', { class: 'explicacao' }, 'Arraste os vértices (ou use as setas). Antes de marcar "Pares ordenados", diga o par de cada um.'),
);
const quadroVertices = el('table', { class: 'tabela' }, el('caption', {}, 'Vértices'),
  el('thead', {}, el('tr', {}, ...['Ponto', 'x', 'y'].map((t) => el('th', { scope: 'col' }, t)))), tabelaVertices);
palco.rodape('poligono').append(quadroVertices);

/* ---------- Aba Ampliar ---------- */
const figuras = escolha<Figura>('Figura', 'grade figura', [['casa', 'Casa'], ['foguete', 'Foguete'], ['barco', 'Barco']], (v) => {
  e.figura = v;
  palco.atualizar();
});
const fatores = escolha<Fator>('Multiplicar por', 'grade fator', [['0.5', '× ½ (reduzir)'], ['1', '× 1'], ['2', '× 2'], ['3', '× 3']], (v) => {
  e.fator = v;
  redimensionar();
});
const modos = escolha<Modo>('Quais coordenadas', 'grade modo', [['ambos', 'x e y'], ['x', 'Só x'], ['y', 'Só y']], (v) => {
  e.modo = v;
  redimensionar();
});
const regra = el('p', { class: 'medida', 'aria-live': 'polite' });
const resumo = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const titulos = el('tr');
const linhas = el('tbody');
const comparacao = el('table', { class: 'tabela' }, el('caption', {}, 'Original → nova'), el('thead', {}, titulos), linhas);
const poeFator = preverObservarExplicar('▶ Multiplicar só o x e observar', () => {
  e.modo = 'x';
  e.fator = '2';
  redimensionar();
});
const novaPrevisaoFator = () => poeFator.definir({
  pergunta: 'Se eu multiplicar por 2 só a coordenada x, a figura nova será uma ampliação da original?',
  opcoes: ['Sim, pois ficou maior', 'Não, ela fica deformada'],
  certa: 1,
  explicacao: 'Só as medidas na horizontal dobraram: os ângulos mudaram e os lados não cresceram na mesma proporção. Para ampliar, multiplique x e y pelo mesmo número.',
});
palco.painel('ampliar').append(figuras.grupo, fatores.grupo, modos.grupo, regra);
palco.rodape('ampliar').append(resumo, comparacao, secao('Investigar: prever e observar', false, poeFator.caixa));

/* ---------- Desafios ---------- */
const TRIANGULO: Par[] = [[1, 1], [3, 1], [1, 2]];
const RETANGULO: Par[] = [[2, 2], [8, 2], [8, 6], [2, 6]];
/** Figura de referência desenhada no desafio atual. */
let modelo: Par[] = [];
const desafio = (vertices: Par[], referencia: Par[] = []) => () => {
  modelo = referencia;
  e.vertices = vertices;
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve o vértice A ao ponto (2, 7).', explicacao: '2 unidades no eixo x e 7 no eixo y.', conferir: () => mesmoPonto(e.vertices[0], [2, 7]), preparar: desafio([[5, 2], [9, 2], [7, 5]]) },
  { enunciado: 'Construa o retângulo de vértices (1, 1), (6, 1), (6, 4) e (1, 4).', explicacao: 'Os lados medem 5 e 3 unidades.', conferir: () => mesmosVertices(e.vertices, [[1, 1], [6, 1], [6, 4], [1, 4]]), preparar: desafio([[3, 3], [10, 3], [11, 7], [4, 8]]) },
  { enunciado: 'Amplie o triângulo tracejado multiplicando as coordenadas por 3.', explicacao: 'Os vértices vão para (3, 3), (9, 3) e (3, 6). Cada lado triplicou e os ângulos não mudaram.', conferir: () => e.vertices.every((v, i) => mesmoPonto(v, transformar(TRIANGULO, 3)[i])), preparar: desafio([[10, 1], [13, 1], [10, 4]], TRIANGULO) },
  { enunciado: 'Reduza o retângulo tracejado à metade, multiplicando as coordenadas por ½.', explicacao: 'Os vértices vão para (1, 1), (4, 1), (4, 3) e (1, 3). Os lados caíram à metade.', conferir: () => mesmosVertices(e.vertices, transformar(RETANGULO, 0.5)), preparar: desafio([[10, 7], [13, 7], [13, 9], [10, 9]], RETANGULO) },
  { enunciado: 'Qual ponto está sobre o eixo y?', opcoes: ['(4, 0)', '(0, 4)', '(4, 4)'], certa: 1, explicacao: 'No eixo y, a primeira coordenada é zero.', preparar: desafio([]) },
  { enunciado: 'Um retângulo 3 × 2 vira um de 6 × 4. E a área?', opcoes: ['Dobra', 'Fica 4 vezes maior', 'Não muda'], certa: 1, explicacao: 'De 6 para 24 quadradinhos: os lados dobram e a área quadruplica.', preparar: desafio([]) },
]));
palco.painel('desafio').append(trilha.caixa);
palco.rodape('desafio').append(el('p', { class: 'observacao' }, 'Os vértices seguem a ordem das letras. Arraste ou use as setas.'));

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const figura = FIGURAS[e.figura];
  const k = Number(e.fator);
  const [kx, ky] = [e.modo === 'y' ? 1 : k, e.modo === 'x' ? 1 : k];
  const imagem = transformar(figura, kx, ky);
  const pares = mostrar.has('pares');
  let s = '';
  if (atual === 'pontos') {
    s = (cavado && !e.achou ? buraco(e.ponto) : '') + tesouro(e.alvo, e.achou, cenaViva === 'cavar' ? suave(anima.f) : 1) + (mostrar.has('guias') ? guias(e.ponto) : '');
    if (cenaViva === 'andar') s += caminhada(e.ponto, anima.f);
  } else if (atual === 'ampliar') {
    const medidas = mostrar.has('medidas') && cenaViva !== 'crescer';
    // No caminho entre um tamanho e outro, só o desenho muda; a tabela já traz o valor final.
    const q = suave(anima.f);
    const vista = cenaViva === 'crescer' ? transformar(figura, escalaAntes[0] + (kx - escalaAntes[0]) * q, escalaAntes[1] + (ky - escalaAntes[1]) * q) : imagem;
    s = (mostrar.has('raios') && e.modo === 'ambos' ? raios(figura, k) : '')
      + poligono(vista, { cor: '#c2255c', pares: pares && cenaViva !== 'crescer', medidas, linhaNome: true })
      // Os valores da original vão para a tabela: no desenho eles se atropelariam.
      + poligono(figura, { cor: '#1c3fa8', linha: 'stroke-dasharray="12 6"', vertices: false });
  } else {
    if (atual === 'desafio' && modelo.length) s += poligono(modelo, { cor: '#1c3fa8', linha: 'stroke-dasharray="12 6"', vertices: false });
    if (mostrar.has('guias') && atual === 'poligono') s += e.vertices.map(guias).join('');
    if (e.vertices.length) s += poligono(e.vertices, { cor: '#862e9c', pares });
  }
  desenhoMundo.innerHTML = s;

  const t = naTela(e.ponto);
  bandeira.setAttribute('display', atual === 'pontos' ? 'inline' : 'none');
  bandeira.setAttribute('transform', `translate(${t.x} ${t.y})`);
  if (atual === 'pontos' && mostrar.has('par')) desenhoMundo.innerHTML += `<g transform="translate(${t.x} ${t.y + 46})"><rect x="-48" y="-22" width="96" height="32" rx="10" fill="#14182b"/><text y="2" text-anchor="middle" fill="#fff">${escreverPar(e.ponto)}</text></g>`;
  rotularBandeira(`Bandeira no ponto ${escreverPar(e.ponto)}. Arraste ou use as setas.`);
  const editavel = atual === 'poligono' || atual === 'desafio';
  alcas.forEach(({ g, rotular, letra }, i) => {
    const v = e.vertices[i];
    g.setAttribute('display', editavel && v ? 'inline' : 'none');
    if (!v) return;
    g.setAttribute('transform', `translate(${naTela(v).x} ${naTela(v).y})`);
    rotular(`Vértice ${letra} no ponto ${escreverPar(v)}. Arraste ou use as setas.`);
  });

  ctrlX.definir(e.ponto[0]);
  ctrlY.definir(e.ponto[1]);
  missao.textContent = `O tesouro está em ${escreverPar(e.alvo)}.`;
  leitura.textContent = mostrar.has('par') ? `Bandeira em ${escreverPar(e.ponto)}` : '';
  nLados.marcar(e.lados);
  quadroVertices.hidden = !pares;
  tabelaVertices.replaceChildren(...e.vertices.map((v, i) => el('tr', {}, el('th', { scope: 'row' }, LETRAS[i]), el('td', {}, String(v[0])), el('td', {}, String(v[1])))));
  figuras.marcar(e.figura);
  fatores.marcar(e.fator);
  modos.marcar(e.modo);
  const vezes = (f: number, c: string) => (f === 1 ? c : `${f === 0.5 ? '½' : f}·${c}`);
  regra.textContent = `(x, y) → (${vezes(kx, 'x')}, ${vezes(ky, 'y')})`;
  const forma = semelhantes(figura, imagem) ? (k === 1 ? 'Figuras iguais.' : `Mesma forma: é uma ${k > 1 ? 'ampliação' : 'redução'} (figuras semelhantes).`) : 'A forma mudou: não são figuras semelhantes.';
  const n = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const frase = mostrar.has('resumo')
    ? `${forma} Perímetro: ${n(perimetro(figura))} → ${n(perimetro(imagem))}. Área: ${n(area(figura))} → ${n(area(imagem))} quadradinhos.`
    : 'Azul tracejado: original. Rosa: nova figura (A′, B′…). A forma se manteve?';
  if (resumo.textContent !== frase) resumo.textContent = frase;

  const comMedidas = mostrar.has('medidas');
  comparacao.hidden = !pares && !comMedidas;
  const colunas = [...(pares ? ['Vértice'] : []), ...(comMedidas ? ['Lado', 'Ângulo'] : [])];
  titulos.replaceChildren(...colunas.map((t) => el('th', { scope: 'col' }, t)));
  const [la, lb, ga, gb] = [lados(figura), lados(imagem), angulos(figura), angulos(imagem)];
  linhas.replaceChildren(...figura.map((p, i) => el('tr', {},
    ...(pares ? [el('td', {}, `${LETRAS[i]} ${escreverPar(p)} → ${escreverPar(imagem[i])}`)] : []),
    ...(comMedidas ? [
      el('td', {}, `${LETRAS[i]}${LETRAS[(i + 1) % figura.length]}: ${n(la[i])} → ${n(lb[i])}`),
      el('td', {}, `${Math.round(ga[i])}° → ${Math.round(gb[i])}°`),
    ] : []))));
}

novaPrevisaoPonto();
novaPrevisaoFator();
palco.iniciar();
