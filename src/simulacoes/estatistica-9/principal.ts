/** Gráficos e probabilidade (9º ano): gráficos enganosos, eventos dependentes e pesquisa amostral. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar, previsao } from '../mat9/comum';
import { amostra, sortearPar, type Cor, type Urna } from './calculos';
import { cenaEnganoso, cenaSono, cenaTransporte, cenaUrna, type Grafico, type Registro, type Truque } from './desenho';

type Id = 'graficos' | 'eventos' | 'pesquisa' | 'desafio';
type Cena = 'graficos' | 'eventos' | 'sono' | 'transporte';
const vazio = (): Registro => ({ vezes: 0, contagem: {} });
const inicio = () => ({ truque: 'eixo' as Truque, inicio: 46, urna: { vermelhas: 3, azuis: 2 } as Urna, repor: false, ultimo: null as [Cor, Cor] | null, registro: vazio(), assunto: 'sono' as 'sono' | 'transporte', tamanho: 20, dados: [] as number[], grafico: 'linha' as Grafico });
let s = inicio();
let aba: Id = 'graficos';
let cenaDesafio: Cena = 'graficos';

const abas: Aba<Id>[] = [
  { id: 'graficos', rotulo: 'Gráficos', mostrar: [['valores', 'Valores'], ['corrigido', 'Gráfico corrigido']] },
  { id: 'eventos', rotulo: 'Sorteios', mostrar: [['arvore', 'Chances nos ramos'], ['chance', 'Chance de cada par']] },
  { id: 'pesquisa', rotulo: 'Pesquisa', mostrar: [['media', 'Média'], ['mediana', 'Mediana'], ['moda', 'Moda'], ['amplitude', 'Amplitude'], ['populacao', 'Escola inteira'], ['valores', 'Valores'], ['percentual', 'Em %']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'estatistica-9.html',
  titulo: 'Gráficos e probabilidade',
  descricao: 'Gráficos de jornal, urna com árvore de possibilidades e pesquisa na escola',
  roteiro: {
    objetivo: 'Identificar recursos que induzem a erro em gráficos, calcular probabilidades de eventos dependentes e independentes e conduzir uma pesquisa amostral, escolhendo o gráfico e as medidas adequadas.',
    perguntas: [
      'O que o leitor entende ao olhar o gráfico antes de ler os números? Isso confere com os dados?',
      'Sem devolver a primeira bola, a chance do segundo sorteio muda? Por quê?',
      'Duas amostras da mesma escola dão a mesma média? O que acontece quando a amostra cresce?',
      'Que gráfico mostra melhor as partes de um todo? E uma evolução no tempo?',
    ],
    atividade: 'Os grupos escolhem um tema do cotidiano, planejam quem entrevistar e como sortear a amostra, coletam os dados, calculam média, mediana, moda e amplitude, fazem o gráfico e apresentam um relatório curto, apontando os limites da pesquisa.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const cenaG = svg('g');
mundo.append(cenaG);
const ligar = (...ids: string[]) => {
  const rotulos = abas.find((a) => a.id === aba)!.mostrar!;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c, i) => ids.includes(rotulos[i]?.[0]) && !c.checked && c.click());
};

/* ---------- Gráficos ---------- */
const truques = escolha<Truque>('Notícia', 'grade truques', [['eixo', 'Preferência'], ['figura', 'Maçãs'], ['tempo', 'Matrículas']], (v) => { s.truque = v; palco.atualizar(); });
const ctrlInicio = deslizante('O eixo começa em', { min: 0, max: 46, passo: 2 }, (v) => `${v}%`, (v) => { s.inicio = v; palco.atualizar(); });
const p1 = previsao({
  pergunta: 'No gráfico, a coluna da marca A parece ter o triplo da altura da B. Quanto a mais A tem de verdade, em relação a B?',
  opcoes: ['200% a mais', 'Cerca de 8% a mais', '40% a mais'],
  certa: 1,
  explicacao: 'São 52% contra 48%: 4 ÷ 48 ≈ 8%. O eixo começando em 46% mostra só o topo das colunas e multiplica a diferença.',
}, () => { s.truque = 'eixo'; s.inicio = 46; ligar('valores', 'corrigido'); palco.atualizar(); });
palco.painel('graficos').append(truques.grupo, ctrlInicio.caixa);
palco.rodape('graficos').append(p1.secao);

