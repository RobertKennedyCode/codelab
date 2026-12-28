/** Construtor de gráficos (6º ano): coletar, organizar em tabela, representar e ler com cuidado. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { inteiro, maiores, MAXIMO, topoDoEixo, total } from './calculos';
import { cenaEixo, cenaGrafico, pontos, quadro, type Dados, type Formato } from './desenho';
import './estilo.css';

type Id = 'montar' | 'comparar' | 'cuidado' | 'desafio';
const inicial = (): Dados => ({
  titulo: 'Como vamos à escola',
  categoria: 'Transporte',
  medida: 'Estudantes',
  fonte: 'Fonte: dados fictícios de uma turma do 6º ano, março de 2026.',
  nomes: ['A pé', 'Ônibus', 'Bicicleta', 'Carro'],
  series: [{ nome: '6º A', valores: [12, 15, 4, 7] }],
});
const comparacaoInicial = (): Dados => ({
  titulo: 'Lixo reciclável recolhido (kg)',
  categoria: 'Material',
  medida: 'Quilos',
  fonte: 'Fonte: dados fictícios de uma campanha escolar, 2026.',
  nomes: ['Papel', 'Plástico', 'Vidro', 'Metal'],
  series: [{ nome: '6º A', valores: [18, 12, 6, 4] }, { nome: '6º B', valores: [14, 16, 8, 3] }],
});
let dados = inicial();
let dupla = comparacaoInicial();
let formato: Formato = 'colunas';
let eixo = 40;
let aba: Id = 'montar';

const ELEMENTOS: Array<[string, string]> = [['titulo', 'Título'], ['eixos', 'Nomes dos eixos'], ['valores', 'Valores'], ['tabela', 'Tabela'], ['fonte', 'Fonte e data']];
const abas: Aba<Id>[] = [
  { id: 'montar', rotulo: 'Montar', mostrar: ELEMENTOS },
  { id: 'comparar', rotulo: 'Duas turmas', mostrar: [...ELEMENTOS, ['legenda', 'Legenda']] },
  { id: 'cuidado', rotulo: 'Cuidado!', mostrar: [['valores', 'Valores'], ['comparar', 'Comparação']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'graficos.html',
  titulo: 'Construtor de gráficos',
  descricao: 'Cartaz no mural com um gráfico feito dos dados digitados',
  roteiro: {
    objetivo: 'Coletar e organizar dados em tabela, representá-los em gráficos, identificar título, eixos, legenda, fonte e data e escrever conclusões.',
    perguntas: [
      'Sem o título e os nomes dos eixos, dá para saber do que o gráfico fala?',
      'Para que servem a fonte e a data?',
      'Quando um gráfico de linha faz sentido? E para meios de transporte?',
      'Por que um eixo que não começa em zero pode enganar em um gráfico de colunas?',
    ],
    atividade: 'A turma escolhe uma pergunta (consumo de água, transporte, lanche), coleta os votos, registra no construtor e em uma planilha eletrônica, e cada grupo escreve três frases de conclusão. O gráfico de linha é mais indicado para dados ao longo do tempo: discutam isso ao trocar o tipo.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova !== 'cuidado' && nova !== 'desafio') crescer();
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    dados = inicial();
    dupla = comparacaoInicial();
    formato = 'colunas';
    eixo = 40;
    preencher();
    novas();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
mundo.append(fundo);
const anima = animador(() => palco.atualizar());
/** O que está em movimento: colunas crescendo, votação ou o começo do eixo mudando. */
let acao: 'crescer' | 'votar' | 'eixo' | null = null;
let votos: number[] = [];
let eixoAntes = 40;
function parar() {
  // Votação interrompida: os votos que faltavam entram de uma vez.
  if (acao === 'votar') dados.series[0].valores = apurar(votos.length);
  acao = null;
  anima.parar();
}
const fazer = (qual: NonNullable<typeof acao>, ms: number, fim?: () => void) => { parar(); acao = qual; anima.tocar(ms, () => { fim?.(); acao = null; }); };
const crescer = () => fazer('crescer', 700);
const apurar = (n: number) => dados.nomes.map((_, i) => votos.slice(0, n).filter((v) => v === i).length);
/** Uma turma de 30 responde à pesquisa, um estudante por vez. */
function votar() {
  parar();
  const pesos = dados.nomes.map(() => 0.4 + Math.random());
  const soma = pesos.reduce((a, b) => a + b, 0);
  votos = Array.from({ length: 30 }, () => { let r = Math.random() * soma; const i = pesos.findIndex((p) => (r -= p) < 0); return i < 0 ? 0 : i; });
  dados.series[0].valores = [0, 0, 0, 0];
  fazer('votar', 11_000, () => { dados.series[0].valores = apurar(votos.length); preencher(); palco.marcar('valores'); });
}
function mudarEixo(v: number) { eixoAntes = eixo; eixo = v; fazer('eixo', 1800); }

