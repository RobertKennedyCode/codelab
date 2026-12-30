/** Seleção natural (9º ano): uma população ao longo das gerações; Lamarck e Darwin. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { ambienteEm, contar, GERACOES, inicial, media, N, reproduzir, simular, SOBREVIVEM, type Ambiente, type Historia, type Tom } from './calculos';
import { ave, besouro, chao, geracao, girafas, historico, lugar, TEXTOS, txt } from './desenho';
import './estilo.css';

type Tela = 'selecao' | 'cacar' | 'ideias' | 'desafio';
const NINHO = { x: 190, y: 540 };

let aba: Tela = 'selecao';
let historia: Historia = [[0, 'claro']];
let mutacao = true;
let semente = 1;
let lista = simular(historia, mutacao, semente);
let autor: 'lamarck' | 'darwin' = 'lamarck';
/* Caçada feita pela turma. */
let fundoCaca: Ambiente = 'escuro';
let pop: Tom[] = inicial();
let comidos = new Set<number>();
let geracaoCaca = 0;
let passaro = { ...NINHO };

const tempoSelecao = { duracao: GERACOES, porSegundo: 0.5, passo: 1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'evolucao.html',
  titulo: 'Seleção natural',
  descricao: 'Besouros de vários tons sobre o solo, caçados por uma ave',
  roteiro: {
    objetivo: 'Explicar, pela seleção natural sobre variações que já existem, como uma população muda, e comparar as ideias de Lamarck e Darwin.',
    perguntas: [
      'Algum besouro mudou de cor durante a vida? Então como a população escureceu?',
      'O que acontece se não houver variação nenhuma entre os besouros?',
      'O tom que era vantajoso continua vantajoso quando o ambiente muda?',
      'Em que Lamarck e Darwin concordavam e em que discordavam?',
    ],
    atividade: 'Em grupos, espalhem fichas de papel de duas cores sobre um tecido estampado. Cada estudante “caça” por dez segundos, as sobreviventes se duplicam, e repete-se por três rodadas com um gráfico. Comparem com a simulação. O modelo tem poucos indivíduos, um único caráter e mutações mais frequentes do que na natureza; o resultado varia a cada sorteio. Ambos, Lamarck e Darwin, defendiam que as espécies mudam; Darwin não conhecia os genes.',
  },
  abas: [
    { id: 'selecao', rotulo: 'Gerações', relogio: tempoSelecao, mostrar: [['grafico', 'Gráfico'], ['contagem', 'Contagem']] },
    { id: 'cacar', rotulo: 'Caçar', mostrar: [['contagem', 'Contagem']] },
    { id: 'ideias', rotulo: 'Ideias', relogio: { duracao: 3.99, porSegundo: 0.35, passo: 1 } },
    { id: 'desafio', rotulo: 'Desafio', relogio: tempoSelecao, mostrar: [['grafico', 'Gráfico'], ['contagem', 'Contagem']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    historia = [[0, 'claro']];
    mutacao = true;
    semente = 1;
    autor = 'lamarck';
    refazer();
    novaCaca('escuro');
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

function refazer() {
  lista = simular(historia, mutacao, semente);
  palco.atualizar();
}
/** Troca o ambiente a partir da geração atual, sem reescrever o passado. */
function mudarAmbiente(a: Ambiente) {
  const g = Math.floor(r.tempo);
  historia = [...historia.filter(([desde]) => desde < g), [g, a]];
  refazer();
}
function comecarDe(a: Ambiente) {
  historia = [[0, a]];
  r.voltar();
  refazer();
}

/* ---------- Ave arrastável ---------- */
const fundo = svg('g');
const predador = svg('g');
const figuraAve = svg('g');
predador.append(figuraAve, svg('circle', { class: 'pega', r: 45 }));
mundo.append(fundo, predador);
function voar(x: number, y: number) {
  passaro = { x: Math.min(840, Math.max(170, x)), y: Math.min(570, Math.max(40, y)) };
  // Come quem estiver sob o bico, até restarem os sobreviventes.
  if (comidos.size < N - SOBREVIVEM)
    for (let i = 0; i < N; i++) {
      const p = lugar(i, geracaoCaca, 92);
      if (!comidos.has(i) && Math.hypot(p.x - passaro.x, p.y - (passaro.y - 25)) < 26) {
        comidos.add(i);
        break;
      }
    }
  palco.atualizar();
}
arrastavel(palco.cena, predador, {
  rotulo: 'Ave predadora. Arraste sobre os besouros ou use as setas.',
  aoArrastar: (p) => voar(p.x, p.y),
  aoMover: (dx, dy) => voar(passaro.x + dx * 20, passaro.y + dy * 20),
});
function novaCaca(a: Ambiente) {
  fundoCaca = a;
  pop = inicial();
  comidos = new Set();
  geracaoCaca = 0;
  passaro = { ...NINHO };
  palco.atualizar();
}

/* ---------- Painéis ---------- */
const AMBIENTES: Array<[Ambiente, string]> = [['claro', 'Solo claro'], ['escuro', 'Solo escuro'], ['sem', 'Sem ave']];
function controles(tela: string) {
  const menu = escolha<Ambiente>('Ambiente', `ambiente-${tela}`, AMBIENTES, mudarAmbiente);
  const caixa = el('input', { type: 'checkbox' });
  caixa.addEventListener('change', () => { mutacao = caixa.checked; refazer(); });
  const nota = el('p', { class: 'medida', 'aria-live': 'polite' });
  const outro = botao('Novo sorteio', () => { semente += 1; r.voltar(); refazer(); });
  return {
    nos: [menu.grupo, el('label', { class: 'opcao' }, caixa, el('span', {}, 'Com mutações')), outro, nota],
    atualizar(a: Ambiente, t: string) {
      menu.marcar(a);
      caixa.checked = mutacao;
      if (nota.textContent !== t) nota.textContent = t;
    },
  };
}
const cSel = controles('selecao');
const cDes = controles('desafio');
palco.painel('selecao').append(...cSel.nos);

const menuCaca = escolha<Ambiente>('Ambiente', 'ambiente-caca', AMBIENTES.slice(0, 2), novaCaca);
const notaCaca = el('p', { class: 'medida', 'aria-live': 'polite' });
const botaoFilhotes = botao('Reproduzir sobreviventes', () => {
  pop = reproduzir(pop.filter((_, i) => !comidos.has(i)), true, Math.random);
  comidos = new Set();
  geracaoCaca += 1;
  passaro = { ...NINHO };
  palco.atualizar();
});
palco.painel('cacar').append(menuCaca.grupo, notaCaca, botaoFilhotes, botao('Recomeçar a caçada', () => novaCaca(fundoCaca)));

const menuAutor = escolha<'lamarck' | 'darwin'>('Autor', 'autor', [['lamarck', 'Lamarck (1809)'], ['darwin', 'Darwin (1859)']], (a) => { autor = a; r.voltar(); });
const textoIdeia = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('ideias').append(menuAutor.grupo, textoIdeia);

const poe = preverObservarExplicar('Observar 20 gerações', () => {
  comecarDe('escuro');
  if (semMovimento()) r.irPara(20);
  else {
    r.definirVelocidade('rapida');
    r.tocar();
  }
});
function previsao() {
  poe.definir({
    pergunta: 'Besouros de vários tons vão viver sobre um solo escuro, com uma ave. O que se espera depois de muitas gerações?',
    opcoes: ['Cada besouro escurece para se esconder', 'Os escuros sobrevivem mais e ficam mais comuns entre os descendentes', 'A ave passa a comer todos por igual'],
    certa: 1,
    explicacao: 'Nenhum besouro muda de tom por necessidade. Os que já eram escuros são menos vistos, sobrevivem, se reproduzem e passam o tom aos filhotes.',
  });
}
palco.rodape('selecao').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const preparar = (a: Ambiente) => () => { mutacao = true; comecarDe(a); };
const atual = () => lista[Math.floor(r.tempo)];
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça a população ficar, em média, escura. Ajuste o ambiente, deixe as gerações passarem e confira.', explicacao: 'No solo escuro, os tons escuros são menos vistos pela ave.', conferir: () => r.tempo >= 3 && media(atual().pop) >= 2.8, preparar: preparar('claro') },
  { enunciado: 'Agora deixe a população, em média, clara.', explicacao: 'Mudou o ambiente, mudou o que é vantajoso.', conferir: () => r.tempo >= 3 && media(atual().pop) <= 1.2, preparar: preparar('escuro') },
  { enunciado: 'Um besouro claro, em solo escuro, pode escurecer porque precisa?', opcoes: ['Sim, se viver bastante', 'Não: a necessidade não cria a característica', 'Sim, e os filhotes herdam'], certa: 1, explicacao: 'A seleção age sobre variações que já existem.', preparar: preparar('escuro') },
  { enunciado: 'Qual ideia é de Lamarck?', opcoes: ['O uso desenvolve o órgão e isso é herdado', 'Há variação e o ambiente seleciona', 'As espécies não mudam'], certa: 0, explicacao: 'É a lei do uso e desuso com herança dos caracteres adquiridos.', preparar: preparar('claro') },
  { enunciado: 'De onde vêm tons novos na população?', opcoes: ['Da vontade dos besouros', 'Da ave', 'De mutações e da mistura de características na reprodução'], certa: 2, explicacao: 'Mutações ao acaso e a reprodução sexuada geram variação. A seleção não cria; ela filtra.', preparar: preparar('claro') },
]));
palco.painel('desafio').append(trilha.caixa, ...cDes.nos);

/* ---------- Desenho ---------- */
const resumo = (p: Tom[]) => contar(p).map((n, i) => txt(`${n}`, 208 + i * 104, 48) + besouro(i, 170 + i * 104, 44, 0, 0)).join('');
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  predador.setAttribute('display', tela === 'cacar' ? 'inline' : 'none');
  let g = '';
  if (tela === 'selecao' || tela === 'desafio') {
    const n = Math.floor(tempo);
    const atualG = lista[n];
    const alto = mostrar.has('grafico') ? 58 : 92;
    g = chao(atualG.ambiente) + geracao(atualG, n, tempo - n, tempo * 2, alto)
      + txt(`geração ${n}`, mostrar.has('contagem') ? 770 : 500, 50, 'style="font-size:26px"')
      + (mostrar.has('contagem') ? resumo(atualG.pop) : '') + (mostrar.has('grafico') ? historico(lista, n) : '');
    const t = atualG.ambiente === 'sem' ? 'Sem ave: a sobrevivência é ao acaso.' : `Solo ${atualG.ambiente}.`;
    cSel.atualizar(ambienteEm(historia, n), t);
    cDes.atualizar(ambienteEm(historia, n), t);
  } else if (tela === 'cacar') {
    g = chao(fundoCaca) + pop.map((tom, i) => {
      if (comidos.has(i)) return '';
      const p = lugar(i, geracaoCaca, 92);
      return besouro(tom, p.x, p.y, (i % 7) * 25 - 70, 0);
    }).join('') + (mostrar.has('contagem') ? resumo(pop.filter((_, i) => !comidos.has(i))) : '');
    figuraAve.innerHTML = ave(0, 0, comidos.size);
    predador.setAttribute('transform', `translate(${passaro.x} ${passaro.y})`);
    menuCaca.marcar(fundoCaca);
    const falta = N - SOBREVIVEM - comidos.size;
    const t = falta ? `Geração ${geracaoCaca}: coma mais ${falta}.` : `Sobraram ${SOBREVIVEM}. Reproduza-os.`;
    if (notaCaca.textContent !== t) notaCaca.textContent = t;
    botaoFilhotes.disabled = falta > 0;
  } else {
    const etapa = Math.floor(tempo);
    g = girafas(autor, etapa, tempo * 4);
    menuAutor.marcar(autor);
    if (textoIdeia.textContent !== TEXTOS[autor][etapa]) textoIdeia.textContent = TEXTOS[autor][etapa];
  }
  fundo.innerHTML = g;
}

previsao();
palco.iniciar();
r.pausar();
