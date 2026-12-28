/** Porcentagens e dízimas periódicas (8º ano). */
import { animador, suave } from '../../base/animar';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, arredondar, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { aplicar, expandir, type Decimal } from './calculos';
import { cenaDivisao, cenaGeratriz, cenaPorcento, RETA, xDaTaxa } from './desenho';

type Id = 'divisao' | 'geratriz' | 'porcento' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const DIZIMAS: Array<[string, Decimal]> = [
  ['0,333…', { inteiro: 0, ante: '', periodo: '3' }],
  ['0,1666…', { inteiro: 0, ante: '1', periodo: '6' }],
  ['0,272727…', { inteiro: 0, ante: '', periodo: '27' }],
  ['1,2444…', { inteiro: 1, ante: '2', periodo: '4' }],
  ['0,999…', { inteiro: 0, ante: '', periodo: '9' }],
  ['2,13555…', { inteiro: 2, ante: '13', periodo: '5' }],
];
const inicial = { n: 1, d: 6, passos: 0, dizima: 0, passo: 0, reais: 250, taxa: 0, cena: 'divisao' as Cena };
let { n, d, passos, dizima, passo, reais, taxa, cena: cenaDoDesafio } = inicial;
let abaAtual: Id = 'divisao';

const abas: Aba<Id>[] = [
  { id: 'divisao', rotulo: 'Divisão', mostrar: [['periodo', 'Período'], ['decimal', 'Forma decimal']] },
  { id: 'geratriz', rotulo: 'Geratriz', mostrar: [['cauda', 'Destacar a cauda']] },
  { id: 'porcento', rotulo: 'Porcentagem', mostrar: [['um', 'Valor de 1%'], ['fator', 'Multiplicador'], ['resultado', 'Resultado']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'dizimas.html',
  titulo: 'Porcentagens e dízimas',
  descricao: 'Divisão passo a passo, fração geratriz e barras de porcentagem',
  roteiro: {
    objetivo: 'Reconhecer dízimas periódicas, obter a fração geratriz e calcular acréscimos e descontos, inclusive com calculadora.',
    perguntas: [
      'Ao dividir por 7, quantos restos diferentes podem aparecer antes de algum se repetir?',
      'Por que subtrair 10x de 100x elimina as reticências?',
      '0,999… é menor que 1 ou igual a 1? O que o método da geratriz mostra?',
      'Um desconto de 12% é o mesmo que multiplicar o preço por qual número?',
    ],
    atividade: 'Os grupos escolhem denominadores de 2 a 15, preveem se a divisão acaba ou repete e conferem. Depois procuram a relação com os fatores primos do denominador. Com a calculadora, comparam dois anúncios de desconto reais.',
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
    ({ n, d, passos, dizima, passo, reais, taxa, cena: cenaDoDesafio } = inicial);
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
let [passosAntes, taxaAntes] = [0, 0];
/** Divide algarismo por algarismo até o número pedido. */
function dividirAte(p: number) { passosAntes = Math.min(passos, p); passos = p; taxaAntes = taxa; anima.tocar(Math.max(1, passos - passosAntes) * 450); }
const fundo = svg('g');
function mudarTaxa(t: number) {
  anima.parar();
  taxa = limitar(arredondar(t, 0.5), -50, 50);
  palco.atualizar();
}
const puxador = alca(cena, 'Taxa', (p) => mudarTaxa(((p.x - RETA.x0) / (RETA.x1 - RETA.x0)) * 100 - 50), (dx, dy) => mudarTaxa(taxa + dx - dy * 10));
mundo.append(fundo, puxador.g);

function fracao(a: number, b: number) {
  anima.parar();
  [n, d, passos] = [a, b, 0];
  palco.atualizar();
}
const ctrlN = deslizante('Numerador', { min: 1, max: 20 }, (v) => `${v}`, (v) => fracao(v, d));
const ctrlD = deslizante('Denominador', { min: 2, max: 13 }, (v) => `${v}`, (v) => fracao(n, v));
const botoesDivisao = fileira(
  ['Próximo algarismo', () => dividirAte(Math.min(passos + 1, 12))],
  ['Até repetir', () => dividirAte(Math.max(passos, Math.min(12, expandir(n, d).restos.length + 2)))],
  ['Recomeçar', () => fracao(n, d)],
);
palco.painel('divisao').append(ctrlN.caixa, ctrlD.caixa, botoesDivisao);

function escolherDizima(i: number) {
  [dizima, passo] = [i, 0];
  palco.atualizar();
}
const seletor = lista('Dízima', DIZIMAS.map(([t], i) => [String(i), t] as [string, string]), (v) => escolherDizima(Number(v)));
palco.painel('geratriz').append(seletor.caixa, fileira(['Próximo passo', () => { passo = Math.min(4, passo + 1); anima.tocar(700); }], ['Voltar um passo', () => { passo = Math.max(0, passo - 1); palco.atualizar(); }]));

const ctrlReais = deslizante('Valor inicial', { min: 20, max: 1000, passo: 10 }, (v) => `R$ ${v},00`, (v) => { reais = v; palco.atualizar(); });
const ctrlTaxa = deslizante('Taxa (negativa = desconto)', { min: -50, max: 50, passo: 0.5 }, (v) => `${v.toLocaleString('pt-BR')}%`, mudarTaxa);
palco.painel('porcento').append(ctrlReais.caixa, ctrlTaxa.caixa, fileira(...[-50, -12, 2.5, 10, 50].map((t): [string, () => void] => [`${t > 0 ? '+' : '−'}${Math.abs(t).toLocaleString('pt-BR')}%`, () => { const de = taxa; mudarTaxa(t); taxaAntes = de; anima.tocar(900); }])));

const previsoes = [
  previsao({
    pergunta: 'A divisão 5 ÷ 11 termina ou se repete?',
    opcoes: ['Termina em 2 casas', 'Repete o bloco 45', 'Repete só o 4'],
    certa: 1,
    explicacao: 'Os restos são 5 e 6, e depois o 5 volta. Por isso os algarismos 4 e 5 se repetem: 0,454545…',
  }, () => { fracao(5, 11); dividirAte(8); }),
  previsao({
    pergunta: 'Qual fração gera 0,1666…?',
    opcoes: ['16/100', '1/6', '16/99'],
    certa: 1,
    explicacao: '100x − 10x = 16,666… − 1,666… = 15, então 90x = 15 e x = 15/90 = 1/6.',
  }, () => { escolherDizima(1); seletor.definir('1'); passo = 4; palco.atualizar(); }),
  previsao({
    pergunta: 'Uma conta de R$ 80,00 paga com atraso tem multa de 2,5%. Qual é o total?',
    opcoes: ['R$ 82,00', 'R$ 82,50', 'R$ 100,00'],
    certa: 0,
    explicacao: '1% de 80 é 0,80; 2,5% é 2,00. Na calculadora: 80 × 1,025 = 82.',
  }, () => { reais = 80; mudarTaxa(2.5); }),
];
palco.rodape('divisao').append(previsoes[0].caixa, nota('Cada resto gera um algarismo. Resto zero: a divisão acaba.'));
palco.rodape('geratriz').append(previsoes[1].caixa);
palco.rodape('porcento').append(previsoes[2].caixa, nota('Arraste o ponto na reta para escolher desconto ou acréscimo.'));

const usar = (c: Cena) => () => {
  cenaDoDesafio = c;
  [n, d, passos, reais, taxa] = [1, 6, 0, 250, 0];
  palco.atualizar();
};
const trilha = trilhaDeDesafios([
  { enunciado: 'escolha uma fração que dê uma dízima com período de 6 algarismos.', explicacao: 'Sétimos têm período 142857: há 6 restos diferentes possíveis.', conferir: () => expandir(n, d).periodo.length === 6, preparar: usar('divisao') },
  { enunciado: 'escolha uma fração que dê exatamente 0,375.', explicacao: '3/8 = 0,375 (ou 6/16): a divisão chega ao resto zero.', conferir: () => n * 8 === 3 * d, preparar: usar('divisao') },
  { enunciado: 'qual é a fração geratriz de 0,727272…?', opcoes: ['72/100', '8/11', '72/90'], certa: 1, explicacao: '99x = 72, então x = 72/99 = 8/11.' },
  { enunciado: 'ajuste a taxa para que R$ 250,00 virem R$ 220,00.', explicacao: 'A diferença é R$ 30,00; 30 de 250 = 12%. Então 250 × 0,88 = 220.', conferir: () => aplicar(reais * 100, taxa) === 22000 && reais === 250, preparar: usar('porcento') },
  { enunciado: 'qual é a fração geratriz de 0,8333…?', opcoes: ['5/6', '83/99', '83/100'], certa: 0, explicacao: '100x − 10x = 83,33… − 8,33… = 75, então x = 75/90 = 5/6.' },
  { enunciado: 'depois de subir 20% e descer 20%, o preço de R$ 100,00 fica em:', opcoes: ['R$ 100,00', 'R$ 96,00', 'R$ 104,00'], certa: 1, explicacao: '100 × 1,2 = 120 e 120 × 0,8 = 96. O segundo percentual incide sobre um valor maior.' },
]);
palco.painel('desafio').append(trilha.caixa);

const controles: Record<Cena, HTMLElement[]> = { divisao: [ctrlN.caixa, ctrlD.caixa, botoesDivisao], geratriz: [], porcento: [ctrlReais.caixa, ctrlTaxa.caixa] };

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const qual = aba === 'desafio' ? cenaDoDesafio : aba;
  for (const [id, itens] of Object.entries(controles)) {
    const noDesafio = aba === 'desafio' && id === cenaDoDesafio;
    const destino = palco.painel(noDesafio ? 'desafio' : (id as Id));
    for (const item of itens) {
      if (item.parentElement !== destino) destino.append(item);
      item.hidden = aba === 'desafio' && !noDesafio;
    }
  }
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  const passosAgora = anima.ativo ? Math.round(passosAntes + (passos - passosAntes) * anima.f) : passos;
  const taxaAgora = anima.ativo && qual === 'porcento' ? arredondar(taxaAntes + (taxa - taxaAntes) * suave(anima.f), 0.5) : taxa;
  pintar(fundo, qual === 'divisao' ? cenaDivisao(n, d, passosAgora, visiveis) : qual === 'geratriz' ? cenaGeratriz(DIZIMAS[dizima][1], passo, visiveis, anima.f) : cenaPorcento(reais * 100, taxaAgora, visiveis));
  puxador.por(xDaTaxa(taxaAgora), RETA.y, qual === 'porcento');
  puxador.rotular(`Taxa de ${taxa.toLocaleString('pt-BR')}%. Arraste ou use as setas.`);
  ctrlN.definir(n);
  ctrlD.definir(d);
  ctrlReais.definir(reais);
  ctrlTaxa.definir(taxa);
  seletor.definir(String(dizima));
}

palco.iniciar();