/* ---------- Alças no topo de cada coluna ---------- */
let visiveis = false; // a tabela está à mostra?
function definirValor(i: number, v: number) {
  parar();
  dados.series[0].valores[i] = inteiro(v);
  preencher();
  palco.atualizar();
}
const alcas = dados.nomes.map((_, i) => {
  const g = svg('g', { class: 'alca' });
  g.innerHTML = '<circle class="area" r="30"/><circle r="12" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>';
  // A escala fica parada enquanto se arrasta.
  let topo = 10;
  const rotular = arrastavel(cena, g, {
    rotulo: 'Valor',
    aoPegar: () => (topo = Math.max(topoDoEixo(Math.max(...dados.series[0].valores)).topo, 20)),
    aoArrastar: (p) => {
      const q = quadro(visiveis);
      definirValor(i, formato === 'barras' ? ((p.x - q.x0) / (q.x1 - q.x0)) * topo : ((q.y1 - p.y) / (q.y1 - q.y0)) * topo);
    },
    aoMover: (dx, dy) => definirValor(i, dados.series[0].valores[i] + (dx - dy)),
  });
  mundo.append(g);
  return { g, rotular };
});

/* ---------- Painel: dados digitados ---------- */
const campo = (rotulo: string, atributos: Record<string, string>, aoDigitar: (v: string) => void) => {
  const entrada = el('input', { ...atributos, 'aria-label': rotulo });
  entrada.addEventListener('input', () => { parar(); aoDigitar(entrada.value); palco.atualizar(); });
  return entrada;
};
const titulo = campo('Título do gráfico', { type: 'text', maxlength: '34' }, (v) => (dados.titulo = v));
const linhas = dados.nomes.map((_, i) => ({
  nome: campo(`Nome da categoria ${i + 1}`, { type: 'text', maxlength: '11' }, (v) => (dados.nomes[i] = v)),
  valor: campo(`Frequência da categoria ${i + 1}`, { type: 'number', min: '0', max: String(MAXIMO), inputmode: 'numeric' }, (v) => (dados.series[0].valores[i] = inteiro(Number(v)))),
}));
function preencher() {
  if (document.activeElement !== titulo) titulo.value = dados.titulo;
  linhas.forEach((l, i) => {
    if (document.activeElement !== l.nome) l.nome.value = dados.nomes[i];
    if (document.activeElement !== l.valor) l.valor.value = String(dados.series[0].valores[i]);
  });
}
const FORMATOS: Array<[Formato, string]> = [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha']];
const formatos = [
  escolha<Formato>('Tipo de gráfico', 'duas formato', FORMATOS, (f) => { formato = f; crescer(); }),
  escolha<Formato>('Tipo de gráfico', 'duas formato2', FORMATOS.slice(0, 2), (f) => { formato = f; crescer(); }),
];
palco.painel('montar').append(
  formatos[0].grupo,
  el('div', { class: 'dados' },
    el('label', { class: 'campo' }, 'Título', titulo),
    ...linhas.flatMap((l, i) => [el('div', { class: 'linha-dado' }, l.nome, l.valor, botao('+1', () => definirValor(i, dados.series[0].valores[i] + 1), 'opcional'))])),
  botao('Fazer uma votação na turma', votar),
  botao('Zerar para nova coleta', () => { parar(); dados.series[0].valores = [0, 0, 0, 0]; preencher(); palco.atualizar(); }, 'opcional'),
);
palco.painel('comparar').append(formatos[1].grupo, el('p', { class: 'explicacao' }, 'Colunas lisas: 6º A. Colunas listradas: 6º B. Marque a legenda e a tabela para conferir.'));
const ctrlEixo = deslizante('O eixo começa em', { min: 0, max: 40, passo: 5 }, (v) => `${v}%`, (v) => { parar(); eixo = v; palco.atualizar(); });
const abrirEixo = botao('Mostrar o eixo desde o zero', () => mudarEixo(eixo ? 0 : 40));
palco.painel('cuidado').append(ctrlEixo.caixa, abrirEixo);

const marcar = (rotulo: string) => {
  for (const l of document.querySelectorAll('.tela-mostrar label'))
    if (l.textContent === rotulo && !l.querySelector('input')!.checked) l.querySelector('input')!.click();
};
const poe = preverObservarExplicar('Registrar e observar', () => { definirValor(2, 16); marcar('Valores'); });
const poeEixo = preverObservarExplicar('Começar do zero e observar', () => { marcar('Valores'); mudarEixo(0); });
function novas() {
  poe.definir({ pergunta: 'Se 16 estudantes passarem a ir de bicicleta, qual será a coluna mais alta?', opcoes: ['Bicicleta', 'Ônibus', 'A pé'], certa: 0, explicacao: 'A altura da coluna mostra a frequência: 16 é maior que 15 (ônibus) e que 12 (a pé).' });
  poeEixo.definir({ pergunta: 'A coluna da Marca Sol parece o dobro da coluna da Lua. Se o eixo começar em zero, as duas vão ficar…', opcoes: ['quase da mesma altura', 'ainda uma com o dobro da outra', 'com a Lua mais alta'], certa: 0, explicacao: '44% e 42% são muito próximos. Com o eixo começando em 40, só o pedaço acima de 40 aparecia: 4 contra 2.' });
}
palco.rodape('montar').append(secao('Prever e observar', false, poe.caixa), el('p', { class: 'explicacao' }, 'Digite os dados ou arraste as bolinhas amarelas (ou setas).'));
palco.rodape('cuidado').append(secao('Prever e observar', false, poeEixo.caixa));

/* ---------- Desafios ---------- */
const comDados = (preparo: () => void = () => {}) => () => { parar(); dados = inicial(); formato = 'colunas'; preparo(); preencher(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'quantos estudantes responderam à pesquisa?', opcoes: ['15', '38', '40'], certa: 1, explicacao: '12 + 15 + 4 + 7 = 38.', preparar: comDados() },
  { enunciado: 'quantos vão de ônibus a mais que de bicicleta?', opcoes: ['11', '19', '4'], certa: 0, explicacao: '15 − 4 = 11.', preparar: comDados() },
  { enunciado: 'deixe "A pé" com o maior número, sem mudar o total de 38.', conferir: () => total(dados.series[0].valores) === 38 && maiores(dados.series[0].valores).join() === '0', explicacao: 'Para aumentar uma categoria sem mudar o total, é preciso tirar de outra.', preparar: comDados() },
  { enunciado: 'que informação mostra de onde vieram os dados?', opcoes: ['A legenda', 'A fonte', 'O título'], certa: 1, explicacao: 'A fonte diz quem coletou; com a data, ajuda a saber se dá para confiar e se ainda vale.', preparar: comDados() },
  { enunciado: 'para mostrar a temperatura ao longo dos dias da semana, qual gráfico é mais indicado?', opcoes: ['Linha', 'Uma tabela sem gráfico', 'Barras fora de ordem'], certa: 0, explicacao: 'A linha mostra como um valor muda ao longo do tempo.', preparar: comDados() },
]));
const desafioNumeros = linhas.map((_, i) => {
  const d = deslizante(`Categoria ${i + 1}`, { min: 0, max: MAXIMO }, (v) => `${inicial().nomes[i]}: ${v}`, (v) => definirValor(i, v));
  return d;
});
palco.painel('desafio').append(trilha.caixa, ...desafioNumeros.map((d) => d.caixa));

