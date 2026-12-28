/** Saúde sexual (8º ano): métodos contraceptivos, eficácia, ISTs e prevenção. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, escrito, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Quadro } from '../../base/palco/palco';
import { embaralhar } from '../../base/sorteio';
import { misturar } from '../desafios';
import { certas, IDS, ISTS, METODOS, SITUACOES, type IdMetodo, type Ist } from './calculos';
import { cenaGrade, cenaIst, cenaMetodo, cenaSituacoes, xColuna } from './desenho';
import './estilo.css';

type Id = 'metodos' | 'eficacia' | 'ists' | 'transmite' | 'desafio';
const inicial = { metodo: 'nenhum' as IdMetodo, comparado: 'camisinhaExterna' as IdMetodo, perfeito: false, ist: 'hiv' as Ist, tratado: false };
let { metodo, comparado, perfeito, ist, tratado } = inicial;
let abaAtual: Id = 'metodos';
let desafioVista: 'metodos' | 'eficacia' | 'ists' = 'metodos';
let onde: Record<string, boolean | null> = {};
let ordem: string[] = [];
let conferido = false;

const viagem = { duracao: 8, porSegundo: 1.2, passo: 1 };
const ano = { duracao: 12, porSegundo: 1.5, passo: 1 };
const decada = { duracao: 10, porSegundo: 0.8, passo: 0.5 };

const palco = montarPalco<Id>(document.body, {
  pagina: 'saude-sexual.html',
  titulo: 'Saúde sexual',
  descricao: 'Esquemas de como cada método age, grade de eficácia com 100 pessoas, gráfico do HIV e cartões de transmissão',
  roteiro: {
    objetivo: 'Comparar o modo de ação e a eficácia de métodos contraceptivos, reconhecer sintomas, transmissão e tratamento de ISTs, com ênfase no HIV/aids, e discutir a responsabilidade compartilhada na prevenção.',
    perguntas: [
      'Por que o uso típico falha mais que o uso perfeito?',
      'Que método previne ao mesmo tempo gravidez e ISTs? Por que dizemos “dupla proteção”?',
      'De quem é a responsabilidade pela prevenção?',
      'Como o preconceito contra pessoas com HIV atrapalha a prevenção?',
    ],
    atividade: 'Recebam perguntas anônimas numa caixa. Combinem respeito e sigilo: ninguém precisa falar de si. Convidem, se possível, um profissional da Unidade Básica de Saúde. Os números de falha são aproximados (CDC e OMS) e a escolha de um método é individual, com orientação de um profissional de saúde. Adolescentes têm direito a atendimento. Em caso de violência ou situação que cause medo, procurem um adulto de confiança ou o Disque 100.',
  },
  abas: [
    { id: 'metodos', rotulo: 'Métodos', relogio: viagem, mostrar: [['nomes', 'Nomes'], ['protecao', 'Protege de IST?']] },
    { id: 'eficacia', rotulo: 'Eficácia', relogio: ano, mostrar: [['numero', 'Contagem']] },
    { id: 'ists', rotulo: 'ISTs', relogio: decada, mostrar: [['limite', 'Limite da aids'], ['carga', 'Carga viral'], ['cura', 'Tem cura?']] },
    { id: 'transmite', rotulo: 'Mitos' },
    { id: 'desafio', rotulo: 'Desafio' },
  ],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    ({ metodo, comparado, perfeito, ist, tratado } = inicial);
    baguncar();
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
const cartoes = svg('g');
mundo.append(fundo, cartoes);

const assistir = (fim: number) => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(fim);
  else relogio.tocar();
};
const dl = (no: HTMLElement, chave: string, itens: Array<[string, string]>) => {
  if (no.dataset.chave === chave) return;
  no.dataset.chave = chave;
  no.replaceChildren(...itens.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]));
};

/* ---------- Métodos ---------- */
const lista = IDS.map((i): [IdMetodo, string] => [i, METODOS[i].nome]);
const quem = escolha<IdMetodo>('Método', 'metodo', lista, (v) => {
  metodo = v;
  relogio.voltar();
});
const fichaMetodo = el('dl', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('metodos').append(quem.grupo, fichaMetodo,
  el('p', { class: 'explicacao' }, 'Contracepção de emergência (“pílula do dia seguinte”): para depois de uma relação sem proteção ou de falha do método. Deve ser tomada o quanto antes: funciona melhor nas primeiras horas e pode ser usada em até 5 dias. Age principalmente adiando a ovulação, não interrompe gravidez já iniciada, não protege contra ISTs e não é para uso de rotina. Procure uma Unidade de Saúde.'));
const poeMetodo = preverObservarExplicar('▶ Observar a pílula', () => {
  metodo = 'pilula';
  assistir(8);
});
const P_METODO: Pergunta = { pergunta: 'Como a pílula combinada evita a gravidez, principalmente?', opcoes: ['Impede a liberação do óvulo', 'Forma uma barreira de látex', 'Mata os vírus das ISTs'], certa: 0, explicacao: 'Sem ovulação não há óvulo para fecundar. O muco do colo também fica mais espesso. A pílula não protege contra ISTs.' };
palco.rodape('metodos').append(secao('Investigar: prever e observar', false, poeMetodo.caixa));

/* ---------- Eficácia ---------- */
const quemGrade = escolha<IdMetodo>('Método', 'metodo', lista, (v) => {
  comparado = v;
  palco.atualizar();
});
for (const i of quemGrade.grupo.querySelectorAll('input')) i.name = 'metodo-grade';
const uso = escolha<'tipico' | 'perfeito'>('Como se usa', 'uso', [['tipico', 'Uso típico'], ['perfeito', 'Uso perfeito']], (v) => {
  perfeito = v === 'perfeito';
  palco.atualizar();
});
palco.painel('eficacia').append(uso.grupo, quemGrade.grupo,
  el('p', { class: 'explicacao' }, 'Uso típico é o da vida real, com esquecimentos e erros. Uso perfeito é o correto todas as vezes. Toque ▶ para passar um ano.'));
const poeGrade = preverObservarExplicar('▶ Passar um ano', () => {
  comparado = 'camisinhaExterna';
  perfeito = false;
  assistir(12);
});
const P_GRADE: Pergunta = { pergunta: 'Em um ano de uso típico da camisinha externa, quantas de 100 parceiras costumam engravidar, aproximadamente?', opcoes: ['13', 'Nenhuma', '85'], certa: 0, explicacao: 'Cerca de 13 no uso típico e 2 no uso perfeito. Usar certo e sempre faz muita diferença. Sem método algum, seriam cerca de 85.' };
palco.rodape('eficacia').append(secao('Investigar: prever e observar', false, poeGrade.caixa));

/* ---------- ISTs ---------- */
const quemIst = escolha<Ist>('Infecção', 'ist', (Object.keys(ISTS) as Ist[]).map((i) => [i, ISTS[i].nome]), (v) => {
  ist = v;
  relogio.voltar();
});
const caixaTratar = el('input', { type: 'checkbox' });
caixaTratar.addEventListener('change', () => {
  tratado = caixaTratar.checked;
  palco.atualizar();
});
const rotuloTratar = el('label', { class: 'opcao' }, caixaTratar, el('span', {}, 'Com tratamento a partir do 3º ano'));
const fichaIst = el('dl', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('ists').append(quemIst.grupo, rotuloTratar, fichaIst,
  el('p', { class: 'observacao' }, 'Muitas ISTs não dão sinais. Quem teve exposição deve procurar um profissional de saúde para testar e tratar. Sem vergonha: é um cuidado comum.'));
const poeHiv = preverObservarExplicar('▶ Observar com tratamento', () => {
  ist = 'hiv';
  tratado = true;
  assistir(10);
});
const P_HIV: Pergunta = { pergunta: 'Uma pessoa com HIV começa o tratamento e o mantém. O que se espera das defesas dela?', opcoes: ['Se recuperam e ela pode viver muitos anos com saúde', 'Continuam caindo do mesmo jeito', 'O vírus é eliminado e ela fica curada'], certa: 0, explicacao: 'Os antirretrovirais controlam o vírus e as células CD4 se recuperam. Não é cura: o tratamento continua. Com carga indetectável mantida, não há transmissão sexual.' };
palco.rodape('ists').append(secao('Investigar: prever e observar', false, poeHiv.caixa));
function novasPrevisoes() {
  poeMetodo.definir(P_METODO);
  poeGrade.definir(P_GRADE);
  poeHiv.definir(P_HIV);
}

/* ---------- Transmite? ---------- */
const colunaDe = (id: string) => (onde[id] === null ? 0 : onde[id] ? 1 : -1);
function lugar(id: string): [number, number] {
  const c = onde[id];
  if (c !== null) return [xColuna(c), 335 + ordem.filter((o) => onde[o] === c).indexOf(id) * 33];
  const i = ordem.indexOf(id);
  return [315 + (i % 2) * 370, 76 + Math.floor(i / 2) * 46];
}
let arrastando: { id: string; x: number; y: number } | null = null;
const pecas = SITUACOES.map((s) => {
  const g = svg('g', { class: 'cartao' }, svg('rect', { x: -140, y: -15, width: 280, height: 30, rx: 8 }), escrito(s.nome, 0, 7));
  const rotular = arrastavel(cena, g, {
    rotulo: s.nome,
    aoPegar: () => {
      const [x, y] = lugar(s.id);
      arrastando = { id: s.id, x, y };
      conferido = false;
    },
    aoArrastar: (p) => {
      arrastando = { id: s.id, x: p.x, y: p.y };
      palco.atualizar();
    },
    aoMover: (dx, dy) => {
      conferido = false;
      onde[s.id] = dy < 0 ? null : (dx || dy) < 0 ? false : true;
      palco.atualizar();
    },
  });
  const soltar = () => {
    if (!arrastando) return;
    const { x, y } = arrastando;
    arrastando = null;
    onde[s.id] = y > 250 ? x > 500 : null;
    palco.atualizar();
  };
  g.addEventListener('pointerup', soltar);
  g.addEventListener('pointercancel', soltar);
  cartoes.append(g);
  return { s, g, rotular };
});
function baguncar() {
  onde = Object.fromEntries(SITUACOES.map((s) => [s.id, null]));
  ordem = embaralhar(SITUACOES.map((s) => s.id));
  conferido = false;
}
baguncar();
const notas = el('div', { 'aria-live': 'polite' });
const conferir = el('button', { type: 'button' }, '✔ Conferir');
conferir.addEventListener('click', () => {
  conferido = true;
  palco.atualizar();
});
palco.painel('transmite').append(
  el('p', { class: 'observacao' }, 'Arraste os cartões ou use as setas: esquerda (não transmite), direita (pode transmitir), para cima devolve.'),
  conferir, notas,
  el('p', { class: 'explicacao' }, 'Conviver, abraçar e estudar com quem vive com HIV não oferece risco. Discriminar pessoa com HIV ou aids é crime (Lei nº 12.984/2014).'));

/* ---------- Desafios ---------- */
const ver = (v: typeof desafioVista, m: IdMetodo = 'nenhum') => () => {
  desafioVista = v;
  metodo = m;
  comparado = m;
  perfeito = false;
  ist = 'hiv';
  tratado = false;
  palco.atualizar();
};
const escolhaDesafio = escolha<IdMetodo>('Método', 'metodo', lista, (v) => {
  metodo = v;
  palco.atualizar();
});
for (const i of escolhaDesafio.grupo.querySelectorAll('input')) i.name = 'metodo-desafio';
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha um método que evite gravidez e também proteja contra ISTs.', explicacao: 'As camisinhas, externa ou interna, são os únicos que fazem as duas coisas. Usar camisinha junto com outro método é a dupla proteção.', conferir: () => METODOS[metodo].protegeIst, preparar: ver('metodos') },
  { enunciado: 'Escolha um método reversível que falhe menos de 1 vez em 100 no uso típico.', explicacao: 'Implante e DIUs são reversíveis e muito eficazes porque não dependem de lembrar. Não protegem contra ISTs.', conferir: () => METODOS[metodo].falhaTipica < 1 && metodo !== 'laqueadura' && metodo !== 'vasectomia', preparar: ver('metodos') },
  { enunciado: 'Quem deve se preocupar com a prevenção?', opcoes: ['As duas pessoas envolvidas', 'Só quem pode engravidar', 'Só quem usa a camisinha'], certa: 0, explicacao: 'A responsabilidade é compartilhada, e toda relação precisa de consentimento. Adiar a primeira relação também é uma escolha legítima.' },
  { enunciado: 'Qual destas infecções tem vacina oferecida pelo SUS?', opcoes: ['HPV', 'Clamídia', 'Sífilis'], certa: 0, explicacao: 'Há vacinas contra HPV e hepatite B no SUS.', preparar: ver('ists') },
  { enunciado: 'Alguém percebe uma ferida na região genital que sumiu sozinha. O que fazer?', opcoes: ['Procurar um profissional de saúde e fazer o teste', 'Esperar, porque se sumiu passou', 'Tomar um antibiótico que sobrou em casa'], certa: 0, explicacao: 'Na sífilis a ferida some, mas a bactéria continua. Só o teste e o tratamento certo resolvem.', preparar: ver('ists') },
]));
palco.painel('desafio').append(trilha.caixa, escolhaDesafio.grupo);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const vista = aba === 'desafio' ? desafioVista : aba;
  const ligados = aba === 'desafio' ? new Set(['nomes']) : mostrar;
  fundo.innerHTML = vista === 'metodos' ? cenaMetodo(metodo, tempo, ligados)
    : vista === 'eficacia' ? cenaGrade(comparado, perfeito, tempo, ligados)
      : vista === 'ists' ? cenaIst(ist, tempo, tratado, ligados)
        : cenaSituacoes();
  cartoes.setAttribute('display', vista === 'transmite' ? 'inline' : 'none');

  quem.marcar(metodo);
  quemGrade.marcar(comparado);
  escolhaDesafio.marcar(metodo);
  escolhaDesafio.grupo.hidden = desafioVista !== 'metodos';
  uso.marcar(perfeito ? 'perfeito' : 'tipico');
  const m = METODOS[metodo];
  dl(fichaMetodo, metodo, [['Como age', m.como], ['Cuidados', m.cuidado]]);
  quemIst.marcar(ist);
  caixaTratar.checked = tratado;
  rotuloTratar.hidden = ist !== 'hiv';
  const i = ISTS[ist];
  dl(fichaIst, ist, [['Agente', i.agente], ['Transmissão', i.transmissao], ['Sinais', i.sinais], ['Tratamento', i.tratamento], ['Prevenção', i.prevencao]]);

  for (const { s, g, rotular } of pecas) {
    const [x, y] = arrastando?.id === s.id ? [arrastando.x, arrastando.y] : lugar(s.id);
    g.setAttribute('transform', `translate(${x} ${y})`);
    const respondido = onde[s.id] !== null;
    const certo = onde[s.id] === s.transmite;
    g.classList.toggle('certo', conferido && respondido && certo);
    g.classList.toggle('errado', conferido && respondido && !certo);
    g.querySelector('text')!.textContent = (conferido && respondido ? (certo ? '✔ ' : '✘ ') : '') + s.nome;
    rotular(`${s.nome}: ${['não transmite', 'sem resposta', 'pode transmitir'][colunaDe(s.id) + 1]}. Setas movem.`);
  }
  notas.replaceChildren(...(conferido
    ? [el('p', { class: 'medida' }, `${certas(onde)} de ${SITUACOES.length} certas.`), ...SITUACOES.filter((s) => onde[s.id] === s.transmite).map((s) => el('p', { class: 'observacao' }, `${s.nome}: ${s.porque}`))]
    : []));
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
