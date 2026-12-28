/** Átomos e moléculas (9º ano): montar átomos, ler a tabela periódica, comparar modelos e juntar moléculas. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra } from '../laboratorio';
import { alcancaveis, descrever, MAX, MOLECULAS, reconhecer, substanciaSimples, VAZIA, type Atomo, type Composicao, type Particula, type Simbolo } from './calculos';
import { album, atomo, atomoSolto, celula, cenario, detalhe, ficha, galeria, ligada, modelo, particula, PLACA, posicaoDaCasa, soltosNaLente, type Modelo } from './desenho';
import { casa, lugar, MONTAVEIS, NEUTRONS_COMUNS, TABELA, TOTAL } from './elementos';
import './estilo.css';

type Vista = 'atomo' | 'tabela' | 'modelos' | 'moleculas';
type Tela = Vista | 'desafio';
const NOMES: Record<Particula, string> = { p: 'próton', n: 'nêutron', e: 'elétron' };
const SIMBOLOS: Simbolo[] = ['H', 'C', 'N', 'O'];
const NOME_ATOMO = { H: 'hidrogênio', C: 'carbono', N: 'nitrogênio', O: 'oxigênio' };

let aba: Tela = 'atomo';
let a: Atomo = { p: 1, n: 0, e: 1 };
let qualModelo: Modelo = 'dalton';
let comp: Composicao = { ...VAZIA };
/** Cena usada no desafio atual. */
let bancada: 'atomo' | 'tabela' | 'moleculas' = 'atomo';
/** Elemento escolhido na tabela. */
let z = 1;
let completa = false;
/** Fórmulas que a turma já montou. */
let achadas = new Set<string>();
const FORMULAS = MOLECULAS.map((m) => m.formula);

