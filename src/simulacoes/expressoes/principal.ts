/** Valor de expressões e ax² = b (8º ano). */
import { animador, suave } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, arredondar, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { EXPRESSOES } from './calculos';
import { BLOCOS, cenaMaquina, cenaQuadrados, unidade } from './desenho';

type Id = 'maquina' | 'equacao' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicial = { qual: 0, x: 2, y: 1, a: 2, b: 50, lado: 2, cena: 'maquina' as Cena };
let { qual, x, y, a, b, lado, cena: cenaDoDesafio } = inicial;
let registros: Array<[number, number, number]> = [];
let abaAtual: Id = 'maquina';

const abas: Aba<Id>[] = [
  { id: 'maquina', rotulo: 'Máquina', mostrar: [['substituicao', 'Substituição'], ['resultado', 'Valor']] },
  { id: 'equacao', rotulo: 'ax² = b', mostrar: [['area', 'Conta da área'], ['passos', 'Resolução'], ['solucoes', 'Soluções na reta']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'expressoes.html',
  titulo: 'Valor de expressões',
  descricao: 'Máquina de expressões e quadrados de lado x',
  roteiro: {
    objetivo: 'Calcular o valor numérico de expressões algébricas e resolver problemas representados por equações do tipo ax² = b.',
    perguntas: [
      'Na expressão x² − 4x, o que muda quando x é negativo? Onde entram os parênteses?',
      '(x + y)² e x² + y² dão o mesmo valor? Para quais números isso acontece?',
      'Se 2x² = 50, qual é o primeiro passo para descobrir x?',
      'A equação tem duas soluções. As duas servem como lado de um quadrado?',
    ],
    atividade: 'Cada grupo registra cinco valores de x para uma expressão sem revelar qual é. Os outros grupos, só com a tabela, tentam descobrir a expressão e conferem na máquina.',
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
    ({ qual, x, y, a, b, lado, cena: cenaDoDesafio } = inicial);
    registros = [];
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** A ficha passando pela máquina ou o lado crescendo até a meta; `fila` são os próximos valores de x. */
let acao: 'maquina' | 'lado' | null = null;
let fila: number[] = [];
let ladoAte = 0;
function parar() { acao = null; fila = []; anima.parar(); }
function processar() {
  acao = 'maquina';
  anima.tocar(1900, () => {
    registros.push([x, y, EXPRESSOES[qual].valor(x, y)]);
    acao = null;
    const proximo = fila.shift();
    if (proximo !== undefined) { x = proximo; processar(); }
  });
}
function procurar() {
  parar();
  acao = 'lado';
  ladoAte = limitar(arredondar(Math.sqrt(b / a), 0.5), 0, BLOCOS.max);
  lado = 0;
  anima.tocar(3200, () => { lado = ladoAte; acao = null; });
}
const fundo = svg('g');
function mudarLado(v: number) {
  parar();
  lado = limitar(arredondar(v, 0.5), 0, BLOCOS.max);
  palco.atualizar();
}
const puxador = alca(cena, 'Lado x', (p) => mudarLado((p.x - BLOCOS.x) / unidade(a)), (dx, dy) => mudarLado(lado + (dx - dy) * 0.5));
mundo.append(fundo, puxador.g);

function escolherExpressao(i: number) {
  parar();
  qual = i;
  registros = [];
  palco.atualizar();
}
const seletor = lista('Expressão', EXPRESSOES.map((e, i) => [String(i), e.texto] as [string, string]), (v) => escolherExpressao(Number(v)));
const ctrlX = deslizante('Valor de x', { min: -6, max: 8 }, (v) => `${v}`, (v) => { parar(); x = v; palco.atualizar(); });
const ctrlY = deslizante('Valor de y', { min: -6, max: 8 }, (v) => `${v}`, (v) => { parar(); y = v; palco.atualizar(); });
const botoes = fileira(['Pôr na máquina', () => { parar(); processar(); }], ['Testar de −3 a 3', () => { parar(); registros = []; x = -3; fila = [-2, -1, 0, 1, 2, 3]; processar(); }], ['Apagar tabela', () => { parar(); registros = []; palco.atualizar(); }]);
palco.painel('maquina').append(seletor.caixa, ctrlX.caixa, ctrlY.caixa, botoes);

const ctrlA = deslizante('a (quantos quadrados)', { min: 1, max: 5 }, (v) => `${v}`, (v) => { parar(); a = v; palco.atualizar(); });
const ctrlB = deslizante('b (área total)', { min: 1, max: 200 }, (v) => `${v}`, (v) => { parar(); b = v; palco.atualizar(); });
const ctrlLado = deslizante('Testar x (lado)', { min: 0, max: 10, passo: 0.5 }, (v) => v.toLocaleString('pt-BR'), mudarLado);
palco.painel('equacao').append(ctrlA.caixa, ctrlB.caixa, ctrlLado.caixa, fileira(['▶ Aumentar x até a meta', procurar]));

const previsoes = [
  previsao({
    pergunta: 'Quanto vale x² − 4x quando x = −2?',
    opcoes: ['−4', '12', '4'],
    certa: 1,
    explicacao: '(−2)² = 4 e −4 · (−2) = +8. Então 4 + 8 = 12.',
  }, () => { qual = 1; seletor.definir('1'); x = -2; registros = []; palco.atualizar(); }),
  previsao({
    pergunta: 'Três quadrados iguais têm área total 75. Quanto mede cada lado?',
    opcoes: ['25', '5', '12,5'],
    certa: 1,
    explicacao: '3x² = 75, então x² = 25 e x = 5 (a solução −5 não serve como comprimento).',
  }, () => { a = 3; b = 75; procurar(); }),
];
palco.rodape('maquina').append(previsoes[0].caixa);
palco.rodape('equacao').append(previsoes[1].caixa, nota('Arraste o ponto amarelo até a área montada ficar igual à meta.'));

const naMaquina = (i: number) => () => { parar(); cenaDoDesafio = 'maquina'; qual = i; x = 0; y = 0; registros = []; seletor.definir(String(i)); palco.atualizar(); };
const naEquacao = (na: number, nb: number) => () => { parar(); cenaDoDesafio = 'equacao'; a = na; b = nb; lado = 1; palco.atualizar(); };
const trilha = trilhaDeDesafios([
  { enunciado: 'escolha x para que 2x + 3 valha −5.', explicacao: '2 · (−4) + 3 = −5.', conferir: () => qual === 0 && EXPRESSOES[0].valor(x, y) === -5, preparar: naMaquina(0) },
  { enunciado: 'ache o lado que resolve 2x² = 72.', explicacao: 'x² = 36, então o lado é 6.', conferir: () => a === 2 && b === 72 && lado === 6, preparar: naEquacao(2, 72) },
  { enunciado: 'escolha x e y, nenhum dos dois zero, para que 3x − 2y valha zero.', explicacao: 'Basta 3x = 2y, por exemplo x = 2 e y = 3.', conferir: () => qual === 2 && x !== 0 && y !== 0 && 3 * x === 2 * y, preparar: naMaquina(2) },
  { enunciado: 'quais são todas as soluções de 5x² = 80?', opcoes: ['só 4', '4 e −4', '16 e −16'], certa: 1, explicacao: 'x² = 16; tanto 4² quanto (−4)² valem 16.' },
  { enunciado: 'resolva montando: 4x² = 25.', explicacao: 'x² = 6,25, então x = 2,5.', conferir: () => a === 4 && b === 25 && lado === 2.5, preparar: naEquacao(4, 25) },
  { enunciado: 'um terreno quadrado de área x² custa R$ 200 por metro quadrado e saiu por R$ 28 800. Quanto mede o lado?', opcoes: ['12 m', '144 m', '72 m'], certa: 0, explicacao: '200x² = 28 800, então x² = 144 e x = 12 m.' },
]);
palco.painel('desafio').append(trilha.caixa);

const controles: Record<Cena, HTMLElement[]> = { maquina: [seletor.caixa, ctrlX.caixa, ctrlY.caixa], equacao: [ctrlLado.caixa] };

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const vista = aba === 'desafio' ? cenaDoDesafio : aba;
  for (const [id, itens] of Object.entries(controles)) {
    const noDesafio = aba === 'desafio' && id === cenaDoDesafio;
    const destino = palco.painel(noDesafio ? 'desafio' : (id as Id));
    for (const item of itens) {
      if (item.parentElement !== destino) id === 'maquina' && !noDesafio ? destino.insertBefore(item, botoes) : destino.append(item);
      item.hidden = aba === 'desafio' && !noDesafio;
    }
  }
  if (!EXPRESSOES[qual].usaY) ctrlY.caixa.hidden = true;
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  const ladoAgora = acao === 'lado' ? ladoAte * suave(anima.f) : lado;
  pintar(fundo, vista === 'maquina' ? cenaMaquina(EXPRESSOES[qual], x, y, registros, visiveis, acao === 'maquina' ? anima.f : undefined) : cenaQuadrados(a, b, ladoAgora, visiveis));
  puxador.por(BLOCOS.x + ladoAgora * unidade(a), BLOCOS.y, vista === 'equacao');
  puxador.rotular(`Lado x igual a ${lado}. Arraste ou use as setas.`);
  seletor.definir(String(qual));
  ctrlX.definir(x);
  ctrlY.definir(y);
  ctrlA.definir(a);
  ctrlB.definir(b);
  ctrlLado.definir(lado);
}

palco.iniciar();