function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const desafio = atual === 'desafio';
  const ver = desafio ? new Set(['titulo', 'eixos', 'valores', 'fonte']) : mostrar;
  visiveis = ver.has('tabela');
  const duplo = atual === 'comparar';
  const f: Formato = duplo && formato === 'linha' ? 'colunas' : formato;
  const q = anima.f * votos.length;
  const n = Math.min(votos.length - 1, Math.floor(q));
  const voto = acao === 'votar' && n >= 0 ? { i: votos[n], f: suave(Math.min(1, (q - n) * 1.25)), n: n + 1, de: votos.length } : undefined;
  if (acao === 'votar') { dados.series[0].valores = apurar(n); preencher(); }
  const inicioDoEixo = acao === 'eixo' ? eixoAntes + (eixo - eixoAntes) * suave(anima.f) : eixo;
  pintar(fundo, atual === 'cuidado' ? cenaEixo(inicioDoEixo, mostrar) : cenaGrafico(duplo ? dupla : dados, f, ver, acao === 'crescer' ? suave(anima.f) : 1, atual === 'montar' ? voto : undefined));
  abrirEixo.textContent = eixo ? 'Mostrar o eixo desde o zero' : 'Cortar o eixo em 40%';
  const onde = pontos(dados, f, visiveis);
  alcas.forEach(({ g, rotular }, i) => {
    g.setAttribute('display', (atual === 'montar' || desafio) && !acao ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${onde[i].x} ${onde[i].y})`);
    rotular(`${dados.nomes[i]}: ${dados.series[0].valores[i]}. Arraste ou use as setas.`);
  });
  formatos.forEach((x) => x.marcar(f));
  ctrlEixo.definir(eixo);
  desafioNumeros.forEach((d, i) => d.definir(dados.series[0].valores[i]));
}

preencher();
novas();
palco.iniciar();
