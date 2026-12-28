/** Pesquisa e estatística (8º ano). */
import { animador, suave } from '../../base/animar';
import { escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { amostrar, media, mediana, PESQUISAS, populacao, semente, type Grafico, type Metodo } from './calculos';
import { cenaAmostra, cenaClasses, cenaGraficos, EIXO, NOVO_MAX, xAltura } from './desenho';

type Id = 'amostra' | 'classes' | 'graficos' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const pop = populacao();
/** Amostra inicial das classes: fixa, para a turma toda ver a mesma. */
const dadosBase = amostrar(pop, 'estratificada', 30, semente(11)).map((i) => pop[i].altura);
const inicial = { metodo: 'casual' as Metodo, n: 20, largura: 10, novo: 160, pesquisa: 0, grafico: 'colunas' as Grafico, cena: 'classes' as Cena };
let { metodo, n, largura, novo, pesquisa, grafico, cena: cenaDoDesafio } = inicial;
let amostra: number[] = [];
let medias: number[] = [];
let abaAtual: Id = 'amostra';

const abas: Aba<Id>[] = [
  { id: 'amostra', rotulo: 'Amostra', mostrar: [['media', 'Média da amostra'], ['populacao', 'Média da escola'], ['relatorio', 'Relatório']] },
  { id: 'classes', rotulo: 'Classes', mostrar: [['tabela', 'Tabela de classes'], ['media', 'Média'], ['mediana', 'Mediana'], ['moda', 'Moda'], ['amplitude', 'Amplitude']] },
  { id: 'graficos', rotulo: 'Gráficos', mostrar: [['avaliacao', 'Avaliação']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'estatistica-8.html',
  titulo: 'Pesquisa e estatística',
  descricao: 'Sorteio de amostras, histograma de alturas e gráficos de pesquisas',
  roteiro: {
    objetivo: 'Planejar pesquisa amostral, organizar dados em classes, calcular média, moda, mediana e amplitude e avaliar o gráfico adequado.',
    perguntas: [
      'Por que nem sempre se pesquisa a população inteira? Pense em tempo, custo e em testes que destroem o produto.',
      'Qual método garante que todos os anos apareçam na proporção certa?',
      'Se um estudante muito alto entra no grupo, o que muda mais: a média ou a mediana?',
      'Por que um gráfico de setores não serve para temperaturas ao longo do dia?',
    ],
    atividade: 'A turma escolhe uma pergunta, define população e método de amostragem, coleta os dados e escreve um relatório com gráfico, média, mediana, moda, amplitude e conclusão. Peçam consentimento e não exponham nomes.',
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
    ({ metodo, n, largura, novo, pesquisa, grafico, cena: cenaDoDesafio } = inicial);
    amostra = [];
    medias = [];
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** Sorteio em andamento, histograma sendo montado ou gráfico crescendo. */
let acao: 'sorteio' | 'histograma' | 'grafico' | null = null;
let antesDoSorteio = 0;
function parar() { acao = null; anima.parar(); }
function fazer(qual: NonNullable<typeof acao>, ms: number) { parar(); acao = qual; anima.tocar(ms, () => { acao = null; }); }
const fundo = svg('g');
function mudarNovo(v: number) {
  parar();
  novo = limitar(Math.round(v), EIXO.min, NOVO_MAX);
  palco.atualizar();
}
const puxador = alca(cena, 'Estudante novo', (p) => mudarNovo(EIXO.min + ((p.x - EIXO.x0) / (EIXO.x1 - EIXO.x0)) * (EIXO.max - EIXO.min)), (dx, dy) => mudarNovo(novo + dx - dy * 5), '#ff922b');
mundo.append(fundo, puxador.g);

function sortear(vezes = 1) {
  for (let i = 0; i < vezes; i++) {
    amostra = amostrar(pop, metodo, n);
    medias.push(media(amostra.map((k) => pop[k].altura)));
  }
  medias = medias.slice(-60);
  antesDoSorteio = medias.length - vezes;
  fazer('sorteio', vezes > 1 ? 2200 : 1800);
}
function limpar() {
  parar();
  amostra = [];
  medias = [];
  palco.atualizar();
}
const metodos = escolha<Metodo>('Método', 'metodo', [['casual', 'Casual simples'], ['sistematica', 'Sistemática'], ['estratificada', 'Estratificada']], (v) => { metodo = v; limpar(); });
const ctrlN = deslizante('Tamanho da amostra', { min: 8, max: 40 }, (v) => `${v}`, (v) => { n = v; limpar(); });
palco.painel('amostra').append(metodos.grupo, ctrlN.caixa, fileira(['Sortear amostra', () => sortear()], ['Sortear 10 vezes', () => sortear(10)], ['Apagar', limpar]));

const ctrlLargura = lista<string>('Largura das classes', [['5', '5 cm'], ['10', '10 cm'], ['20', '20 cm']], (v) => { largura = Number(v); fazer('histograma', 1200); });
const ctrlNovo = deslizante('Altura do estudante novo', { min: EIXO.min, max: NOVO_MAX }, (v) => `${v} cm`, mudarNovo);
palco.painel('classes').append(ctrlLargura.caixa, ctrlNovo.caixa, fileira(['▶ Montar o histograma', () => fazer('histograma', 5000)]));

const selPesquisa = lista('Pesquisa', PESQUISAS.map((p, i) => [String(i), p.nome] as [string, string]), (v) => { pesquisa = Number(v); fazer('grafico', 900); });
const tipos = escolha<Grafico>('Gráfico', 'grafico', [['colunas', 'Colunas'], ['setores', 'Setores'], ['linha', 'Linha']], (v) => { grafico = v; fazer('grafico', 900); });
const porque = nota('');
palco.painel('graficos').append(selPesquisa.caixa, tipos.grupo);

const previsoes = [
  previsao({
    pergunta: 'Qual método garante que cada ano apareça na amostra na mesma proporção da escola?',
    opcoes: ['Casual simples', 'Estratificada', 'Perguntar só a quem está na quadra'],
    certa: 1,
    explicacao: 'A amostra estratificada sorteia dentro de cada ano uma quantidade proporcional ao seu tamanho.',
  }, () => { metodo = 'estratificada'; limpar(); sortear(); }),
  previsao({
    pergunta: 'Se o estudante novo passar de 160 cm para 190 cm, o que muda mais?',
    opcoes: ['A mediana', 'A média', 'Nenhuma das duas muda'],
    certa: 1,
    explicacao: 'A média usa o valor de todos e sente o extremo; a mediana depende só da posição central.',
  }, () => mudarNovo(190)),
  previsao({
    pergunta: 'Qual gráfico NÃO serve para mostrar a temperatura ao longo do dia?',
    opcoes: ['Linha', 'Colunas', 'Setores'],
    certa: 2,
    explicacao: 'Setores mostram partes de um todo; somar temperaturas não faz sentido.',
  }, () => { pesquisa = 1; grafico = 'setores'; fazer('grafico', 900); }),
];
palco.rodape('amostra').append(previsoes[0].caixa);
palco.rodape('classes').append(previsoes[1].caixa, nota('A classe 150⊢160 inclui 150 e não inclui 160.'));
palco.rodape('graficos').append(previsoes[2].caixa, porque);

const nasClasses = () => { cenaDoDesafio = 'classes'; novo = 160; largura = 10; palco.atualizar(); };
const nosGraficos = () => { cenaDoDesafio = 'graficos'; pesquisa = 1; grafico = 'setores'; palco.atualizar(); };
/** Mediana da turma sem o estudante novo, para o desafio ser sempre possível. */
const meta = mediana(dadosBase);
const trilha = trilhaDeDesafios([
  { enunciado: 'aumente a altura do estudante novo (hoje 160 cm) até a média do grupo subir pelo menos 0,5 cm.', explicacao: 'Cada centímetro a mais no estudante novo sobe a média em 1/31 de centímetro.', conferir: () => media([...dadosBase, novo]) - media([...dadosBase, 160]) >= 0.5, preparar: nasClasses },
  { enunciado: 'coloque o estudante novo exatamente na mediana atual dos outros 30.', explicacao: 'Um valor igual à mediana não desloca o centro dos dados.', conferir: () => novo === Math.round(meta), preparar: nasClasses },
  { enunciado: 'escolha um gráfico adequado para as temperaturas.', explicacao: 'Linha (ou colunas) mostra a variação ao longo do tempo.', conferir: () => pesquisa === 1 && PESQUISAS[1].adequados.includes(grafico), preparar: nosGraficos },
  { enunciado: 'para saber a duração de lâmpadas de um lote, por que usar amostra?', opcoes: ['Porque o teste gasta a lâmpada', 'Porque a amostra é sempre exata', 'Porque censo é proibido'], certa: 0, explicacao: 'O ensaio destrói o produto: testar todas não deixaria nada para vender. Custo e tempo também pesam.' },
  { enunciado: 'as notas foram 4, 6, 6, 7 e 12. Qual é a mediana?', opcoes: ['7', '6', '8'], certa: 1, explicacao: 'Em ordem, o valor do meio é 6. A média é 7 e a amplitude é 8.' },
  { enunciado: 'uma lista de chamada tem 200 nomes e queremos 20. Sortear o primeiro entre os 10 iniciais e seguir de 10 em 10 é uma amostra:', opcoes: ['casual simples', 'sistemática', 'estratificada'], certa: 1, explicacao: 'O intervalo fixo entre os escolhidos caracteriza a amostragem sistemática.' },
]);
palco.painel('desafio').append(trilha.caixa);

const controles: Record<Cena, HTMLElement[]> = { amostra: [], classes: [ctrlNovo.caixa], graficos: [selPesquisa.caixa, tipos.grupo] };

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
  const visiveis = aba === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundo, vista === 'amostra' ? cenaAmostra(pop, amostra, metodo, medias, visiveis, acao === 'sorteio' ? { f: anima.f, antes: antesDoSorteio } : undefined) : vista === 'classes' ? cenaClasses(dadosBase, novo, largura, visiveis, acao === 'histograma' ? anima.f : 1) : cenaGraficos(pesquisa, grafico, visiveis, acao === 'grafico' ? suave(anima.f) : 1));
  puxador.por(xAltura(novo), EIXO.y + 6, vista === 'classes' && acao !== 'histograma');
  puxador.rotular(`Estudante novo com ${novo} centímetros. Arraste ou use as setas.`);
  porque.textContent = PESQUISAS[pesquisa].porque;
  porque.hidden = !visiveis.has('avaliacao');
  metodos.marcar(metodo);
  tipos.marcar(grafico);
  ctrlN.definir(n);
  ctrlNovo.definir(novo);
  ctrlLargura.definir(String(largura));
  selPesquisa.definir(String(pesquisa));
}

palco.iniciar();