/* ---------- Sorteios ---------- */
const mudarUrna = () => { s.ultimo = null; s.registro = vazio(); palco.atualizar(); };
const ctrlV = deslizante('Bolas vermelhas', { min: 1, max: 6 }, String, (v) => { s.urna = { ...s.urna, vermelhas: v }; mudarUrna(); });
const ctrlA = deslizante('Bolas azuis', { min: 1, max: 6 }, String, (v) => { s.urna = { ...s.urna, azuis: v }; mudarUrna(); });
const reposicao = escolha<'nao' | 'sim'>('A primeira bola volta?', 'grade repor', [['nao', 'Não volta'], ['sim', 'Volta']], (v) => { s.repor = v === 'sim'; mudarUrna(); });
function sortear(vezes: number) {
  const contagem = { ...s.registro.contagem };
  for (let i = 0; i < vezes; i++) {
    s.ultimo = sortearPar(s.urna, s.repor);
    const k = s.ultimo.join('');
    contagem[k] = (contagem[k] ?? 0) + 1;
  }
  s.registro = { vezes: s.registro.vezes + vezes, contagem };
  palco.atualizar();
}
const p2 = previsao({
  pergunta: 'Há 3 bolas vermelhas e 2 azuis. Tirando duas sem devolver, qual é a chance de as duas serem vermelhas?',
  opcoes: ['9/25', '3/10', '3/5'],
  certa: 1,
  explicacao: 'Na primeira, 3/5. Saindo vermelha, restam 2 vermelhas em 4 bolas: 2/4. Então 3/5 × 2/4 = 3/10. Com reposição seria 3/5 × 3/5 = 9/25.',
}, () => { s.urna = { vermelhas: 3, azuis: 2 }; s.repor = false; s.registro = vazio(); ligar('arvore', 'chance'); sortear(1000); }, 'Sortear 1000 vezes');
palco.painel('eventos').append(ctrlV.caixa, ctrlA.caixa, reposicao.grupo, el('div', { class: 'numeros' }, botao('Sortear 2 bolas', () => sortear(1), 'observar'), botao('+100 pares', () => sortear(100), 'opcional')));
palco.rodape('eventos').append(p2.secao);

