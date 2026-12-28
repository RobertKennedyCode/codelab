/** Ecossistemas brasileiros (7º ano). */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { ANOS, BIOMAS, IMPACTOS, INICIO_IMPACTO, simular, situacao, type Bioma, type Impacto, type Populacao } from './calculos';
import { cenaBioma, grafico } from './desenho';
import './estilo.css';

type Id = 'biomas' | 'impactos' | 'desafio';
const inicial = () => ({ bioma: 'amazonia' as Bioma, impacto: 'nenhum' as Impacto, recuperar: false });
let s = inicial();
let abaAtual: Id = 'biomas';

const anos = { duracao: ANOS, porSegundo: 3, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'biomas', rotulo: 'Conhecer', relogio: { duracao: 3600, porSegundo: 1, passo: 0.5 }, mostrar: [['nomes', 'Nome do bioma'], ['cadeia', 'Cadeia alimentar']] },
  { id: 'impactos', rotulo: 'Impactos', relogio: anos, mostrar: [['grafico', 'Gráfico'], ['cadeia', 'Cadeia alimentar'], ['situacao', 'Situação']] },
  { id: 'desafio', rotulo: 'Desafios', relogio: anos, mostrar: [['grafico', 'Gráfico'], ['cadeia', 'Cadeia alimentar'], ['situacao', 'Situação']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'ecossistemas.html',
  titulo: 'Ecossistemas brasileiros',
  descricao: 'Paisagem de um bioma brasileiro com plantas e animais',
  roteiro: {
    objetivo: 'Caracterizar os principais ecossistemas brasileiros e avaliar como mudanças no ambiente afetam suas populações.',
    perguntas: [
      'Que adaptações das plantas da Caatinga e do Cerrado ajudam a enfrentar a seca?',
      'Por que a falta de um predador pode prejudicar a vegetação?',
      'Depois de qual impacto o ambiente se recupera sozinho? Em qual não se recupera?',
      'Que impactos existem perto da nossa cidade e quem pode agir sobre eles?',
    ],
    atividade: 'Cada grupo estuda um bioma, monta uma ficha (água, solo, luz, temperatura, flora e fauna) e testa dois impactos, registrando o gráfico. A turma compara e propõe medidas de proteção. O Brasil também tem ambientes costeiros, como o manguezal, que podem entrar na pesquisa. Atenção: o modelo de populações é simplificado (três grupos, índice 100 no equilíbrio), serve para ver tendências e não prevê números reais.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicial();
    for (const p of previsoes) p();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const desenhoMundo = svg('g');
mundo.append(desenhoMundo);

const mudar = () => palco.relogio.voltar();
const itensBioma = Object.entries(BIOMAS).map(([id, b]) => [id as Bioma, b.nome] as [Bioma, string]);
const escolhaBioma = (nome: string) => escolha<Bioma>('Bioma', nome, itensBioma, (v) => {
  s.bioma = v;
  mudar();
});
const escolhaImpacto = (nome: string) => escolha<Impacto>('Impacto a partir do ano 5', nome, Object.entries(IMPACTOS).map(([id, i]) => [id as Impacto, i.nome]), (v) => {
  s.impacto = v;
  mudar();
});
function restaurar() {
  const c = el('input', { type: 'checkbox' });
  c.addEventListener('change', () => {
    s.recuperar = c.checked;
    mudar();
  });
  return { rotulo: el('label', { class: 'opcao' }, c, el('span', {}, 'No ano 15, parar o impacto e restaurar')), marcar: () => (c.checked = s.recuperar) };
}

/* ---------- Conhecer ---------- */
const biomaConhecer = escolhaBioma('bioma');
const ficha = el('dl', { class: 'ficha-bioma' });
palco.painel('biomas').append(biomaConhecer.grupo);
palco.rodape('biomas').append(secao('Ficha do bioma', true, ficha));
let fichaDe: Bioma | null = null;

/* ---------- Impactos ---------- */
const biomaImpacto = escolhaBioma('bioma-impacto');
const impacto = escolhaImpacto('impacto');
const volta = restaurar();
const leitura = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('impactos').append(biomaImpacto.grupo, impacto.grupo, volta.rotulo, leitura);

/* ---------- Prever, observar, explicar ---------- */
function previsao(rotulo: string, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    mudar();
    for (const c of document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')) if (!c.checked) c.click();
    // Quem pede menos movimento vê o fim direto; nas cenas sem fim, a cena fica parada.
    if (!semMovimento()) palco.relogio.tocar();
    else if (palco.relogio.duracao < 3600) palco.relogio.irPara(palco.relogio.duracao);
  });
  poe.definir(pergunta);
  palco.rodape('impactos').append(secao(rotulo, false, poe.caixa));
  return () => poe.definir(pergunta);
}
const previsoes = [
  previsao('Investigar: e sem predadores?', { pergunta: 'Se os predadores forem caçados, o que acontece com as plantas?', opcoes: ['Diminuem', 'Aumentam', 'Nada muda'], certa: 0, explicacao: 'Sem predadores, os herbívoros aumentam e comem mais plantas. Um impacto em um grupo se espalha pela cadeia.' },
    () => Object.assign(s, { impacto: 'caca', recuperar: false })),
  previsao('Investigar: depois do fogo', { pergunta: 'Depois de uma grande queimada, que não se repete, a vegetação deste modelo…', opcoes: ['se recupera aos poucos', 'desaparece para sempre', 'volta no mesmo ano'], certa: 0, explicacao: 'Se houver sementes, raízes e tempo, a vegetação rebrota. Queimadas repetidas impedem a recuperação, e florestas úmidas, como a Amazônia, resistem muito menos ao fogo que o Cerrado.' },
    () => Object.assign(s, { impacto: 'queimada', recuperar: false })),
];

/* ---------- Desafios ---------- */
const montar = (extra: Partial<ReturnType<typeof inicial>>) => () => {
  s = { ...inicial(), ...extra };
  mudar();
};
const biomaDesafio = escolhaBioma('bioma-desafio');
const impactoDesafio = escolhaImpacto('impacto-desafio');
const voltaDesafio = restaurar();
const fim = (): Populacao => simular(s.impacto, s.recuperar)[ANOS];
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Encontre um impacto que faça os herbívoros terminarem acima do começo, mas com as plantas em queda.', explicacao: 'A caça dos predadores solta o freio dos herbívoros, que passam a consumir mais vegetação.', preparar: montar({ bioma: 'pampa' }), conferir: () => fim().herbivoros > 110 && fim().plantas < 90 },
  { enunciado: 'A mata foi derrubada. Faça os predadores terminarem os 40 anos acima de 50.', explicacao: 'Parar o desmatamento e restaurar dá às populações a chance de voltar, mas leva anos.', preparar: montar({ bioma: 'mata', impacto: 'desmatamento' }), conferir: () => s.impacto === 'desmatamento' && s.recuperar && fim().carnivoros > 50 },
  { enunciado: 'Qual bioma tem plantas que perdem as folhas na seca e muitos cactos?', opcoes: ['Caatinga', 'Pampa', 'Amazônia'], certa: 0, explicacao: 'Perder folhas e guardar água são formas de economizar água.', preparar: montar({ bioma: 'caatinga' }) },
  { enunciado: 'Onde a alternância entre cheia e seca organiza a vida?', opcoes: ['Pantanal', 'Cerrado', 'Mata Atlântica'], certa: 0, explicacao: 'Na cheia os peixes se espalham e se reproduzem; na seca, muitas aves se alimentam nas lagoas que sobram.', preparar: montar({ bioma: 'pantanal' }) },
  { enunciado: 'Uma espécie não encontra mais alimento nem abrigo em lugar nenhum. O que pode ocorrer?', opcoes: ['Extinção', 'Equilíbrio imediato', 'Aumento da população'], certa: 0, explicacao: 'Antes disso, as populações podem migrar ou mudar de hábitos; se não der, desaparecem.', preparar: montar({ bioma: 'cerrado' }) },
]));
palco.painel('desafio').append(trilha.caixa, biomaDesafio.grupo, impactoDesafio.grupo, voltaDesafio.rotulo);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const conhecer = aba === 'biomas';
  const tipo = conhecer ? 'nenhum' : s.impacto;
  const serie = simular(tipo, !conhecer && s.recuperar);
  const ano = conhecer ? 0 : Math.floor(tempo);
  const ativo = !conhecer && ano >= INICIO_IMPACTO && !(s.recuperar && ano >= 15);
  const p = serie[ano];
  desenhoMundo.innerHTML = cenaBioma({ bioma: s.bioma, tempo: conhecer ? tempo : tempo / 3, populacao: p, impacto: tipo, ativo, mostrar: conhecer ? mostrar : new Set(mostrar.has('cadeia') && !mostrar.has('grafico') ? ['cadeia'] : []) })
    + (!conhecer && mostrar.has('grafico') ? grafico(serie, tempo) : '');

  for (const e of [biomaConhecer, biomaImpacto, biomaDesafio]) e.marcar(s.bioma);
  impacto.marcar(s.impacto);
  impactoDesafio.marcar(s.impacto);
  volta.marcar();
  voltaDesafio.marcar();
  if (fichaDe !== s.bioma) {
    fichaDe = s.bioma;
    const b = BIOMAS[s.bioma];
    ficha.replaceChildren(...([['Paisagem', b.paisagem], ['Água (chuva)', b.chuva], ['Temperatura', b.temperatura], ['Solo', b.solo], ['Luz', b.luz], ['Flora', b.flora], ['Fauna', b.fauna]] as const).flatMap(([t, v]) => [el('dt', {}, t), el('dd', {}, v)]));
  }
  let frase = `Ano ${ano}. ${ano < INICIO_IMPACTO ? 'Toque ▶ para os anos passarem.' : s.recuperar && ano >= 15 && s.impacto !== 'nenhum' ? 'Área em restauração.' : IMPACTOS[s.impacto].texto}`;
  if (mostrar.has('situacao')) frase += ` Plantas ${p.plantas} (${situacao(p.plantas)}), herbívoros ${p.herbivoros} (${situacao(p.herbivoros)}), carnívoros ${p.carnivoros} (${situacao(p.carnivoros)}).`;
  if (leitura.textContent !== frase) leitura.textContent = frase;
}

palco.iniciar();
palco.relogio.pausar();
