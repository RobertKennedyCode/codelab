/** Variação de grandezas (8º ano). */
import { animador, suave } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, arredondar, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { RELACOES } from './calculos';
import { cenaDobrar, cenaExplorar, G, px, xDoPonto } from './desenho';

type Id = 'explorar' | 'dobrar' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicial = { qual: 0, x: 2, dobrado: false, cena: 'explorar' as Cena };
let { qual, x, dobrado, cena: cenaDoDesafio } = inicial;
let registros: number[] = [];
let abaAtual: Id = 'explorar';
const R = () => RELACOES[qual];

const abas: Aba<Id>[] = [
  { id: 'explorar', rotulo: 'Explorar', mostrar: [['razao', 'Razão y÷x'], ['produto', 'Produto x·y'], ['curva', 'Gráfico completo'], ['lei', 'Sentença algébrica']] },
  { id: 'dobrar', rotulo: 'Dobrar x', mostrar: [['fator', 'Fator de y']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'variacao.html',
  titulo: 'Variação de grandezas',
  descricao: 'Gráfico e tabela de duas grandezas',
  roteiro: {
    objetivo: 'Identificar se duas grandezas variam de forma direta, inversa ou não proporcional, escrever a sentença algébrica e representar no plano cartesiano.',
    perguntas: [
      'Se os pintores dobram, o que acontece com o tempo? E com o produto pintores × horas?',
      'No táxi o preço sobe quando a distância sobe. Isso basta para ser proporcional?',
      'Que forma tem o gráfico de cada tipo de relação? Qual passa pela origem?',
      'Invente uma situação do seu dia a dia para cada tipo.',
    ],
    atividade: 'Cada grupo registra pelo menos quatro pontos de uma situação, calcula razão e produto, classifica e escreve a sentença. Depois apresenta um problema para outro grupo resolver.',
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
    ({ qual, x, dobrado, cena: cenaDoDesafio } = inicial);
    registros = [];
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Percorrendo todos os valores de x, marcando os pontos. */
let andando = false;
function parar() { andando = false; anima.parar(); }
function percorrer() { parar(); registros = []; andando = true; anima.tocar(6000, () => { andando = false; }); }
const fundo = svg('g');

/** Em "Dobrar x", o dobro também precisa existir na situação. */
const maximo = () => (abaAtual === 'dobrar' ? R().max / 2 : R().max);
function mudarX(v: number) {
  parar();
  x = limitar(arredondar(v, R().passo), R().min, maximo());
  dobrado = false;
  palco.atualizar();
}
const puxador = alca(cena, 'Valor de x', (p) => mudarX(xDoPonto(R(), p.x)), (dx, dy) => mudarX(x + (dx - dy) * R().passo));
mundo.append(fundo, puxador.g);

function escolher(i: number) {
  parar();
  qual = i;
  registros = [];
  x = RELACOES[i].min * 2;
  dobrado = false;
  palco.atualizar();
}
const seletor = lista('Situação', RELACOES.map((r, i) => [String(i), r.nome] as [string, string]), (v) => escolher(Number(v)));
const ctrlX = deslizante('Valor de x', { min: 1, max: 120 }, (v) => `${v}`, mudarX);
const registrar = fileira(['Registrar ponto', () => { parar(); if (!registros.includes(x)) registros.push(x); palco.atualizar(); }], ['Apagar pontos', () => { parar(); registros = []; palco.atualizar(); }]);
const dobrar = fileira(['Dobrar x', () => { dobrado = true; anima.tocar(1600); }], ['Desfazer', () => { parar(); dobrado = false; palco.atualizar(); }]);
palco.painel('explorar').append(seletor.caixa, ctrlX.caixa, registrar, fileira(['▶ Percorrer todos os valores', percorrer]));
palco.painel('dobrar').append(dobrar);

const previsoes = [
  previsao({
    pergunta: '2 pintores levam 12 horas. Quanto levam 4 pintores, no mesmo ritmo?',
    opcoes: ['24 horas', '6 horas', '10 horas'],
    certa: 1,
    explicacao: 'O trabalho é o mesmo: pintores × horas = 24. Com 4 pintores, 24 ÷ 4 = 6 horas. É inversamente proporcional.',
  }, () => { escolher(1); seletor.definir('1'); registros = [2, 4]; x = 4; palco.atualizar(); }),
  previsao({
    pergunta: 'Na corrida de táxi (R$ 6 fixos + R$ 3 por km), dobrar os quilômetros dobra o preço?',
    opcoes: ['Sim, sempre', 'Não: o preço fica menos que o dobro', 'Não: o preço fica mais que o dobro'],
    certa: 1,
    explicacao: 'A parte fixa não dobra. De 2 km (R$ 12) para 4 km (R$ 18) o preço cresce 1,5 vez: não é proporcional.',
  }, () => { escolher(2); seletor.definir('2'); x = 2; dobrado = true; anima.tocar(1600); }),
];
palco.rodape('explorar').append(previsoes[0].caixa, nota('Arraste o ponto no eixo, registre alguns pares e compare as colunas.'));
palco.rodape('dobrar').append(previsoes[1].caixa);

const usar = (c: Cena, i: number) => () => { cenaDoDesafio = c; escolher(i); seletor.definir(String(i)); };
const trilha = trilhaDeDesafios([
  { enunciado: 'no muro, escolha a quantidade de pintores para terminar em 3 horas.', explicacao: '24 ÷ 3 = 8 pintores.', conferir: () => qual === 1 && x === 8, preparar: usar('explorar', 1) },
  { enunciado: 'escolha a velocidade para fazer a viagem em 3 horas.', explicacao: '240 ÷ 3 = 80 km/h. Velocidade e tempo são inversamente proporcionais.', conferir: () => qual === 3 && x === 80, preparar: usar('explorar', 3) },
  { enunciado: 'que tipo de relação há entre o lado e a área de um quadrado?', opcoes: ['Diretamente proporcional', 'Inversamente proporcional', 'Não proporcional'], certa: 2, explicacao: 'Dobrar o lado multiplica a área por 4: nem a razão nem o produto são constantes.' },
  { enunciado: 'na feira, escolha quantos quilos custam R$ 42,00.', explicacao: '42 ÷ 6 = 7 kg: preço e massa são diretamente proporcionais.', conferir: () => qual === 0 && x === 7, preparar: usar('explorar', 0) },
  { enunciado: 'uma torneira enche 45 litros em 5 minutos. Quantos litros em 12 minutos?', opcoes: ['52 L', '108 L', '90 L'], certa: 1, explicacao: 'São 9 L por minuto: 9 · 12 = 108 L.' },
  { enunciado: 'uma ração dura 20 dias para 3 cães. Para 5 cães, dura:', opcoes: ['33 dias', '12 dias', '18 dias'], certa: 1, explicacao: 'São 60 porções diárias de um cão: 60 ÷ 5 = 12 dias.' },
]);
palco.painel('desafio').append(trilha.caixa);

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const vista = aba === 'desafio' ? cenaDoDesafio : aba;
  // Situação e valor de x acompanham a aba aberta.
  const destino = palco.painel(aba);
  if (seletor.caixa.parentElement !== destino) {
    if (aba === 'desafio') destino.append(seletor.caixa, ctrlX.caixa);
    else destino.prepend(seletor.caixa, ctrlX.caixa);
  }
  if (andando) {
    const r = R();
    const casas = Math.round((r.max - r.min) / r.passo);
    const i = Math.min(casas, Math.floor(anima.f * (casas + 1)));
    x = r.min + i * r.passo;
    registros = Array.from({ length: i + 1 }, (_, k) => r.min + k * r.passo);
  }
  x = Math.min(x, maximo());
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundo, vista === 'explorar' ? cenaExplorar(R(), x, registros, visiveis) : cenaDobrar(R(), x, dobrado, visiveis, suave(anima.f)));
  puxador.por(px(R(), x), G.y0, vista === 'explorar');
  puxador.rotular(`${R().x}: ${x}. Arraste ou use as setas.`);
  const entrada = ctrlX.caixa.querySelector('input')!;
  Object.assign(entrada, { min: String(R().min), max: String(maximo()), step: String(R().passo) });
  ctrlX.definir(x);
  seletor.definir(String(qual));
}

palco.iniciar();
