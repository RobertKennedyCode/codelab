/** Distância no plano (9º ano): catetos, ponto médio e figuras no plano cartesiano. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, pintar, previsao } from '../mat9/comum';
import { classificar, distancia, escreverPar, mesmo, pontoMedio, prender, type P } from './calculos';
import { cenaDistancia, cenaMeio, cenaTriangulo, noPlano, tela } from './desenho';

type Id = 'distancia' | 'medio' | 'figuras' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
type Nome = 'a' | 'b' | 'c' | 'm';
const inicio = () => ({ a: [-5, -2] as P, b: [3, 4] as P, c: [5, -3] as P, m: [0, -4] as P, aviso: '' });
let s = inicio();
let aba: Id = 'distancia';
let cenaDesafio: Cena = 'distancia';

const abas: Aba<Id>[] = [
  { id: 'distancia', rotulo: 'Distância', mostrar: [['pares', 'Coordenadas'], ['catetos', 'Catetos'], ['conta', 'Conta']] },
  { id: 'medio', rotulo: 'Ponto médio', relogio: { duracao: 1, porSegundo: 0.35, passo: 0.25 }, mostrar: [['pares', 'Coordenadas'], ['projecoes', 'Projeções'], ['medio', 'Ponto médio'], ['conta', 'Conta']] },
  { id: 'figuras', rotulo: 'Figuras', mostrar: [['pares', 'Coordenadas'], ['catetos', 'Catetos'], ['lados', 'Lados'], ['tipo', 'Classificação']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'plano-distancia.html',
  titulo: 'Distância no plano',
  descricao: 'Mapa quadriculado com os quatro quadrantes e pontos móveis',
  roteiro: {
    objetivo: 'Determinar a distância entre dois pontos e o ponto médio de um segmento pelas coordenadas, construindo o raciocínio com triângulos retângulos e médias, sem decorar fórmulas.',
    perguntas: [
      'Como saber o comprimento de um segmento inclinado contando só quadradinhos na horizontal e na vertical?',
      'Trocar A por B muda a distância? E o ponto médio?',
      'Se o ponto médio está no meio do caminho, o que acontece com cada coordenada separadamente?',
      'Que pontos ficam todos a 5 unidades da origem?',
    ],
    atividade: 'Os grupos desenham o mapa do bairro num plano cartesiano, marcam escola, praça e posto, calculam as distâncias em linha reta, comparam com o caminho pelas ruas e escolhem um ponto de encontro no meio.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const cenaG = svg('g');
function mover(n: Nome, p: P) {
  const novo = prender(p);
  // Dois vértices não podem ocupar o mesmo lugar.
  if (n !== 'm' && (['a', 'b', 'c'] as const).some((o) => o !== n && mesmo(s[o], novo))) return;
  s[n] = novo;
  s.aviso = '';
  if (n !== 'm') relogio.voltar();
  palco.atualizar();
}
function andar(n: Nome, dx: number, dy: number) {
  // Se o próximo lugar estiver ocupado, pula por cima.
  for (let k = 1; k <= 3; k++) {
    const antes = s[n];
    mover(n, [antes[0] + dx * k, antes[1] - dy * k]);
    if (s[n] !== antes) return;
  }
}
const CORES: Record<Nome, string> = { a: '#ff8787', b: '#74c0fc', c: '#8ce99a', m: '#ffd43b' };
const alcas = (['m', 'a', 'b', 'c'] as const).map((n) => [n, alca(cena, n === 'm' ? 'Marca do palpite' : `Ponto ${n.toUpperCase()}`, (p) => mover(n, noPlano(p)), (dx, dy) => andar(n, dx, dy), CORES[n])] as const);
mundo.append(cenaG, ...alcas.map(([, a]) => a.g));
const ligar = (...ids: string[]) => {
  const rotulos = abas.find((a) => a.id === aba)!.mostrar!;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c, i) => ids.includes(rotulos[i]?.[0]) && !c.checked && c.click());
};
const correr = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
};

const dica = (t: string) => el('p', { class: 'explicacao' }, t);
const p1 = previsao({
  pergunta: 'De A(1; 2) até B(4; 6), qual é a distância em linha reta?',
  opcoes: ['7', '5', '25'],
  certa: 1,
  explicacao: 'Andando 3 na horizontal e 4 na vertical forma-se um triângulo retângulo: d² = 3² + 4² = 25, então d = 5. O 7 é o caminho contornando pelos catetos.',
}, () => { mover('a', [1, 2]); mover('b', [4, 6]); ligar('pares', 'catetos', 'conta'); });
palco.painel('distancia').append(dica('Arraste A e B, ou use Tab e as setas. Estime a distância antes de ligar a conta.'));
palco.rodape('distancia').append(p1.secao);

const retorno = el('p', { class: 'explicacao', role: 'status' });
const p2 = previsao({
  pergunta: 'Qual é o ponto médio entre A(−4; 1) e B(2; 5)?',
  opcoes: ['(−1; 3)', '(3; 2)', '(−2; 6)'],
  certa: 0,
  explicacao: 'No meio do caminho, cada coordenada fica na média: x = (−4 + 2) ÷ 2 = −1 e y = (1 + 5) ÷ 2 = 3.',
}, () => { mover('a', [-4, 1]); mover('b', [2, 5]); ligar('pares', 'medio', 'conta'); correr(); }, 'Caminhar e observar');
palco.painel('medio').append(dica('Leve a marca ✕ (bolinha amarela) até onde você acha que é o meio e confira.'), botao('Conferir meu palpite', () => {
  const m = pontoMedio(s.a, s.b);
  s.aviso = mesmo(m, s.m) ? `Certo! O meio é ${escreverPar(m)}.`
    : !Number.isInteger(m[0]) || !Number.isInteger(m[1]) ? 'Aqui o meio não cai num cruzamento. Calcule a média de cada coordenada e toque ▶.'
    : distancia(s.m, s.a) === distancia(s.m, s.b) ? 'Sua marca está à mesma distância de A e de B, mas fora do segmento.' : `Sua marca está mais perto de ${distancia(s.m, s.a) < distancia(s.m, s.b) ? 'A' : 'B'}.`;
  palco.atualizar();
}, 'observar'), retorno, botao('Caminhar até o meio', correr, 'opcional'));
palco.rodape('medio').append(p2.secao);

const p3 = previsao({
  pergunta: 'O triângulo A(0; 0), B(6; 0), C(3; 4) é de que tipo?',
  opcoes: ['Equilátero', 'Isósceles', 'Retângulo'],
  certa: 1,
  explicacao: 'AC e BC são hipotenusas de triângulos com catetos 3 e 4: medem 5. AB mede 6. Há dois lados iguais, e não três.',
}, () => { s.c = [3, 4]; s.a = [0, 0]; s.b = [6, 0]; ligar('pares', 'lados', 'tipo'); palco.atualizar(); });
palco.painel('figuras').append(dica('Mova os três vértices e compare os lados.'));
palco.rodape('figuras').append(p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; relogio.voltar(); preparar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'deixe A e B a 5 unidades, num segmento inclinado.', explicacao: 'Catetos 3 e 4 (ou 4 e 3): √(9 + 16) = 5.', conferir: () => distancia(s.a, s.b) === 5 && s.a[0] !== s.b[0] && s.a[1] !== s.b[1], preparar: em('distancia', () => { s.a = [-4, -2]; s.b = [2, 0]; }) },
  { enunciado: 'A está em (−6; −3). Posicione B para o ponto médio ser (−1; 0).', explicacao: 'Do A ao meio são +5 em x e +3 em y; repetindo, B = (4; 3).', conferir: () => mesmo(s.a, [-6, -3]) && mesmo(s.b, [4, 3]), preparar: em('distancia', () => { s.a = [-6, -3]; s.b = [0, 0]; }) },
  { enunciado: 'forme um triângulo retângulo e isósceles.', explicacao: 'Dois lados de mesmo comprimento e perpendiculares, por exemplo (0; 0), (3; 0) e (0; 3).', conferir: () => { const k = classificar(s.a, s.b, s.c); return k.retangulo && k.lados === 'isósceles'; }, preparar: em('figuras', () => { s.a = [-4, -2]; s.b = [3, -2]; s.c = [1, 3]; }) },
  { enunciado: 'qual ponto está mais longe da origem?', opcoes: ['(5; 5)', '(0; 7)', '(−6; 3)'], certa: 0, explicacao: '√50 ≈ 7,07 é maior que 7 e que √45 ≈ 6,71.', preparar: em('distancia', () => {}) },
  { enunciado: 'qual é o perímetro do retângulo de vértices (−2; −1), (4; −1), (4; 3) e (−2; 3)?', opcoes: ['10', '20', '24'], certa: 1, explicacao: 'Os lados medem 6 e 4: perímetro 2 · (6 + 4) = 20.', preparar: em('distancia', () => {}) },
  { enunciado: 'M(2; −1) é o meio de AB e A = (−1; 3). Quem é B?', opcoes: ['(5; −5)', '(0,5; 1)', '(3; −4)'], certa: 0, explicacao: 'De A para M: +3 em x e −4 em y. De M, repita: (5; −5).', preparar: em('medio', () => {}) },
]));
palco.painel('desafio').append(trilha.caixa, dica('Arraste os pontos do mapa ou use Tab e setas.'));

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const q: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>(['pares']) : mostrar;
  pintar(cenaG, q === 'distancia' ? cenaDistancia(s.a, s.b, ver) : q === 'medio' ? cenaMeio(s.a, s.b, s.m, atual === 'desafio' ? 0 : tempo, ver) : cenaTriangulo(s.a, s.b, s.c, ver));
  for (const [n, a] of alcas) {
    a.visivel(n === 'c' ? q === 'figuras' : n === 'm' ? q === 'medio' : true);
    const t = tela(s[n]);
    a.em(t.x, t.y, `${n === 'm' ? 'Marca do palpite' : `Ponto ${n.toUpperCase()}`} em ${escreverPar(s[n])}`);
  }
  if (retorno.textContent !== s.aviso) retorno.textContent = s.aviso;
}

palco.iniciar();
relogio.pausar();
