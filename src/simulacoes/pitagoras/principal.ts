/** Teorema de Pitágoras (9º ano): quadrados sobre os lados e demonstração por rearranjo. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { criarEstado } from '../../base/estado';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { decimal, escreverHipotenusa, limitarCateto, MAXIMO, triangulos, type Ponto } from './calculos';
import './estilo.css';

type Modo = 'explorar' | 'demonstrar' | 'desafio';

const estado = criarEstado({ modo: 'explorar' as Modo, a: 3, b: 4, t: 0, contar: false });
let animacao = 0;
const parar = () => cancelAnimationFrame(animacao);

const { palco, controles } = montarSimulacao(document.body, {
  pagina: 'pitagoras.html',
  titulo: '📐 Teorema de Pitágoras',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Demonstrar o teorema de Pitágoras comparando áreas e usá-lo para resolver problemas.',
    perguntas: [
      'Contando os quadradinhos, que relação aparece entre as três áreas?',
      'Na demonstração, os quatro triângulos mudam de tamanho? E o quadrado grande?',
      'A relação vale para um triângulo que não tem ângulo reto?',
      'Onde, na sua casa ou na escola, há um triângulo retângulo?',
    ],
    atividade: 'Cada grupo escolhe dois catetos, prevê a área do terceiro quadrado, confere e desenha a demonstração no papel quadriculado.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['explorar', '🔲 Quadrados'], ['demonstrar', '🧩 Demonstrar'], ['desafio', '⭐ Desafio']], (modo) => {
  parar();
  estado.mudar({ modo });
  if (modo === 'desafio') trilha.abrir();
});
palco.parentElement!.before(abas.grupo);

const pontos = (p: Ponto[]) => p.map((v) => `${v.x},${v.y}`).join(' ');
const poligono = (p: Ponto[], atributos: Record<string, string | number>) => svg('polygon', { points: pontos(p), 'stroke-linejoin': 'round', ...atributos });

/* ---------- Quadrados sobre os lados ---------- */
const U = 25; // pixels por unidade
const C = { x: 8 * U, y: 16 * U }; // vértice do ângulo reto
const tela = svg('svg', { viewBox: '-10 -10 620 620', class: 'cena pitagoras', role: 'group', 'aria-label': 'Triângulo retângulo com um quadrado sobre cada lado' }) as SVGSVGElement;
const desenho = svg('g');
const alca = (letra: string, cor: string) => svg('g', {}, svg('circle', { r: 22, fill: 'transparent' }), svg('circle', { r: 13, fill: cor, stroke: '#fff', 'stroke-width': 3 }), escrito(letra, 0, 5, { 'font-size': 14, fill: '#fff' }));
const alcaA = alca('a', '#1864ab');
const alcaB = alca('b', '#2b8a3e');
tela.append(svg('rect', { x: -500, y: -500, width: 1600, height: 1600, fill: '#fffdf7' }), desenho, alcaA, alcaB);

const mudarCatetos = (parte: { a?: number; b?: number }) => {
  const { a, b } = estado.ler();
  const novo = { a: limitarCateto(parte.a ?? a), b: limitarCateto(parte.b ?? b) };
  if (novo.a === a && novo.b === b) return;
  estado.mudar({ ...novo, contar: false });
  novaPrevisao();
};
const rotularA = arrastavel(tela, alcaA, { rotulo: 'Cateto a', aoArrastar: (p) => mudarCatetos({ a: (C.y - p.y) / U }), aoMover: (dx, dy) => mudarCatetos({ a: estado.ler().a - dy + dx }) });
const rotularB = arrastavel(tela, alcaB, { rotulo: 'Cateto b', aoArrastar: (p) => mudarCatetos({ b: (p.x - C.x) / U }), aoMover: (dx, dy) => mudarCatetos({ b: estado.ler().b + dx - dy }) });