/* ---------- Pesquisa ---------- */
const assuntos = escolha<'sono' | 'transporte'>('Pergunta da pesquisa', 'grade assunto', [['sono', 'Horas de sono'], ['transporte', 'Transporte']], (v) => { s.assunto = v; palco.atualizar(); });
const ctrlN = deslizante('Tamanho da amostra', { min: 5, max: 100, passo: 5 }, (v) => `${v} estudantes`, (v) => { s.tamanho = v; s.dados = []; palco.atualizar(); });
const botaoAmostra = botao('Sortear amostra', () => { s.dados = amostra(s.tamanho); palco.atualizar(); }, 'observar');
const graficos = escolha<Grafico>('Tipo de gráfico', 'grade graficos-tipo', [['colunas', 'Colunas'], ['setores', 'Setores'], ['linha', 'Linha']], (v) => { s.grafico = v; palco.atualizar(); });
const conselho = el('p', { class: 'explicacao', role: 'status' });
const CONSELHOS: Record<Grafico, string> = {
  colunas: 'Colunas comparam bem quantidades de categorias separadas.',
  setores: 'Setores mostram a parte de cada categoria no total de 100%.',
  linha: 'Atenção: a linha sugere uma passagem contínua entre categorias que não têm ordem. Use linha para mudanças no tempo.',
};
const p3 = previsao({
  pergunta: 'Para saber quanto os estudantes da escola dormem, qual amostra é mais confiável?',
  opcoes: ['Os 30 primeiros a chegar de manhã', '30 estudantes sorteados na lista da escola', 'Os 30 colegas de quem faz a pesquisa'],
  certa: 1,
  explicacao: 'O sorteio dá a todos a mesma chance de participar. Quem chega cedo ou é do mesmo grupo de amigos pode ter hábitos de sono parecidos, o que distorce o resultado.',
}, () => { s.assunto = 'sono'; s.tamanho = 30; s.dados = amostra(30); ligar('media', 'populacao'); palco.atualizar(); }, 'Sortear e observar');
palco.painel('pesquisa').append(assuntos.grupo, ctrlN.caixa, botaoAmostra, graficos.grupo, conselho);
palco.rodape('pesquisa').append(p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; preparar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'deixe o gráfico de preferência honesto.', explicacao: 'Em gráfico de colunas, o eixo precisa começar em zero, pois a altura representa a quantidade.', conferir: () => s.truque === 'eixo' && s.inicio === 0, preparar: em('graficos', () => { s.truque = 'eixo'; s.inicio = 40; }) },
  { enunciado: 'monte a urna e a regra para a chance de duas vermelhas ser 1/4.', explicacao: 'Com reposição e metade vermelhas: 1/2 × 1/2 = 1/4.', conferir: () => { const { vermelhas: v, azuis: a } = s.urna; const n = v + a; return s.repor ? v === a : 4 * v * (v - 1) === n * (n - 1); }, preparar: em('eventos', () => { s.urna = { vermelhas: 2, azuis: 4 }; s.repor = false; s.ultimo = null; s.registro = vazio(); }) },
  { enunciado: 'escolha o gráfico que melhor mostra a parte de cada transporte no total.', explicacao: 'O gráfico de setores divide o círculo, que representa os 200 estudantes.', conferir: () => s.grafico === 'setores', preparar: em('transporte', () => { s.grafico = 'linha'; }) },
  { enunciado: 'lançar um dado e depois uma moeda são eventos…', opcoes: ['dependentes', 'independentes'], certa: 1, explicacao: 'O resultado do dado não muda as chances da moeda.', preparar: em('eventos', () => {}) },
  { enunciado: 'as idades de um grupo são 13, 14, 14, 15 e 24 anos. Que medida representa melhor o grupo?', opcoes: ['A média', 'A mediana', 'A amplitude'], certa: 1, explicacao: 'A média (16) é puxada pelo 24; a mediana (14) fica no meio do grupo.', preparar: em('sono', () => {}) },
  { enunciado: 'lançando uma moeda duas vezes, qual é a chance de sair cara nas duas?', opcoes: ['1/2', '1/4', '1/3'], certa: 1, explicacao: 'São eventos independentes: 1/2 × 1/2 = 1/4.', preparar: em('eventos', () => {}) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const CONTROLES: Record<Cena, HTMLElement[]> = { graficos: [ctrlInicio.caixa], eventos: [ctrlV.caixa, ctrlA.caixa, reposicao.grupo], transporte: [graficos.grupo], sono: [] };
const casas = new Map(Object.values(CONTROLES).flat().map((c) => [c, { pai: c.parentNode!, antes: c.nextSibling }]));
function posicionar() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casas].reverse()) if (!querem.includes(c) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const q: Cena = atual === 'desafio' ? cenaDesafio : atual === 'pesquisa' ? s.assunto : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  pintar(cenaG, q === 'graficos' ? cenaEnganoso(s.truque, s.inicio, atual === 'desafio' ? new Set(['valores']) : ver)
    : q === 'eventos' ? cenaUrna(s.urna, s.repor, s.ultimo, s.registro, ver)
    : q === 'sono' ? cenaSono(s.dados, ver)
    : cenaTransporte(s.grafico, ver));
  posicionar();
  truques.marcar(s.truque);
  ctrlInicio.definir(s.inicio);
  ctrlInicio.caixa.hidden = s.truque !== 'eixo';
  ctrlV.definir(s.urna.vermelhas);
  ctrlA.definir(s.urna.azuis);
  reposicao.marcar(s.repor ? 'sim' : 'nao');
  assuntos.marcar(s.assunto);
  ctrlN.definir(s.tamanho);
  graficos.marcar(s.grafico);
  const sono = s.assunto === 'sono';
  ctrlN.caixa.hidden = !sono;
  botaoAmostra.hidden = !sono;
  graficos.grupo.hidden = sono && atual === 'pesquisa';
  conselho.hidden = sono;
  if (conselho.textContent !== CONSELHOS[s.grafico]) conselho.textContent = CONSELHOS[s.grafico];
  // Cada assunto usa só as opções de "Mostrar" que fazem sentido para ele.
  if (atual === 'pesquisa')
    document.querySelectorAll<HTMLElement>('.tela-mostrar label').forEach((l, i) => (l.hidden = sono ? i > 4 : i <= 4));
}

palco.iniciar();
