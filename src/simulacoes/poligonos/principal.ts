/** Construtor de polígonos (6º ano): vértices, classificação, paralelas e perpendiculares. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { classesDoQuadrilatero, distancia, paralelos, regular, regularDe, tipoPorAngulos, tipoPorLados, valido, type Ponto } from './calculos';
import { AREA, cenaPoligono, cenaRetas, PASSO } from './desenho';
import './estilo.css';

type Id = 'construir' | 'retas' | 'desafio';
const g = (coluna: number, linha: number): Ponto => ({ x: AREA.x0 + coluna * PASSO, y: AREA.y0 + linha * PASSO });
const MODELOS = {
  triangulo: () => [g(4, 8), g(12, 8), g(6, 3)],
  quadrado: () => [g(5, 8), g(11, 8), g(11, 2), g(5, 2)],
  trapezio: () => [g(3, 8), g(13, 8), g(10, 3), g(5, 3)],
  losango: () => [g(8, 9), g(11, 5), g(8, 1), g(5, 5)],
  livre: () => [g(3, 8), g(12, 9), g(13, 3), g(7, 1)],
};
type Modelo = keyof typeof MODELOS;
const retasIniciais = () => ({ a: g(2, 8), b: g(12, 6), p: g(7, 2) });
let v = MODELOS.livre();
let retas = retasIniciais();
let modo: 'paralela' | 'perpendicular' = 'paralela';
let aviso = '';
let aba: Id = 'construir';

const abas: Aba<Id>[] = [
  { id: 'construir', rotulo: 'Construir', mostrar: [['contagem', 'Lados e vértices'], ['nome', 'Classificação'], ['medidas', 'Medida dos lados'], ['angulos', 'Ângulos'], ['retos', 'Cantos retos'], ['paralelos', 'Lados paralelos']] },
  { id: 'retas', rotulo: 'Paralelas', relogio: { duracao: 1, porSegundo: 0.32, passo: 0.25 }, mostrar: [['distancia', 'Distância de P a r']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['medidas', 'Medida dos lados'], ['angulos', 'Ângulos']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'poligonos.html',
  titulo: 'Construtor de polígonos',
  descricao: 'Geoplano com um polígono de vértices móveis',
  roteiro: {
    objetivo: 'Nomear e classificar polígonos, triângulos e quadriláteros, reconhecer relações de inclusão entre as classes e construir retas paralelas e perpendiculares.',
    perguntas: [
      'Um quadrado é um retângulo? E um retângulo é sempre um quadrado? Por quê?',
      'Existe triângulo com dois ângulos retos? Tentem construir.',
      'Um losango é sempre um polígono regular?',
      'Onde há retas paralelas e perpendiculares na sala de aula?',
    ],
    atividade: 'Em duplas, um descreve uma figura só com propriedades (lados, ângulos, paralelos) e o outro a constrói. Depois organizem os quadriláteros em um diagrama de conjuntos. Atenção: aqui trapézio tem exatamente um par de lados paralelos; alguns livros incluem os paralelogramos entre os trapézios.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    aba = nova;
    aviso = '';
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    v = MODELOS.livre();
    retas = retasIniciais();
    modo = 'paralela';
    aviso = '';
    novaPrevisao();
    novaPrevisaoRetas();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
const pontos = svg('g');
mundo.append(fundo, pontos);
const anima = animador(() => palco.atualizar());
let vAntes = v;
/** Troca a figura aos poucos: cada vértice anda até o lugar novo. */
function virar(novo: Ponto[], ms = 900) {
  const meio = { x: v.reduce((s, p) => s + p.x, 0) / v.length, y: v.reduce((s, p) => s + p.y, 0) / v.length };
  vAntes = novo.map((_, i) => v[i] ?? meio);
  v = novo;
  aviso = '';
  anima.tocar(ms);
}