function desenharQuadrados(a: number, b: number, contar: boolean) {
  const em = (x: number, y: number): Ponto => ({ x: C.x + x * U, y: C.y - y * U });
  const quadrado = (origem: [number, number], u: [number, number], v: [number, number], n: number, cor: string, rotulo: string) => {
    const [ox, oy] = origem;
    const canto = (i: number, j: number) => em(ox + (u[0] * i + v[0] * j) / n, oy + (u[1] * i + v[1] * j) / n);
    desenho.append(poligono([canto(0, 0), canto(n, 0), canto(n, n), canto(0, n)], { fill: cor, stroke: '#14182b', 'stroke-width': 2 }));
    // Grade de quadradinhos de lado 1, quando o lado é inteiro.
    if (Number.isInteger(n) && n > 1)
      for (let i = 1; i < n; i++) {
        for (const [p, q] of [[canto(i, 0), canto(i, n)], [canto(0, i), canto(n, i)]])
          desenho.append(svg('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: '#14182b', 'stroke-opacity': 0.3 }));
      }
    const meio = em(ox + (u[0] + v[0]) / 2, oy + (u[1] + v[1]) / 2);
    desenho.append(escrito(rotulo, meio.x, meio.y + 6, { 'font-size': Math.min(20, 10 + n * 2.5), fill: '#14182b', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }));
  };
  desenho.replaceChildren();
  const c = Math.hypot(a, b);
  quadrado([0, 0], [-a, 0], [0, a], a, '#a5d8ff', `a² = ${a * a}`);
  quadrado([0, 0], [b, 0], [0, -b], b, '#b2f2bb', `b² = ${b * b}`);
  quadrado([b, 0], [-b, a], [a, b], c, '#ffd8a8', contar ? `c² = ${a * a + b * b}` : 'c² = ?');
  desenho.append(poligono([em(0, 0), em(b, 0), em(0, a)], { fill: '#ffec99', stroke: '#14182b', 'stroke-width': 3 }));
  if (a > 1 && b > 1) desenho.append(svg('path', { d: `M${C.x + 14} ${C.y}v-14h-14`, fill: 'none', stroke: '#14182b', 'stroke-width': 2 }));
  // Aproxima a figura; durante o arraste a vista fica parada para o vértice seguir o dedo.
  if (!arrastando) {
    const lado = Math.max(a + 2 * b, 2 * a + b, 10) * U + 50;
    const meioX = C.x + (b / 2) * U;
    const meioY = C.y - (a / 2) * U;
    tela.setAttribute('viewBox', `${meioX - lado / 2} ${meioY - lado / 2} ${lado} ${lado}`);
    // Vista afastada: rótulos e alças crescem para continuar legíveis no celular.
    escala = Math.max(1, lado / 420);
    desenho.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', String(Math.max(Number(t.getAttribute('font-size')), lado / 27))));
  }
  alcaA.setAttribute('transform', `translate(${C.x} ${C.y - a * U}) scale(${escala})`);
  alcaB.setAttribute('transform', `translate(${C.x + b * U} ${C.y}) scale(${escala})`);
}
let arrastando = false;
let escala = 1;
for (const alca of [alcaA, alcaB]) {
  alca.addEventListener('pointerdown', () => (arrastando = true));
  alca.addEventListener('lostpointercapture', () => {
    arrastando = false;
    estado.mudar({});
  });
}

/* ---------- Demonstração por rearranjo ---------- */
const prova = svg('svg', { viewBox: '-30 -30 560 560', class: 'cena pitagoras', role: 'img' }) as SVGSVGElement;
const CORES = ['#ff8787', '#ffd43b', '#69db7c', '#b197fc'];

function desenharProva(a: number, b: number, t: number) {
  const k = 500 / (a + b);
  const esc = (p: Ponto) => ({ x: p.x * k, y: p.y * k });
  const q = (x: number, y: number, w: number, h: number) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }].map(esc);
  const s = a + b;
  const texto = (rotulo: string, x: number, y: number) => escrito(rotulo, x * k, y * k + 9, { 'font-size': 28, fill: '#14182b' });
  prova.replaceChildren(
    svg('rect', { x: -30, y: -30, width: 560, height: 560, fill: '#fffdf7' }),
    poligono(q(0, 0, s, s), { fill: '#ffd8a8', stroke: '#14182b', 'stroke-width': 4 }),
  );
  if (t === 1) prova.append(poligono(q(0, 0, a, a), { fill: '#a5d8ff' }), poligono(q(a, a, b, b), { fill: '#b2f2bb' }));
  triangulos(a, b, t).forEach((tri, i) => prova.append(poligono(tri.map(esc), { fill: CORES[i], stroke: '#14182b', 'stroke-width': 3 })));
  if (t === 0) prova.append(texto(`c² = ${a * a + b * b}`, s / 2, s / 2));
  if (t === 1) prova.append(texto(`a² = ${a * a}`, a / 2, a / 2), texto(`b² = ${b * b}`, a + b / 2, a + b / 2));
  prova.append(escrito(`lado = a + b = ${s}`, 250, -10, { 'font-size': 20, fill: '#14182b' }));
  prova.setAttribute('aria-label', t === 0 ? `Quadrado de lado ${s} com quatro triângulos nos cantos; sobra o quadrado c ao quadrado.` : t === 1 ? 'Os mesmos triângulos formam dois retângulos; sobram os quadrados a ao quadrado e b ao quadrado.' : 'Triângulos em movimento.');
}

function rearranjar() {
  parar();
  const destino = estado.ler().t < 1 ? 1 : 0;
  if (semMovimento()) return estado.mudar({ t: destino });
  const de = estado.ler().t;
  const inicio = performance.now();
  const quadro = (agora: number) => {
    const p = Math.min(1, (agora - inicio) / 2500);
    estado.mudar({ t: p === 1 ? destino : de + (destino - de) * p });
    if (p < 1) animacao = requestAnimationFrame(quadro);
  };
  animacao = requestAnimationFrame(quadro);
}