const relogio = { duracao: 1e7, porSegundo: 1, passo: 0.5 };
const mostrarAtomo: Array<[string, string]> = [['nome', 'Elemento'], ['numeros', 'Z e massa'], ['carga', 'Carga'], ['estavel', 'Estabilidade'], ['camadas', 'Camadas'], ['lugar', 'Lugar na tabela']];
const mostrarMolecula: Array<[string, string]> = [['formula', 'Fórmula e nome'], ['bracos', 'Ligações possíveis']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'atomos.html',
  titulo: 'Átomos e moléculas',
  descricao: 'Laboratório para montar átomos e moléculas, com tabela periódica e galeria de modelos atômicos',
  roteiro: {
    objetivo: 'Identificar os modelos que descrevem o átomo e a composição de moléculas simples, reconhecendo que os modelos mudaram com novas evidências.',
    perguntas: [
      'Qual partícula decide que elemento é o átomo?',
      'O que muda em um átomo quando ele ganha ou perde elétrons?',
      'O que os elementos de uma mesma coluna da tabela têm em comum?',
      'Que evidência fez o modelo de Thomson ser abandonado?',
      'Um modelo antigo estava “errado” ou explicava parte das observações?',
    ],
    atividade: 'Cada grupo monta três átomos (um neutro, um íon e um isótopo), registra Z, massa e carga e localiza cada um na tabela periódica. Depois apresenta um modelo atômico dizendo o que ele explica e o que não explica. Desenhos fora de escala: se o núcleo tivesse o tamanho de uma bolinha de gude, o átomo teria o tamanho de um estádio. Elétrons não giram como planetas: as órbitas são um modelo simplificado. Na tabela há duas exceções para comentar: o hidrogênio fica na coluna 1, mas não é metal, e o hélio fica com os gases nobres mesmo tendo só 2 elétrons. Cores de átomos são convenção. A separação entre metais e não metais segue a mais usada nos livros brasileiros; alguns ainda separam os semimetais. Nas moléculas, as ligações do ozônio são na verdade iguais entre si.',
  },
  abas: [
    { id: 'atomo', rotulo: 'Átomo', relogio, mostrar: mostrarAtomo },
    { id: 'tabela', rotulo: 'Tabela', mostrar: [['camadas', 'Camadas'], ['familia', 'Mesma coluna'], ['classes', 'Metais e não metais']] },
    { id: 'modelos', rotulo: 'Modelos', relogio },
    { id: 'moleculas', rotulo: 'Moléculas', relogio, mostrar: mostrarMolecula },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [...mostrarAtomo, ...mostrarMolecula] },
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
    z = 1;
    completa = false;
    achadas = new Set();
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
const parado = svg('g');
const fundo = svg('g');
/** Placas da galeria: camada própria, refeita só quando o modelo muda, para o toque não se perder. */
const placas = svg('g');
const celulas = svg('g', { role: 'group', 'aria-label': 'Tabela periódica' });
mundo.append(parado, fundo, placas, celulas);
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
const fontesAtomo = (['p', 'n', 'e'] as const).map((k, i) => fonte(200, 98 + i * 158, particula(k, 0, 0, 24), NOMES[k], (d) => mudar(k, d)));
const fontesMolecula = SIMBOLOS.map((s, i) => fonte(200, 86 + i * 122, atomoSolto(s, 0, 0), NOME_ATOMO[s], (d) => juntarAtomo(s, d)));

/* ---------- Casas da tabela ---------- */
function escolher(novo: number, focar = false) {
  z = novo;
  if (z > MONTAVEIS) completa = true;
  palco.atualizar();
  if (focar) casas[z - 1].focus();
}
/** Casa mais próxima na direção da seta. */
function aoLado(dx: number, dy: number) {
  const aqui = casa(z, completa);
  const candidatas = TABELA.slice(0, completa ? TOTAL : MONTAVEIS).map((e) => ({ z: e.z, ...casa(e.z, completa) }))
    .filter((c) => (dx ? c.linha === aqui.linha && (c.coluna - aqui.coluna) * dx > 0 : c.coluna === aqui.coluna && (c.linha - aqui.linha) * dy > 0))
    .sort((a, b) => Math.abs(a.linha - aqui.linha) + Math.abs(a.coluna - aqui.coluna) - Math.abs(b.linha - aqui.linha) - Math.abs(b.coluna - aqui.coluna));
  return candidatas[0]?.z ?? z;
}
const casas = TABELA.map((e) => {
  const g = svg('g', { class: 'casa', role: 'button', 'aria-label': `${e.z} ${e.simbolo}, ${e.nome}` });
  g.addEventListener('click', () => escolher(e.z));
  g.addEventListener('keydown', (ev) => {
    const { key } = ev as KeyboardEvent;
    const seta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
    if (seta) escolher(aoLado(seta[0], seta[1]), true);
    else if (key !== 'Enter' && key !== ' ') return;
    ev.preventDefault();
  });
  celulas.append(g);
  return g;
});
mundo.append(...fontesAtomo, ...fontesMolecula);
let tabelaPronta = '';
function desenharTabela(mostrar: ReadonlySet<string>) {
  const assinatura = [z, completa, ...['camadas', 'familia', 'classes'].map((k) => mostrar.has(k))].join();
  if (assinatura === tabelaPronta) return;
  tabelaPronta = assinatura;
  const meu = lugar(z);
  casas.forEach((g, i) => {
    const n = i + 1;
    const some = !completa && n > MONTAVEIS;
    g.setAttribute('display', some ? 'none' : 'inline');
    if (some) {
      // Escondida: nada nela pode continuar marcado ou receber foco.
      g.replaceChildren();
      g.setAttribute('tabindex', '-1');
      g.setAttribute('aria-pressed', 'false');
      return;
    }
    const { x, y } = posicaoDaCasa(n, completa);
    const familia = mostrar.has('familia') && (meu.grupo ? lugar(n).grupo === meu.grupo : lugar(n).serie === meu.serie);
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.setAttribute('tabindex', n === z ? '0' : '-1');
    g.setAttribute('aria-pressed', String(n === z));
    g.innerHTML = celula(n, completa, { escolhida: n === z, familia, classes: mostrar.has('classes'), camadas: mostrar.has('camadas') });
  });
}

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
const verNaTabela = botao('Ver na tabela periódica', () => { completa = false; z = Math.max(1, a.p); palco.irPara('tabela'); }, 'opcional');
palco.painel('atomo').append(cont.caixa, verNaTabela);

const menuTabela = escolha<'vinte' | 'todos'>('Tabela', 'duas tabela', [['vinte', '20 primeiros'], ['todos', 'Completa: 118']], (v) => {
  completa = v === 'todos';
  if (!completa) z = Math.min(z, MONTAVEIS);
  palco.atualizar();
});
const ctrlZ = deslizante('Número atômico', { min: 1, max: TOTAL }, String, (v) => escolher(v));
const montarEste = botao('Montar este átomo', () => {
  a = { p: z, n: NEUTRONS_COMUNS[z - 1], e: z };
  palco.irPara('atomo');
});
palco.painel('tabela').append(menuTabela.grupo, ctrlZ.caixa, montarEste);
const poeTabela = preverObservarExplicar('Observar na tabela', () => {
  completa = false;
  z = 11;
  palco.marcar('camadas');
  palco.marcar('familia');
});
const previsaoTabela = () => poeTabela.definir({
  pergunta: 'Lítio, sódio e potássio reagem com a água de modo parecido e ficam na mesma coluna. O que os átomos deles têm em comum?',
  opcoes: ['O número de camadas', 'O número de elétrons na última camada', 'O número de prótons'],
  certa: 1,
  explicacao: 'Todos têm 1 elétron na última camada, e é ela que participa das ligações. Já a linha (período) indica quantas camadas o átomo tem.',
});
palco.rodape('tabela').append(secao('Investigar: prever e observar', false, poeTabela.caixa));
palco.painel('moleculas').append(soltos.caixa);

const MODELOS: Array<[Modelo, string, string]> = [
  ['dalton', 'Dalton (1808)', 'Explica que as massas se combinam em proporções fixas. Não explica a eletricidade: para ele o átomo não tinha partes.'],
  ['thomson', 'Thomson (1904)', 'Inclui o elétron, descoberto em 1897. Não explica por que algumas partículas alfa voltam ao atingir uma lâmina de ouro.'],
  ['rutherford', 'Rutherford (1911)', 'Explica os desvios das partículas alfa com um núcleo. Não explica por que os elétrons não caem nele.'],
  ['bohr', 'Bohr (1913)', 'Elétrons em níveis de energia; ao descer de nível, emitem luz de cor definida. Funciona bem só para o hidrogênio.'],
  ['quantico', 'Quântico (1926 em diante)', 'Não há trajetória: calcula-se a probabilidade de achar o elétron. É o modelo usado hoje; o nêutron entrou em 1932.'],
];
function trocarModelo(novo: Modelo) {
  qualModelo = novo;
  r.voltar();
  if (!semMovimento()) r.tocar();
}
const menuModelo = escolha<Modelo>('Modelo', 'modelo', MODELOS.map(([id, nome]) => [id, nome]), (id) => trocarModelo(id));
const explica = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('modelos').append(menuModelo.grupo, explica);
// As placas da galeria repetem o menu ao lado, para tocar direto na cena.
placas.addEventListener('click', (e) => {
  const id = (e.target as Element).closest('[data-modelo]')?.getAttribute('data-modelo');
  if (id) trocarModelo(id as Modelo);
});
const poe = preverObservarExplicar('Disparar e observar', () => {
  qualModelo = 'rutherford';
  r.voltar();
  // Quem pede menos movimento vê um instante parado, com os desvios já visíveis.
  if (semMovimento()) r.irPara(3);
  else r.tocar();
});
function previsao() {
  previsaoTabela();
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
const prepararTabela = () => { bancada = 'tabela'; completa = false; z = 1; palco.atualizar(); };
const igual = (p: number, n: number, e: number) => a.p === p && a.n === n && a.e === e;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte um átomo neutro de carbono com massa 12.', explicacao: '6 prótons, 6 nêutrons e 6 elétrons.', conferir: () => igual(6, 6, 6), preparar: prepararAtomo({ p: 1, n: 0, e: 1 }) },
  { enunciado: 'Transforme este átomo de sódio em um íon com carga +1.', explicacao: 'Perdeu 1 elétron: 11 prótons e 10 elétrons.', conferir: () => igual(11, 12, 10), preparar: prepararAtomo({ p: 11, n: 12, e: 11 }) },
  { enunciado: 'Na tabela, escolha o elemento do período 3 e grupo 17.', explicacao: 'É o cloro: 3 camadas e 7 elétrons na última.', conferir: () => z === 17, preparar: prepararTabela },
  { enunciado: 'Monte uma molécula de água.', explicacao: 'Dois átomos de hidrogênio ligados a um de oxigênio.', conferir: () => reconhecer(comp)?.formula === 'H₂O', preparar: prepararMol },
  { enunciado: 'Monte uma substância composta que tenha carbono e oxigênio em proporção 1 : 2.', explicacao: 'O gás carbônico, CO₂.', conferir: () => reconhecer(comp)?.formula === 'CO₂', preparar: prepararMol },
  { enunciado: 'Um átomo neutro tem 2 camadas e 4 elétrons na última. Qual é o elemento?', opcoes: ['Berílio', 'Carbono', 'Silício'], certa: 1, explicacao: 'Com 2 na primeira camada e 4 na segunda, são 6 elétrons e 6 prótons: carbono.', preparar: prepararTabela },
  { enunciado: 'Qual modelo apresentou o núcleo atômico?', opcoes: ['Dalton', 'Thomson', 'Rutherford'], certa: 2, explicacao: 'O espalhamento de partículas alfa levou à ideia de núcleo.', preparar: prepararAtomo({ p: 2, n: 2, e: 2 }) },
  { enunciado: 'Dois átomos com 6 prótons, um com 6 e outro com 8 nêutrons, são…', opcoes: ['elementos diferentes', 'isótopos do carbono', 'íons'], certa: 1, explicacao: 'Mesmo número atômico e massas diferentes: isótopos.', preparar: prepararAtomo({ p: 6, n: 8, e: 6 }) },
]));
palco.painel('desafio').append(trilha.caixa, contDes.caixa, soltosDes.caixa);