/* ---------- Vértices e pontos móveis ---------- */
const naMalha = (p: Ponto): Ponto => ({
  x: Math.min(AREA.x1, Math.max(AREA.x0, AREA.x0 + Math.round((p.x - AREA.x0) / PASSO) * PASSO)),
  y: Math.min(AREA.y1, Math.max(AREA.y0, AREA.y0 + Math.round((p.y - AREA.y0) / PASSO) * PASSO)),
});
const andar = (p: Ponto, dx: number, dy: number) => naMalha({ x: p.x + dx * PASSO, y: p.y + dy * PASSO });
const alca = (letra: string, cor: string) => {
  const a = svg('g', { class: 'alca' });
  a.innerHTML = `<circle class="area" r="31"/><circle r="15" fill="${cor}" stroke="#fff" stroke-width="3"/><text y="6" fill="#fff" text-anchor="middle" class="p">${letra}</text>`;
  return a;
};
function moverVertice(i: number, para: Ponto) {
  const novo = v.map((p, j) => (j === i ? para : p));
  if (v[i].x === para.x && v[i].y === para.y) return;
  if (valido(novo)) {
    anima.parar();
    v = novo;
    aviso = '';
  } else aviso = 'Os lados não podem se cruzar nem ficar em linha reta.';
  palco.atualizar();
}
const vertices = Array.from({ length: 8 }, (_, i) => {
  const letra = 'ABCDEFGH'[i];
  const a = alca(letra, '#5f3dc4');
  const rotular = arrastavel(cena, a, {
    rotulo: `Vértice ${letra}`,
    aoArrastar: (p) => moverVertice(i, naMalha(p)),
    // No teclado, pula posições proibidas na direção da seta.
    aoMover: (dx, dy) => {
      for (let k = 1; k <= 3; k++) {
        const para = andar(v[i], dx * k, dy * k);
        if (valido(v.map((p, j) => (j === i ? para : p)))) return moverVertice(i, para);
      }
      moverVertice(i, andar(v[i], dx, dy));
    },
  });
  pontos.append(a);
  return { a, rotular };
});
const moveis = (['a', 'b', 'p'] as const).map((nome) => {
  const a = alca(nome === 'p' ? 'P' : '', nome === 'p' ? '#e8590c' : '#5f3dc4');
  const mover = (para: Ponto) => {
    const novo = { ...retas, [nome]: para };
    if (distancia(novo.a, novo.b) >= 3 * PASSO) retas = novo;
    palco.atualizar();
  };
  arrastavel(cena, a, {
    rotulo: nome === 'p' ? 'Ponto P' : `Ponto que gira a reta r (${nome.toUpperCase()})`,
    aoArrastar: (p) => mover(naMalha(p)),
    aoMover: (dx, dy) => mover(andar(retas[nome], dx, dy)),
  });
  pontos.append(a);
  return { a, nome };
});

/* ---------- Painel ---------- */
function trocarModelo(m: Modelo) {
  virar(MODELOS[m]());
}
function mudarVertices(quanto: 1 | -1) {
  anima.parar();
  if (quanto === -1 && v.length > 3) {
    for (let i = v.length - 1; i >= 0; i--) {
      const novo = v.filter((_, j) => j !== i);
      if (valido(novo)) { v = novo; break; }
    }
  } else if (quanto === 1 && v.length < 8) {
    // Novo vértice perto do meio de algum lado, empurrado para fora.
    const centro = { x: v.reduce((s, p) => s + p.x, 0) / v.length, y: v.reduce((s, p) => s + p.y, 0) / v.length };
    const ordem = v.map((p, i) => i).sort((i, j) => distancia(v[j], v[(j + 1) % v.length]) - distancia(v[i], v[(i + 1) % v.length]));
    busca: for (const i of ordem)
      for (const f of [1.4, 1.8, 0.6, 1.2]) {
        const m = { x: (v[i].x + v[(i + 1) % v.length].x) / 2, y: (v[i].y + v[(i + 1) % v.length].y) / 2 };
        const q = naMalha({ x: centro.x + (m.x - centro.x) * f, y: centro.y + (m.y - centro.y) * f });
        const novo = [...v.slice(0, i + 1), q, ...v.slice(i + 1)];
        if (valido(novo)) { v = novo; break busca; }
      }
  }
  aviso = '';
  palco.atualizar();
}
palco.painel('construir').append(
  el('div', { class: 'numeros' },
    botao('− Vértice', () => mudarVertices(-1), 'opcional'),
    botao('+ Vértice', () => mudarVertices(1), 'opcional'),
    botao('⬟ Deixar regular', () => virar(regularDe(v.length, 500, 300, 180)), 'opcional')),
  el('div', { class: 'numeros', role: 'group', 'aria-label': 'Figuras de partida' },
    ...([['triangulo', 'Triângulo'], ['quadrado', 'Quadrado'], ['trapezio', 'Trapézio'], ['losango', 'Losango'], ['livre', 'Livre']] as const).map(([m, r]) => botao(r, () => trocarModelo(m), 'opcional'))),
);
const poe = preverObservarExplicar('◆ Construir e observar', () => {
  // O quadrado aparece em pé e depois gira até ficar na ponta.
  v = MODELOS.quadrado();
  virar([g(8, 9), g(12, 5), g(8, 1), g(4, 5)], 1900);
  for (const l of document.querySelectorAll('.tela-mostrar label'))
    if (['Classificação', 'Cantos retos'].includes(l.textContent!) && !l.querySelector('input')!.checked) l.querySelector('input')!.click();
});
const novaPrevisao = () => poe.definir({
  pergunta: 'Um quadrado girado, apoiado em uma ponta, continua sendo um quadrado?',
  opcoes: ['Sim, continua quadrado', 'Não, vira só um losango', 'Não, vira um trapézio'],
  certa: 0,
  explicacao: 'Girar não muda lados nem ângulos: são 4 lados iguais e 4 cantos retos. Ele é quadrado e também retângulo, losango e paralelogramo.',
});
palco.rodape('construir').append(secao('Prever e observar', false, poe.caixa), el('p', { class: 'explicacao' }, 'Arraste os vértices (ou Tab e setas). Eles encaixam nos pontos da malha.'));

