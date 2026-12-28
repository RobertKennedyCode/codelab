/** Construções geométricas (8º ano). */
import { animador } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { CM, dist, distSemirreta, polar, type P } from './calculos';
import { ANGULOS, CASAS, cenaAngulos, cenaBissetriz, cenaMediatriz, cenaPoco, cenaPoligono, O } from './desenho';

type Id = 'mediatriz' | 'bissetriz' | 'angulos' | 'poligonos' | 'desafio';
type Cena = Exclude<Id, 'desafio'> | 'poco';

const inicial = () => ({
  a: { x: 340, y: 340 }, b: { x: 620, y: 300 }, p: { x: 700, y: 140 }, rm: 3,
  graus: 70, q: { x: 560, y: 400 }, rb: 3,
  angulo: '60', passoM: 0, passoB: 0, passoA: 0, lados: 6, raio: 5, passoP: 0,
  poco: { x: 200, y: 500 },
});
let E = inicial();
let cenaDoDesafio: Cena = 'mediatriz';
let abaAtual: Id = 'mediatriz';

const abas: Aba<Id>[] = [
  { id: 'mediatriz', rotulo: 'Mediatriz', mostrar: [['distancias', 'Distâncias de P']] },
  { id: 'bissetriz', rotulo: 'Bissetriz', mostrar: [['distancias', 'Distâncias de P'], ['medida', 'Medida do ângulo']] },
  { id: 'angulos', rotulo: 'Ângulos', mostrar: [['medida', 'Medida']] },
  { id: 'poligonos', rotulo: 'Polígonos', mostrar: [['central', 'Ângulo central'], ['lado', 'Raio e lado'], ['fluxograma', 'Fluxograma']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'construcoes.html',
  titulo: 'Construções geométricas',
  descricao: 'Folha quadriculada com pontos, arcos de compasso e retas',
  roteiro: {
    objetivo: 'Construir mediatriz, bissetriz, ângulos de 90°, 60°, 45° e 30° e polígonos regulares, descrever o algoritmo do hexágono e usar mediatriz e bissetriz como lugares geométricos.',
    perguntas: [
      'Por que o compasso precisa abrir mais que a metade de AB?',
      'Arraste P sobre a mediatriz. O que acontece com PA e PB?',
      'Por que o lado do hexágono regular é igual ao raio do círculo?',
      'Onde fica um ponto à mesma distância de três casas?',
    ],
    atividade: 'Com régua, compasso e esquadros, cada grupo refaz no papel o hexágono regular seguindo o fluxograma, com o raio que quiser, e confere os lados. Depois escreve o algoritmo com suas palavras.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    E = inicial();
    cenaDoDesafio = 'mediatriz';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
type Etapa = 'passoM' | 'passoB' | 'passoA' | 'passoP';
/** Para a construção inteira dar certo, o compasso abre o bastante para os arcos se cruzarem. */
function abrirCompasso() {
  const precisa = (metade: number) => Math.min(8, Math.ceil(metade / CM * 2 + 1.5) / 2);
  E.rm = Math.max(E.rm, precisa(dist(E.a, E.b) / 2));
  E.rb = Math.max(E.rb, precisa(200 * Math.sin((E.graus * Math.PI) / 360)));
}
/** Traça o próximo passo com o compasso à vista; com `tudo`, segue até terminar. */
function tracar(chave: Etapa, maximo: () => number, tudo = false) {
  anima.parar();
  if (E[chave] >= maximo()) { if (!tudo) return; E[chave] = 0; }
  E[chave]++;
  anima.tocar(chave === 'passoP' ? 700 : 1300, () => { if (tudo && E[chave] < maximo()) tracar(chave, maximo, true); });
}
const fundo = svg('g');
const dentro = (p: P): P => ({ x: limitar(p.x, 150, 850), y: limitar(p.y, 20, 580) });

type Chave = 'a' | 'b' | 'p' | 'q' | 'poco';
function mover(k: Chave, p: P) {
  anima.parar();
  E[k] = dentro(p);
  palco.atualizar();
}
const ponto = (k: Chave, rotulo: string) =>
  alca(cena, rotulo, (p) => mover(k, p), (dx, dy) => mover(k, { x: E[k].x + dx * 10, y: E[k].y + dy * 10 }), '#ffffff00');
const alcas = { a: ponto('a', 'Ponto A'), b: ponto('b', 'Ponto B'), p: ponto('p', 'Ponto P'), q: ponto('q', 'Ponto P'), poco: ponto('poco', 'Poço') };
function mudarGraus(g: number) {
  anima.parar();
  E.graus = limitar(Math.round(g / 5) * 5, 30, 110);
  palco.atualizar();
}
const ladoMovel = alca(cena, 'Lado do ângulo', (p) => mudarGraus((Math.atan2(O.y - p.y, p.x - O.x) * 180) / Math.PI), (dx, dy) => mudarGraus(E.graus - (dx + dy) * 5));
mundo.append(fundo, ...Object.values(alcas).map((h) => h.g), ladoMovel.g);

const passos = (chave: Etapa, maximo: () => number, rotulo: string) =>
  fileira([rotulo, () => tracar(chave, maximo)], ['▶ Construir tudo', () => { abrirCompasso(); tracar(chave, maximo, true); }], ['Apagar', () => { anima.parar(); E[chave] = 0; palco.atualizar(); }]);
const compasso = (rotulo: string, por: (v: number) => void) =>
  deslizante(rotulo, { min: 1, max: 8, passo: 0.5 }, (v) => `${v.toLocaleString('pt-BR')} cm`, (v) => { anima.parar(); por(v); palco.atualizar(); });

const botoesM = passos('passoM', () => 3, 'Próximo traço');
const ctrlRM = compasso('Abertura do compasso', (v) => (E.rm = v));
palco.painel('mediatriz').append(botoesM, ctrlRM.caixa);
const botoesB = passos('passoB', () => 3, 'Próximo traço');
const ctrlRB = compasso('Abertura do compasso em M e N', (v) => (E.rb = v));
palco.painel('bissetriz').append(botoesB, ctrlRB.caixa);
const selAngulo = lista('Ângulo a construir', Object.keys(ANGULOS).map((k) => [k, `${k}°`] as [string, string]), (v) => { anima.parar(); E.angulo = v; E.passoA = 0; palco.atualizar(); });
palco.painel('angulos').append(selAngulo.caixa, passos('passoA', () => 3, 'Próximo passo'));
const ctrlLados = deslizante('Número de lados', { min: 3, max: 12 }, (v) => `${v}`, (v) => { anima.parar(); E.lados = v; E.passoP = 0; palco.atualizar(); });
const ctrlRaio = deslizante('Raio', { min: 2, max: 6, passo: 0.5 }, (v) => `${v.toLocaleString('pt-BR')} cm`, (v) => { anima.parar(); E.raio = v; palco.atualizar(); });
palco.painel('poligonos').append(passos('passoP', () => E.lados + 1, 'Próximo passo'), ctrlLados.caixa, ctrlRaio.caixa);

const previsoes = [
  previsao({
    pergunta: 'Um ponto P está na mediatriz de AB. Como são PA e PB?',
    opcoes: ['PA é maior', 'São iguais', 'Depende do compasso'],
    certa: 1,
    explicacao: 'A mediatriz é o lugar de todos os pontos à mesma distância de A e de B.',
  }, () => {
    E.passoM = 3; E.rm = 5;
    E.a = { x: 340, y: 320 }; E.b = { x: 620, y: 320 };
    mover('p', { x: 480, y: 120 });
  }),
  previsao({
    pergunta: 'A bissetriz de um ângulo de 70° forma dois ângulos de quanto?',
    opcoes: ['30° e 40°', '35° cada um', '70° cada um'],
    certa: 1,
    explicacao: 'A bissetriz divide o ângulo ao meio, e seus pontos ficam à mesma distância dos dois lados.',
  }, () => { E.graus = 70; E.rb = 4; E.passoB = 3; mover('q', polar(O, 300, 35)); }),
  previsao({
    pergunta: 'Para construir um hexágono regular, quanto se gira em torno do centro de um vértice ao próximo?',
    opcoes: ['30°', '60°', '120°'],
    certa: 1,
    explicacao: '360° ÷ 6 = 60°. Cada triângulo formado com o centro é equilátero, então o lado é igual ao raio.',
  }, () => { E.lados = 6; E.passoP = 7; palco.atualizar(); }),
];
palco.rodape('mediatriz').append(previsoes[0].caixa, nota('Arraste A, B e P.'));
palco.rodape('bissetriz').append(previsoes[1].caixa, nota('Arraste o ponto amarelo para abrir o ângulo, e arraste P.'));
palco.rodape('poligonos').append(previsoes[2].caixa);

function preparar(c: Cena) {
  return () => {
    anima.parar();
    cenaDoDesafio = c;
    E = inicial();
    palco.atualizar();
  };
}
const trilha = trilhaDeDesafios([
  {
    enunciado: 'coloque o poço à mesma distância das três casas (diferença de até 0,3 cm).',
    explicacao: 'O ponto procurado é o encontro das mediatrizes dos segmentos que ligam as casas.',
    conferir: () => {
      const d = CASAS.map((c) => dist(E.poco, c));
      return Math.max(...d) - Math.min(...d) <= 0.3 * CM;
    },
    preparar: preparar('poco'),
  },
  {
    enunciado: 'arraste P para um ponto da mediatriz de AB que fique a 5 cm de A.',
    explicacao: 'P está no encontro da mediatriz com o círculo de raio 5 cm e centro em A.',
    conferir: () => Math.abs(dist(E.p, E.a) - dist(E.p, E.b)) <= 0.25 * CM && Math.abs(dist(E.p, E.a) - 5 * CM) <= 0.3 * CM,
    preparar: preparar('mediatriz'),
  },
  {
    enunciado: 'arraste P até ficar à mesma distância dos dois lados do ângulo, a pelo menos 4 cm de O.',
    explicacao: 'Os pontos equidistantes dos lados formam a bissetriz.',
    conferir: () => dist(E.q, O) >= 4 * CM && Math.abs(distSemirreta(E.q, O, 0) - distSemirreta(E.q, O, E.graus)) <= 0.25 * CM,
    preparar: preparar('bissetriz'),
  },
  {
    enunciado: 'construa até o fim o polígono regular de ângulo central 45°.',
    explicacao: '360° ÷ 45° = 8: é o octógono regular.',
    conferir: () => E.lados === 8 && E.passoP > 8,
    preparar: preparar('poligonos'),
  },
  { enunciado: 'como obter um ângulo de 15° só com régua e compasso?', opcoes: ['Bissetriz do ângulo de 30°', 'Mediatriz do ângulo de 60°', 'Três arcos de 45°'], certa: 0, explicacao: '60° → 30° → 15°: basta traçar bissetrizes sucessivas.' },
]);
palco.painel('desafio').append(trilha.caixa);

const botoesP = palco.painel('poligonos').firstElementChild as HTMLElement;

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const vista: Cena = aba === 'desafio' ? cenaDoDesafio : aba;
  // No desafio do polígono, os mesmos controles aparecem abaixo da pergunta.
  const noDesafio = aba === 'desafio' && vista === 'poligonos';
  const destino = palco.painel(noDesafio ? 'desafio' : 'poligonos');
  if (ctrlLados.caixa.parentElement !== destino) {
    if (noDesafio) destino.append(botoesP, ctrlLados.caixa);
    else destino.prepend(botoesP, ctrlLados.caixa);
  }
  botoesP.hidden = ctrlLados.caixa.hidden = aba === 'desafio' && !noDesafio;
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  const r = (v: number) => v * CM;
  pintar(fundo,
    vista === 'mediatriz' ? cenaMediatriz(E.a, E.b, E.p, r(E.rm), E.passoM, visiveis, anima.f)
    : vista === 'bissetriz' ? cenaBissetriz(E.graus, E.q, r(E.rb), E.passoB, visiveis, anima.f)
    : vista === 'angulos' ? cenaAngulos(E.angulo, E.passoA, visiveis, anima.f)
    : vista === 'poligonos' ? cenaPoligono(E.lados, E.raio, E.passoP, visiveis, anima.f)
    : cenaPoco(E.poco, visiveis));
  const ativos: Record<Chave, boolean> = { a: vista === 'mediatriz', b: vista === 'mediatriz', p: vista === 'mediatriz', q: vista === 'bissetriz', poco: vista === 'poco' };
  for (const [k, h] of Object.entries(alcas) as Array<[Chave, (typeof alcas)['a']]>) {
    h.por(E[k].x, E[k].y, ativos[k]);
    const nome = k === 'poco' ? 'Poço' : `Ponto ${k === 'q' ? 'P' : k.toUpperCase()}`;
    h.rotular(`${nome}. Arraste ou use as setas.`);
  }
  const l = polar(O, 330, E.graus);
  ladoMovel.por(l.x, l.y, vista === 'bissetriz');
  ladoMovel.rotular(`Ângulo de ${E.graus} graus. Arraste ou use as setas.`);
  ctrlRM.definir(E.rm);
  ctrlRB.definir(E.rb);
  selAngulo.definir(E.angulo);
  ctrlLados.definir(E.lados);
  ctrlRaio.definir(E.raio);
}

palco.iniciar();
