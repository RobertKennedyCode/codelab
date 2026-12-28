/** Áreas, volumes e capacidade (8º ano). */
import { animador, suave } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { area, litros, type Figura } from './calculos';
import { cenaFigura, cenaRecipiente, T, V } from './desenho';

type Id = 'figuras' | 'recipiente' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicial = { figura: 'retangulo' as Figura, base: 6, altura: 4, menor: 3, c: 6, l: 4, a: 4, agua: 0, cena: 'figuras' as Cena };
let { figura, base, altura, menor, c, l, a, agua, cena: cenaDoDesafio } = inicial;
let abaAtual: Id = 'figuras';

const abas: Aba<Id>[] = [
  { id: 'figuras', rotulo: 'Figuras', mostrar: [['area', 'Área'], ['formula', 'Fórmula'], ['decompor', 'Decompor'], ['contorno', 'Contorno do círculo']] },
  { id: 'recipiente', rotulo: 'Recipiente', mostrar: [['volume', 'Capacidade'], ['formula', 'Conta'], ['cubos', 'Divisões de 1 dm']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'areas-capacidade.html',
  titulo: 'Áreas, volumes e capacidade',
  descricao: 'Figuras planas em um terreno quadriculado e um recipiente que se enche de água',
  roteiro: {
    objetivo: 'Calcular áreas de quadriláteros, triângulos e círculos e o comprimento da circunferência, e relacionar volume de blocos retangulares com litros e metros cúbicos.',
    perguntas: [
      'Por que o triângulo ocupa metade do paralelogramo de mesma base e altura?',
      'Se o raio do círculo dobra, o comprimento dobra. E a área?',
      'Quantos cubos de 1 dm cabem em um cubo de 1 m de aresta?',
      'Dois aquários de formatos diferentes podem ter a mesma capacidade?',
    ],
    atividade: 'Os grupos medem um recipiente em forma de bloco da escola ou de casa, calculam a capacidade em litros e conferem com uma garrafa. Depois medem um canteiro ou uma sala e calculam a área.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    ({ figura, base, altura, menor, c, l, a, agua, cena: cenaDoDesafio } = inicial);
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Água entrando ou saindo, ou as peças da figura se rearrumando. */
let acao: 'agua' | 'pecas' | null = null;
let aguaDe = 0;
function parar() { acao = null; anima.parar(); }
function despejar(v: number) { parar(); const de = agua; encher(v); if (agua === de) return; aguaDe = de; acao = 'agua'; anima.tocar(600 + 1700 * Math.abs(agua - de) / litros(c, l, a), () => { acao = null; }); }
function rearrumar() { parar(); acao = 'pecas'; palco.marcar('decompor'); anima.tocar(3000, () => { acao = null; }); }
const fundo = svg('g');

function mudarMedidas(nb: number, na = altura) {
  parar();
  base = figura === 'circulo' ? limitar(Math.round(nb), 1, 5) : limitar(Math.round(nb), 2, 10);
  altura = limitar(Math.round(na), 1, 9);
  menor = Math.min(menor, base - 1);
  palco.atualizar();
}
function mudarTanque(nc: number, nl: number, na: number) {
  parar();
  [c, l, a] = [nc, nl, na];
  agua = Math.min(agua, litros(c, l, a));
  palco.atualizar();
}
function encher(v: number) {
  agua = limitar(v, 0, litros(c, l, a));
  palco.atualizar();
}
const puxaFigura = alca(cena, 'Medidas', (p) => {
  if (figura === 'circulo') mudarMedidas((p.x - (T.x + 6 * T.u)) / T.u);
  else mudarMedidas((p.x - T.x) / T.u, (T.y - p.y) / T.u);
}, (dx, dy) => mudarMedidas(base + dx, altura - dy));
const puxaAgua = alca(cena, 'Nível da água', (p) => { parar(); encher(Math.round((V.y - p.y) / V.u * 2) / 2 * c * l); }, (dx, dy) => { parar(); encher(agua + (dx - dy) * c); }, '#1c7ed6');
mundo.append(fundo, puxaFigura.g, puxaAgua.g);

const selFigura = lista<Figura>('Figura', [['retangulo', 'Retângulo'], ['paralelogramo', 'Paralelogramo'], ['triangulo', 'Triângulo'], ['trapezio', 'Trapézio'], ['losango', 'Losango'], ['circulo', 'Círculo']], (v) => {
  figura = v;
  mudarMedidas(v === 'circulo' ? 3 : 6, 4);
});
const ctrlBase = deslizante('Base', { min: 1, max: 10 }, (v) => `${v} m`, (v) => mudarMedidas(v));
const ctrlAltura = deslizante('Altura', { min: 1, max: 9 }, (v) => `${v} m`, (v) => mudarMedidas(base, v));
const ctrlMenor = deslizante('Base menor', { min: 1, max: 9 }, (v) => `${v} m`, (v) => { parar(); menor = Math.min(v, base - 1); palco.atualizar(); });
palco.painel('figuras').append(selFigura.caixa, fileira(['▶ De onde vem a fórmula', rearrumar]), ctrlBase.caixa, ctrlAltura.caixa, ctrlMenor.caixa);

const ctrlC = deslizante('Comprimento', { min: 1, max: 8 }, (v) => `${v} dm`, (v) => mudarTanque(v, l, a));
const ctrlL = deslizante('Largura', { min: 1, max: 6 }, (v) => `${v} dm`, (v) => mudarTanque(c, v, a));
const ctrlA = deslizante('Altura do recipiente', { min: 1, max: 7 }, (v) => `${v} dm`, (v) => mudarTanque(c, l, v));
const torneira = fileira(['+1 L', () => despejar(agua + 1)], ['+10 L', () => despejar(agua + 10)], ['Encher', () => despejar(Infinity)], ['Esvaziar', () => despejar(0)]);
palco.painel('recipiente').append(ctrlC.caixa, ctrlL.caixa, ctrlA.caixa, torneira);

const previsoes = [
  previsao({
    pergunta: 'Um triângulo e um retângulo têm base 6 m e altura 4 m. Qual é a área do triângulo?',
    opcoes: ['24 m²', '12 m²', '10 m²'],
    certa: 1,
    explicacao: 'Dois triângulos iguais montam um paralelogramo de área 6 × 4 = 24; cada um vale a metade, 12 m².',
  }, () => { figura = 'triangulo'; mudarMedidas(6, 4); rearrumar(); }),
  previsao({
    pergunta: 'Um aquário mede 5 dm × 3 dm × 4 dm. Quantos litros cabem nele?',
    opcoes: ['12 L', '60 L', '600 L'],
    certa: 1,
    explicacao: '5 × 3 × 4 = 60 dm³, e cada dm³ é 1 litro.',
  }, () => { agua = 0; mudarTanque(5, 3, 4); despejar(60); }),
];
palco.rodape('figuras').append(previsoes[0].caixa, nota('Arraste o ponto amarelo para mudar as medidas.'));
palco.rodape('recipiente').append(previsoes[1].caixa, nota('Arraste o ponto azul para encher.'));

const nasFiguras = (f: Figura) => () => { cenaDoDesafio = 'figuras'; figura = f; menor = 3; mudarMedidas(f === 'circulo' ? 2 : 5, 2); };
const noTanque = () => { cenaDoDesafio = 'recipiente'; agua = 0; mudarTanque(2, 2, 2); };
const trilha = trilhaDeDesafios([
  { enunciado: 'monte um triângulo com 15 m² de área.', explicacao: 'É preciso base × altura = 30, por exemplo 6 × 5.', conferir: () => figura === 'triangulo' && area(figura, { base, altura, menor }) === 15, preparar: nasFiguras('triangulo') },
  { enunciado: 'monte um recipiente para exatamente 72 litros e encha-o.', explicacao: 'Por exemplo, 6 × 4 × 3 = 72 dm³ = 72 L.', conferir: () => litros(c, l, a) === 72 && agua === 72, preparar: noTanque },
  { enunciado: 'monte um trapézio com 20 m² de área.', explicacao: 'Com (B + b) × h = 40: por exemplo, B = 7, b = 3 e h = 4.', conferir: () => figura === 'trapezio' && area(figura, { base, altura, menor }) === 20, preparar: nasFiguras('trapezio') },
  { enunciado: 'quantos litros cabem em uma caixa-d’água de 2 m × 1 m × 1,5 m?', opcoes: ['3 L', '300 L', '3000 L'], certa: 2, explicacao: '2 × 1 × 1,5 = 3 m³, e cada m³ são 1000 L.' },
  { enunciado: 'uma praça circular tem 10 m de raio. Quanto mede, aproximadamente, a volta completa?', opcoes: ['31,4 m', '62,8 m', '314 m'], certa: 1, explicacao: 'C = 2 × π × r ≈ 2 × 3,14 × 10 = 62,8 m. Já 314 m² é a área.' },
]);
palco.painel('desafio').append(trilha.caixa);

const controles: Record<Cena, HTMLElement[]> = { figuras: [ctrlBase.caixa, ctrlAltura.caixa, ctrlMenor.caixa], recipiente: [ctrlC.caixa, ctrlL.caixa, ctrlA.caixa, torneira] };

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const vista = aba === 'desafio' ? cenaDoDesafio : aba;
  for (const [id, itens] of Object.entries(controles)) {
    const noDesafio = aba === 'desafio' && id === cenaDoDesafio;
    const destino = palco.painel(noDesafio ? 'desafio' : (id as Id));
    for (const item of itens) {
      if (item.parentElement !== destino) destino.append(item);
      item.hidden = aba === 'desafio' && !noDesafio;
    }
  }
  if (figura === 'circulo') ctrlAltura.caixa.hidden = true;
  if (figura !== 'trapezio') ctrlMenor.caixa.hidden = true;
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  const aguaAgora = acao === 'agua' ? aguaDe + (agua - aguaDe) * anima.f : agua;
  pintar(fundo, vista === 'figuras' ? cenaFigura(figura, { base, altura, menor }, visiveis, acao === 'pecas' ? suave(anima.f) : 1) : cenaRecipiente(c, l, a, aguaAgora, visiveis, acao === 'agua' ? Math.sign(agua - aguaDe) : 0));
  if (figura === 'circulo') puxaFigura.por(T.x + (6 + base) * T.u, T.y - 5 * T.u, vista === 'figuras');
  else puxaFigura.por(T.x + base * T.u, T.y - altura * T.u, vista === 'figuras');
  puxaFigura.rotular(figura === 'circulo' ? `Raio ${base} m. Use as setas.` : `Base ${base} m, altura ${altura} m. Arraste ou use as setas.`);
  puxaAgua.por(V.x, V.y - (aguaAgora / (c * l)) * V.u, vista === 'recipiente');
  puxaAgua.rotular(`${agua} litros de água. Arraste ou use as setas.`);
  const rotulos = figura === 'circulo' ? ['Raio', ''] : figura === 'losango' ? ['Diagonal horizontal', 'Diagonal vertical'] : figura === 'trapezio' ? ['Base maior', 'Altura'] : ['Base', 'Altura'];
  ctrlBase.caixa.querySelector('label')!.textContent = rotulos[0];
  ctrlAltura.caixa.querySelector('label')!.textContent = rotulos[1];
  ctrlBase.definir(base);
  ctrlAltura.definir(altura);
  ctrlMenor.definir(menor);
  ctrlC.definir(c);
  ctrlL.definir(l);
  ctrlA.definir(a);
  selFigura.definir(figura);
}

palco.iniciar();