const modos = escolha<'paralela' | 'perpendicular'>('Construir por P', 'duas modo', [['paralela', 'Paralela'], ['perpendicular', 'Perpendicular']], (m) => { modo = m; relogio.voltar(); });
const poeRetas = preverObservarExplicar('Construir e observar', () => { modo = 'perpendicular'; relogio.voltar(); if (semMovimento()) relogio.irPara(1); else relogio.tocar(); });
const novaPrevisaoRetas = () => poeRetas.definir({
  pergunta: 'Quantas retas perpendiculares à reta r passam pelo ponto P?',
  opcoes: ['Nenhuma', 'Só uma', 'Duas'],
  certa: 1,
  explicacao: 'Por um ponto passa uma única reta que forma 90° com r. O trecho de P até r, nessa reta, é a menor distância.',
});
palco.painel('retas').append(modos.grupo, el('p', { class: 'explicacao' }, 'Toque ▶ para o esquadro deslizar. Arraste P ou as bolinhas da reta r.'));
palco.rodape('retas').append(secao('Prever e observar', false, poeRetas.caixa));

/* ---------- Desafios ---------- */
const quadri = () => (v.length === 4 ? classesDoQuadrilatero(v) : []);
const montar = (enunciado: string, certo: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir: certo, preparar: () => { anima.parar(); v = MODELOS.livre(); palco.atualizar(); } });
const trilha = trilhaDeDesafios(misturar([
  montar('construa um triângulo retângulo e isósceles.', () => v.length === 3 && tipoPorAngulos(v) === 'retângulo' && tipoPorLados(v) === 'isósceles', 'Os dois lados que formam o canto reto têm a mesma medida.'),
  montar('construa um retângulo que não seja quadrado.', () => quadri().includes('retângulo') && !quadri().includes('quadrado'), '4 cantos retos, com lados vizinhos de medidas diferentes.'),
  montar('construa um losango que não seja quadrado.', () => quadri().includes('losango') && !quadri().includes('quadrado'), '4 lados iguais sem cantos retos.'),
  montar('construa um trapézio (só um par de lados paralelos).', () => quadri()[0] === 'trapézio', 'Um par paralelo, chamado de bases; os outros dois lados não são paralelos.'),
  montar('construa um hexágono que não seja regular.', () => v.length === 6 && !regular(v), '6 lados, sem que todos os lados e ângulos sejam iguais.'),
  montar('construa um quadrilátero sem nenhum lado paralelo.', () => v.length === 4 && paralelos(v).length === 0, 'Nem todo quadrilátero tem nome especial.'),
  { enunciado: 'qual afirmação é verdadeira?', opcoes: ['Todo retângulo é quadrado', 'Todo quadrado é retângulo', 'Todo losango é quadrado'], certa: 1, explicacao: 'O quadrado tem os 4 cantos retos, então é um tipo especial de retângulo.', preparar: () => { v = MODELOS.quadrado(); palco.atualizar(); } },
]));
palco.painel('desafio').append(trilha.caixa, el('div', { class: 'numeros' },
  botao('− Vértice', () => mudarVertices(-1), 'opcional'),
  botao('+ Vértice', () => mudarVertices(1), 'opcional')),
  el('p', { class: 'explicacao' }, 'Arraste os vértices (ou Tab e setas).'));

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const retasNaTela = atual === 'retas';
  const q = suave(anima.f);
  const vista = anima.ativo ? v.map((p, i) => ({ x: vAntes[i].x + (p.x - vAntes[i].x) * q, y: vAntes[i].y + (p.y - vAntes[i].y) * q })) : v;
  pintar(fundo, retasNaTela ? cenaRetas(retas.a, retas.b, retas.p, modo, tempo, mostrar) : cenaPoligono(vista, anima.ativo ? new Set<string>() : atual === 'desafio' ? new Set([...mostrar].filter((m) => m === 'medidas' || m === 'angulos')) : mostrar, aviso));
  vertices.forEach(({ a, rotular }, i) => {
    const p = v[i];
    a.setAttribute('display', !retasNaTela && p ? 'inline' : 'none');
    if (!p) return;
    a.setAttribute('transform', `translate(${vista[i].x} ${vista[i].y})`);
    rotular(`Vértice ${'ABCDEFGH'[i]}: coluna ${Math.round((p.x - AREA.x0) / PASSO)}, linha ${Math.round((AREA.y1 - p.y) / PASSO)}. Setas movem.`);
  });
  for (const { a, nome } of moveis) {
    a.setAttribute('display', retasNaTela ? 'inline' : 'none');
    a.setAttribute('transform', `translate(${retas[nome].x} ${retas[nome].y})`);
  }
  modos.marcar(modo);
}

novaPrevisao();
novaPrevisaoRetas();
palco.iniciar();
relogio.pausar();
