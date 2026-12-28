/** Potências, raízes e notação científica (8º ano). */
import { animador } from '../../base/animar';
import { escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, lista, limitar, nota, pintar, previsao } from '../mat8/ui';
import { comVirgula, OBJETOS, porExtenso } from './calculos';
import { casas, cenaEscada, cenaEscala, cenaNotacao, cenaRaiz, ESCALA, QUADRADO } from './desenho';

type Id = 'notacao' | 'escala' | 'potencias' | 'raizes' | 'desafio';
type Cena = Exclude<Id, 'desafio' | 'escala'>;
type Forma = 'quadrado' | 'cubo';
const inicial = { objeto: 0, virgula: porExtenso(OBJETOS[0]).virgula, base: 2, n: 1, lado: 3, forma: 'quadrado' as Forma, cena: 'notacao' as Cena };
let { objeto, virgula, base, n, lado, forma, cena: cenaDoDesafio } = inicial;
let abaAtual: Id = 'notacao';

const abas: Aba<Id>[] = [
  { id: 'notacao', rotulo: 'Notação', mostrar: [['potencia', 'Expoente de 10'], ['regra', 'Conferir a forma']] },
  { id: 'escala', rotulo: 'Viagem', relogio: { duracao: ESCALA.ate - ESCALA.de, porSegundo: 0.9, passo: 1 } },
  { id: 'potencias', rotulo: 'Potências', mostrar: [['fatores', 'Fatores'], ['valores', 'Valores']] },
  { id: 'raizes', rotulo: 'Raízes', mostrar: [['lado', 'Medida do lado'], ['raiz', 'Raiz como potência']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'potencias.html',
  titulo: 'Potências, raízes e notação científica',
  descricao: 'Casas decimais com vírgula móvel, escada de potências e quadrados',
  roteiro: {
    objetivo: 'Operar com potências de expoente inteiro, escrever medidas muito grandes ou pequenas em notação científica e representar raízes como potências de expoente fracionário.',
    perguntas: [
      'Quando a vírgula anda uma casa para a esquerda, o que precisa acontecer com o expoente para o valor não mudar?',
      'Descendo um degrau na escada, o valor é dividido pela base. O que isso diz sobre 2⁰ e 2⁻¹?',
      'Se o quadrado tem 36 quadradinhos, quanto mede o lado? Como escrever isso com potência?',
      'Um fio de cabelo mede 8 × 10⁻⁵ m. Quantas hemácias de 7,5 × 10⁻⁶ m cabem lado a lado nessa espessura?',
    ],
    atividade: 'Cada grupo pesquisa uma medida muito grande e uma muito pequena, escreve as duas em notação científica e calcula quantas vezes uma é maior que a outra, usando a subtração dos expoentes.',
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
    ({ objeto, virgula, base, n, lado, forma, cena: cenaDoDesafio } = inicial);
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Degrau de onde a pessoa saiu. */
let nAntes = 1;
const fundo = svg('g');

const digitos = () => porExtenso(OBJETOS[objeto]).digitos;
function moverVirgula(v: number) {
  virgula = limitar(v, 1, digitos().length);
  palco.atualizar();
}
function escolherObjeto(i: number) {
  objeto = i;
  virgula = porExtenso(OBJETOS[i]).virgula;
  palco.atualizar();
}
const puxaVirgula = alca(cena, 'Vírgula', (p) => {
  const c = casas(digitos().length);
  moverVirgula(Math.round((p.x - c.x0) / c.larg));
}, (dx, dy) => moverVirgula(virgula + dx - dy), '#ff922b');
const puxaLado = alca(cena, 'Lado', (p) => mudarLado((p.x - QUADRADO.x) / (forma === 'cubo' ? 30 : QUADRADO.u)), (dx, dy) => mudarLado(lado + dx - dy));
function mudarLado(v: number) {
  lado = limitar(Math.round(v), 1, forma === 'cubo' ? 8 : 10);
  palco.atualizar();
}
mundo.append(fundo, puxaVirgula.g, puxaLado.g);

const seletor = lista('Medida', OBJETOS.map((o, i) => [String(i), o.nome] as [string, string]), (v) => escolherObjeto(Number(v)));
palco.painel('notacao').append(seletor.caixa);
const ctrlBase = deslizante('Base', { min: 2, max: 10 }, (v) => `${v}`, (v) => { base = v; palco.atualizar(); });
const ctrlN = deslizante('Expoente', { min: -3, max: 5 }, (v) => `${v}`, (v) => { const de = n; n = v; nAntes = de; anima.tocar(350 + 300 * Math.abs(n - de)); });
palco.painel('escala').append(nota('Toque ▶: a cada passo, o que vemos fica 10 vezes maior. Do vírus à órbita da Terra são 18 potências de 10.'));
palco.painel('potencias').append(ctrlBase.caixa, ctrlN.caixa);
const formas = escolha<Forma>('Figura', 'forma', [['quadrado', 'Quadrado'], ['cubo', 'Cubo']], (v) => { forma = v; mudarLado(lado); });
const ctrlLado = deslizante('Lado', { min: 1, max: 10 }, (v) => `${v}`, mudarLado);
palco.painel('raizes').append(formas.grupo, ctrlLado.caixa);

const previsoes = [
  previsao({
    pergunta: '6 371 000 m escrito como 6,371 × 10ⁿ. Quanto vale n?',
    opcoes: ['3', '6', '7'],
    certa: 1,
    explicacao: 'A vírgula andou 6 casas para a esquerda, então multiplicamos por 10⁶ para o valor continuar o mesmo.',
  }, () => { escolherObjeto(1); moverVirgula(1); seletor.definir('1'); }),
  previsao({
    pergunta: 'Quanto vale 2⁻³?',
    opcoes: ['−8', '1/8', '−6'],
    certa: 1,
    explicacao: 'Cada degrau para baixo divide por 2: 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8. O resultado continua positivo.',
  }, () => { base = 2; nAntes = 0; n = -3; anima.tocar(2200); }),
  previsao({
    pergunta: 'Um quadrado tem 64 quadradinhos. Quanto é 64 elevado a 1/2?',
    opcoes: ['32', '8', '4'],
    certa: 1,
    explicacao: '64 elevado a 1/2 é a raiz quadrada: o lado que, ao quadrado, dá 64. 8 × 8 = 64. Já 4 é a raiz cúbica de 64.',
  }, () => { forma = 'quadrado'; mudarLado(8); }),
];
palco.rodape('notacao').append(previsoes[0].caixa, nota('O valor não muda quando a vírgula anda: o expoente de 10 compensa.'));
palco.rodape('potencias').append(previsoes[1].caixa);
palco.rodape('raizes').append(previsoes[2].caixa, nota('Arraste o ponto amarelo para mudar o lado.'));

const usar = (c: Cena) => () => {
  cenaDoDesafio = c;
  objeto = 2;
  virgula = porExtenso(OBJETOS[2]).virgula;
  base = 2;
  n = 1;
  lado = 3;
  forma = 'quadrado';
  palco.atualizar();
};
const notacaoCerta = (i: number) => {
  const { digitos: d, virgula: v } = porExtenso(OBJETOS[i]);
  return objeto === i && comVirgula(d, virgula, v).cientifica;
};
const trilha = trilhaDeDesafios([
  { enunciado: 'mova a vírgula até a altura do prédio (45 m) ficar em notação científica.', explicacao: '45 = 4,5 × 10¹.', conferir: () => notacaoCerta(2), preparar: usar('notacao') },
  { enunciado: 'deixe a escada mostrando a potência que vale 1/9 (mude base e expoente).', explicacao: '3⁻² = 1/3² = 1/9.', conferir: () => base === 3 && n === -2, preparar: usar('potencias') },
  { enunciado: 'monte um quadrado com 49 quadradinhos.', explicacao: '7² = 49, então 49 elevado a 1/2 é 7.', conferir: () => forma === 'quadrado' && lado === 7, preparar: usar('raizes') },
  { enunciado: 'quanto é (3 × 10⁴) × (2 × 10³)?', opcoes: ['6 × 10⁷', '6 × 10¹²', '5 × 10⁷'], certa: 0, explicacao: 'Multiplicam-se os coeficientes (3 × 2) e somam-se os expoentes (4 + 3).' },
  { enunciado: 'monte um cubo com 125 cubinhos.', explicacao: '5³ = 125, então a raiz cúbica de 125 é 5, isto é, 125 elevado a 1/3.', conferir: () => forma === 'cubo' && lado === 5, preparar: usar('raizes') },
  { enunciado: 'quanto é (8 × 10⁵) ÷ (2 × 10⁻²)?', opcoes: ['4 × 10³', '4 × 10⁷', '6 × 10⁷'], certa: 1, explicacao: '8 ÷ 2 = 4 e 10⁵ ÷ 10⁻² = 10⁵⁻⁽⁻²⁾ = 10⁷.' },
]);
palco.painel('desafio').append(trilha.caixa);

/** No desafio, os controles da cena usada aparecem abaixo da pergunta. */
const controles = { notacao: [seletor.caixa], potencias: [ctrlBase.caixa, ctrlN.caixa], raizes: [formas.grupo, ctrlLado.caixa] };

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  // Os mesmos controles servem à aba de origem e ao desafio.
  for (const [id, itens] of Object.entries(controles)) {
    const destino = palco.painel(aba === 'desafio' && id === cenaDoDesafio ? 'desafio' : (id as Id));
    for (const item of itens) if (item.parentElement !== destino) destino.append(item);
    if (aba === 'desafio') for (const item of itens) item.hidden = id !== cenaDoDesafio;
    else for (const item of itens) item.hidden = false;
  }
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundo, qual === 'escala' ? cenaEscala(ESCALA.de + tempo) : qual === 'notacao' ? cenaNotacao(OBJETOS[objeto], virgula, visiveis) : qual === 'potencias' ? cenaEscada(base, n, visiveis, nAntes, anima.f) : cenaRaiz(lado, forma, visiveis));
  const c = casas(digitos().length);
  puxaVirgula.por(c.x0 + virgula * c.larg, c.y + 52, qual === 'notacao');
  puxaVirgula.rotular(`Vírgula depois do algarismo ${virgula}. Arraste ou use as setas.`);
  const k = forma === 'cubo' ? 30 : QUADRADO.u;
  puxaLado.por(QUADRADO.x + lado * k, QUADRADO.y, qual === 'raizes');
  puxaLado.rotular(`Lado ${lado}. Arraste ou use as setas.`);
  seletor.definir(String(objeto));
  ctrlBase.definir(base);
  ctrlN.definir(n);
  ctrlLado.definir(lado);
  formas.marcar(forma);
}

palco.iniciar();
