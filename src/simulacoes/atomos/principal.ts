/** Átomos e moléculas (9º ano): montar átomos, comparar modelos e juntar moléculas. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { contar, descrever, MAX, MOLECULAS, reconhecer, sinal, substanciaSimples, VAZIA, type Atomo, type Composicao, type Particula, type Simbolo } from './calculos';
import { atomo, atomoSolto, CENTRO, COR_ATOMO, ligada, modelo, particula, txt, type Modelo } from './desenho';
import './estilo.css';

type Tela = 'atomo' | 'modelos' | 'moleculas' | 'desafio';
const NOMES: Record<Particula, string> = { p: 'próton', n: 'nêutron', e: 'elétron' };
const SIMBOLOS: Simbolo[] = ['H', 'C', 'N', 'O'];
const NOME_ATOMO = { H: 'hidrogênio', C: 'carbono', N: 'nitrogênio', O: 'oxigênio' };

let aba: Tela = 'atomo';
let a: Atomo = { p: 1, n: 0, e: 1 };
let qualModelo: Modelo = 'dalton';
let comp: Composicao = { ...VAZIA };
/** No desafio, a cena mostra o átomo ou a bancada de moléculas. */
let bancada: 'atomo' | 'moleculas' = 'atomo';

const relogio = { duracao: 1e7, porSegundo: 1, passo: 0.5 };
const mostrarAtomo: Array<[string, string]> = [['nome', 'Elemento'], ['numeros', 'Z e massa'], ['carga', 'Carga'], ['estavel', 'Estabilidade']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'atomos.html',
  titulo: 'Átomos e moléculas',
  descricao: 'Área para montar átomos e moléculas e ver modelos atômicos',
  roteiro: {
    objetivo: 'Identificar os modelos que descrevem o átomo e a composição de moléculas simples, reconhecendo que os modelos mudaram com novas evidências.',
    perguntas: [
      'Qual partícula decide que elemento é o átomo?',
      'O que muda em um átomo quando ele ganha ou perde elétrons?',
      'Que evidência fez o modelo de Thomson ser abandonado?',
      'Um modelo antigo estava “errado” ou explicava parte das observações?',
    ],
    atividade: 'Cada grupo monta três átomos (um neutro, um íon e um isótopo), registra Z, massa e carga, e depois apresenta um modelo atômico dizendo o que ele explica e o que não explica. Desenhos fora de escala: se o núcleo tivesse o tamanho de uma bolinha de gude, o átomo teria o tamanho de um estádio. Elétrons não giram como planetas: as órbitas são um modelo simplificado. Cores de átomos são convenção. Nas moléculas, as ligações do ozônio são na verdade iguais entre si.',
  },
  abas: [
    { id: 'atomo', rotulo: 'Átomo', relogio, mostrar: mostrarAtomo },
    { id: 'modelos', rotulo: 'Modelos', relogio },
    { id: 'moleculas', rotulo: 'Moléculas', relogio, mostrar: [['formula', 'Fórmula e nome']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [...mostrarAtomo, ['formula', 'Fórmula e nome']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    a = { p: 1, n: 0, e: 1 };
    comp = { ...VAZIA };
    qualModelo = 'dalton';
    bancada = 'atomo';
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

function mudar(tipo: Particula, d: number) {
  a[tipo] = Math.min(MAX[tipo], Math.max(0, a[tipo] + d));
  palco.atualizar();
}
function juntarAtomo(s: Simbolo, d: number) {
  const total = SIMBOLOS.reduce((t, k) => t + comp[k], 0);
  if (d > 0 && total >= 6) return;
  comp = { ...comp, [s]: Math.max(0, comp[s] + d) };
  palco.atualizar();
}

/* ---------- Fontes arrastáveis (partículas e átomos) ---------- */
const fundo = svg('g');
mundo.append(fundo);
function fonte(x: number, y: number, figura: string, rotulo: string, somar: (d: number) => void) {
  const g = svg('g');
  const movel = svg('g');
  movel.innerHTML = figura;
  const pega = svg('circle', { class: 'pega', r: 46 });
  g.append(movel, pega);
  g.setAttribute('transform', `translate(${x} ${y})`);
  mundo.append(g);
  let onde: { x: number; y: number } | null = null;
  const volta = () => {
    onde = null;
    movel.removeAttribute('transform');
  };
  arrastavel(palco.cena, g, {
    rotulo: `${rotulo}. Arraste até o centro; pelas setas, cima ou direita coloca, baixo ou esquerda retira.`,
    aoArrastar: (p) => {
      onde = p;
      movel.setAttribute('transform', `translate(${p.x - x} ${p.y - y})`);
    },
    aoMover: (dx, dy) => somar(dx > 0 || dy < 0 ? 1 : -1),
  });
  g.addEventListener('pointerup', () => {
    // Soltar longe da fonte coloca; um toque na fonte também.
    if (!onde || Math.abs(onde.x - x) < 46 || onde.x > x + 80) somar(1);
    volta();
  });
  g.addEventListener('pointercancel', volta);
  return g;
}
const fontesAtomo = (['p', 'n', 'e'] as const).map((k, i) => fonte(200, 180 + i * 130, particula(k, 0, 0, 28), NOMES[k], (d) => mudar(k, d)));
const fontesMolecula = SIMBOLOS.map((s, i) => fonte(200, 120 + i * 115, atomoSolto(s, 0, 0), NOME_ATOMO[s], (d) => juntarAtomo(s, d)));

/* ---------- Painéis ---------- */
function contadores() {
  const linhas = (['p', 'n', 'e'] as const).map((k) => {
    const valor = el('output', {});
    const menos = botao('−', () => mudar(k, -1));
    const mais = botao('+', () => mudar(k, 1));
    menos.setAttribute('aria-label', `Retirar ${NOMES[k]}`);
    mais.setAttribute('aria-label', `Colocar ${NOMES[k]}`);
    return { k, valor, no: el('div', { class: 'contador' }, el('span', {}, `${NOMES[k]}s`), menos, valor, mais) };
  });
  const caixa = el('div', { class: 'contadores' }, ...linhas.map((l) => l.no));
  return { caixa, atualizar: () => linhas.forEach((l) => (l.valor.textContent = String(a[l.k]))) };
}
function atomosSoltos() {
  const linhas = SIMBOLOS.map((s) => {
    const valor = el('output', {});
    const menos = botao('−', () => juntarAtomo(s, -1));
    const mais = botao('+', () => juntarAtomo(s, 1));
    menos.setAttribute('aria-label', `Retirar ${NOME_ATOMO[s]}`);
    mais.setAttribute('aria-label', `Colocar ${NOME_ATOMO[s]}`);
    return { s, valor, no: el('div', { class: 'contador' }, el('span', {}, NOME_ATOMO[s]), menos, valor, mais) };
  });
  const nota = el('p', { class: 'medida', 'aria-live': 'polite' });
  const caixa = el('div', { class: 'contadores' }, ...linhas.map((l) => l.no), botao('Desmontar', () => { comp = { ...VAZIA }; palco.atualizar(); }), nota);
  return {
    caixa,
    atualizar(t: string) {
      linhas.forEach((l) => (l.valor.textContent = String(comp[l.s])));
      if (nota.textContent !== t) nota.textContent = t;
    },
  };
}
const cont = contadores();
const contDes = contadores();
const soltos = atomosSoltos();
const soltosDes = atomosSoltos();
palco.painel('atomo').append(cont.caixa);
palco.painel('moleculas').append(soltos.caixa);

const MODELOS: Array<[Modelo, string, string]> = [
  ['dalton', 'Dalton (1808)', 'Explica que as massas se combinam em proporções fixas. Não explica a eletricidade: para ele o átomo não tinha partes.'],
  ['thomson', 'Thomson (1904)', 'Inclui o elétron, descoberto em 1897. Não explica por que algumas partículas alfa voltam ao atingir uma lâmina de ouro.'],
  ['rutherford', 'Rutherford (1911)', 'Explica os desvios das partículas alfa com um núcleo. Não explica por que os elétrons não caem nele.'],
  ['bohr', 'Bohr (1913)', 'Elétrons em níveis de energia; ao descer de nível, emitem luz de cor definida. Funciona bem só para o hidrogênio.'],
  ['quantico', 'Quântico (1926 em diante)', 'Não há trajetória: calcula-se a probabilidade de achar o elétron. É o modelo usado hoje; o nêutron entrou em 1932.'],
];
const menuModelo = escolha<Modelo>('Modelo', 'modelo', MODELOS.map(([id, nome]) => [id, nome]), (id) => {
  qualModelo = id;
  r.voltar();
});
const explica = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('modelos').append(menuModelo.grupo, explica);
const poe = preverObservarExplicar('Disparar e observar', () => {
  qualModelo = 'rutherford';
  r.voltar();
  // Quem pede menos movimento vê um instante parado, com os desvios já visíveis.
  if (semMovimento()) r.irPara(3);
  else r.tocar();
});
function previsao() {
  poe.definir({
    pergunta: 'Partículas positivas são disparadas contra uma lâmina de ouro muito fina. O que acontece com a maioria?',
    opcoes: ['Volta para trás', 'Atravessa quase sem desviar', 'Fica presa na lâmina'],
    certa: 1,
    explicacao: 'A maioria atravessa, pois o átomo é quase todo espaço vazio. Poucas desviam muito ou voltam: passaram perto de um núcleo pequeno, pesado e positivo. No desenho, os desvios são bem mais frequentes do que no experimento real.',
  });
}
palco.rodape('modelos').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const prepararAtomo = (ini: Atomo) => () => { bancada = 'atomo'; a = { ...ini }; palco.atualizar(); };
const prepararMol = () => { bancada = 'moleculas'; comp = { ...VAZIA }; palco.atualizar(); };
const igual = (p: number, n: number, e: number) => a.p === p && a.n === n && a.e === e;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte um átomo neutro de carbono com massa 12.', explicacao: '6 prótons, 6 nêutrons e 6 elétrons.', conferir: () => igual(6, 6, 6), preparar: prepararAtomo({ p: 1, n: 0, e: 1 }) },
  { enunciado: 'Transforme este átomo de sódio em um íon com carga +1.', explicacao: 'Perdeu 1 elétron: 11 prótons e 10 elétrons.', conferir: () => igual(11, 12, 10), preparar: prepararAtomo({ p: 11, n: 12, e: 11 }) },
  { enunciado: 'Monte uma molécula de água.', explicacao: 'Dois átomos de hidrogênio ligados a um de oxigênio.', conferir: () => reconhecer(comp)?.formula === 'H₂O', preparar: prepararMol },
  { enunciado: 'Monte uma substância composta que tenha carbono e oxigênio em proporção 1 : 2.', explicacao: 'O gás carbônico, CO₂.', conferir: () => reconhecer(comp)?.formula === 'CO₂', preparar: prepararMol },
  { enunciado: 'Qual modelo apresentou o núcleo atômico?', opcoes: ['Dalton', 'Thomson', 'Rutherford'], certa: 2, explicacao: 'O espalhamento de partículas alfa levou à ideia de núcleo.', preparar: prepararAtomo({ p: 2, n: 2, e: 2 }) },
  { enunciado: 'Dois átomos com 6 prótons, um com 6 e outro com 8 nêutrons, são…', opcoes: ['elementos diferentes', 'isótopos do carbono', 'íons'], certa: 1, explicacao: 'Mesmo número atômico e massas diferentes: isótopos.', preparar: prepararAtomo({ p: 6, n: 8, e: 6 }) },
]));
palco.painel('desafio').append(trilha.caixa, contDes.caixa, soltosDes.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const vista = tela === 'desafio' ? bancada : tela;
  for (const f of fontesAtomo) f.setAttribute('display', vista === 'atomo' ? 'inline' : 'none');
  for (const f of fontesMolecula) f.setAttribute('display', vista === 'moleculas' ? 'inline' : 'none');
  let g = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#eef2ff"/>';
  const d = descrever(a);
  if (vista === 'atomo') {
    g += atomo(a, tempo) + ['prótons', 'nêutrons', 'elétrons'].map((n, i) => txt(n, 200, 232 + i * 130)).join('')
      + (mostrar.has('nome') ? txt(`${d.simbolo} · ${d.nome}`, 535, 40, 'style="font-size:30px"') : '')
      + (mostrar.has('numeros') ? txt(`Z = ${d.z}`, 790, 100) + txt(`massa A = ${d.a}`, 790, 135) : '')
      + (mostrar.has('carga') ? txt(`carga ${sinal(d.carga)}`, 790, 480) + txt(d.especie.split(' (')[0], 790, 515) : '')
      + (mostrar.has('estavel') && d.z ? txt(d.estavel ? 'núcleo estável' : 'núcleo instável', 535, 580) : '');
  } else if (vista === 'modelos') {
    g += modelo(qualModelo, tempo);
  } else {
    const m = reconhecer(comp);
    const soltosNaCena = SIMBOLOS.flatMap((s) => Array.from({ length: comp[s] }, () => s));
    g += `<circle cx="${CENTRO.x - 35}" cy="280" r="215" fill="#fff" stroke="#748ffc" stroke-width="3" stroke-dasharray="10 8"/>`
      + (m ? ligada(m, tempo) : soltosNaCena.map((s, i) => atomoSolto(s, 500 + 110 * Math.cos(i * 2.2) + Math.sin(tempo + i) * 25, 280 + 110 * Math.sin(i * 2.2) + Math.cos(tempo * 1.2 + i) * 25)).join(''))
      + SIMBOLOS.map((s, i) => txt(NOME_ATOMO[s], 200, 122 + i * 115 + COR_ATOMO[s][1] + 20)).join('')
      + (mostrar.has('formula') && m ? txt(`${m.formula}: ${m.nome}`, 500, 540, 'style="font-size:28px"') + txt(substanciaSimples(m) ? 'substância simples' : 'substância composta', 500, 575) : '');
  }
  fundo.innerHTML = g;
  cont.atualizar();
  contDes.atualizar();
  contDes.caixa.hidden = bancada !== 'atomo';
  soltosDes.caixa.hidden = bancada !== 'moleculas';
  const m = reconhecer(comp);
  const nAtomos = SIMBOLOS.reduce((t, s) => t + comp[s], 0);
  const nota = m ? `Você montou uma molécula com ${Object.values(contar(m)).reduce((x, y) => x + y, 0)} átomos.` : nAtomos ? 'Essa combinação ainda não forma uma das moléculas do catálogo.' : `Há ${MOLECULAS.length} moléculas para descobrir.`;
  soltos.atualizar(nota);
  soltosDes.atualizar(nota);
  menuModelo.marcar(qualModelo);
  const texto = MODELOS.find((x) => x[0] === qualModelo)![2];
  if (explica.textContent !== texto) explica.textContent = texto;
}

previsao();
palco.iniciar();
r.pausar();