/* ---------- Ciclo e desafios ---------- */
const poe = preverObservarExplicar('🔢 Mostrar a área', () => estado.mudar({ contar: true }));
function novaPrevisao() {
  const { a, b } = estado.ler();
  const opcoes = [(a + b) ** 2, a * a + b * b, 2 * (a + b)];
  // Com catetos pequenos duas alternativas podem coincidir.
  const lista = [...new Set([...opcoes, a * a + b * b + 3])].slice(0, 3).sort((x, y) => x - y);
  poe.definir({
    pergunta: `Catetos ${a} e ${b}. Qual será a área do quadrado sobre a hipotenusa?`,
    opcoes: lista.map(String),
    certa: lista.indexOf(a * a + b * b),
    explicacao: `a² + b² = ${a * a} + ${b * b} = ${a * a + b * b} = c². A hipotenusa mede c ${escreverHipotenusa(a, b)}.`,
  });
}

const trilha = trilhaDeDesafios([
  { enunciado: 'Catetos 3 e 4. Quanto mede a hipotenusa?', opcoes: ['5', '7', '25'], certa: 0, explicacao: '3² + 4² = 25 e √25 = 5.', preparar: () => estado.mudar({ a: 3, b: 4, contar: false }) },
  { enunciado: 'Arraste os vértices até a hipotenusa medir 10.', explicacao: '6² + 8² = 36 + 64 = 100 = 10².', conferir: () => Math.hypot(estado.ler().a, estado.ler().b) === 10 },
  { enunciado: 'Uma escada de 13 m encosta num muro, com o pé a 5 m dele. A que altura chega?', opcoes: ['8 m', '12 m', '18 m'], certa: 1, explicacao: '13² − 5² = 169 − 25 = 144, e √144 = 12.' },
  { enunciado: 'Uma tela retangular mede 16 cm por 12 cm. Qual é a diagonal?', opcoes: ['20 cm', '28 cm', '14 cm'], certa: 0, explicacao: '16² + 12² = 256 + 144 = 400 = 20².' },
  { enunciado: 'Faça os dois catetos iguais. A hipotenusa é um número inteiro?', opcoes: ['Sim', 'Não, é o cateto vezes √2'], certa: 1, explicacao: 'c² = 2a², então c = a√2, um número irracional.' },
]);

const leitura = el('p', { class: 'leitura', 'aria-live': 'polite' });
const telaQuadrados = el('div', {}, leitura, tela);
const telaProva = el('div', {}, el('p', { class: 'leitura' }, 'O quadrado grande e os 4 triângulos são os mesmos. Logo, o que sobra também tem a mesma área.'), prova);
const ctrlA = deslizante('Cateto a', { min: 1, max: MAXIMO }, String, (a) => mudarCatetos({ a }));
const ctrlB = deslizante('Cateto b', { min: 1, max: MAXIMO }, String, (b) => mudarCatetos({ b }));
const mover = botao('', rearranjar, 'grande');
const ctrlT = deslizante('Rearranjo', { min: 0, max: 1, passo: 0.05 }, (v) => `${Math.round(v * 100)}%`, (t) => { parar(); estado.mudar({ t }); });
const painelProva = el('div', {}, mover, ctrlT.caixa);
palco.append(telaQuadrados, telaProva, poe.caixa, trilha.caixa);
controles.append(ctrlA.caixa, ctrlB.caixa, painelProva);
acomodar(palco, controles, poe.caixa, trilha.caixa);

estado.observar(({ modo, a, b, t, contar }) => {
  abas.marcar(modo);
  ctrlA.definir(a);
  ctrlB.definir(b);
  ctrlT.definir(t);
  telaQuadrados.hidden = modo === 'demonstrar';
  telaProva.hidden = painelProva.hidden = modo !== 'demonstrar';
  poe.caixa.hidden = modo !== 'explorar';
  trilha.caixa.hidden = modo !== 'desafio';
  desenharQuadrados(a, b, contar);
  desenharProva(a, b, t);
  mover.textContent = t < 1 ? '▶️ Mover os triângulos' : '↩️ Voltar os triângulos';
  leitura.textContent = contar ? `${a}² + ${b}² = ${a * a + b * b}, então c ${escreverHipotenusa(a, b)}` : modo === 'desafio' ? 'a² + b² = c²' : `a = ${decimal(a)}, b = ${decimal(b)}, c = ?`;
  rotularA(`Vértice do cateto a, medida ${a}. Setas para cima e para baixo.`);
  rotularB(`Vértice do cateto b, medida ${b}. Setas para os lados.`);
});

function reiniciar() {
  parar();
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
  trilha.reiniciar();
  if (modo === 'desafio') trilha.abrir();
  novaPrevisao();
}
novaPrevisao();
