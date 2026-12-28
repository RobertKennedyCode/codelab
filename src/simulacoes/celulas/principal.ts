/** Célula e níveis de organização (6º ano): zoom, dentro da célula e montagem dos níveis. */
import { animador, suave } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete, semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { embaralhar } from '../../base/sorteio';
import { misturar } from '../desafios';
import { CAMINHOS, limitar, nivelEm, ORDEM, ordemCerta, PARTES, TEM, type Parte, type Vida } from './calculos';
import { cenaDentro, cenaMontar, cenaZoom, ESCALA, PARADAS } from './desenho';
import './estilo.css';

type Id = 'zoom' | 'dentro' | 'montar' | 'desafio';
const LUPA = { x: 180, y: 400 };
let vida: Vida = 'pessoa';
let zoom = 0;
/** `true` enquanto o relógio conduz o zoom. */
let viajando = false;
let lupa = { ...LUPA };
let parte: Parte | null = null;
let pilha: string[] = [];
let abaAtual: Id = 'zoom';
let desafioVista: 'zoom' | 'dentro' = 'zoom';

const relogio3 = { duracao: 8, porSegundo: 1, passo: 2 };
const nomes: Array<[string, string]> = [['nomes', 'Nomes']];
const palco = montarPalco<Id>(document.body, {
  pagina: 'celulas.html',
  titulo: 'Célula e níveis de organização',
  descricao: 'Modelo de ser vivo, órgãos, tecidos e células, com zoom',
  roteiro: {
    objetivo: 'Explicar a célula como unidade dos seres vivos e reconhecer os níveis de organização: célula, tecido, órgão, sistema e organismo.',
    perguntas: [
      'Por que dizemos que a célula é a unidade da vida?',
      'O que a célula vegetal tem que a célula animal não tem?',
      'Uma bactéria tem órgãos? Como ela faz tudo o que precisa?',
      'Escolha outro órgão do corpo. De que sistema ele faz parte?',
    ],
    atividade: 'Os grupos montam um modelo de célula com massinha ou gelatina, identificando cada parte, e depois explicam qual parte é animal, vegetal ou das duas. O desenho não está em escala (os tamanhos reais mostrados são aproximados), as cores são inventadas e foram mostradas só algumas estruturas: células reais são tridimensionais e muito variadas (a maioria só é vista ao microscópio).',
  },
  abas: [
    { id: 'zoom', rotulo: 'Zoom', relogio: relogio3, mostrar: [...nomes, ['tamanho', 'Tamanho real']] },
    { id: 'dentro', rotulo: 'Na célula', relogio: { ...relogio3, duracao: 3600 }, mostrar: [...nomes, ['vivo', 'Em funcionamento']] },
    { id: 'montar', rotulo: 'Montar níveis' },
    { id: 'desafio', rotulo: 'Desafio', relogio: relogio3, mostrar: nomes },
  ] satisfies Aba<Id>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    viajando = false;
    parte = null;
    lupa = { ...LUPA };
    if (aba === 'desafio') trilha.abrir();
    animarCelula();
  },
  aoReiniciar: () => {
    anima.parar();
    vida = 'pessoa';
    zoom = 0;
    viajando = false;
    lupa = { ...LUPA };
    parte = null;
    pilha = [];
    baguncar();
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
/** Passeio da lupa (Na célula) ou queda do cartão (Montar níveis). */
const anima = animador(() => palco.atualizar());

/* ---------- Lupa arrastável ---------- */
const desenhoMundo = svg('g') as SVGGElement;
const alvo = svg('g');
alvo.innerHTML = '<circle class="pega" r="56"/><path d="M28 28l34 34" stroke="#14182b" stroke-width="16" stroke-linecap="round"/><circle r="40" fill="#fff" fill-opacity=".12" stroke="#14182b" stroke-width="9"/><circle r="4" fill="#14182b"/>';
mundo.append(desenhoMundo, alvo);
const moverLupa = (x: number, y: number) => {
  anima.parar();
  lupa = { x: Math.min(840, Math.max(160, x)), y: Math.min(550, Math.max(50, y)) };
  procurar();
  palco.atualizar();
};
/** Qual estrutura está sob o centro da lupa. */
function procurar() {
  let achada: Parte | null = null;
  for (const g of [...desenhoMundo.querySelectorAll<SVGGElement>('[data-parte]')]) {
    const formas = [...g.querySelectorAll<SVGGeometryElement>('rect,ellipse,circle,path')];
    const ctm = desenhoMundo.getScreenCTM();
    if (!ctm) return;
    const naTela = new DOMPoint(lupa.x, lupa.y).matrixTransform(ctm);
    if (formas.some((f) => {
      const local = naTela.matrixTransform(f.getScreenCTM()!.inverse());
      return f.isPointInFill(local) || f.isPointInStroke(local);
    })) achada = g.dataset.parte as Parte;
  }
  // O citoplasma é o que há entre a membrana e as estruturas.
  parte = achada === 'membrana' && dentroDaMembrana() ? 'citoplasma' : achada;
}
function dentroDaMembrana() {
  const m = desenhoMundo.querySelector<SVGGeometryElement>('[data-parte=membrana] :is(rect,path)');
  if (!m) return false;
  // Longe da borda (20 unidades para cada lado), a lupa está no interior.
  return [[20, 0], [-20, 0], [0, 20], [0, -20]].every(([dx, dy]) => {
    const p = new DOMPoint(lupa.x + dx, lupa.y + dy).matrixTransform(desenhoMundo.getScreenCTM()!);
    return m.isPointInFill(p.matrixTransform(m.getScreenCTM()!.inverse()));
  });
}
const rotularLupa = arrastavel(palco.cena, alvo, {
  rotulo: 'Lupa',
  aoArrastar: (p) => moverLupa(p.x, p.y),
  aoMover: (dx, dy) => moverLupa(lupa.x + dx * 20, lupa.y + dy * 20),
});

/* ---------- Zoom ---------- */
const irZoom = (z: number) => {
  viajando = false;
  zoom = limitar(vida, z);
  relogio.voltar();
};
const viajar = () => {
  viajando = !semMovimento();
  zoom = viajando ? 0 : 4;
  relogio.voltar();
  if (viajando) relogio.tocar();
};
const quem = escolha<Vida>('Ser vivo', 'vida', [['pessoa', 'Pessoa'], ['planta', 'Planta'], ['bacteria', 'Bactéria']], (v) => trocarVida(v));
const quemDentro = escolha<Vida>('Célula', 'celula-de', [['pessoa', 'Animal'], ['planta', 'Vegetal'], ['bacteria', 'Bactéria']], (v) => trocarVida(v));
function trocarVida(v: Vida) {
  anima.parar();
  vida = v;
  parte = null;
  lupa = { ...LUPA };
  irZoom(0);
  animarCelula();
}
/** Dentro da célula nada fica parado: o relógio corre sozinho. */
function animarCelula() {
  if (abaAtual === 'dentro' && !semMovimento()) queueMicrotask(() => relogio.tocar());
}
const ctrlZoom = deslizante('Aproximação', { min: 0, max: 4, passo: 0.1 }, (v) => nivelEm(vida, v).nivel, irZoom);
const botaoViajar = el('button', { type: 'button' }, '▶ Mergulhar até a célula');
botaoViajar.addEventListener('click', viajar);
const notaZoom = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('zoom').append(quem.grupo, ctrlZoom.caixa, botaoViajar, notaZoom);

const poeZoom = preverObservarExplicar('▶ Mergulhar e observar', () => {
  vida = 'pessoa';
  viajar();
});
const P_ZOOM: Pergunta = { pergunta: 'Ao aproximar o estômago, o que você espera encontrar primeiro?', opcoes: ['Tecidos, feitos de células', 'Um outro órgão menor', 'Um líquido sem nenhuma organização'], certa: 0, explicacao: 'Órgãos são formados por tecidos, e tecidos são formados por células.' };
palco.rodape('zoom').append(secao('Investigar: prever e observar', false, poeZoom.caixa));

/* ---------- Dentro da célula ---------- */
const botaoPasseio = el('button', { type: 'button' }, '▶ Passeio pela célula');
botaoPasseio.addEventListener('click', () => anima.tocar(PARADAS[vida].length * 3000));
const notaParte = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const poeCel = preverObservarExplicar('▶ Ver a célula vegetal', () => trocarVida('planta'));
const P_CEL: Pergunta = { pergunta: 'Qual destas estruturas a célula vegetal tem e a animal não tem?', opcoes: ['Núcleo', 'Cloroplasto', 'Membrana'], certa: 1, explicacao: 'Cloroplastos (fotossíntese) e parede celular estão na célula vegetal, não na animal. As duas têm membrana, núcleo, citoplasma e mitocôndrias.' };
palco.painel('dentro').append(quemDentro.grupo, el('p', { class: 'observacao' }, 'Arraste a lupa (ou use as setas) sobre a célula.'), botaoPasseio, notaParte);
palco.rodape('dentro').append(secao('Investigar: prever e observar', false, poeCel.caixa));
function novasPrevisoes() {
  poeZoom.definir(P_ZOOM);
  poeCel.definir(P_CEL);
}

/* ---------- Montar níveis ---------- */
const cartoes = el('div', { class: 'palpites' });
const notaMontar = el('p', { class: 'medida', 'aria-live': 'polite' });
function baguncar() {
  const botoes = embaralhar(ORDEM).map((nome) => {
    const b = el('button', { type: 'button', class: 'palpite', 'data-nivel': nome }, nome);
    b.addEventListener('click', () => {
      pilha.push(nome);
      anima.tocar(550);
      if (ordemCerta(pilha)) confete();
    });
    return b;
  });
  cartoes.replaceChildren(...botoes);
}
baguncar();
const desfazer = el('button', { type: 'button' }, '↩ Tirar o último');
desfazer.addEventListener('click', () => {
  anima.parar();
  pilha.pop();
  palco.atualizar();
});
palco.painel('montar').append(el('p', { class: 'veredito' }, 'Empilhe do menor para o maior.'), cartoes, desfazer, notaMontar);

/* ---------- Desafios ---------- */
const prepararZoom = (v: Vida) => () => {
  desafioVista = 'zoom';
  trocarVida(v);
  palco.atualizar();
};
const prepararDentro = (v: Vida) => () => {
  desafioVista = 'dentro';
  trocarVida(v);
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Use o controle até chegar a um órgão da planta.', explicacao: 'A folha é um órgão: reúne tecidos que trabalham juntos.', conferir: () => vida === 'planta' && nivelEm(vida, zoom).id === 'orgao', preparar: prepararZoom('planta') },
  { enunciado: 'Com a lupa, encontre a estrutura que libera energia dos alimentos.', explicacao: 'São as mitocôndrias.', conferir: () => parte === 'mitocondria', preparar: prepararDentro('pessoa') },
  { enunciado: 'Com a lupa, encontre onde a planta faz fotossíntese.', explicacao: 'Nos cloroplastos.', conferir: () => parte === 'cloroplasto', preparar: prepararDentro('planta') },
  { enunciado: 'A bactéria tem núcleo?', opcoes: ['Sim, um grande', 'Não: o DNA fica solto no citoplasma', 'Sim, vários'], certa: 1, explicacao: 'Bactérias são células sem núcleo (procariontes).', preparar: prepararDentro('bacteria') },
  { enunciado: 'Um conjunto de células parecidas trabalhando juntas é um…', opcoes: ['órgão', 'tecido', 'sistema'], certa: 1, explicacao: 'Tecidos formam órgãos, e órgãos formam sistemas.', preparar: prepararZoom('pessoa') },
]));
const deslizanteDesafio = deslizante('Aproximação', { min: 0, max: 4, passo: 0.1 }, (v) => nivelEm(vida, v).nivel, irZoom);
palco.painel('desafio').append(trilha.caixa, deslizanteDesafio.caixa);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const vista = aba === 'desafio' ? desafioVista : aba;
  if (viajando && vista === 'zoom') zoom = limitar(vida, tempo / 2);
  const comLupa = vista === 'dentro';
  if (comLupa && anima.ativo) {
    const paradas = PARADAS[vida];
    const q = anima.f * paradas.length;
    const i = Math.min(paradas.length - 1, Math.floor(q));
    const ponto = (k: number) => {
      if (k < 0) return LUPA;
      const e = mostrar.has('nomes') ? ESCALA : 1;
      return { x: 500 + (paradas[k][1] - 500) * e, y: 300 + (paradas[k][2] - 300) * e };
    };
    const [a, b, g] = [ponto(i - 1), ponto(i), suave(Math.min(1, (q - i) / 0.3))];
    lupa = { x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g };
  }
  desenhoMundo.innerHTML = vista === 'zoom' ? cenaZoom(vida, zoom, tempo, mostrar)
    : vista === 'dentro' ? cenaDentro(vida, null, tempo, mostrar, lupa)
      : cenaMontar(pilha, vista === 'montar' ? suave(anima.f) : 1);
  if (comLupa) {
    procurar();
    desenhoMundo.innerHTML = cenaDentro(vida, parte, tempo, mostrar, lupa);
  }
  alvo.setAttribute('display', comLupa ? 'inline' : 'none');
  alvo.setAttribute('transform', `translate(${lupa.x} ${lupa.y})`);
  rotularLupa(`Lupa${parte ? ` sobre: ${PARTES[parte].nome}` : ''}. Use as setas.`);

  quem.marcar(vida);
  quemDentro.marcar(vida);
  ctrlZoom.definir(Math.round(zoom * 10) / 10);
  deslizanteDesafio.definir(Math.round(zoom * 10) / 10);
  deslizanteDesafio.caixa.hidden = desafioVista !== 'zoom';
  botaoViajar.disabled = CAMINHOS[vida].length === 1;
  const n = nivelEm(vida, zoom);
  escrever(notaZoom, `${n.nivel}: ${n.nome}. ${n.texto}`);
  escrever(notaParte, parte ? `${PARTES[parte].nome}: ${PARTES[parte].papel}` : `Esta célula tem ${TEM[vida].length} partes para descobrir aqui.`);
  cartoes.querySelectorAll('button').forEach((b) => (b.disabled = pilha.includes(b.dataset.nivel!)));
  escrever(notaMontar, pilha.length < ORDEM.length ? '' : ordemCerta(pilha) ? '✔ Perfeito: célula, tecido, órgão, sistema, organismo.' : '✘ Quase. Tire cartões e tente outra ordem.');
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