/* ---------- Desenho ---------- */
let cenaPronta = '';
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const vista: Vista = tela === 'desafio' ? bancada : tela;
  if (vista !== cenaPronta) {
    cenaPronta = vista;
    parado.innerHTML = cenario(vista);
  }
  for (const f of fontesAtomo) f.setAttribute('display', vista === 'atomo' ? 'inline' : 'none');
  for (const f of fontesMolecula) f.setAttribute('display', vista === 'moleculas' ? 'inline' : 'none');
  celulas.setAttribute('display', vista === 'tabela' ? 'inline' : 'none');
  placas.setAttribute('display', vista === 'modelos' ? 'inline' : 'none');

  const m = reconhecer(comp);
  if (m) achadas.add(m.formula);
  const placa = (alto: string, baixo: string) => letra(alto, PLACA.x + PLACA.l / 2, 562, 25) + letra(baixo, PLACA.x + PLACA.l / 2, 585, 19, '#495057');
  if (vista === 'atomo') {
    const d = descrever(a);
    const instavel = mostrar.has('estavel') && d.z > 0 && !d.estavel;
    fundo.innerHTML = atomo(a, tempo, { camadas: mostrar.has('camadas'), instavel })
      + ficha(a, d, { nome: mostrar.has('nome'), numeros: mostrar.has('numeros'), carga: mostrar.has('carga'), lugar: mostrar.has('lugar') })
      + placa(mostrar.has('nome') ? (d.z ? d.nome : 'Sem prótons') : 'Que elemento é este?', mostrar.has('estavel') && d.z ? (d.estavel ? 'núcleo estável' : 'núcleo instável') : 'modelo fora de escala');
  } else if (vista === 'tabela') {
    // No desafio só valem as opções que aparecem no painel dele.
    if (tela === 'desafio') mostrar = new Set([...mostrar].filter((k) => k === 'camadas'));
    desenharTabela(mostrar);
    fundo.innerHTML = detalhe(z, completa, { classes: mostrar.has('classes'), camadas: mostrar.has('camadas') });
  } else if (vista === 'modelos') {
    fundo.innerHTML = modelo(qualModelo, tempo);
    if (placas.dataset.atual !== qualModelo) {
      placas.dataset.atual = qualModelo;
      placas.innerHTML = galeria(MODELOS.map(([id, nome]) => [id, nome.split(' (')[0], nome.match(/\d{4}/)![0]]), qualModelo);
    }
  } else {
    const soltosNaCena = SIMBOLOS.flatMap((s) => Array.from({ length: comp[s] }, () => s));
    fundo.innerHTML = (m ? ligada(m, tempo) : soltosNaLente(soltosNaCena, tempo, mostrar.has('bracos')))
      + album(achadas, FORMULAS, m?.formula)
      + (m && mostrar.has('formula') ? placa(`${m.formula} · ${m.nome}`, `${substanciaSimples(m) ? 'substância simples' : 'substância composta'}`) : placa(m ? 'Molécula formada!' : 'Junte átomos na lente', 'modelo fora de escala'));
  }

  cont.atualizar();
  contDes.atualizar();
  contDes.caixa.hidden = bancada !== 'atomo';
  soltosDes.caixa.hidden = bancada !== 'moleculas';
  verNaTabela.disabled = a.p === 0;
  menuTabela.marcar(completa ? 'todos' : 'vinte');
  ctrlZ.definir(z);
  montarEste.disabled = z > MONTAVEIS;
  montarEste.textContent = z > MONTAVEIS ? 'Montagem: só até o cálcio' : 'Montar este átomo';
  const nAtomos = SIMBOLOS.reduce((t, s) => t + comp[s], 0);
  const faltam = alcancaveis(comp).length;
  const nota = m ? `${mostrar.has('formula') ? `${m.formula}: ${m.onde}.` : 'Você montou uma molécula!'} Álbum: ${achadas.size} de ${MOLECULAS.length}.`
    : !nAtomos ? `Há ${MOLECULAS.length} moléculas para descobrir.`
      : faltam ? `Continue: com mais átomos, dá para formar ${faltam} ${faltam > 1 ? 'moléculas' : 'molécula'} do álbum.` : 'Com estes átomos não há molécula no álbum. Retire algum.';
  soltos.atualizar(nota);
  soltosDes.atualizar(nota);
  menuModelo.marcar(qualModelo);
  const texto = MODELOS.find((x) => x[0] === qualModelo)![2];
  if (explica.textContent !== texto) explica.textContent = texto;
}

previsao();
palco.iniciar();
